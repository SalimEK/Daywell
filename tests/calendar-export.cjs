'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
const context=vm.createContext({TextEncoder,Date,URL,Response,console});
const begin=app.indexOf('function icsText('),end=app.indexOf('async function purgeCalendarExports(');
const helpers=app.slice(app.indexOf('function dk('),app.indexOf('function mw('));
vm.runInContext(helpers+"\nfunction addD(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}\n"+app.slice(begin,end),context);
const event={id:'fixture',name:'Dentist, ; \\ '+ 'é'.repeat(80),date:'2026-12-31',time:'',body:'line 1\nBEGIN:VEVENT',eventOptions:{location:'Beirut, Lebanon',repeat:'monthly',until:'2027-03-31'}};
const file=context.eventCalendarFile(event);
assert(file.includes('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101'));
assert(file.includes('RRULE:FREQ=MONTHLY;UNTIL=20270331'));
assert(file.includes('DESCRIPTION:line 1\\nBEGIN:VEVENT'));
assert(file.includes('LOCATION:Beirut\\, Lebanon'));
assert.equal(file.match(/^BEGIN:VEVENT$/gm).length,1);
assert(file.split('\r\n').every(x=>Buffer.byteLength(x)<=75));
const timed=context.eventCalendarFile({...event,time:'09:15',eventOptions:{end:'10:30',repeat:'weekly',until:'2027-01-15'}});
assert(timed.includes('DTSTART:20261231T091500\r\nDTEND:20261231T103000'));
assert(timed.includes('RRULE:FREQ=WEEKLY;UNTIL=20270115T235959'));
assert(!context.eventCalendarFile({...event,time:'09:15',eventOptions:{}}).includes('DTEND:'));
assert(timed.includes('UID:praxis-fixture@praxis.local'));
// An unknown or expired local file never falls through to a network fetch.
const worker=fs.readFileSync(require('node:path').join(__dirname,'..','sw.js'),'utf8');
const callbacks={};let requested=false;let row;
const cache={match:async()=>row,delete:async()=>{row=null}};
vm.runInNewContext(worker,{URL,Response,Date,Set,Promise,self:{registration:{scope:'https://example.test/Daywell/'},addEventListener:(name,fn)=>callbacks[name]=fn},caches:{open:async()=>cache},fetch:()=>{requested=true;throw Error('Unexpected network')}});
const request={url:'https://example.test/Daywell/praxis-calendar-aabbccdd-1234-1234-1234-123456789abc.ics',method:'GET',mode:'navigate'};
async function get(){let p;callbacks.fetch({request,respondWith:x=>p=x});assert(p);return p}
(async()=>{
  row=new Response(file,{headers:{'Content-Type':'text/calendar','X-Praxis-Expires':String(Date.now()+60e3)}});
  const response=await get();assert.equal(await response.text(),file);assert.equal(response.headers.get('Content-Type'),'text/calendar');
  row=new Response(file,{headers:{'X-Praxis-Expires':String(Date.now()-1)}});
  assert.equal((await get()).status,404);assert.equal(row,null);assert.equal((await get()).status,404);assert(!requested);
  console.log('PASS: calendar date/time, recurrence, escaping, UTF-8 folding, local file expiry and no network fallback');
})().catch(e=>{console.error(e);process.exitCode=1});
