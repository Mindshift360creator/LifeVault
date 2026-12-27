/* Version 1 encrypted container. No dependencies or network operations. */
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', {fatal:true});
export const ITERATIONS = 600000;
export const MAX_FILE = 5 * 1024 * 1024;
export const random = n => crypto.getRandomValues(new Uint8Array(n));
export const uid = () => crypto.randomUUID();
const b64 = b => { let s=''; for(let i=0;i<b.length;i+=16384) s+=String.fromCharCode(...b.subarray(i,i+16384)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const makeSalt = () => b64(random(16));
export async function derive(pass, salt) {
  if(typeof pass!=='string'||!pass.length||pass.length>256||typeof salt!=='string'||unb64(salt).length!==16||b64(unb64(salt))!==salt)throw Error('Invalid key inputs.');
  const bytes = encoder.encode(pass);
  try {
    const material = await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey']);
    return await crypto.subtle.deriveKey({name:'PBKDF2',salt:unb64(salt),iterations:ITERATIONS,hash:'SHA-256'}, material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  } finally { bytes.fill(0); }
}
const aad = (kind,salt) => encoder.encode('4J-Vault|1|'+kind+'|PBKDF2-SHA256|'+ITERATIONS+'|'+salt);
export function parseEnvelope(raw, kind) {
  if(typeof raw !== 'string'||raw.length>MAX_FILE) throw Error('File is too large or invalid.');
  const e=JSON.parse(raw);
  if(!e||e.format!=='4J-Vault'||e.version!==1||e.kind!==kind||e.kdf!=='PBKDF2-SHA256'||e.iterations!==ITERATIONS||typeof e.salt!=='string'||typeof e.iv!=='string'||typeof e.data!=='string') throw Error('Unsupported or invalid encrypted file.');
  if(unb64(e.salt).length!==16||unb64(e.iv).length!==12||b64(unb64(e.salt))!==e.salt||b64(unb64(e.iv))!==e.iv) throw Error('Invalid encryption metadata.');
  const data=unb64(e.data);
  if(data.length<16||data.length>MAX_FILE||b64(data)!==e.data) throw Error('Invalid encrypted contents.');
  return e;
}
export async function seal(value,key,salt,kind) {
  const iv=random(12), plain=encoder.encode(JSON.stringify(value));
  try {
    if(plain.length>MAX_FILE*0.7) throw Error('Vault is too large.');
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(kind,salt),tagLength:128},key,plain);
    return {format:'4J-Vault',version:1,kind,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,salt,iv:b64(iv),data:b64(new Uint8Array(ct))};
  } finally { plain.fill(0); }
}
export async function openEnvelope(e,key) {
  const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(e.iv),additionalData:aad(e.kind,e.salt),tagLength:128},key,unb64(e.data)));
  try {return JSON.parse(decoder.decode(plain));} finally {plain.fill(0);}
}
export function generatePassword(n=24) {
  if(!Number.isInteger(n)||n<1||n>256)throw Error('Invalid password length.');
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*-_+=';
  const limit=256-(256%alphabet.length); let out='';
  while(out.length<n){for(const b of random(n)){if(b<limit){out+=alphabet[b%alphabet.length];if(out.length===n)break;}}}
  return out;
}
