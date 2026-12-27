import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import assert from 'node:assert/strict';
import * as v1 from '../crypto.js';
import { spawn } from 'node:child_process';
import { mkdtemp,readFile,rm } from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const root=new URL('../',import.meta.url).pathname, base='http://127.0.0.1:8765/';
const server=spawn(process.env.PYTHON||'python3',['-m','http.server','8765','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const temp=await mkdtemp(join(tmpdir(),'lifevault-test-'));
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});const ctx=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true,locale:"en-US"});const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const pass='fictional test master passphrase 123!';
 await page.goto(base);await page.locator('#master').fill(pass);await page.locator('#confirm').fill(pass);await page.getByRole('button',{name:'Create encrypted vault'}).click();await page.getByRole('heading',{name:'Your accounts',exact:true}).first().waitFor();
 await page.getByRole('button',{name:'Settings and backups'}).click();await page.getByRole('button',{name:'Add fictional examples'}).click();await page.locator('.entry-row').first().waitFor();assert.equal(await page.locator('.entry-row').count(),5);
 await page.locator('#search').fill('Family email');assert.equal(await page.locator('.entry-row').count(),1);await page.locator('#search').fill('');
 await page.getByRole('button',{name:'＋ Add account',exact:true}).click();await page.locator('#name').fill('Fictional monthly bill');await page.locator('#owner').fill('Test user');await page.locator('#type').selectOption('Bill');await page.locator('#entry-password').fill('FICTITIOUS-SECRET');await page.locator('#website').fill('example.com');await page.locator('#due').fill('2027-01-31');await page.locator('#recurrence').selectOption('Monthly');await page.locator('#reminder').selectOption('3');await page.getByRole('button',{name:'Save account'}).click();await page.getByText('Fictional monthly bill',{exact:true}).waitFor();
 let r=page.locator('.entry-row').filter({hasText:'Fictional monthly bill'});await r.getByRole('button',{name:'View'}).click();await page.getByRole('button',{name:'Show password'}).click();assert.equal(await page.locator('#secret-display').textContent(),'FICTITIOUS-SECRET');await page.getByRole('button',{name:'Hide password'}).click();await page.getByRole('button',{name:'Mark paid & advance'}).click();await page.getByText(/Feb 28, 2027/).first().waitFor();
 await page.getByRole('button',{name:'Share',exact:true}).click();await page.locator('#share-purpose').selectOption('Emergency access');await page.locator('#share-recipient').fill('Fictional emergency contact');await page.locator('#share-instructions').fill('Fictional instructions');const sharePass='fictional share passphrase 123!';await page.locator('#share-pass').fill(sharePass);await page.locator('#share-confirm').fill(sharePass);
 const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download encrypted share'}).click();const sharePath=join(temp,'share.4jshare');await (await downloadPromise).saveAs(sharePath);const shareText=await readFile(sharePath,'utf8');assert.ok(!shareText.includes('FICTITIOUS-SECRET')&&!shareText.includes('Fictional emergency contact'));
 const stored=await page.evaluate(()=>localStorage.getItem('4j-vault-encrypted-v1'));assert.ok(!stored.includes('FICTITIOUS-SECRET')&&!stored.includes('Fictional monthly bill'));
 await page.getByRole('button',{name:'Lock / switch',exact:true}).click();await page.getByRole('heading',{name:'Unlock your vault'}).waitFor();assert.ok(!(await page.locator('body').innerText()).includes('Fictional monthly bill'));await page.locator('#master').fill('wrong fictional');await page.getByRole('button',{name:'Unlock vault'}).click();await page.getByRole('alert').filter({hasText:'Could not unlock'}).waitFor();
 await page.getByRole('button',{name:'＋ New vault'}).click();await page.locator('#vault-label').fill('Second test vault');const pass2='independent fictional passphrase 456!';await page.locator('#master').fill(pass2);await page.locator('#confirm').fill(pass2);await page.getByRole('button',{name:'Create encrypted vault'}).click();await page.getByText('Your vault is empty',{exact:true}).waitFor();assert.equal(await page.locator('.entry-row').count(),0);
 await page.getByRole('button',{name:'Import share'}).click();await page.locator('#import-file').setInputFiles(sharePath);await page.locator('#import-pass').fill(sharePass);await page.getByRole('button',{name:'Decrypt and review'}).click();await page.getByText('Fictional instructions',{exact:true}).waitFor();await page.getByRole('button',{name:'Import selected copies'}).click();await page.locator('dialog').waitFor({state:'hidden'});await page.locator('.entry-row').filter({hasText:'Fictional monthly bill'}).waitFor();assert.equal(await page.locator('.entry-row').count(),1);
 await page.getByRole('button',{name:'Settings and backups'}).click();await page.getByRole('button',{name:'Change passphrase'}).click();await page.locator('#current-master').fill(pass2);const rotated='fictional rotated passphrase 789!';await page.locator('#new-master').fill(rotated);await page.locator('#new-confirm').fill(rotated);await page.getByRole('button',{name:'Re-encrypt vault'}).click();await page.getByText('Master passphrase changed.',{exact:false}).waitFor();await page.getByRole('button',{name:'Lock / switch',exact:true}).click();await page.locator('#master').fill(rotated);await page.getByRole('button',{name:'Unlock vault'}).click();await page.getByText('Fictional monthly bill',{exact:true}).waitFor();
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Mobile layout should not overflow');assert.equal(errors.length,0,JSON.stringify(errors));
 // Exercise a genuine V1 envelope made from fictional values in a separate browser context.
 const legacyCtx=await browser.newContext({locale:'en-US'}),legacy=await legacyCtx.newPage();
 const oldPass='fictional browser migration passphrase',oldSalt=v1.makeSalt(),oldKey=await v1.derive(oldPass,oldSalt);
 const oldRecord={id:'legacy-test',name:'Fictional V1 electricity',owner:'Test profile',category:'Personal',type:'Bill',username:'demo@example.invalid',password:'SYNTHETIC-V1-ONLY',website:'https://example.com',due:'2027-01-31',status:'Unpaid',notes:'fictional migration',updated:'2026-12-26T12:00:00.000Z'};
 const oldRaw=JSON.stringify(await v1.seal({version:1,autoLock:60,entries:[oldRecord]},oldKey,oldSalt,'vault'));
 await legacy.goto(base);await legacy.evaluate(raw=>localStorage.setItem('4j-vault-encrypted-v1',raw),oldRaw);await legacy.reload();
 await legacy.getByRole('heading',{name:'Unlock your vault'}).waitFor();await legacy.locator('#master').fill(oldPass);await legacy.getByRole('button',{name:'Unlock vault'}).click();
 await legacy.locator('.entry-row').filter({hasText:oldRecord.name}).waitFor();assert.equal(await legacy.evaluate(()=>localStorage.getItem('4j-vault-encrypted-v1')),oldRaw);
 await legacy.locator('.entry-row').filter({hasText:oldRecord.name}).getByRole('button',{name:'View'}).click();await legacy.getByRole('button',{name:'Show password'}).click();assert.equal(await legacy.locator('#secret-display').textContent(),oldRecord.password);
 await legacyCtx.close();
 console.log('Browser regression passed: actual V1 envelope unlock,  vault create, filter, add recurring bill, payment advancement, share/packet review, lock, wrong pass, independent vault, password rotation, mobile overflow.');
}finally{await browser?.close();server.kill();await rm(temp,{recursive:true,force:true})}
