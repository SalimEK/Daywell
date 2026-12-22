// Run from the repository root: node tests/task-advanced.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const harness=`
const assert=(ok,msg)=>{if(!ok)throw Error(msg);console.log('PASS '+msg)};
const memory=new Map();
const document={addEventListener(){},getElementById(id){return id==='app'?{}:null},querySelectorAll(){return []}};
const window={scrollTo(){}},navigator={};
const localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
`;
const fixtures=`
sel=pd('2026-12-22');
const daily={id:'daily',name:'Daily bill',date:'2026-12-20',taskRepeat:{unit:'days',every:1,until:'2026-12-24'},taskChecklist:[{id:'step',name:'Pay'}]};
const monthly={id:'month',name:'Monthly bill',date:'2026-01-31',taskRepeat:{unit:'months',every:1,until:'2026-05-31'}};
const legacy={id:'legacy',name:'Old task',date:'2026-12-21',done:true};
HS.lists['To-do']=[daily,monthly,legacy];
assert(validState(HS),'legacy plus new records validate');
assert(todoNext(monthly,'2026-02-01')==='2026-03-31','monthly obligations skip nonexistent dates');
assert(!todoNext(monthly,'2026-06-01'),'end date respected');
assert(todoIsOccurrence(daily,'2026-12-24')&&!todoIsOccurrence(daily,'2026-12-25'),'end inclusive');
assert(todoHomeEntries('2026-12-22').filter(o=>o.record.id==='daily').length===1,'single Home row per recurring task');
assert(todoGroups('2026-12-22').overdue.find(o=>o.record===daily).date==='2026-12-20','oldest overdue recurrence exposed');
assert(todoGroups('2026-12-22').upcoming.find(o=>o.record===daily).date==='2026-12-23','one next occurrence in Upcoming');
gact('gt','To-do|daily|2026-12-22');
assert(todoLogged(daily,'2026-12-22')&&!todoLogged(daily,'2026-12-21'),'completion independent by occurrence');
assert(daily.taskCompletions['2026-12-22']===dk(new Date()),'actual completion date saved');
gact('gt','To-do|daily|2026-12-22');
assert(!todoLogged(daily,'2026-12-22'),'undo removes only selected occurrence');
assert(!validTodoRecord({...daily,taskRepeat:{unit:'days',every:0,until:''}}),'invalid repeat rejected');
assert(!validTodoRecord({...daily,taskCompletions:{'2026-02-30':'2026-12-22'}}),'invalid history day rejected');
assert(todoGroupHTML(todoGroups('2026-12-22')).includes('Completion date not recorded'),'legacy completion has no invented date');
`;
vm.runInNewContext(harness+'\n'+fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8')+'\n'+fixtures,{console});
