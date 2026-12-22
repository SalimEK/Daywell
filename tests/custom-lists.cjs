'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8'),memory=new Map();
function open(){
  const c={console,TextEncoder,URL,URLSearchParams,Response,window:{scrollTo(){}},document:{addEventListener(){},getElementById:id=>id==='app'?{insertAdjacentHTML(){}}:null,querySelectorAll:()=>[]},navigator:{},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}};
  vm.runInNewContext(source,c);return c
}
let c=open(),x=c.HS,day='2026-12-22';
const copy=x=>JSON.parse(JSON.stringify(x));
const kinds=['Habits','To-do','Events','Groceries'],presets=['Health','Home','Work','Supermarket'];
for(let i=0;i<kinds.length;i++){
  assert.equal(c.lookupWrite(kinds[i],'add','','Tyop'),'');
  assert(c.lookupWrite(kinds[i],'add','','  TYOP  '));
  assert(c.lookupWrite(kinds[i],'remove',presets[i],''));
  assert(c.lookupWrite(kinds[i],'rename',presets[i],'Oops'));
}
x.habits.push(Object.assign(c.newDraft(),{id:'habit',name:'Habit',cat:'Tyop',type:'daily',start:day}));
x.log.habit={[day]:['done']};
x.lists['To-do']=[{id:'task',name:'Task',date:day,taskCategory:'  tyop ',done:true,completedOn:day},{id:'legacy',name:'Legacy',taskCategory:'Old name'}];
x.lists.Events=[{id:'event',name:'Event',date:day,time:'',eventOptions:{location:'',category:'Tyop',repeat:'daily',until:'',end:'',exceptions:{'2026-12-23':{name:'Changed',date:'2026-12-23',time:'',body:'',eventOptions:{location:'',category:'Tyop',repeat:'',until:'',end:''}},'2026-12-24':{cancelled:true}}}}];
x.lists.Groceries=[{id:'purchase',name:'Purchase',purchaseType:'Tyop',done:true,purchasedAt:'2026-12-22T10:00:00Z',quantity:'2'}];
assert(c.hsave());
const snapshot=copy(c.HS);
assert(c.lookupCustom('To-do').includes('Old name'));
assert(c.lookupWrite('To-do','merge','Old name','Missing target'));
assert.equal(c.lookupWrite('To-do','merge','Old name','Home'),'');
assert.equal(c.HS.lists['To-do'][1].taskCategory,'Home');
for(const k of kinds)assert.equal(c.lookupWrite(k,'rename','Tyop','Fixed'),'');
c=open();assert(!c.hbad);
for(const k of kinds){assert(c.lookupCustom(k).includes('Fixed'));assert(!c.lookupChoices(k).includes('Tyop'))}
assert.equal(c.HS.habits[0].cat,'Fixed');
assert.equal(c.HS.lists['To-do'][0].taskCategory,'Fixed');
assert.equal(c.HS.lists.Events[0].eventOptions.category,'Fixed');
assert.equal(c.HS.lists.Events[0].eventOptions.exceptions['2026-12-23'].eventOptions.category,'Fixed');
assert.equal(c.HS.lists.Groceries[0].purchaseType,'Fixed');
for(const k of kinds)assert.equal(c.lookupWrite(k,'remove','Fixed',''),'');
c=open();assert(!c.hbad);
for(const k of kinds)assert(!c.lookupChoices(k).includes('Fixed'));
assert.equal(c.HS.habits[0].cat,'');
assert.equal(c.HS.lists['To-do'][0].taskCategory,'');
assert(!('category' in c.HS.lists.Events[0].eventOptions));
assert(!('category' in c.HS.lists.Events[0].eventOptions.exceptions['2026-12-23'].eventOptions));
assert.equal(c.HS.lists.Groceries[0].purchaseType,'');
assert.equal(c.purchaseType(c.HS.lists.Groceries[0]),'Other');
assert.deepEqual(copy(c.HS.log),snapshot.log);
assert.equal(c.HS.lists['To-do'][0].completedOn,day);
assert.equal(c.HS.lists.Events[0].eventOptions.exceptions['2026-12-24'].cancelled,true);
assert.equal(c.HS.lists.Groceries[0].purchasedAt,snapshot.lists.Groceries[0].purchasedAt);
assert.equal(c.HS.lists.Groceries[0].quantity,'2');
for(const k of kinds)assert(c.lookupChoices(k).includes(presets[kinds.indexOf(k)]));
assert.deepEqual(copy(c.prepareBackup({app:'Daywell',schemaVersion:4,data:c.HS})),copy(c.HS));
console.log('PASS: all custom lists, protected built-ins, duplicate prevention, typo merge, linked records, recurrence exceptions, deletion, backup and reload');
