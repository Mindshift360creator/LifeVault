export const cats=['Personal','Business','Work'];
export const allowedTimeout=[30,60,120,300];
export const repeatOptions=['None','Weekly','Monthly','Yearly'];
export const reminderOptions=[-1,0,1,3,7,14,30];
export function today(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')}
export function validDate(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const y=Number(s.slice(0,4));if(y<1900||y>9999)return false;
  const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
export function safeUrl(v){try{let u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
function cleanString(v,max=1000){if(typeof v!=='string'||v.length>max)throw Error('Invalid entry data.');return v}
export function validateEntry(e){
  if(!e||typeof e!=='object'||!cats.includes(e.category)||!['Login','Bill'].includes(e.type)||!['Unpaid','Paid'].includes(e.status))throw Error('Invalid entry.');
  const item={id:cleanString(e.id,100),name:cleanString(e.name,160),owner:cleanString(e.owner,100),category:e.category,type:e.type,username:cleanString(e.username,500),password:cleanString(e.password,2000),website:cleanString(e.website,2000),due:cleanString(e.due,10),status:e.status,notes:cleanString(e.notes,4000),updated:cleanString(e.updated,30)};
  if(!item.id||!item.name.trim()||!item.owner.trim()||(item.website&&!safeUrl(item.website))||(item.due&&!validDate(item.due)))throw Error('Invalid entry fields.');
  // Old vaults did not contain recurrence or reminder properties.
  const recurrence=e.recurrence??'None', anchor=e.anchor??(item.due?Number(item.due.slice(8,10)):1), reminder=e.reminder??-1;
  if(!repeatOptions.includes(recurrence)||!Number.isInteger(anchor)||anchor<1||anchor>31||!reminderOptions.includes(reminder))throw Error('Invalid bill schedule.');
  if(item.type==='Login'||!item.due){item.recurrence='None';item.anchor=1;item.reminder=-1}else{item.recurrence=recurrence;item.anchor=anchor;item.reminder=reminder}
  return item;
}
export function validateEntries(entries){if(!Array.isArray(entries)||entries.length>2500)throw Error('Invalid or oversized vault.');const out=entries.map(validateEntry);if(new Set(out.map(e=>e.id)).size!==out.length)throw Error('Duplicate entry identifiers.');return out}
export function validateVault(v){if(!v||v.version!==1||!allowedTimeout.includes(v.autoLock))throw Error('Unsupported vault contents.');return {version:1,autoLock:v.autoLock,entries:validateEntries(v.entries)}}
export function validateShare(v){if(!v||v.version!==1)throw Error('Unsupported share contents.');const entries=validateEntries(v.entries);if(!entries.length)throw Error('Empty share.');const purpose=v.purpose??'Family sharing',recipient=cleanString(v.recipient??'',160),instructions=cleanString(v.instructions??'',4000);if(!['Family sharing','Emergency access'].includes(purpose))throw Error('Invalid share purpose.');return {version:1,entries,purpose,recipient,instructions}}
export function daysUntil(due,base=today()){if(!validDate(due)||!validDate(base))return null;return Math.round((Date.parse(due+'T00:00:00Z')-Date.parse(base+'T00:00:00Z'))/86400000)}
export function dueState(e,base=today()){if(e.type!=='Bill')return '';if(e.status==='Paid')return 'Paid';const days=daysUntil(e.due,base);return days===null?'No date':days<0?'Overdue':days===0?'Due today':days<=7?'Due soon':'Upcoming'}
export function needsReminder(e,base=today()){const days=daysUntil(e.due,base);return e.type==='Bill'&&e.status==='Unpaid'&&e.reminder>=0&&days!==null&&days<=e.reminder}
export function nextDue(due,recurrence,anchor){
  if(!validDate(due)||!repeatOptions.includes(recurrence)||recurrence==='None'||!Number.isInteger(anchor)||anchor<1||anchor>31)return null;
  const d=new Date(due+'T00:00:00Z');
  if(recurrence==='Weekly')d.setUTCDate(d.getUTCDate()+7);
  else {d.setUTCDate(1);if(recurrence==='Monthly')d.setUTCMonth(d.getUTCMonth()+1);else d.setUTCFullYear(d.getUTCFullYear()+1);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(anchor,last))}
  const result=d.toISOString().slice(0,10);return validDate(result)?result:null;
}
export function markPayment(e,now=new Date().toISOString()){
  if(e.status==='Paid')return {...e,status:'Unpaid',updated:now};
  const n=nextDue(e.due,e.recurrence,e.anchor);
  if(n)return {...e,due:n,status:'Unpaid',updated:now};
  return {...e,status:'Paid',updated:now};
}
export function buildCalendar(entries,now=new Date()){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LifeVault by 4J//Bill Reminder//EN','CALSCALE:GREGORIAN'];
  for(const e of entries){
    if(e.type!=='Bill'||e.status!=='Unpaid'||e.reminder<0||!validDate(e.due))continue;
    const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    lines.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@lifevault.invalid','DTSTAMP:'+stamp,'DTSTART:'+e.due.replace(/-/g,'')+'T090000','DTEND:'+e.due.replace(/-/g,'')+'T091500','SUMMARY:LifeVault bill reminder','DESCRIPTION:Unlock your vault to review the bill.','CLASS:PRIVATE','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:LifeVault bill reminder','TRIGGER:'+ (e.reminder===0?'PT0M':'-P'+e.reminder+'D'),'END:VALARM','END:VEVENT')
  }
  lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n';
}
export function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
