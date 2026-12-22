/* Becoming · Exercise & Fitness. All records belong to the local Becoming store. */
(function(){
  'use strict';
  var MOD='fitness';
  var TYPES={strength:'Strength training',cardio:'Cardio',mobility:'Mobility',recovery:'Rest & recovery',sport:'Sport / other activity'};
  var LIBRARY=[
    ['Chest','Bench press','Incline dumbbell press','Push-up','Cable fly'],
    ['Back','Pull-up','Lat pulldown','Barbell row','Seated cable row'],
    ['Shoulders','Overhead press','Lateral raise','Face pull'],
    ['Arms','Biceps curl','Hammer curl','Triceps pushdown','Triceps extension'],
    ['Legs','Squat','Leg press','Romanian deadlift','Lunge','Leg curl','Calf raise'],
    ['Core','Plank','Crunch','Dead bug','Pallof press'],
    ['Cardio','Walking','Running','Cycling','Swimming','Rowing','Elliptical'],
    ['Mobility','Stretching','Yoga','Dynamic warm-up']
  ];
  var TEMPLATES={
    push:['Push',['Bench press','Incline dumbbell press','Overhead press','Lateral raise','Triceps pushdown']],
    pull:['Pull',['Lat pulldown','Barbell row','Face pull','Biceps curl']],
    legs:['Legs',['Squat','Romanian deadlift','Leg press','Leg curl','Calf raise']]
  };
  var DEFAULT_ROW={exercise:'',sets:3,reps:10,weight:''};
  function esc(B,x){return B.escape(String(x==null?'':x))}
  function id(B,x){return ' data-fid="'+esc(B,x)+'"'}
  function btn(B,label,a,attrs){return B.button(label,a,attrs||'')}
  function primary(B,label,a){return '<button type="button" class="b-btn b-primary" data-baction="'+esc(B,a)+'">'+esc(B,label)+'</button>'}
  function row(B,left,right){return '<div class="b-row"><div>'+left+'</div>'+(right?'<div>'+right+'</div>':'')+'</div>'}
  function card(B,title,html){return B.card(title,html)}
  function field(B,label,key,type,v,attrs){return B.field(label,'fit-'+key,type,v==null?'':v,attrs||'')}
  function val(B,key){return String(B.value('fit-'+key)??'').trim()}
  function txt(B,label,key,v,max){return field(B,label,key,'text',v,'maxlength="'+(max||120)+'"')}
  function num(B,label,key,v,min,max,step){return field(B,label,key,'number',v,'min="'+min+'" max="'+max+'" step="'+(step||1)+'" inputmode="'+(step===1?'numeric':'decimal')+'"')}
  function textarea(B,label,key,v){return '<label for="fit-'+key+'">'+esc(B,label)+'</label><textarea id="fit-'+key+'" rows="3" maxlength="1200">'+esc(B,v)+'</textarea>'}
  function select(B,label,key,choices,current){return '<label for="fit-'+key+'">'+esc(B,label)+'</label><select id="fit-'+key+'">'+Object.entries(choices).map(function(kv){return '<option value="'+esc(B,kv[0])+'"'+(kv[0]===current?' selected':'')+'>'+esc(B,kv[1])+'</option>'}).join('')+'</select>'}
  function find(B,rid){return B.records().find(function(r){return r.id===rid})}
  function records(B,kind){return B.records().filter(function(r){return r.kind===kind})}
  function sessions(B){return B.records().filter(function(r){return r.kind==='session'||r.kind==='recovery'}).slice().sort(function(a,b){return b.date.localeCompare(a.date)||String(b.created||'').localeCompare(String(a.created||''))})}
  function localDate(day,offset){var a=day.split('-').map(Number),d=new Date(a[0],a[1]-1,a[2]+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  function validDate(day){return /^\d{4}-\d{2}-\d{2}$/.test(day)&&localDate(day,0)===day}
  function valnum(x,min,max,int){if(x==='')return null;var n=Number(x);return Number.isFinite(n)&&n>=min&&n<=max&&(!int||Number.isInteger(n))?n:null}
  function copy(x){return JSON.parse(JSON.stringify(x))}
  function fmt(n){return Number(n||0).toLocaleString('en-GB',{maximumFractionDigits:1})}
  function niceDate(s){var a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2]).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
  function dateRange(B,days){var start=localDate(B.today(),-(days-1)),end=B.today();return sessions(B).filter(function(s){return s.date>=start&&s.date<=end})}
  function activeSessions(rs){return rs.filter(function(s){return s.activity!=='recovery'})}
  function totalMinutes(rs){return rs.reduce(function(sum,x){return sum+(Number(x.minutes)||0)},0)}
  function volume(s){return (s.sets||[]).reduce(function(sum,x){return sum+(Number(x.reps)||0)*(Number(x.weight)||0)},0)}
  function libraryEntries(B){var out=[];LIBRARY.forEach(function(g){g.slice(1).forEach(function(name){out.push({title:name,group:g[0]})})});return out.concat(records(B,'exercise'))}
  function go(B,page){stopTimerUI();B.state.page=page;B.state.draft=null;B.refresh()}
  function nav(B,page){
    return '<div class="b-actions">'+btn(B,'Overview','fit-home',(page==='home'?' aria-current="page"':''))+btn(B,'Plans','fit-plans',(page==='plans'?' aria-current="page"':''))+btn(B,'Exercise library','fit-library',(page==='library'?' aria-current="page"':''))+btn(B,'History','fit-history',(page==='history'?' aria-current="page"':''))+'</div>'
  }
  function stat(B,label,value){return '<div class="b-card"><small>'+esc(B,label)+'</small><p><strong>'+esc(B,value)+'</strong></p></div>'}
  function home(B){
    var week=dateRange(B,7),month=dateRange(B,30),last=sessions(B)[0];
    return card(B,'Your movement', '<p>Build strength, move regularly and make space for recovery. Log what you actually did, not what you planned.</p><div class="b-grid">'+stat(B,'Active sessions · 7 days',activeSessions(week).length)+stat(B,'Activity minutes · 7 days',totalMinutes(activeSessions(week)))+stat(B,'Rest records · 7 days',week.filter(function(x){return x.activity==='recovery'}).length)+stat(B,'Active sessions · 30 days',activeSessions(month).length)+'</div><div class="b-actions">'+primary(B,'Start workout','fit-new-workout')+btn(B,'Log an activity','fit-new-activity')+btn(B,'Record recovery','fit-new-rest')+'</div>')+
      (last?card(B,'Latest session',row(B,'<strong>'+esc(B,last.title)+'</strong><p class="b-muted">'+esc(B,niceDate(last.date))+' · '+esc(B,TYPES[last.activity]||last.activity)+' · '+fmt(last.minutes)+' min</p>',btn(B,'View / edit','fit-edit-session',id(B,last.id)))):'')+trend(B)+nav(B,'home')
  }
  function trend(B){
    var rs=sessions(B),end=B.today(),weeks=[];
    for(var i=3;i>=0;i--){var finish=localDate(end,-i*7),begin=localDate(finish,-6),list=activeSessions(rs.filter(function(s){return s.date>=begin&&s.date<=finish}));weeks.push({begin:begin,finish:finish,minutes:totalMinutes(list),count:list.length})}
    var mx=Math.max(1,...weeks.map(function(w){return w.minutes}));
    return card(B,'Activity · last 4 weeks','<p class="b-muted">Seven-day periods ending today, based on your logged active sessions.</p>'+weeks.map(function(w){
      return '<div class="b-row"><span>'+esc(B,niceDate(w.begin).replace(/ \d{4}$/,''))+' – '+esc(B,niceDate(w.finish).replace(/ \d{4}$/,''))+'</span><strong>'+fmt(w.minutes)+' min · '+w.count+'</strong></div><progress value="'+w.minutes+'" max="'+mx+'" aria-label="'+esc(B,fmt(w.minutes)+' minutes')+'" style="width:100%;accent-color:var(--b-accent,#4c9480)"></progress>'
    }).join(''))
  }
  function plans(B){
    var ps=records(B,'plan');
    return card(B,'Workout plans','<p class="b-muted">Save routines and start a workout without re-entering every exercise.</p><div class="b-actions">'+primary(B,'New plan','fit-new-plan')+'</div>'+
      (ps.length?ps.map(function(p){return '<div class="b-card"><strong>'+esc(B,p.title)+'</strong><p class="b-muted">'+(p.rows||[]).length+' exercises · '+(p.rows||[]).reduce(function(n,r){return n+r.sets},0)+' sets planned</p><p>'+esc(B,(p.rows||[]).map(function(r){return r.exercise}).join(' · '))+'</p><div class="b-actions">'+primaryWithId(B,'Start','fit-start-plan',p.id)+btn(B,'Edit','fit-edit-plan',id(B,p.id))+btn(B,'Delete','fit-remove',id(B,p.id))+'</div></div>'}).join(''):'<p>No saved plans yet.</p>'))+
      card(B,'Start with a template','<p>Choose a Push, Pull or Legs routine. Adjust the exercises, sets and loads to suit you before saving.</p><div class="b-actions">'+Object.entries(TEMPLATES).map(function(kv){return btn(B,kv[1][0],'fit-template',id(B,kv[0]))}).join('')+'</div>')+nav(B,'plans')
  }
  function primaryWithId(B,label,a,rid){return '<button type="button" class="b-btn b-primary" data-baction="'+esc(B,a)+'"'+id(B,rid)+'>'+esc(B,label)+'</button>'}
  function startPlan(B,p){
    var sets=[];(p.rows||[]).forEach(function(r){for(var j=0;j<r.sets&&sets.length<200;j++)sets.push({exercise:r.exercise,reps:r.reps,weight:r.weight??''})});
    B.state.page='session';B.state.draft={kind:'session',activity:'strength',title:p.title,date:B.today(),minutes:'',distance:'',notes:'',sets:sets,planId:p.id,startedAt:Date.now()};B.refresh()
  }
  function newPlan(B,t){
    B.state.page='plan';B.state.draft={kind:'plan',title:t?t[0]:'',date:B.today(),defaultMinutes:'',notes:'',rows:t?t[1].map(function(e){return Object.assign({},DEFAULT_ROW,{exercise:e})}):[copy(DEFAULT_ROW)]};B.refresh()
  }
  function newSession(B,type){
    var strength=type==='strength';
    B.state.page='session';B.state.draft={kind:'session',activity:type,title:type==='recovery'?'Rest day':strength?'Workout':'',date:B.today(),minutes:type==='recovery'?0:'',distance:'',notes:'',sets:strength?[{exercise:'',reps:'',weight:''}]:[],startedAt:strength?Date.now():null};B.refresh()
  }
  function formBack(B){return '<div class="b-actions">'+btn(B,'‹ Back','fit-cancel')+'</div>'}
  function planEditor(B,d){
    return formBack(B)+card(B,d.id?'Edit workout plan':'New workout plan',txt(B,'Plan name','title',d.title)+num(B,'Typical duration (min)','defaultMinutes',d.defaultMinutes,1,1440,1)+textarea(B,'Plan notes','notes',d.notes)+
      '<h3>Exercises</h3><p class="b-muted">Planned sets, repetitions and weight (kg). Leave weight blank for bodyweight, or when not decided.</p>'+
      d.rows.map(function(r,i){return '<div class="b-card"><div class="b-row"><strong>Exercise '+(i+1)+'</strong>'+btn(B,'Remove','fit-remove-row',id(B,i))+'</div>'+txt(B,'Exercise','name-'+i,r.exercise,100)+'<div class="b-grid">'+num(B,'Sets','sets-'+i,r.sets,1,50,1)+num(B,'Reps / set','reps-'+i,r.reps,1,1000,1)+num(B,'Weight (kg)','weight-'+i,r.weight,0,2000,0.25)+'</div></div>'}).join('')+
      '<div class="b-actions">'+btn(B,'+ Add exercise','fit-add-row')+'</div>'+picker(B)+'<div class="b-actions">'+primary(B,'Save plan','fit-save-plan')+'</div>')
  }
  function sessionEditor(B,d){
    var strength=d.activity==='strength',recovery=d.activity==='recovery';
    return formBack(B)+card(B,d.id?'Edit activity':'Log activity',txt(B,'Activity name','title',d.title)+select(B,'Activity type','type',TYPES,d.activity)+
      field(B,'Date','date','date',d.date,'max="'+B.today()+'"')+num(B,'Duration (minutes)','minutes',d.minutes,0,1440,1)+
      (d.startedAt&&!d.id?btn(B,'Use elapsed time','fit-elapsed'):'')+
      (d.activity==='cardio'?num(B,'Distance (km)','distance',d.distance,0,2000,0.01):'')+
      (recovery?'<p class="b-muted">Record intentional rest. Duration can be zero.</p>':'')+textarea(B,'Notes','notes',d.notes))+
      (strength?card(B,'Workout sets','<p class="b-muted">Specify each completed set, including actual repetitions and weight. Leave weight blank for bodyweight.</p>'+
        d.sets.map(function(r,i){return '<div class="b-card"><div class="b-row"><strong>Set '+(i+1)+'</strong>'+btn(B,'Remove','fit-remove-row',id(B,i))+'</div>'+txt(B,'Exercise','name-'+i,r.exercise,100)+previousSet(B,r.exercise,d.id)+'<div class="b-grid">'+num(B,'Reps','reps-'+i,r.reps,1,1000,1)+num(B,'Weight (kg)','weight-'+i,r.weight,0,2000,0.25)+'</div></div>'}).join('')+
        '<div class="b-actions">'+btn(B,'+ Add set','fit-add-row')+'</div>'+picker(B)+timer(B)):'')+
      card(B,'Finish','<div class="b-actions">'+primary(B,'Save activity','fit-save-session')+'</div><p class="b-muted">Saving creates one session in your history.</p>')
  }
  function picker(B){
    return '<details><summary>Choose from exercise library</summary>'+libraryEntries(B).map(function(e){return btn(B,e.title,'fit-pick',id(B,e.title))}).join(' ')+'</details>'
  }
  function library(B){
    var built=LIBRARY.map(function(g){return '<details><summary>'+esc(B,g[0])+'</summary><p>'+esc(B,g.slice(1).join(' · '))+'</p></details>'}).join('');
    return card(B,'My exercises','<p class="b-muted">Create your own exercise records. They can be chosen when building a plan or recording a workout.</p>'+primary(B,'Add custom exercise','fit-new-exercise')+
      records(B,'exercise').map(function(e){return '<div class="b-card"><strong>'+esc(B,e.title)+'</strong><p class="b-muted">'+esc(B,e.group||'Custom')+' · '+esc(B,e.equipment||'Any equipment')+'</p>'+(e.notes?'<p>'+esc(B,e.notes)+'</p>':'')+'<div class="b-actions">'+btn(B,'Edit','fit-edit-exercise',id(B,e.id))+btn(B,'Delete','fit-remove',id(B,e.id))+'</div></div>'}).join(''))+card(B,'Built-in exercises',built)+nav(B,'library')
  }
  function previousSet(B,name,excludeId){
    var key=String(name||'').trim().toLocaleLowerCase();if(!key)return '';
    var history=sessions(B).find(function(s){return s.id!==excludeId&&s.activity==='strength'&&(s.sets||[]).some(function(r){return r.exercise.trim().toLocaleLowerCase()===key})});
    if(!history)return '';
    var sets=history.sets.filter(function(r){return r.exercise.trim().toLocaleLowerCase()===key});
    var summary=sets.slice(0,8).map(function(r){return r.reps+' reps'+(r.weight!==''&&r.weight!=null?' @ '+fmt(r.weight)+' kg':'')}).join(' · ')+(sets.length>8?' · …':'');
    return '<p class="b-muted">Last logged '+esc(B,niceDate(history.date))+': '+esc(B,summary)+'</p>'
  }
  function exerciseEditor(B,d){return formBack(B)+card(B,d.id?'Edit custom exercise':'Add custom exercise',txt(B,'Exercise name','title',d.title,100)+txt(B,'Movement or muscle group','group',d.group,80)+txt(B,'Equipment','equipment',d.equipment,80)+textarea(B,'Notes','notes',d.notes)+primary(B,'Save exercise','fit-save-exercise'))}
  function personalRecords(B){
    var best=new Map();
    sessions(B).filter(function(s){return s.activity==='strength'}).forEach(function(s){(s.sets||[]).forEach(function(r){
      var k=r.exercise.trim().toLocaleLowerCase(),entry=best.get(k)||{name:r.exercise,weight:null,reps:0,day:s.date};
      if(r.weight!==''&&r.weight!=null&&(entry.weight===null||Number(r.weight)>entry.weight)){entry.weight=Number(r.weight);entry.weightDay=s.date}
      if(r.reps>entry.reps){entry.reps=r.reps;entry.repsDay=s.date}
      best.set(k,entry)
    })});
    var list=Array.from(best.values()).sort(function(a,b){return a.name.localeCompare(b.name)});
    return card(B,'Personal bests',list.length?'<p class="b-muted">Best single-set weight and repetitions are separate measures; they may come from different sessions.</p>'+list.map(function(r){return '<div class="b-row"><div><strong>'+esc(B,r.name)+'</strong><p class="b-muted">Most reps: '+r.reps+' · '+esc(B,niceDate(r.repsDay))+'</p>'+(r.weight!==null?'<small>Heaviest: '+fmt(r.weight)+' kg · '+esc(B,niceDate(r.weightDay))+'</small>':'')+'</div></div>'}).join(''):'<p class="b-muted">Log your first strength session to see personal bests.</p>')
  }
  function history(B){
    var list=sessions(B);
    return card(B,'Activity history',list.length?list.map(function(s){
      return '<div class="b-card"><strong>'+esc(B,s.title)+'</strong><p class="b-muted">'+esc(B,niceDate(s.date))+' · '+esc(B,TYPES[s.activity]||s.activity)+' · '+fmt(s.minutes)+' min'+(s.distance!=null&&s.distance!==''?' · '+fmt(s.distance)+' km':'')+'</p>'+
        (s.sets&&s.sets.length?'<details><summary>'+s.sets.length+' sets · '+fmt(volume(s))+' kg × reps logged</summary><ul>'+s.sets.map(function(r){return '<li>'+esc(B,r.exercise)+' · '+r.reps+' reps'+(r.weight!==''&&r.weight!=null?' · '+fmt(r.weight)+' kg':'')+'</li>'}).join('')+'</ul></details>':'')+
        (s.notes?'<p>'+esc(B,s.notes)+'</p>':'')+'<div class="b-actions">'+btn(B,'Edit','fit-edit-session',id(B,s.id))+btn(B,'Delete','fit-remove',id(B,s.id))+'</div></div>'
    }).join(''):'<p>No activities logged yet.</p>')+personalRecords(B)+trend(B)+nav(B,'history')
  }
  var tickHandle=null;
  function stopTimerUI(){if(tickHandle!==null){clearInterval(tickHandle);tickHandle=null}}
  function timeText(seconds){return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
  function timer(B){
    var t=B.state.draft.rest||{seconds:90,deadline:0,remaining:90},left=t.deadline?Math.max(0,Math.ceil((t.deadline-Date.now())/1000)):t.remaining;
    return '<div class="b-card"><h3>Rest timer</h3><p id="fit-rest-clock" aria-live="off" style="font-size:clamp(2rem,6vw,3rem);font-variant-numeric:tabular-nums;text-align:center">'+timeText(left)+'</p>'+
      num(B,'Rest interval (seconds)','restSeconds',t.seconds,10,900,1)+'<div class="b-actions">'+btn(B,t.deadline&&left>0?'Pause':'Start / resume',t.deadline&&left>0?'fit-rest-pause':'fit-rest-start')+btn(B,'Restart','fit-rest-restart')+btn(B,'Reset','fit-rest-reset')+'</div><p id="fit-rest-status" aria-live="polite" class="b-muted">'+(left===0?'Rest finished.':t.deadline?'Counting down…':'Ready')+'</p><small>Works here while Praxis is open. No background alarm is promised.</small></div>'
  }
  function attachTimer(B){
    stopTimerUI();
    var t=B.state.draft&&B.state.draft.rest;
    if(!t||!t.deadline)return;
    var update=function(){
      var node=document.getElementById('fit-rest-clock');
      if(!node||B.state.page!=='session'||!B.state.draft||B.state.draft.rest!==t){stopTimerUI();return}
      var seconds=Math.max(0,Math.ceil((t.deadline-Date.now())/1000));node.textContent=timeText(seconds);
      if(seconds===0){t.deadline=0;t.remaining=0;var status=document.getElementById('fit-rest-status');if(status)status.textContent='Rest finished.';stopTimerUI()}
    };
    tickHandle=setInterval(update,250);update()
  }
  function capture(B){
    var d=B.state.draft;
    if(!d)return;
    d.title=val(B,'title');d.notes=val(B,'notes');
    if(d.kind==='plan'){
      d.defaultMinutes=val(B,'defaultMinutes');
      d.rows.forEach(function(r,i){r.exercise=val(B,'name-'+i);r.sets=val(B,'sets-'+i);r.reps=val(B,'reps-'+i);r.weight=val(B,'weight-'+i)})
    }else if(d.kind==='session'){
      d.date=val(B,'date');d.minutes=val(B,'minutes');
      if(d.activity==='cardio')d.distance=val(B,'distance');
      if(d.activity==='strength')d.sets.forEach(function(r,i){r.exercise=val(B,'name-'+i);r.reps=val(B,'reps-'+i);r.weight=val(B,'weight-'+i)});
    }else if(d.kind==='exercise'){d.group=val(B,'group');d.equipment=val(B,'equipment')}
  }
  function save(B,page,r){
    var previous=B.state.page,draft=B.state.draft;B.state.page=page;B.state.draft=null;stopTimerUI();
    if(!B.save(r)){B.state.page=previous;B.state.draft=draft;B.refresh();B.notice('Unable to save. Your draft is still here.')}
  }
  function normalizeRows(B,rows,plan){
    if(!rows.length||rows.length>200){B.notice('Add between 1 and 200 exercises or sets.');return null}
    var out=[];
    for(var i=0;i<rows.length;i++){
      var r=rows[i],weight=r.weight===''?'':valnum(r.weight,0,2000,false),reps=valnum(r.reps,1,1000,true),n=plan?valnum(r.sets,1,50,true):1;
      if(!r.exercise||r.exercise.length>100||weight===null||reps===null||n===null){B.notice('Check exercise '+(i+1)+': name, positive whole reps'+(plan?' and sets':'')+', and a valid weight or blank.');return null}
      var item={exercise:r.exercise,reps:reps,weight:weight};if(plan)item.sets=n;out.push(item)
    }
    if(plan&&out.reduce(function(n,r){return n+r.sets},0)>200){B.notice('Limit a plan to 200 total sets.');return null}
    return out
  }
  function saveDraft(B){
    capture(B);var d=B.state.draft;if(!d.title||d.title.length>120){B.notice('Enter a name first.');return}
    if(d.kind==='plan'){
      var rows=normalizeRows(B,d.rows,true);if(!rows)return;var duration=d.defaultMinutes===''?'':valnum(d.defaultMinutes,1,1440,true);
      if(duration===null){B.notice('Use a valid duration or leave it blank.');return}
      save(B,'plans',{id:d.id,kind:'plan',title:d.title,date:d.date,notes:d.notes,defaultMinutes:duration,rows:rows})
    }else if(d.kind==='session'){
      if(val(B,'type')!==d.activity){B.notice('Choose your activity type again before saving.');return}
      if(!validDate(d.date)||d.date>B.today()){B.notice('Choose today or a past date.');return}
      var mins=valnum(d.minutes,d.activity==='recovery'?0:1,1440,true);
      if(mins===null&&d.startedAt&&!d.minutes)mins=Math.min(1440,Math.max(1,Math.round((Date.now()-d.startedAt)/60000)));
      if(mins===null){B.notice('Enter a valid duration in minutes.');return}
      var sets=d.activity==='strength'?normalizeRows(B,d.sets,false):[];
      if(!sets)return;
      var distance=d.activity==='cardio'&&d.distance!==''?valnum(d.distance,0,2000,false):'';
      if(distance===null){B.notice('Enter a valid distance or leave it blank.');return}
      var session={id:d.id,kind:d.activity==='recovery'?'recovery':'session',title:d.title,date:d.date,activity:d.activity,minutes:mins,distance:distance,sets:sets,notes:d.notes,created:d.created||new Date().toISOString()};if(d.planId&&d.activity==='strength')session.planId=d.planId;
      save(B,'history',session)
    }else if(d.kind==='exercise'){
      if(d.title.length>100){B.notice('Exercise name must be 100 characters or fewer.');return}
      if(libraryEntries(B).some(function(r){return r.id!==d.id&&r.title.trim().toLowerCase()===d.title.toLowerCase()})||LIBRARY.some(function(g){return g.slice(1).some(function(n){return n.toLowerCase()===d.title.toLowerCase()})})){B.notice('That exercise name already exists.');return}
      save(B,'library',{id:d.id,kind:'exercise',title:d.title,date:d.date,group:d.group,equipment:d.equipment,notes:d.notes})
    }
  }
  function render(B){
    var p=B.state.page||'home',d=B.state.draft;
    if(p==='plan'&&d)return planEditor(B,d);
    if(p==='session'&&d){setTimeout(function(){attachTimer(B);var input=document.getElementById('fit-type');if(input&&B.state.draft===d)input.onchange=function(){action(B,'fit-change-type',input)}},0);return sessionEditor(B,d)}
    if(p==='exercise'&&d)return exerciseEditor(B,d);
    stopTimerUI();
    if(p==='plans')return plans(B);
    if(p==='library')return library(B);
    if(p==='history')return history(B);
    return home(B)
  }
  function action(B,a,button){
    var rid=button&&button.dataset.fid,d=B.state.draft,r=rid!==undefined?find(B,rid):null;
    if(['fit-home','fit-plans','fit-library','fit-history'].includes(a))return go(B,a.slice(4));
    if(a==='fit-new-workout')return newSession(B,'strength');
    if(a==='fit-new-activity')return newSession(B,'cardio');
    if(a==='fit-new-rest')return newSession(B,'recovery');
    if(a==='fit-new-plan')return newPlan(B);
    if(a==='fit-template'&&TEMPLATES[rid])return newPlan(B,TEMPLATES[rid]);
    if(a==='fit-start-plan'&&r&&r.kind==='plan')return startPlan(B,r);
    if(a==='fit-new-exercise'){B.state.page='exercise';B.state.draft={kind:'exercise',date:B.today(),title:'',group:'',equipment:'',notes:''};B.refresh();return}
    if(['fit-edit-plan','fit-edit-session','fit-edit-exercise'].includes(a)&&r){B.state.page=r.kind==='recovery'?'session':r.kind;B.state.draft=copy(r);if(r.kind==='recovery')B.state.draft.kind='session';B.refresh();return}
    if(a==='fit-remove'&&r)return B.remove(r.id);
    if(!d)return;
    if(a==='fit-cancel'){
      capture(B);if(!confirm('Discard this unsaved draft?'))return;
      return go(B,d.kind==='plan'?'plans':d.kind==='exercise'?'library':'history')
    }
    if(['fit-save-plan','fit-save-session','fit-save-exercise'].includes(a))return saveDraft(B);
    if(['fit-add-row','fit-remove-row','fit-pick'].includes(a)){
      capture(B);var list=d.kind==='plan'?d.rows:d.sets;if(!list)return;
      if(a==='fit-remove-row'){var i=Number(rid);if(Number.isInteger(i)&&i>=0&&i<list.length)list.splice(i,1)}
      else{
        if(list.length>=200){B.notice('Maximum 200 entries.');return}
        var next=d.kind==='plan'?copy(DEFAULT_ROW):a==='fit-add-row'&&list.length?copy(list[list.length-1]):{exercise:'',reps:'',weight:''};
        if(a==='fit-pick')next.exercise=rid;
        if(a==='fit-pick'&&list.length===1&&!list[0].exercise)list[0]=Object.assign({},list[0],{exercise:rid});else list.push(next)
      }
      B.refresh();return
    }
    if(a==='fit-change-type'&&d.kind==='session'){
      var type=val(B,'type');if(!Object.prototype.hasOwnProperty.call(TYPES,type)||type===d.activity)return;
      capture(B);if(d.activity==='strength'&&type!=='strength'&&d.sets.some(function(x){return x.exercise||x.reps||x.weight})&&!confirm('Changing activity type will clear strength sets. Continue?')){var input=document.getElementById('fit-type');if(input)input.value=d.activity;return}
      d.activity=type;d.sets=type==='strength'?[{exercise:'',reps:'',weight:''}]:[];d.rest=null;d.planId=null;
      if(type==='recovery'&&!d.minutes)d.minutes=0;if(type!=='cardio')d.distance='';B.refresh();return
    }
    if(a==='fit-elapsed'&&d.startedAt){capture(B);d.minutes=Math.min(1440,Math.max(1,Math.round((Date.now()-d.startedAt)/60000)));B.refresh();return}
    if(a.startsWith('fit-rest-')){
      capture(B);var seconds=valnum(val(B,'restSeconds'),10,900,true);if(seconds===null){B.notice('Choose a rest interval of 10–900 seconds.');return}
      var t=d.rest||{seconds:seconds,deadline:0,remaining:seconds},left=t.deadline?Math.max(0,Math.ceil((t.deadline-Date.now())/1000)):t.remaining;
      if(a==='fit-rest-pause'){t.deadline=0;t.remaining=left}
      else if(a==='fit-rest-reset'){t.deadline=0;t.remaining=seconds}
      else if(a==='fit-rest-restart'||a==='fit-rest-start'){if(a==='fit-rest-restart'||seconds!==t.seconds||!left)left=seconds;t.deadline=Date.now()+left*1000;t.remaining=left}
      t.seconds=seconds;d.rest=t;B.refresh()
    }
  }
  function validateRecord(r){
    var str=function(v,max){return typeof v==='string'&&v.length<=max},n=function(v,min,max,int){return typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max&&(!int||Number.isInteger(v))};
    if(!r||!str(r.title,120)||!r.title.trim()||!validDate(r.date)||!str(r.notes??'',1200))return false;
    if(r.kind==='exercise')return str(r.title,100)&&str(r.group??'',80)&&str(r.equipment??'',80);
    var isPlan=r.kind==='plan',rows=isPlan?r.rows:r.sets;
    if(!Array.isArray(rows)||rows.length>200)return false;
    if(isPlan&&(!rows.length||!(r.defaultMinutes===''||n(r.defaultMinutes,1,1440,true))))return false;
    if(!isPlan){
      if(!['session','recovery'].includes(r.kind)||!Object.prototype.hasOwnProperty.call(TYPES,r.activity)||((r.kind==='recovery')!==(r.activity==='recovery'))||!n(r.minutes,r.kind==='recovery'?0:1,1440,true)||!(r.distance===''||n(r.distance,0,2000,false)))return false;
      if(r.activity==='strength'?!rows.length:rows.length!==0)return false
    }
    return rows.every(function(x){return x&&str(x.exercise,100)&&x.exercise.trim()&&n(x.reps,1,1000,true)&&(x.weight===''||n(x.weight,0,2000,false))&&(!isPlan||n(x.sets,1,50,true))})&&(!isPlan||rows.reduce(function(sum,r){return sum+r.sets},0)<=200)
  }
  BECOMING_MODULES[MOD]={title:'Exercise & Fitness',icon:'🏋',description:'Plan workouts, record activity, recover and track your progress.',render:render,action:action,validateRecord:validateRecord};
})();
