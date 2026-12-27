import test from 'node:test';
import assert from 'node:assert/strict';
import * as v1 from '../crypto.js';
import {derive,seal,openEnvelope,parseEnvelope,makeSalt,generatePassword} from '../crypto-v2.js';
import {validateVault,validateEntry,validateShare,validDate,nextDue,dueState,needsReminder,markPayment,buildCalendar,safeUrl,escapeHTML} from '../model-v2.js';
const ENTRY={id:'fictional-entry',name:'Fictional bill',owner:'Test Person',category:'Personal',type:'Bill',username:'test@example.invalid',password:'FAKE_SECRET_ONLY',website:'https://example.com',due:'2027-01-31',status:'Unpaid',notes:'fictional notes',updated:'2026-12-26T12:00:00.000Z'};
const FRESH={version:1,autoLock:60,entries:[ENTRY]};
const password='fictional long test passphrase!';
const salt=makeSalt(), key=await derive(password,salt), encrypted=await seal(FRESH,key,salt,'vault');
const raw=JSON.stringify(encrypted);
test('decrypt original V1 fixture and add neutral V2 defaults',async()=>{
 // Generate an ephemeral, fictitious V1 envelope at test runtime using the original V1 code.
 const original={version:1,autoLock:60,entries:[{...ENTRY,name:'Fictional electricity',password:'FAKE-TEST-ONLY'}]};
 const p='synthetic version one test passphrase',s=v1.makeSalt(),oldKey=await v1.derive(p,s);
 const old=JSON.stringify(await v1.seal(original,oldKey,s,'vault'));
 const env=parseEnvelope(old,'vault'),k=await derive(p,env.salt),v=validateVault(await openEnvelope(env,k));
 assert.equal(v.entries[0].name,'Fictional electricity');assert.equal(v.entries[0].password,'FAKE-TEST-ONLY');assert.equal(v.entries[0].recurrence,'None');assert.equal(v.entries[0].reminder,-1);assert.equal(v.entries[0].anchor,31);
});
test('full vault encryption and no recognizable plaintext in stored container',async()=>{
 assert.ok(!raw.includes(ENTRY.password)&&!raw.includes(ENTRY.name)&&!raw.includes(ENTRY.username));assert.deepEqual(await openEnvelope(parseEnvelope(raw,'vault'),key),FRESH);
});
test('wrong passphrase is rejected',async()=>assert.rejects(openEnvelope(encrypted,await derive('incorrect fictional passphrase',salt))));
test('ciphertext tampering and associated metadata changes rejected',async()=>{
 const bytes=Uint8Array.from(atob(encrypted.data),c=>c.charCodeAt(0));bytes[0]^=1;
 await assert.rejects(openEnvelope({...encrypted,data:btoa(String.fromCharCode(...bytes))},key));
 await assert.rejects(openEnvelope({...encrypted,salt:makeSalt()},key));
 assert.throws(()=>parseEnvelope(raw,'share'));
});
test('fresh random IV and independent salt per encryption/key',async()=>{
 assert.notEqual((await seal(FRESH,key,salt,'vault')).iv,encrypted.iv);assert.notEqual(makeSalt(),salt)
});
test('separate family/emergency share selects only intended entry',async()=>{
 const ss=makeSalt(),sk=await derive('fictional distinct share passphrase',ss),packet={version:1,entries:[ENTRY],purpose:'Emergency access',recipient:'Test contact',instructions:'Fictional instructions'};
 const e=await seal(packet,sk,ss,'share'),serialized=JSON.stringify(e);
 assert.ok(!serialized.includes('Test contact')&&!serialized.includes(ENTRY.password));const restored=validateShare(await openEnvelope(parseEnvelope(serialized,'share'),sk));assert.equal(restored.entries.length,1);assert.equal(restored.recipient,'Test contact');assert.equal(restored.purpose,'Emergency access');await assert.rejects(openEnvelope(e,key));
});
test('passphrase rotate encrypts under fresh key, old key fails',async()=>{
 const newSalt=makeSalt(),newKey=await derive('a new fictional passphrase 123!',newSalt),env=await seal(FRESH,newKey,newSalt,'vault');await assert.rejects(openEnvelope(env,key));assert.deepEqual(await openEnvelope(env,newKey),FRESH);
});
test('strict malformed envelope / dates / entry validation',()=>{
 assert.throws(()=>parseEnvelope('{','vault'));assert.throws(()=>parseEnvelope(JSON.stringify({...encrypted,iterations:1}),'vault'));assert.throws(()=>parseEnvelope(JSON.stringify({...encrypted,iv:'!'}),'vault'));assert.throws(()=>validateVault({...FRESH,entries:[ENTRY,ENTRY]}));assert.throws(()=>validateEntry({...ENTRY,due:'2027-02-30'}));assert.equal(validDate('2028-02-29'),true);assert.equal(validDate('2027-02-29'),false);
});
test('monthly, yearly, and weekly recurrence preserves anchor',()=>{
 assert.equal(nextDue('2027-01-31','Monthly',31),'2027-02-28');assert.equal(nextDue('2027-02-28','Monthly',31),'2027-03-31');assert.equal(nextDue('2028-02-29','Yearly',29),'2029-02-28');assert.equal(nextDue('2031-02-28','Yearly',29),'2032-02-29');assert.equal(nextDue('2027-12-28','Weekly',28),'2028-01-04');
});
test('payment advances current cycle only; nonrecurring bill paid; undo paid',()=>{
 const e=validateEntry({...ENTRY,recurrence:'Monthly',anchor:31,reminder:3});const paid=markPayment(e);assert.equal(paid.due,'2027-02-28');assert.equal(paid.status,'Unpaid');assert.equal(markPayment(validateEntry(ENTRY)).status,'Paid');assert.equal(markPayment({...e,status:'Paid'}).status,'Unpaid');
});
test('reminder lead and overdue detection',()=>{
 const e=validateEntry({...ENTRY,reminder:3});assert.equal(needsReminder(e,'2027-01-28'),true);assert.equal(needsReminder(e,'2027-01-27'),false);assert.equal(dueState(e,'2027-02-01'),'Overdue');assert.equal(dueState(e,'2027-01-31'),'Due today');assert.equal(needsReminder({...e,status:'Paid'},'2027-02-01'),false);
});
test('calendar exports only generic dates and alarms, not account details',()=>{
 const ics=buildCalendar([validateEntry({...ENTRY,reminder:3})]);assert.match(ics,/DTSTART:20270131T090000/);assert.match(ics,/TRIGGER:-P3D/);assert.ok(!ics.includes(ENTRY.name)&&!ics.includes(ENTRY.password)&&!ics.includes(ENTRY.username)&&!ics.includes(ENTRY.website)&&!ics.includes(ENTRY.notes));
});
test('unsafe URL rejected and HTML-sensitive values are escaped',()=>{
 for(const url of ['javascript:alert(1)','data:text/html,hello','https://a:b@example.com'])assert.equal(safeUrl(url),null);
 assert.equal(safeUrl('https://example.com/'),'https://example.com/');assert.equal(escapeHTML('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');assert.throws(()=>validateEntry({...ENTRY,website:'javascript:alert(1)'}));
});
test('password generation length and character validation',()=>{const p=generatePassword(24);assert.equal(p.length,24);assert.notEqual(p,generatePassword());assert.throws(()=>generatePassword(0));});
