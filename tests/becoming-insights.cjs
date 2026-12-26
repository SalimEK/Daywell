const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('becoming/core.js','utf8');
const date=d=>new Date(d+'T12:00:00Z'),dk=d=>d.toISOString().slice(0,10);
const context=vm.createContext({document:{addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return []}},HS:{becoming:{disabled:[],records:{},journeys:[],habitLinks:{},credits:{},suppressed:{}},reviews:{},habits:[],log:{},lists:{'To-do':[]}},esc:v=>String(v??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),pd:date,dk,addD:(d,n)=>new Date(+d+n*86400000),mw:d=>d,render(){},renderAtTop(){},privacyHidden:false,view:'Becoming'});
vm.runInContext(s,context);
vm.runInContext(fs.readFileSync('becoming/journal.js','utf8'),context);
vm.runInContext("bNow=()=> '2026-12-22'; B_KEYS.forEach(k=>BECOMING_MODULES[k]={title:k});",context);
const run=code=>vm.runInContext(code,context);
assert.equal(run('biDailyAverage([],(r)=>r.nutrients?.kcal,true).value'),null);
assert.equal(run('biFmt(null)'), '—');
assert.equal(run("biDailyAverage([{date:'2026-12-22',nutrients:{kcal:100}},{date:'2026-12-22',nutrients:{}}],r=>r.nutrients.kcal,true).value"),null);
assert.equal(run("biDailyAverage([{date:'2026-12-22',nutrients:{kcal:100}},{date:'2026-12-19',nutrients:{kcal:200}}],r=>r.nutrients.kcal,true).value"),150);
assert.equal(run('biFitnessWeight([{sets:[{reps:10,weight:20},{reps:5,weight:""}]}])'),200);
assert.equal(run('biAccuracy([{score:2,total:5},{score:10,total:10},{minutes:20}])'),80);
assert.equal(run("biSelect('nutrition',{kind:'food'})"),false);
assert.equal(run("biSelect('fitness',{kind:'plan'})"),false);
assert.equal(run("biSelect('development',{kind:'wisdom'})"),true);
for(const period of [7,30,90,365]) {
  run('bInsightPeriod='+period);
  const html=run('bInsights()');
  assert(!html.includes('NaN'));assert(!html.includes('Infinity'));
  assert(html.includes('Not enough logged data'));
  assert(html.includes('Goals &amp; Journeys'));
  assert(html.includes('data-baction="insight-open"'));
}
context.HS.becoming.records={
 meditation:[{kind:'Meditation',date:'2026-12-22',minutes:5},{kind:'Breathing',date:'2026-10-22',minutes:10}],
 fitness:[{kind:'session',activity:'strength',date:'2026-12-22',minutes:30,sets:[{weight:20,reps:10}]},{kind:'plan',date:'2026-12-22'}],
 nutrition:[{kind:'intake',date:'2026-12-22',nutrients:{kcal:300,protein:20}},{kind:'water',date:'2026-12-22',ml:500},{kind:'food',date:'2026-12-22',nutrients:{kcal:999999}}],
 wellbeing:[{kind:'checkin',date:'2026-12-22',sleep:7.5,weight:80,energy:4}],
 development:[{kind:'session',activity:'Reading',date:'2026-12-22',pages:20,minutes:25},{kind:'book',date:'2026-12-22',status:'Finished'}],
 relationships:[{kind:'gratitude',date:'2026-12-22'},{kind:'session',date:'2026-12-22',minutes:20}],
 cognition:[{kind:'session',date:'2026-12-22',domain:'reasoning',score:4,total:5,minutes:3,title:'<unsafe>'}]
};
context.HS.becoming.journeys=[{id:'x',title:'Goal <x>',start:'2026-12-20',end:'2026-12-24',objectives:[{id:'y',title:'Meditate',source:'meditation',period:'total',metric:'minutes',target:10}],archived:false}];
const before=JSON.stringify(context.HS);
run('bInsightPeriod=7');
const html=run('bInsights()');assert(html.includes('300 kcal'));assert(html.includes('500 ml'));assert(html.includes('200 kg·reps'));assert(html.includes('7.5 h'));assert(html.includes('80%'));assert(html.includes('5 / 10'));assert(html.includes('Goal &lt;x&gt;'));assert(!html.includes('<unsafe>'));assert(!html.includes('999999'));assert.equal(JSON.stringify(context.HS),before);
run('bInsightPeriod=90');
assert(run('bInsights()').includes('15 min'));
assert.equal(run('biBucketDays("2025-12-23",365).slice(-1)[0].end'),'2026-12-22');
run("bPage='insights';bAction('insight-open',{dataset:{k:'fitness'}})");
assert.equal(run('bPage'),'fitness');run("bAction('b-back',{dataset:{}})");assert.equal(run('bPage'),'insights');
run("bAction('reflection',{dataset:{}})");assert.equal(run('bPage'),'journal');run("bAction('b-back',{dataset:{}})");assert.equal(run('bPage'),'insights');
run("bAction('journeys',{dataset:{}})");assert.equal(run('bPage'),'journeys');run("bAction('goal-open',{dataset:{j:'x'}})");assert.equal(run('bPage'),'journey');run("bAction('b-back',{dataset:{}})");assert.equal(run('bPage'),'journeys');run("bAction('b-back',{dataset:{}})");assert.equal(run('bPage'),'insights');
run("bAction('goal-open',{dataset:{j:'x'}})");assert.equal(run('bPage'),'journey');run("bAction('b-back',{dataset:{}})");assert.equal(run('bPage'),'insights');
console.log('PASS: periods, blank data, partial nutrient coverage, volume, weighted accuracy, catalog exclusion, escaping, journey goals, navigation');
assert.equal(run("biGoalSummary([{p:{value:20},o:{target:10}},{p:{value:0},o:{target:100}},{p:{value:0,disconnected:true},o:{target:10}}]).ratio"),.5);
assert.equal(run("biGoalSummary([{p:{value:0,disconnected:true},o:{target:10}}]).ratio"),null);
assert.equal(run("biPercent(.99999)"),'99.9%');
assert.equal(run("biPercent(null)"),'—');
assert.equal(run("biPercent(1)"),'100%');
run('bInsightPeriod=7');
let overview=run('bInsights()');
assert(overview.includes('Average active target completion · 50%'));
assert.equal((overview.match(/class="bi-ring-tile"/g)||[]).length,9);
assert(overview.includes('Goal progress · 0 / 1 reached'));
assert(overview.includes('days logged'));
assert(overview.includes('id="bi-detail-meditation"'));
console.log('PASS: nine section rings, equally weighted capped goal completion, disconnected targets excluded, empty goals N/A');
