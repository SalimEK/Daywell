'use strict';
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
function runDataSafetySuite(start) {
  var names=['To-do','Events','Medicine','Groceries','Notes'];
  function assert(condition,msg){if(!condition)throw Error(msg)}
  function same(a,b,msg){assert(JSON.stringify(a)===JSON.stringify(b),msg)}
  function allLegacy(version){return {schemaVersion:version,habits:[],todos:[],events:[],medicines:[],groceries:[],notes:[]}}
  function importFile(c,p){c.restoreBackup({text:JSON.stringify(p),size:100})}
  function defaultState(c){var state=c.freshStore();state.habits=[{...c.newDraft(),id:'fixture_habit',name:'Synthetic habit',type:'daily'}];
    state.log.fixture_habit={'2026-01-04':['x']};
    names.forEach(function(k,i){state.lists[k]=[{id:'section_'+i,name:'Synthetic '+k,done:false,date:'2026-01-04',time:'08:30',body:'Synthetic note',quantity:'2',dose:'1'}]});
    return state
  }
  var runs=0;
  function file(state){return {app:'Daywell',schemaVersion:4,data:state}}
  function cases(label,fn){fn();runs++;console.log('PASS '+label)}
  cases('valid restore round trip preserves all sections, habit logs and prior rollback',function(){
    var w=start(),s=defaultState(w.c),old=w.c.freshStore();old.cats.push('Prior fixture');assert(w.c.writeState(old,false),'seed write');
    var before=w.get('daywell_v4');importFile(w.c,file(s));same(JSON.parse(w.get('daywell_v4')),s,'restored storage value');
    same(JSON.parse(w.get('daywell_v4_pre_restore')).raw,before,'snapshot value');
    same(start(w.map).c.HS,s,'reopened store')
  });
  cases('malformed backup, unsupported version, and impossible calendar date are no-ops',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write');var b=w.get('daywell_v4');
    importFile(w.c,file({habits:[]}));importFile(w.c,{app:'Daywell',schemaVersion:9,data:s});s.lists.Events[0].date='2026-02-30';importFile(w.c,file(s));
    same(w.get('daywell_v4'),b,'primary unchanged');assert(w.confirms===0,'invalid data did not prompt');assert(w.get('daywell_v4_pre_restore')===null,'no snapshot on rejection')
  });
  cases('cancelling valid import preserves data and creates no snapshot',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write');var b=w.get('daywell_v4');
    w.allow=false;importFile(w.c,file(w.c.freshStore()));
    same(w.get('daywell_v4'),b,'primary unchanged');assert(w.confirms===1,'valid data prompted');assert(w.get('daywell_v4_pre_restore')===null,'no snapshot on cancellation')
  });
  cases('corrupt primary blocks ordinary save, but valid restore preserves raw bytes and recovers',function(){
    var raw='{"habits":',w=start(new Map([['daywell_v4',raw]]));assert(w.c.hbad,'recovery mode active');
    assert(!w.c.hsave(),'ordinary write blocked');same(w.get('daywell_v4'),raw,'raw bytes preserved');
    var s=defaultState(w.c);importFile(w.c,file(s));assert(!w.c.hbad,'recovery mode ended');
    same(JSON.parse(w.get('daywell_v4_pre_restore')).raw,raw,'rollback retained invalid raw bytes');
    same(JSON.parse(w.get('daywell_v4')),s,'restore replaced corrupt primary')
  });
  cases('ordinary quota failure rolls memory back without changing committed records',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write');var b=w.get('daywell_v4');
    w.failKey='daywell_v4';w.c.HS.habits[0].name='Uncommitted';
    assert(!w.c.hsave(),'quota failure reported');same(w.get('daywell_v4'),b,'primary unchanged');same(w.c.HS.habits[0].name,'Synthetic habit','memory restored')
  });
  cases('quota failure writing primary restores previous rollback snapshot',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write'); var b=w.get('daywell_v4');
    w.map.set('daywell_v4_pre_restore','older rollback');w.failKey='daywell_v4';importFile(w.c,file(w.c.freshStore()));
    same(w.get('daywell_v4'),b,'primary unchanged');same(w.get('daywell_v4_pre_restore'),'older rollback','rollback restored')
  });
  cases('quota failure writing rollback blocks replace entirely',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write'); var b=w.get('daywell_v4');
    w.failKey='daywell_v4_pre_restore';importFile(w.c,file(w.c.freshStore()));
    same(w.get('daywell_v4'),b,'nonrecoverable write did not replace existing data')
  });
  cases('v3 storage and import migrate dated logs and retain categories/history/original bytes',function(){
    var v3=allLegacy(3);
    v3.habits=[{id:'old3',name:'Old weekly',schedule:'Times per week',logs:['2026-01-04'],target:3}];
    v3.categories=[{name:'Fixture category'}];v3.history=[{id:'old3'}];v3.settings={lastBackup:'2026-01-02'};
    var raw=JSON.stringify(v3),w=start(new Map([['daywell_v3',raw]]));
    same(w.c.HS.log.old3['2026-01-04'],['done'],'dated history mapped');same(w.c.HS.cats,['Fixture category'],'active categories mapped');
    same(w.c.HS.legacyV3.history,v3.history,'raw historical data retained');same(w.get('daywell_v3'),raw,'legacy storage left alone');
    var w2=start();importFile(w2.c,{app:'Daywell',schemaVersion:3,data:v3});same(w2.c.HS,w.c.HS,'same semantics through file')
  });
  cases('v2 storage and import remain recoverable, without inventing completion dates',function(){
    var v2=allLegacy(2);v2.habits=[{id:'old2',name:'Old daily',schedule:'Every day',done:true},{id:'review2',name:'Incomplete schedule',schedule:'Monthly'}];
    v2.notes=[{id:'oldnote',title:'Old note',body:'Synthetic'}];
    var raw=JSON.stringify(v2),w=start(new Map([['daywell_v2',raw]]));assert(w.c.HS.legacyV2.habits[0].done,'undated Boolean preserved in original data');
    same(Object.keys(w.c.HS.log.old2),[],'no invented dates');same(w.c.HS.habits[1].status,'paused','incomplete schedule not guessed');same(w.c.HS.migrationReview,['review2'],'review explicitly flagged');same(w.c.HS.lists.Notes[0].name,'Old note','old note title preserved');same(w.get('daywell_v2'),raw,'legacy source unchanged');
    var w2=start();importFile(w2.c,{app:'Daywell',schemaVersion:2,data:v2});same(w2.c.HS,w.c.HS,'same through file')
  });
  cases('unreadable newer legacy storage is not silently replaced with an older version',function(){
    var older=allLegacy(2),w=start(new Map([['daywell_v2',JSON.stringify(older)],['daywell_v3','{invalid']]));
    assert(w.c.hbad,'recovery mode');assert(w.get('daywell_v4')===null,'no automatic fallback replacement')
  });
  cases('stale window does not clobber a newer save',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write');var stale=start(w.map);
    w.c.HS.habits[0].name='Newer window';assert(w.c.hsave(),'first write succeeds');stale.c.HS.habits[0].name='Stale window';
    assert(!stale.c.hsave(),'stale write refused');same(JSON.parse(w.get('daywell_v4')).habits[0].name,'Newer window','newer revision survived')
  });
  cases('backup reminders change at 7 and 14 days without treating export as verification',function(){
    var w=start(),s=defaultState(w.c);assert(w.c.writeState(s,false),'seed write');w.c.exportBackup();
    assert(w.get('daywell_v4_backup_copy')===null,'export did not claim file was saved');assert(w.downloads===1,'download started');w.c.confirmBackupCopy();
    assert(w.get('daywell_v4_backup_copy'),'explicit verified-copy date saved');
    var ago=function(n){return new Date(Date.now()-n*864e5).toISOString()};
    w.map.set('daywell_v4_backup_copy',ago(6.99));assert(!w.c.backupStatus().warning,'no early warning');
    w.map.set('daywell_v4_backup_copy',ago(7));assert(w.c.backupStatus().warning.includes('7 days'),'7 day');
    w.map.set('daywell_v4_backup_copy',ago(14));assert(w.c.backupStatus().warning.includes('overdue'),'14 day')
  });
  return runs
}
function makeFixture(map,runScript){
  var w={map:map||new Map(),alerts:[],confirms:0,allow:true,failKey:null,downloads:0};
  var page={innerHTML:'',className:'',insertAdjacentHTML(){}};
  w.get=function(k){return w.map.has(k)?w.map.get(k):null};
  var c={console,navigator:{},
    localStorage:{getItem:w.get,setItem:function(k,v){if(k===w.failKey)throw Error('QuotaExceededError');w.map.set(k,''+v)},removeItem:function(k){w.map.delete(k)}},
    document:{addEventListener(){},getElementById(){return page},querySelectorAll(){return []},body:{appendChild(){}},createElement(){return {click(){w.downloads++},remove(){}}}},
    window:{scrollTo(){}},alert:function(v){w.alerts.push(String(v))},confirm:function(){w.confirms++;return w.allow},
    FileReader:class {readAsText(f){this.result=f.text;this.onload()}},
    Blob:class {},URL:{createObjectURL(){return 'dummy:fixture'},revokeObjectURL(){}},setTimeout(){}
  };
  runScript(c);w.c=c;return w
}
const script=new vm.Script(app,{filename:'app.js'});
const total=runDataSafetySuite(map=>makeFixture(map,c=>script.runInNewContext(c,{timeout:5000})));
console.log(total+' data safety cases passed.');
