'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8'),memory=new Map();
function open(){const c={console,TextEncoder,URL,URLSearchParams,Response,window:{scrollTo(){}},document:{addEventListener(){},getElementById:id=>id==='app'?{insertAdjacentHTML(){}}:null,querySelectorAll:()=>[]},navigator:{},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}};vm.runInNewContext(source,c);return c}
let c=open();const old={id:'legacy',name:'Legacy note',body:'Preserve exactly',done:false};c.HS.lists.Notes.push(old);assert(c.hsave());
const records={id:'template',name:'Health record',body:'Record test',noteKind:'records',noteCategory:'Health',noteFields:[
 {id:'date',name:'Date',type:'date'},{id:'number',name:'Value',type:'number'},
 {id:'status',name:'Status',type:'select',options:['Tyop','Correct']},{id:'tags',name:'Tags',type:'multi',options:['Tyop','Correct','Other']},
 {id:'hidden',name:'Hidden value',type:'text',archived:true}
],noteRows:[{id:'row',values:{date:'2026-12-22',number:'12.5',status:'Tyop',tags:['Tyop','Correct','Other'],hidden:'Keep me'}}]};
const checklist={id:'checklist',name:'Routine',noteKind:'checklist',noteCategory:'Travel',noteItems:[{id:'a',text:'A',done:true},{id:'b',text:'B',done:false}]};
assert.equal(c.notePersist(records),'');assert.equal(c.notePersist(checklist),'');assert(c.validNoteRecord(records));assert(!c.validNoteRecord({...records,noteRows:[{id:'r',values:{number:'invalid'}}]}));assert(!c.validNoteRecord({...records,noteRows:[{id:'r',values:{status:'Not a choice'}}]}));
assert(c.lookupKinds().includes('noteField:template:status'));
assert.equal(c.lookupWrite('noteField:template:status','merge','Tyop','Correct'),'');
assert.equal(c.lookupWrite('noteField:template:tags','merge','Tyop','Correct'),'');
assert.equal(c.lookupWrite('noteField:template:tags','remove','Other',''),'');
assert.equal(c.lookupWrite('Notes','add','','Custom category'),'');
let stored=c.HS.lists.Notes.find(x=>x.id==='template');stored.noteCategory='Custom category';assert(c.hsave());
assert.equal(c.lookupWrite('Notes','rename','Custom category','Renamed category'),'');
c=open();assert(!c.hbad);stored=c.HS.lists.Notes.find(x=>x.id==='template');
assert.equal(stored.noteCategory,'Renamed category');assert.equal(stored.noteRows[0].values.status,'Correct');assert.deepEqual(JSON.parse(JSON.stringify(stored.noteRows[0].values.tags)),['Correct']);assert.equal(stored.noteRows[0].values.hidden,'Keep me');
assert.equal(c.HS.lists.Notes.find(x=>x.id==='legacy').body,old.body);
assert.equal(c.lookupWrite('noteField:template:status','remove','Correct',''),'');assert.equal(c.HS.lists.Notes.find(x=>x.id==='template').noteRows[0].values.status,'');
assert.equal(c.lookupWrite('Notes','remove','Renamed category',''),'');
assert.deepEqual(JSON.parse(JSON.stringify(c.prepareBackup({app:'Daywell',schemaVersion:4,data:c.HS}))),JSON.parse(JSON.stringify(c.HS)));
assert(c.noteCsvCell('=cmd',false).includes("'=cmd"));assert(c.noteCsvCell('-1.2',true).includes('-1.2'));
assert(!c.noteFormat({body:'<script>alert(1)</script>',noteFormatted:true}).includes('<script>'));
console.log('PASS: legacy preservation, typed fields, dynamic custom lists, merge and delete references, hidden values, backup and reload, safe export text');
