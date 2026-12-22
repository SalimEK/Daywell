'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const date=new Date(),day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const memory=new Map();
function open(){
  const doc={addEventListener(){},getElementById:id=>id==='app'?{}:null,querySelectorAll:()=>[]};
  const c={console,TextEncoder,URL,URLSearchParams,Response,window:{scrollTo(){}},document:doc,navigator:{},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}};
  vm.runInNewContext(source,c);c.render=()=>{};return c
}
let c=open();const start='2026-12-20',base={effective:start,start,end:'',kind:'daily',days:[],dose:'1 tablet',slots:[{when:'exact',time:'08:00'},{when:'exact',time:'20:00',amount:'2 tablets'}]};
const arr=x=>JSON.parse(JSON.stringify(x));
let hours={...base,kind:'interval',unit:'hours',every:5,anchor:'22:00',slots:[{when:'any',time:''}]};
assert.deepEqual(arr(c.medSlotsForDate(hours,start).map(s=>s.time)),['22:00']);
assert.deepEqual(arr(c.medSlotsForDate(hours,'2026-12-21').map(s=>s.time)),['03:00','08:00','13:00','18:00','23:00']);
assert.deepEqual(arr(c.medSlotsForDate(hours,'2026-12-22').map(s=>s.time)),['04:00','09:00','14:00','19:00']);
let days={...base,kind:'interval',unit:'days',every:3};
assert.equal(c.medSlotsForDate(days,'2026-12-21').length,0);assert.equal(c.medSlotsForDate(days,'2026-12-23').length,2);
let weeks={...base,kind:'interval',unit:'weeks',every:2};
assert.equal(c.medSlotsForDate(weeks,'2026-12-27').length,0);assert.equal(c.medSlotsForDate(weeks,'2027-01-03').length,2);
assert.equal(c.medSlotsForDate({...hours,effective:'2026-12-22'},'2026-12-21').length,0);
assert.equal(c.medSlotsForDate({...hours,end:'2026-12-20'},'2026-12-21').length,0);
let hourlyMed={name:'private',id:'hourly',medPlans:[hours],calendarReminder:'At the time',calendarTimes:[]};
const spec=c.calMedicineSchedule(hourlyMed)[0];assert.equal(spec.rule,'FREQ=HOURLY;INTERVAL=5');assert(c.calFile(spec).includes('SUMMARY:Praxis · Medicine reminder'));assert(!c.calFile(spec).includes('private'));
let six=c.calMedicineSchedule({...hourlyMed,medPlans:[{...hours,every:6}]});assert.equal(six.length,4);assert(six.every(r=>r.rule==='FREQ=DAILY'));assert.equal(six.find(r=>r.time==='22:00').date,start);assert.equal(six.find(r=>r.time==='04:00').date,'2026-12-21');
assert.equal(c.calMedicineSchedule({...hourlyMed,medPlans:[days]})[0].rule,'FREQ=DAILY;INTERVAL=3');
assert.equal(c.calMedicineSchedule({...hourlyMed,medPlans:[weeks]})[0].rule,'FREQ=WEEKLY;INTERVAL=2');
c.HS.lists.Medicine=[{id:'daily',name:'Fixture',medPlans:[{...base,effective:day,start:day}],medNotes:'Take as prescribed',medTaken:{[day]:[0]}}];
let x=c.HS.lists.Medicine[0];assert.equal(c.medLogValue(x,day,0).time,'','do not invent time for old checks');
assert.equal(c.medEntries(day)[1].dose,'2 tablets');
assert(c.medSetLog(x,day,1,'skipped','','','Skipped note'));assert.equal(c.medEntries(day)[1].medStatus,'skipped');
assert(c.medSetLog(x,day,1,'taken','12:15','2 tablets','Recorded'));assert.deepEqual(arr(x.medTaken[day]),[0,1]);
assert(c.medSetLog(x,day,0,'missed','','',''));assert.deepEqual(arr(x.medTaken[day]),[1]);
assert.equal(c.medReportStats(c.medHistoryRows(7,'daily')).missed,1);
assert.equal(c.medReportStats(c.medHistoryRows(7,'daily')).taken,1);
let prn={id:'prn',name:'As needed',medPlans:[{...base,effective:day,start:day,kind:'prn',slots:[{when:'any',time:''}]}],medPRN:[{id:'once',day,status:'taken',time:'10:15',amount:'1 tablet',note:'Recorded'}]};
c.HS.lists.Medicine.push(prn);assert(c.hsave());
assert.equal(c.medEntries(day).filter(r=>r.id==='prn').length,0);assert.equal(c.medReportStats(c.medHistoryRows(7,'prn')).prn,1);
let restore=open();assert(!restore.hbad);assert.equal(restore.HS.lists.Medicine[0].medLogs[day]['1'].time,'12:15');
let bad=arr(c.HS);bad.lists.Medicine[0].medLogs[day]['1'].status='skipped';assert.throws(()=>c.validState(bad));
x.status='archived';x.medInactive=[{start:day,end:''}];assert(c.hsave());
assert.equal(c.medHistoryRows(7,'daily').length,2);assert.equal(c.medEntries(day).filter(r=>r.id==='daily').length,0);
assert(c.medReportLines(true).some(r=>r.text.includes('scheduled')));assert(c.medReportLines(false).some(r=>r.text.includes('Take as prescribed')));
let sixPlan={...hours,every:6,anchor:'20:00',start:'2026-12-22',effective:'2026-12-22',end:'2026-12-24'};
const sixMed={id:'six',name:'Six-hour',medPlans:[sixPlan]};
assert.deepEqual(arr(c.medSlotsForDate(sixPlan,'2026-12-22').map(s=>s.time)),['20:00']);
assert.deepEqual(arr(c.medSlotsForDate(sixPlan,'2026-12-23').map(s=>s.time)),['02:00','08:00','14:00','20:00']);
assert.equal(c.medNextDay(sixMed,'2026-12-22').day,'2026-12-23');assert.equal(c.medNextDay(sixMed,'2026-12-23').day,'2026-12-24');assert.equal(c.medNextDay(sixMed,'2026-12-24'),null);
console.log('PASS: precise fixed intervals, multiple amounts, legacy log time, taken/skipped/missed, actual time, PRN, backup, archive and report.')
