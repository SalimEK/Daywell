/* BEGIN GENERATED BECOMING MODULES: edit becoming/*.js, then run node scripts/bundle-becoming.cjs */
/* Becoming: module registry and integrated personal-growth dashboard.
   Loaded before app.js; all persisted records live in the existing Praxis store. */
var BECOMING_MODULES=Object.create(null);
var B_KEYS=['meditation','fitness','nutrition','wellbeing','development','relationships','cognition'];
var bPage='dashboard',bStates=Object.create(null),bMessage='',bJourneyId='',bInsightPeriod=7;
function bEmpty(){return {version:1,disabled:[],records:{},journeys:[],habitLinks:{},credits:{},suppressed:{}}}
function bData(){return HS.becoming||bEmpty()}
function bCopy(){return JSON.parse(JSON.stringify(bData()))}
function bNow(){return dk(new Date())}
function bModuleName(k){return BECOMING_MODULES[k]?.title||k}
function bRecords(k){return bData().records[k]||[]}
function bSessions(k){return bRecords(k).filter(bIsActivity)}
function bIsActivity(r){return ['session','checkin','intake','meal','water','practice','entry','reflection','gratitude','kindness','experience','reading','learning','activity','workout','cardio','Meditation','Breathing','Stoic reflection','Buddhist-inspired'].includes(r.kind)}
function bButton(label,action,extra=''){var cls='b-btn';extra=extra.replace(/class="([^"]*)"/g,(_,v)=>{cls+=' '+v;return ''});return '<button type="button" class="'+esc(cls)+'" data-baction="'+esc(action)+'" '+extra+'>'+esc(label)+'</button>'}
function bCard(title,html){return '<section class="b-card"><h2>'+esc(title)+'</h2>'+html+'</section>'}
function bField(label,id,type,value,attrs=''){return '<label for="'+esc(id)+'">'+esc(label)+'</label><input id="'+esc(id)+'" type="'+esc(type)+'" value="'+esc(value??'')+'" '+attrs+'>'}
function bValue(id){return document.getElementById(id)?.value||''}
function bNotice(text){bMessage=String(text);var el=document.querySelector('.b-status');if(el)el.textContent=bMessage}
function bRefresh(){render()}
function bLeave(){if(bPage==='reflection'&&typeof leaveReview==='function'&&!leaveReview())return false;var m=BECOMING_MODULES[bPage];if(m?.leave)m.leave(bAPI(bPage));return true}
function bGo(page){if(!bLeave())return;bPage=page;bMessage='';renderAtTop()}
function bReset(){updateLiveDate();bPage='dashboard';bMessage='';bJourneyId=''}
function bWrite(data,log){var next=Object.assign({},HS,{becoming:data});if(log)next.log=log;if(!writeState(next,false)){bNotice(storageIssue||'Could not save.');return false}return true}
function bEligible(h,day){if(!h||h.status!=='active'||day>bNow()||!validDay(day)||!['daily','weekly','weekdays'].includes(h.type)||h.slots?.length>1)return false;return due(h,pd(day))}
function bReconcileCredit(data,logs,k,old,record){
  // Only a new, explicitly linked completed session may check a habit.
  // Multiple sessions on one day share one credit; never overwrite manual/skip/undo.
  if(old?.habitCredit){
    var key=old.habitCredit,credit=data.credits[key];
    if(credit){
      credit.sources=credit.sources.filter(s=>s!==old.id);
      if(!credit.sources.length){
        var l=logs[credit.habitId]?.[credit.day];
        if(l&&l.length===1&&l[0]==='x')delete logs[credit.habitId][credit.day];
        delete data.credits[key];
      }
    }
  }
  if(!record||!(record.kind==='session'||k==='meditation'&&bIsActivity(record)))return;
  var hid=data.habitLinks[k],h=HS.habits.find(h=>h.id===hid);
  if(!hid||!h||h.status!=='active'||record.date>bNow())return;
  var key=hid+'|'+record.date,credit=data.credits[key];if(data.suppressed?.[key])return;
  if(credit){credit.sources=Array.from(new Set(credit.sources.concat(record.id)));record.habitCredit=key;return}
  if(!bEligible(h,record.date)||old&&old.date===record.date)return;
  var prior=logs[hid]?.[record.date];if(prior?.length)return;
  logs[hid]=logs[hid]||{};logs[hid][record.date]=['x'];data.credits[key]={habitId:hid,day:record.date,sources:[record.id]};record.habitCredit=key;
}
function bSave(k,record){
  var data=bCopy(),list=data.records[k]||[],r;
  try{r=JSON.parse(JSON.stringify(record))}catch(e){bNotice('Invalid record.');return false}
  r.id=r.id||uid();r.date=r.date||bNow();
  var old=list.find(x=>x.id===r.id),logs=JSON.parse(JSON.stringify(HS.log));
  if(old?.habitCredit&&old.date===r.date&&(old.kind===r.kind||k==='meditation')&&data.credits[old.habitCredit]){r.habitCredit=old.habitCredit}
  else {delete r.habitCredit;bReconcileCredit(data,logs,k,old,r)}
  data.records[k]=old?list.map(x=>x.id===r.id?r:x):list.concat(r);
  if(!bWrite(data,logs))return false;bMessage='Saved on this device.';render();return true;
}
function bRemove(k,id){
  var data=bCopy(),list=data.records[k]||[],old=list.find(x=>x.id===id);if(!old)return false;
  if(!confirm('Delete this entry from your Becoming history?'))return false;
  var logs=JSON.parse(JSON.stringify(HS.log));bReconcileCredit(data,logs,k,old,null);
  data.records[k]=list.filter(x=>x.id!==id);if(!bWrite(data,logs))return false;bMessage='Entry deleted.';render();return true;
}
function bForgetCredit(h,day){
  // Manual habit decisions override earlier automatic session credits permanently.
  var data=HS.becoming,key=h.id+'|'+day;if(!data?.credits?.[key])return;
  delete data.credits[key];(data.suppressed||(data.suppressed={}))[key]=true;Object.values(data.records).forEach(records=>records.forEach(r=>{if(r.habitCredit===key)delete r.habitCredit}));
}
function bAPI(k){
  return {records:()=>bRecords(k),save:r=>bSave(k,r),remove:id=>bRemove(k,id),refresh:bRefresh,
    state:bStates[k]||(bStates[k]={}),escape:esc,today:bNow,card:bCard,button:bButton,field:bField,value:bValue,notice:bNotice};
}
function bOpt(value,label,selected){return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(label)+'</option>'}
function bRange(period){return dk(addD(pd(bNow()),-(period-1)))}
function bWindow(j,o){
  var start=j.start,end=j.end,now=bNow();if(o.period==='weekly'){var week=dk(mw(pd(now))),last=dk(addD(pd(week),6));start=start>week?start:week;end=end<last?end:last}
  return [start,end<now?end:now]
}
function bObjective(j,o){
  var range=bWindow(j,o),start=range[0],end=range[1],value=0,detail='',disconnected=false;
  if(o.source==='habit'){
    var h=HS.habits.find(x=>x.id===o.link);
    if(!h){detail='Linked habit was deleted';disconnected=true}
    else {detail=h.name+(h.status==='active'?'':' · '+h.status);value=Object.entries(HS.log[h.id]||{}).filter(([d,l])=>d>=start&&d<=end&&Array.isArray(l)&&l.length&&l[0]!=='skip'&&(h.type!=='daily'||h.slots.length<2||h.slots.every(slot=>l.includes(slot)))).length}
  }else if(o.source==='task'){
    var t=HS.lists['To-do'].find(x=>x.id===o.link);
    if(!t){detail='Linked task was deleted';disconnected=true}
    else{detail=t.name;if(t.taskRepeat)value=Object.entries(t.taskCompletions||{}).filter(([d,actual])=>(actual||d)>=start&&(actual||d)<=end).length;else {var d=t.completedOn||t.date;value=t.done&&d&&d>=start&&d<=end?1:0}}
  }else if(o.source==='manual'){value=o.done?1:0;detail='Milestone'}
  else {
    var rows=bSessions(o.source).filter(r=>r.date>=start&&r.date<=end);
    value=o.metric==='minutes'?rows.reduce((n,r)=>n+(Number.isFinite(+r.minutes)?Math.max(0,+r.minutes):0),0):o.metric==='days'?new Set(rows.map(r=>r.date)).size:rows.length;
    detail=bModuleName(o.source)+(bData().disabled.includes(o.source)?' · hidden':'');
  }
  return {value:Math.round(value*10)/10,detail,disconnected};
}
function bJourneyCard(j,compact){
  var objs=j.objectives||[],reached=objs.filter(o=>bObjective(j,o).value>=o.target).length;
  return '<article class="b-journey"><div class="b-row"><div><h3>'+esc(j.title)+'</h3><p class="b-muted">'+esc(j.start)+' – '+esc(j.end)+(j.archived?' · Archived':'')+'</p></div><span class="b-pill">'+reached+'/'+objs.length+' targets</span></div>'+
    (compact?'':(j.why?'<p>'+esc(j.why)+'</p>':'')+objs.map(o=>{var p=bObjective(j,o);return '<div class="b-objective"><div class="b-row"><strong>'+esc(o.title)+'</strong><span>'+p.value+'/'+o.target+'</span></div><div class="b-track"><i style="width:'+Math.min(100,100*p.value/o.target)+'%"></i></div><p class="b-muted">'+esc(p.detail)+' · '+(o.period==='weekly'?'this week':'whole journey')+'</p>'+(o.source==='manual'?bButton(o.done?'Undo milestone':'Complete milestone','goal-toggle','data-j="'+esc(j.id)+'" data-o="'+esc(o.id)+'"'):'')+bButton('Edit target','goal-objective','data-j="'+esc(j.id)+'" data-o="'+esc(o.id)+'"')+'</div>'}).join(''))+
    (compact?bButton('Open journey','goal-open','data-j="'+esc(j.id)+'"'):'')+'</article>'
}
function bIcon(k){
  var paths={meditation:'<circle cx="12" cy="7" r="2.2"/><path d="M7 13c2-4 8-4 10 0M5 16c3-1 5 0 7 3 2-3 4-4 7-3M7 19h10"/>',fitness:'<path d="M2 9v6M5 6v12M8 12h8M16 6v12M19 9v6"/>',nutrition:'<path d="M12 8c-5-4-10-1-9 4 1 7 6 10 9 7 3 3 8 0 9-7 1-5-4-8-9-4zM12 8c0-3 2-5 5-5M12 7c-2-2-3-3-5-3"/>',wellbeing:'<path d="M3 12h4l2-4 3 9 2-5h7M12 21C4 17 1 11 4 7c2-3 6-3 8 0 2-3 6-3 8 0 3 4 0 10-8 14z"/>',development:'<path d="M12 5v15M12 6C8 3 4 4 3 5v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-3-1-6-1-9 1z"/>',relationships:'<path d="M12 20 4 13C-1 7 7 2 12 8c5-6 13-1 8 5z"/><path d="M7 12h2m6 0h2"/>',cognition:'<path d="M12 4c-5-4-9 1-7 5-4 4-1 9 3 9 0 4 4 4 4 1V4zm0 0c5-4 9 1 7 5 4 4 1 9-3 9 0 4-4 4-4 1M5 9c3-1 5 1 5 3m9-3c-3-1-5 1-5 3"/>',goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 21 3m-4 0h4v4"/>'};
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>'
}
function bDashboard(){
  var cfg=bData(),active=cfg.journeys.filter(j=>!j.archived),check=bRecords('wellbeing').some(r=>r.kind==='checkin'&&r.date===bNow());
  var todayCount=B_KEYS.reduce((n,k)=>n+bSessions(k).filter(r=>r.date===bNow()).length,0);
  var prompts='<div class="b-intro"><span class="b-eyebrow">LIVE DELIBERATELY</span><h2>Become who you choose to be.</h2><p>Small actions. Meaningful progress.</p></div>';
  var brief={meditation:'Calm & awareness',fitness:'Strength & movement',nutrition:'Food & hydration',wellbeing:'Sleep, energy & health',development:'Learning & wisdom',relationships:'Connection & purpose',cognition:'Reasoning, memory & focus'};
  var tiles=B_KEYS.filter(k=>!cfg.disabled.includes(k)&&BECOMING_MODULES[k]).map(k=>{var m=BECOMING_MODULES[k],n=bSessions(k).filter(x=>x.date>=bRange(7)&&x.date<=bNow()).length;return '<button type="button" class="b-tile b-tone-'+k+'" data-baction="open-'+k+'"><span class="b-icon">'+bIcon(k)+'</span><strong>'+esc(m.title)+'</strong><span>'+brief[k]+'</span><small>'+n+' '+(n===1?'activity':'activities')+' · 7 days</small></button>'}).join('')+'<button type="button" class="b-tile b-tone-goals" data-baction="journeys"><span class="b-icon">'+bIcon('goals')+'</span><strong>Goals & Journeys</strong><span>Direction & progress</span><small>'+active.length+' active</small></button>';
  return prompts+'<section class="b-card b-today"><div class="b-today-title"><h2>Today</h2><span>'+todayCount+' '+(todayCount===1?'activity':'activities')+' logged</span></div><div class="b-actions">'+(!cfg.disabled.includes('wellbeing')?bButton(check?'Review daily check-in':'Daily check-in','open-wellbeing'):'')+(!cfg.disabled.includes('meditation')?bButton('Take a quiet moment','open-meditation'):'')+'</div></section>'+
    '<h2 class="b-section-title">My Growth</h2><div class="b-grid b-growth-grid">'+tiles+'</div>'+
    '<nav class="b-dashboard-tools" aria-label="Becoming tools">'+bButton('Insights','insights')+bButton('Reflection','reflection')+bButton('Personalise','personalise')+'</nav>';
}
function bJourneyForm(j){
  var duration=j?Math.round((pd(j.end)-pd(j.start))/86400000)+1:30;
  return bCard(j?'Edit journey':'New journey',
    bField('Journey name','b-j-title','text',j?.title,'maxlength="120" placeholder="A stronger, calmer me"')+
    '<label for="b-j-why">Why does this matter?</label><textarea id="b-j-why" maxlength="1200" rows="3">'+esc(j?.why||'')+'</textarea>'+
    bField('Start date','b-j-start','date',j?.start||bNow())+bField('Duration (days)','b-j-duration','number',duration,'min="1" max="3650" step="1"')+
    '<p class="b-muted">Choose a 7, 30 or 90-day journey, or your own duration.</p><div class="b-actions">'+[7,30,90].map(n=>bButton(n+' days','duration','data-n="'+n+'"')).join('')+'</div>'+
    '<div class="b-actions">'+bButton('Save journey','journey-save','data-j="'+esc(j?.id||'')+'"')+bButton('Cancel','journeys')+'</div>');
}
function bObjectiveForm(j,o){
  var source=o?.source||'manual';
  var sources=[['manual','Personal milestone'],['habit','Existing habit'],['task','Existing To-do'],...B_KEYS.map(k=>[k,bModuleName(k)])];
  var opts=source==='habit'?HS.habits.map(h=>[h.id,h.name+' · '+h.status]):source==='task'?HS.lists['To-do'].map(t=>[t.id,t.name]):[];
  return bCard(o?'Edit target':'Add a target',
    bField('Target name','b-o-title','text',o?.title||'','maxlength="120" placeholder="Meditate 3 days a week"')+
    '<label for="b-o-source">Progress comes from</label><select id="b-o-source">'+sources.map(([v,l])=>bOpt(v,l,source)).join('')+'</select>'+
    '<div id="b-o-link-wrap"'+(opts.length?'':' hidden')+'><label for="b-o-link">Linked item</label><select id="b-o-link">'+bOpt('','Choose an existing item',o?.link||'')+opts.map(([v,l])=>bOpt(v,l,o?.link||'')).join('')+'</select></div>'+
    '<label for="b-o-metric">Measure</label><select id="b-o-metric">'+[['count','Activities / completions'],['days','Practice days'],['minutes','Minutes']].map(([v,l])=>bOpt(v,l,o?.metric||'count')).join('')+'</select>'+
    bField('Target amount','b-o-target','number',o?.target||1,'min="1" max="100000" step="1"')+
    '<label for="b-o-period">Period</label><select id="b-o-period">'+bOpt('total','Whole journey',o?.period||'total')+bOpt('weekly','Each calendar week',o?.period||'total')+'</select>'+
    '<p class="b-muted">Habit targets count completed days, not skips. To-do targets count completed dated tasks. Module targets use activity history; no double logging.</p>'+
    '<div class="b-actions">'+bButton('Save target','goal-save','data-j="'+esc(j.id)+'" data-o="'+esc(o?.id||'')+'"')+(o?bButton('Delete target','goal-delete','data-j="'+esc(j.id)+'" data-o="'+esc(o.id)+'"'):'')+bButton('Cancel','goal-open','data-j="'+esc(j.id)+'"')+'</div>');
}
function bJourneyView(){
  var data=bData(),j=data.journeys.find(j=>j.id===bJourneyId),s=bStates.goals||{};
  if(bPage==='newjourney')return bJourneyForm(null);
  if(bPage==='editjourney'&&j)return bJourneyForm(j);
  if(bPage==='objective'&&j)return bObjectiveForm(j,s.objective||null);
  if(bPage==='journey'&&j)return bCard('Journey',bJourneyCard(j,false)+'<div class="b-actions">'+bButton('+ Add target','goal-objective','data-j="'+esc(j.id)+'"')+bButton('Edit journey','journey-edit','data-j="'+esc(j.id)+'"')+bButton(j.archived?'Restore journey':'Archive journey','journey-archive','data-j="'+esc(j.id)+'"')+bButton('Delete journey','journey-delete','data-j="'+esc(j.id)+'"')+'</div>');
  return bCard('Goals & Journeys',bButton('+ New journey','journey-new')+data.journeys.filter(j=>!j.archived).map(j=>bJourneyCard(j,true)).join('')+(data.journeys.some(j=>!j.archived)?'':'<p class="b-muted">Start a journey and link the habits or practices that support it.</p>')+(data.journeys.some(j=>j.archived)?'<h3>Archived</h3>'+data.journeys.filter(j=>j.archived).map(j=>bJourneyCard(j,true)).join(''):''));
}
function bPersonalise(){
  var data=bData();
  return bCard('Your growth pillars','<p class="b-muted">Choose the areas that matter to you. Hiding a pillar never deletes its history.</p>'+B_KEYS.map(k=>'<div class="b-row"><strong>'+esc(bModuleName(k))+'</strong>'+bButton(data.disabled.includes(k)?'Show':'Hide','pillar-toggle','data-k="'+k+'" aria-pressed="'+!data.disabled.includes(k)+'"')+'</div>').join(''))+
    bCard('Connect sessions to Habits','<p class="b-muted">Choose a single-time active daily, weekday or weekly habit. A new qualifying session will check it off on that day, once only. Your manual check-offs and skips take priority.</p>'+B_KEYS.filter(k=>!['nutrition','wellbeing','relationships'].includes(k)).map(k=>'<label for="b-link-'+k+'">'+esc(bModuleName(k))+'</label><select id="b-link-'+k+'" data-bhabit="'+k+'">'+bOpt('','No linked habit',data.habitLinks[k]||'')+HS.habits.filter(h=>['daily','weekdays','weekly'].includes(h.type)&&h.status==='active'&&h.slots.length<=1).map(h=>bOpt(h.id,h.name,data.habitLinks[k]||'')).join('')+(data.habitLinks[k]&&!HS.habits.some(h=>h.id===data.habitLinks[k]&&h.status==='active'&&h.slots.length<=1)?bOpt(data.habitLinks[k],'Previously linked habit (unavailable)',data.habitLinks[k]):'')+'</select>').join(''));
}
function bInsights(){
  var start=bRange(bInsightPeriod),end=bNow(),rows=B_KEYS.map(k=>{var arr=bSessions(k).filter(r=>r.date>=start&&r.date<=end);return {k,n:arr.length,minutes:arr.reduce((n,r)=>n+(Number.isFinite(+r.minutes)?Math.max(0,+r.minutes):0),0)}});
  var max=Math.max(1,...rows.map(r=>r.n));
  var checks=bRecords('wellbeing').filter(r=>r.kind==='checkin'&&r.date>=start&&r.date<=end);
  var cognitive=bRecords('cognition').filter(r=>r.kind==='session'&&r.date>=start&&r.date<=end);
  var pairs=cognitive.flatMap(r=>{var w=checks.find(x=>x.date===r.date);return w?[{r,w}]:[]});
  return bCard('Your activity over time','<div class="b-actions">'+[7,30,365].map(n=>bButton(n===365?'Year':n+' days','insight-period','data-n="'+n+'" aria-pressed="'+(n===bInsightPeriod)+'"')).join('')+'</div><p class="b-muted">'+start+' – '+end+'</p>'+
    rows.map(r=>'<div class="b-objective"><div class="b-row"><strong>'+esc(bModuleName(r.k))+'</strong><span>'+r.n+'</span></div><div class="b-track"><i style="width:'+100*r.n/max+'%"></i></div>'+(r.minutes?'<small>'+Math.round(r.minutes)+' min recorded</small>':'')+'</div>').join(''))+
    bCard('Mental energy and recovery','<p class="b-muted">Days with a cognitive session and a wellbeing check-in are shown together. These are observations, not evidence of cause or a health diagnosis.</p>'+
      (pairs.length?pairs.slice(-15).reverse().map(({r,w})=>'<div class="b-row"><div><strong>'+esc(r.date)+'</strong><p>'+esc(r.title||r.domain||'Cognitive practice')+'</p></div><div><small>Sleep: '+esc(w.sleep??w.sleepHours??'not logged')+'<br>Energy: '+esc(w.energy??'not logged')+'</small></div></div>').join(''):'<p>Log cognitive practice and wellbeing on the same day to compare.</p>'));
}
function becomingScreen(){
  if(privacyHidden)return '<div class="sv becoming">'+sectionHeader('Becoming','Reveal personal details on Home to continue.')+'</div>';
  if(bPage==='reflection')return reviewScreen();
  var m=BECOMING_MODULES[bPage],title=m?m.title:'Becoming',subtitle=m?m.description:'Your life, intentionally lived.';
  var inner=m?m.render(bAPI(bPage)):bPage==='dashboard'?bDashboard():bPage==='personalise'?bPersonalise():bPage==='insights'?bInsights():bJourneyView();
  return '<div class="sv becoming b-page'+(m?' b-tone-'+bPage:bPage==='dashboard'?' b-dashboard':'')+'">'+sectionHeader(title,subtitle||'')+
    (bPage==='dashboard'?'':'<button class="bk b-back" type="button" data-baction="b-back">‹ Back</button>')+
    '<div class="b-content">'+inner+'</div><p class="b-status" role="status">'+esc(bMessage)+'</p><p class="b-footer">Private on this device · included in your Praxis backup</p></div>';
}
function bAction(a,button){
  if(privacyHidden||view!=='Becoming')return;
  var data=bCopy(),j=data.journeys.find(x=>x.id===button.dataset.j),m=BECOMING_MODULES[bPage];
  if(a==='b-back'){bGo(['editjourney','objective'].includes(bPage)?'journey':['journey','newjourney'].includes(bPage)?'journeys':'dashboard');return}
  if(m&&m.action){m.action(bAPI(bPage),a,button);return}
  if(a.startsWith('open-')&&BECOMING_MODULES[a.slice(5)]){bGo(a.slice(5));return}
  if(['dashboard','reflection','personalise','insights','journeys'].includes(a)){bGo(a);return}
  if(a==='pillar-toggle'){var k=button.dataset.k;if(!B_KEYS.includes(k))return;data.disabled=data.disabled.includes(k)?data.disabled.filter(x=>x!==k):data.disabled.concat(k);if(bWrite(data))render();return}
  if(a==='insight-period'){bInsightPeriod=+button.dataset.n;render();return}
  if(a==='journey-new'){bJourneyId='';bGo('newjourney');return}
  if(a==='duration'){document.getElementById('b-j-duration').value=button.dataset.n;return}
  if(a==='journey-save'){
    var title=bValue('b-j-title').trim(),start=bValue('b-j-start'),days=+bValue('b-j-duration');
    if(!title||title.length>120||!validDay(start)||!Number.isInteger(days)||days<1||days>3650){bNotice('Enter a journey name, valid date and duration of 1–3650 days.');return}
    var end=dk(addD(pd(start),days-1));if(!validDay(end)){bNotice('Choose an earlier start date.');return}
    var n={id:j?.id||uid(),title,why:bValue('b-j-why').trim().slice(0,1200),start,end,objectives:j?.objectives||[],archived:!!j?.archived};
    data.journeys=j?data.journeys.map(x=>x.id===j.id?n:x):data.journeys.concat(n);if(bWrite(data)){bJourneyId=n.id;bGo('journey')}return;
  }
  if(j){
    bJourneyId=j.id;
    if(a==='goal-open'){bGo('journey');return}
    if(a==='journey-edit'){bGo('editjourney');return}
    if(a==='journey-delete'){if(!confirm('Delete this journey? Your habits and practice history will stay.'))return;data.journeys=data.journeys.filter(x=>x.id!==j.id);if(bWrite(data))bGo('journeys');return}
    if(a==='journey-archive'){j.archived=!j.archived;if(bWrite(data))render();return}
    var o=j.objectives.find(x=>x.id===button.dataset.o);
    if(a==='goal-objective'){bStates.goals={objective:o};bGo('objective');return}
    if(a==='goal-toggle'&&o?.source==='manual'){o.done=!o.done;if(bWrite(data))render();return}
    if(a==='goal-delete'&&o){if(!confirm('Delete this target? Its linked history stays.'))return;j.objectives=j.objectives.filter(x=>x.id!==o.id);if(bWrite(data))bGo('journey');return}
    if(a==='goal-save'){
      var title=bValue('b-o-title').trim(),source=bValue('b-o-source'),link=bValue('b-o-link'),metric=bValue('b-o-metric'),target=+bValue('b-o-target'),period=bValue('b-o-period');
      if(!title||title.length>120||!['manual','habit','task',...B_KEYS].includes(source)||!Number.isInteger(target)||target<1||target>100000){bNotice('Enter a target name and a positive target amount.');return}
      if(source==='manual'){target=1;period='total';metric='count';link=''}
      if(source==='habit'||source==='task'){
        if(!(source==='habit'?HS.habits:HS.lists['To-do']).some(x=>x.id===link)){bNotice('Choose an existing linked item.');return}
        metric=source==='habit'?'days':'count'
      }else link='';
      var n={id:o?.id||uid(),title,source,link,metric,target,period,done:source==='manual'&&!!o?.done};
      j.objectives=o?j.objectives.map(x=>x.id===o.id?n:x):j.objectives.concat(n);
      if(bWrite(data))bGo('journey');return
    }
  }
  if(m&&m.action)m.action(bAPI(bPage),a,button);
}
document.addEventListener('click',function(e){var b=e.target.closest?.('button[data-baction]');if(b&&typeof view!=='undefined'&&view==='Becoming'){e.preventDefault();bAction(b.dataset.baction,b)}});
document.addEventListener('change',function(e){
  if(typeof view==='undefined'||view!=='Becoming'||privacyHidden)return;
  var t=e.target;if(t.id==='b-o-source'){var k=t.value,opts=k==='habit'?HS.habits.map(h=>[h.id,h.name+' · '+h.status]):k==='task'?HS.lists['To-do'].map(x=>[x.id,x.name]):[],wrap=document.getElementById('b-o-link-wrap');wrap.hidden=!opts.length;document.getElementById('b-o-link').innerHTML=bOpt('','Choose an existing item','')+opts.map(([v,l])=>bOpt(v,l,'')).join('');return}
  if(t.dataset.bhabit){var k=t.dataset.bhabit,link=t.value,data=bCopy();if(!B_KEYS.includes(k))return;if(link&&!HS.habits.some(h=>h.id===link))return;if(link)data.habitLinks[k]=link;else delete data.habitLinks[k];if(bWrite(data))bNotice('Habit connection saved. New sessions will use this connection.')}
});
function bDemoData(day){
  var d=bEmpty(),stamp=new Date().toISOString(),yesterday=dk(addD(pd(day),-1));
  d.records={
    meditation:[{id:'bdemo-meditate',date:day,title:'Quiet meditation',practice:'quiet',kind:'Meditation',minutes:5,notes:'A few quiet minutes.',loggedAt:stamp}],
    fitness:[{id:'bdemo-fitness',date:yesterday,title:'Evening walk',kind:'session',activity:'cardio',minutes:25,distance:2,sets:[],notes:'Easy pace',created:stamp}],
    nutrition:[{id:'bdemo-water',date:day,kind:'water',title:'Water',ml:500}],
    wellbeing:[{id:'bdemo-checkin',date:day,kind:'checkin',title:'Daily check-in',sleep:7.5,energy:4,mood:4,stress:2,notes:'Demo entry',custom:[]}],
    development:[{id:'bdemo-read',date:yesterday,kind:'session',title:'Read a chapter',activity:'Reading',minutes:20,pages:12,notes:'Demo entry'}],
    relationships:[{id:'bdemo-gratitude',date:day,kind:'gratitude',title:'Gratitude',gratitude:'Time with friends',notes:'Demo entry'}],
    cognition:[{id:'bdemo-cognitive',date:day,kind:'session',title:'Reasoning practice',domain:'reasoning',minutes:3,seconds:180,time:'09:00',level:1,score:4,total:5,accuracy:80,fatigue:2,energy:4,fatigueAfter:2,notes:'Practice result only'}]
  };
  d.journeys=[{id:'bdemo-journey',title:'A calmer, sharper week',why:'Make time for a few small practices.',start:dk(addD(pd(day),-2)),end:dk(addD(pd(day),4)),archived:false,objectives:[
    {id:'bdemo-target1',title:'Meditate 15 minutes',source:'meditation',link:'',metric:'minutes',target:15,period:'total',done:false},
    {id:'bdemo-target2',title:'Practise reasoning 3 days',source:'cognition',link:'',metric:'days',target:3,period:'total',done:false}
  ]}];
  return validBecoming(d)?d:bEmpty()
}
;
/* Becoming · Meditation & Mindfulness
 * Original offline practices, foreground timer, and a locally stored session journal.
 * No audio files, network requests, or background notification permissions.
 */
(function(){
  'use strict';
  const practices = [
    {id:'quiet',title:'Quiet meditation',group:'Meditation',minutes:10,summary:'Sit quietly and return attention to the present.',prompts:[
      'Sit comfortably. Let your gaze rest or close your eyes.',
      'Notice what is here without needing to change it.',
      'When attention wanders, gently return to your breath.',
      'Rest for a moment before opening your eyes.'
    ]},
    {id:'breath',title:'Calm breathing',group:'Breathing',minutes:5,summary:'Follow a gentle inhale and exhale rhythm. No breath hold.',prompts:[
      'Breathe gently, without forcing the pace. Return to ordinary breathing if uncomfortable.'
    ]},
    {id:'control',title:'Focus on what you can control',group:'Stoic reflection',minutes:5,summary:'Make room for what you cannot change; choose an action you can take.',prompts:[
      'Bring one concern to mind, without rushing to solve it.',
      'What parts of this concern are outside your control?',
      'Which choices, judgements and actions are yours to make?',
      'Choose one small action that reflects wisdom and courage.'
    ]},
    {id:'morning',title:'Prepare for the day',group:'Stoic reflection',minutes:5,summary:'Set an intention grounded in character rather than outcomes.',prompts:[
      'Notice the new day before becoming busy with it.',
      'What challenges or distractions might arise today?',
      'How could you respond with wisdom, courage, justice or moderation?',
      'Choose one intention you can practise regardless of outcomes.'
    ]},
    {id:'evening',title:'Evening reflection',group:'Stoic reflection',minutes:5,summary:'Review the day with honesty and kindness, not harsh judgement.',prompts:[
      'Allow the day to settle and notice your breathing.',
      'Recall one moment when you acted in line with your values.',
      'Recall a difficult moment. What could you learn from it?',
      'Choose a small improvement for tomorrow, and let today rest.'
    ]},
    {id:'awareness',title:'Mindful awareness',group:'Buddhist-inspired',minutes:10,summary:'Observe sensations, thoughts and emotions without clinging to them.',prompts:[
      'Settle into a comfortable posture. Notice each breath.',
      'Notice sensations as they appear, change and pass.',
      'If a thought arises, acknowledge it gently without following it.',
      'Return to the present moment with patience.'
    ]},
    {id:'kindness',title:'Loving-kindness',group:'Buddhist-inspired',minutes:10,summary:'Cultivate goodwill towards yourself and others.',prompts:[
      'Begin with a gentle breath and a wish for your own wellbeing.',
      'Bring someone you care about to mind. Wish them peace and ease.',
      'Extend that wish to someone neutral, or to a wider circle of people.',
      'Return to yourself and carry this intention into your day.'
    ]},
    {id:'body',title:'Body awareness',group:'Meditation',minutes:10,summary:'Move your attention slowly through your body and notice sensations.',prompts:[
      'Notice your feet, legs and the support beneath you.',
      'Bring attention to your torso, shoulders and hands.',
      'Notice your face, jaw and head. Allow tension to be present without forcing it away.',
      'Sense your body as a whole and gently return to your surroundings.'
    ]}
  ];
  // These lessons and cues are original Praxis content. The course is open in
  // any order; progress is derived from actual logged practice, not page visits.
  const course = [
    {id:'foundation-1',title:'Begin with attention',minutes:5,summary:'Notice where attention is now, rather than trying to make the mind blank.',lesson:'Attention is not the same as the absence of thought. Practising means noticing when you have drifted and choosing to return. The return is the exercise, not an interruption.',prompts:['Find a comfortable position. Let breathing happen naturally.','Notice one place where the breath is easiest to feel.','When you realise attention has moved, acknowledge that moment of recognition.','Return gently, without counting mistakes.']},
    {id:'foundation-2',title:'The senses',minutes:7,summary:'Explore sight, sound and bodily contact directly.',lesson:'An experience can be noticed before you decide whether you like it. Separating a sensation from the commentary about it creates a little space for choice.',prompts:['Notice the support of the chair or floor.','Listen to the sounds that are already here.','Notice the difference between a sound and your interpretation of it.','Let attention take in the whole immediate environment.']},
    {id:'foundation-3',title:'Meeting distraction',minutes:7,summary:'Notice distraction and return without self-criticism.',lesson:'The mind plans, remembers and rehearses. This is ordinary. Instead of arguing with the distraction, identify it as thinking and return to the experience you chose to attend to.',prompts:['Choose the breath or a nearby sound.','Notice when an image, memory or plan takes over.','Silently acknowledge thinking, without evaluating it.','Begin again as many times as needed.']},
    {id:'foundation-4',title:'Thoughts as events',minutes:8,summary:'Observe thoughts without pursuing every story.',lesson:'A thought is an event you can notice. It may be useful or mistaken, but its arrival does not require immediate agreement or action.',prompts:['Rest your attention on bodily sensation.','When a thought arrives, notice its words or imagery.','See whether it changes when you do not follow it.','Return to a simple sensation of the present.']},
    {id:'foundation-5',title:'Allowing emotions',minutes:8,summary:'Make space for pleasant and unpleasant feelings.',lesson:'An emotion may contain bodily sensations, thoughts and an urge to act. Noticing these separately can help you see what is happening without suppressing or indulging it.',prompts:['Notice the emotional tone of this moment.','Locate any accompanying bodily sensation, if comfortable.','Allow it to be present without requiring it to change.','If this feels too intense, open your eyes and attend to your surroundings.']},
    {id:'foundation-6',title:'Open awareness',minutes:10,summary:'Let the field of experience be wider than one object.',lesson:'Focused attention is useful, but it need not be the only mode of meditation. You can also notice sights, sounds, sensations and thoughts as they emerge, without searching for a special state.',prompts:['Begin with a few ordinary breaths.','Allow sounds and sensations into attention together.','Notice thoughts appearing within this broader field.','Rest without needing to select or hold one experience.']},
    {id:'foundation-7',title:'Change and impermanence',minutes:10,summary:'Explore the changing quality of ordinary experiences.',lesson:'Everyday sensations are dynamic. Deliberately observing change can challenge the impression that a mood, discomfort or thought is permanent.',prompts:['Select a mild ordinary sensation.','Notice how its location or intensity changes.','Observe a sound appearing and fading.','Return to the whole changing field of experience.']},
    {id:'foundation-8',title:'Equanimity',minutes:10,summary:'Practise responding calmly to what is here.',lesson:'Equanimity is not indifference. It is the practice of keeping perspective when circumstances change, while still taking appropriate action.',prompts:['Notice one pleasant sensation and one neutral sensation.','Notice the impulse to keep one and ignore the other.','Let both be present as comfortably as possible.','Ask what a measured response would look like today.']},
    {id:'foundation-9',title:'Goodwill',minutes:10,summary:'Bring deliberate kindness into attention.',lesson:'Attention can be used to cultivate care, not just concentration. Begin with a simple wish for wellbeing, without demanding a particular emotional response.',prompts:['Think of someone who has shown you kindness.','Wish them ease and safety in your own words.','Extend that wish to yourself and someone unfamiliar.','Choose a small kind action to carry into your day.']},
    {id:'foundation-10',title:'Carry practice into life',minutes:10,summary:'Connect the quiet session to ordinary activity.',lesson:'Meditation can continue in how you listen, walk, eat or respond to difficulty. A brief moment of clear attention can be valuable even when there is no formal session.',prompts:['Notice the breath, sounds and bodily sensations together.','Imagine a familiar situation where you become distracted.','Rehearse pausing before your usual response.','Choose one ordinary activity as a cue to practise today.']}
  ].map(p=>({...p,group:'Meditation'}));
  const moments=[
    {id:'moment-transition',title:'Between activities',minutes:1,summary:'Take a short reset before starting something new.',prompts:['Put down the previous task for a moment.','Feel one ordinary breath.','Choose what deserves your attention next.']},
    {id:'moment-listening',title:'Listen fully',minutes:1,summary:'Prepare to listen without planning your reply.',prompts:['Notice your tendency to prepare a response.','Let the other person finish in your imagination.','Intend to listen and understand before answering.']},
    {id:'moment-waiting',title:'While waiting',minutes:1,summary:'Turn an ordinary pause into practice.',prompts:['Notice your urge to fill the pause.','Feel your feet or the support beneath you.','Let the pause be enough until it is time to move.']},
    {id:'moment-walking',title:'Mindful walk',minutes:3,summary:'Attend to ordinary movement and your surroundings.',prompts:['Walk somewhere safe with your eyes open.','Notice contact with the ground and the rhythm of steps.','Notice surroundings without losing awareness of safety.','When distracted, return to the experience of walking.']},
    {id:'moment-response',title:'Before responding',minutes:2,summary:'Create room between an urge and your next action.',prompts:['Notice the urge to react.','Take a comfortable breath without holding it.','Ask which action would reflect your values.','Respond only when you are ready.']},
    {id:'moment-appreciation',title:'Notice something good',minutes:2,summary:'Give a small ordinary pleasure your full attention.',prompts:['Notice one thing you appreciate right now.','Attend to its details instead of describing it in your head.','Allow appreciation without trying to prolong the moment.']}
  ].map(p=>({...p,group:'Meditation'}));
  const theory=[
    {id:'attention',title:'Training attention',text:'Attention moves naturally. Concentration is not a contest against thinking; it is the ability to recognise where attention has gone and return intentionally. Try approaching each return as a successful repetition.',question:'What happens when distraction is treated as a cue to practise rather than a failure?',practice:'foundation-1'},
    {id:'thought',title:'Thought and experience',text:'Thinking can be useful, but it can also become repetitive. Notice the actual experience of a thought: words, images, perhaps a physical response. You can examine it before deciding whether it deserves your agreement.',question:'Can you notice a thought without immediately following its story?',practice:'foundation-4'},
    {id:'control',title:'Stoic judgement and action',text:'The Stoic distinction between what depends on us and what does not is a practical tool for directing effort. You may not control an outcome, yet you can examine your judgement and choose your response. This takes practice, not denial of emotion.',question:'Where are you spending energy on an outcome that cannot be controlled directly?',practice:'control'},
    {id:'change',title:'Impermanence and perspective',text:'Experiences change even when they seem stable. Mindful observation makes this easier to notice. The point is not to detach from everything you value but to avoid assuming that what you feel now will always remain.',question:'Which experience today felt permanent but later changed?',practice:'foundation-7'},
    {id:'equanimity',title:'Equanimity and engagement',text:'A balanced response is compatible with caring deeply. It means pausing long enough to distinguish what happened, how you interpret it, and which action is appropriate.',question:'How could you stay engaged with a difficult situation without being driven by the first impulse?',practice:'foundation-8'},
    {id:'kindness',title:'Compassion in practice',text:'Compassion can be expressed through an ordinary choice, such as listening carefully or refraining from unnecessary criticism. It does not require pretending that every difficult behaviour is acceptable.',question:'What is one small act of care that you can choose today?',practice:'foundation-9'}
  ];
  practices.push(...course,...moments);
  const screens=['practice','course','explore','theory','moments','history','log','lesson'];
  const getPractice=id=>practices.find(p=>p.id===id)||practices[0];
  function initial(B){
    const s=B.state;
    if(!screens.includes(s.screen))s.screen='practice';
    if(!s.config)s.config={practice:'quiet',minutes:10,bell:true,interval:0,notes:''};
    return s;
  }
  function rows(B){return B.records().filter(x=>x&&typeof x==='object'&&Number(x.minutes)>0).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.loggedAt||'').localeCompare(String(a.loggedAt||'')))}
  function fmtMinutes(n){return (Math.round(n*10)/10).toLocaleString(undefined,{maximumFractionDigits:1})+' min'}
  function shiftDay(day,delta){
    const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+delta);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  }
  function period(B,num){
    const last=B.today(),first=shiftDay(last,-(num-1)),list=rows(B).filter(r=>r.date>=first&&r.date<=last);
    return {list,minutes:list.reduce((sum,r)=>sum+Number(r.minutes),0),days:new Set(list.map(r=>r.date)).size,sessions:list.length}
  }
  function chart(B){
    const s=period(B,7),m=period(B,30),today=B.today();
    const byDay=Array.from({length:7},(_,i)=>{
      const day=shiftDay(today,i-6),minutes=s.list.filter(r=>r.date===day).reduce((sum,r)=>sum+Number(r.minutes),0);
      return {day,minutes,label:new Date(day+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})}
    });
    const max=Math.max(1,...byDay.map(d=>d.minutes));
    return B.card('Your practice',
      '<div class="b-grid"><div><strong>'+fmtMinutes(s.minutes)+'</strong><p class="b-muted">Last 7 days · '+s.sessions+' sessions · '+s.days+' active days</p></div><div><strong>'+fmtMinutes(m.minutes)+'</strong><p class="b-muted">Last 30 days · '+m.sessions+' sessions · '+m.days+' active days</p></div></div>'+
      '<div aria-label="Minutes practised each of the past seven days" style="display:grid;gap:7px;margin-top:12px">'+byDay.map(d=>'<div style="display:grid;grid-template-columns:34px minmax(0,1fr) 70px;gap:8px;align-items:center;font-size:13px"><span>'+B.escape(d.label)+'</span><div style="height:9px;border-radius:8px;background:#edf1f5;overflow:hidden"><div style="width:'+Math.min(100,d.minutes/max*100)+'%;height:100%;background:#994664;border-radius:8px"></div></div><span style="text-align:right">'+B.escape(fmtMinutes(d.minutes))+'</span></div>').join('')+'</div>')
  }
  function practiceOptions(B,selected){
    return practices.map(p=>'<option value="'+p.id+'"'+(p.id===selected?' selected':'')+'>'+B.escape(p.title)+' · '+B.escape(p.group)+'</option>').join('')
  }
  function tabs(B,s){
    return '<div class="b-actions" role="group" aria-label="Meditation pages">'+[['practice','Today'],['course','Foundations'],['explore','Practices'],['theory','Understand'],['moments','Everyday life'],['history','History'],['log','Log a session']].map(([v,label])=>B.button(label,'med-tab-'+v,' aria-pressed="'+(s.screen===v)+'"')).join('')+'</div>'
  }
  let ticker=null,audioContext=null,activeTimer=null;
  function stopTicker(){if(ticker!==null){clearInterval(ticker);ticker=null}activeTimer=null}
  function enableSound(){
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio&&!audioContext)audioContext=new Audio();
      if(audioContext?.state==='suspended')return audioContext.resume().catch(()=>{});
    }catch(_){}
    return Promise.resolve();
  }
  function ring(){
    if(!audioContext||audioContext.state!=='running')return;
    try{
      const time=audioContext.currentTime;
      [528,792].forEach((f,i)=>{
        const osc=audioContext.createOscillator(),gain=audioContext.createGain();
        osc.type='sine';osc.frequency.value=f;
        gain.gain.setValueAtTime(.0001,time);
        gain.gain.exponentialRampToValueAtTime(i===0?.075:.025,time+.04);
        gain.gain.exponentialRampToValueAtTime(.0001,time+1.8);
        osc.connect(gain);gain.connect(audioContext.destination);osc.start(time);osc.stop(time+1.9);
      })
    }catch(_){}
  }
  function elapsed(t){return Math.max(0,Math.min(t.duration*60,t.elapsed+(t.running?(Date.now()-t.startedAt)/1000:0)))}
  function timeText(seconds){const n=Math.max(0,Math.ceil(seconds));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
  function guide(t){
    const p=getPractice(t.practice),e=elapsed(t);
    if(p.id==='breath'){
      const phase=e%8,part=phase<4?'Breathe in':'Breathe out';
      return {text:part,sub:'Follow the pace only as comfortably as you can.',scale:phase<4?.7+phase*.075:1-(phase-4)*.075}
    }
    const n=Math.min(p.prompts.length-1,Math.floor(e/(t.duration*60)*p.prompts.length));
    return {text:p.prompts[n],sub:p.group,scale:null}
  }
  function pause(t){t.elapsed=elapsed(t);t.running=false;stopTicker()}
  function updateDisplay(B,t){
    const timer=document.querySelector('[data-bmed-timer]');
    if(!timer||document.visibilityState==='hidden'){
      if(t.running)pause(t);
      return
    }
    const e=elapsed(t),left=Math.max(0,t.duration*60-e);
    const time=timer.querySelector('[data-bmed-time]'),status=timer.querySelector('[data-bmed-status]'),prompt=timer.querySelector('[data-bmed-guide]'),progress=timer.querySelector('[data-bmed-progress]'),orb=timer.querySelector('[data-bmed-orb]');
    if(time)time.textContent=timeText(left);
    if(progress)progress.style.width=(e/(t.duration*60)*100)+'%';
    const g=guide(t);if(prompt)prompt.textContent=g.text;if(orb&&g.scale!==null)orb.style.transform='scale('+g.scale+')';
    if(t.running&&t.bell&&t.interval>0&&left>0&&e>=t.nextBell){
      ring();t.nextBell=(Math.floor(e/(t.interval*60))+1)*t.interval*60
    }
    if(t.running&&left<=0){
      pause(t);t.elapsed=t.duration*60;t.complete=true;if(t.bell)ring();
      B.refresh();return
    }
    if(status)status.textContent=t.running?'In progress':t.complete?'Session complete':'Paused';
  }
  function startTicker(B,t){
    stopTicker();activeTimer={B,t};ticker=setInterval(()=>updateDisplay(B,t),150)
  }
  // A visibility event usually arrives before Safari suspends timers. Pause here,
  // rather than counting locked/background time when the Web App wakes again.
  if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden'&&activeTimer?.t.running){
      const {B,t}=activeTimer;pause(t);
      if(document.querySelector('[data-bmed-timer]'))B.refresh();
    }
  });
  function capture(B){
    const s=initial(B),duration=Number(B.value('bmed-minutes')),interval=Number(B.value('bmed-interval'));
    return {practice:B.value('bmed-practice')||s.config.practice,minutes:duration,bell:B.value('bmed-bell')!=='off',interval:interval,notes:B.value('bmed-pre-note')||''}
  }
  function timerConfig(B,s){
    const c=s.config,p=getPractice(c.practice);
    return B.card('Start a session',
      '<label for="bmed-practice">Practice</label><select id="bmed-practice">'+practiceOptions(B,c.practice)+'</select>'+
      '<p class="b-muted">'+B.escape(p.summary)+'</p>'+
      '<label>Quick durations</label><div class="b-actions" role="group" aria-label="Duration presets">'+[3,5,10,15,20,30].map(n=>B.button(n+' min','med-preset-'+n,' aria-pressed="'+(Number(c.minutes)===n)+'"')).join('')+'</div>'+
      B.field('Duration (minutes)','bmed-minutes','number',Number.isFinite(c.minutes)?c.minutes:10,'min="1" max="180" step="1" inputmode="numeric" required')+
      '<label for="bmed-bell">Bell sounds</label><select id="bmed-bell"><option value="on"'+(c.bell?' selected':'')+'>On</option><option value="off"'+(!c.bell?' selected':'')+'>Off</option></select>'+
      B.field('Interval bell (minutes, 0 = none)','bmed-interval','number',Number.isFinite(c.interval)?c.interval:0,'min="0" max="60" step="1" inputmode="numeric"')+
      '<label for="bmed-pre-note">Intention or notes</label><textarea id="bmed-pre-note" rows="2" maxlength="1200" placeholder="What would you like to practise?">'+B.escape(c.notes||'')+'</textarea>'+
      '<div class="b-actions">'+B.button('Start session','med-start',' class="b-primary"')+'</div>'+
      '<p class="b-muted">Keep Praxis open while using the timer. Bells and breathing cues work in the foreground only.</p>')
  }
  function timerCard(B,s){
    const t=s.timer,e=elapsed(t),p=getPractice(t.practice),g=guide(t);
    const left=Math.max(0,t.duration*60-e);
    return B.card(p.title,
      '<div data-bmed-timer style="text-align:center">'+
        '<p data-bmed-status class="b-muted">'+(t.running?'In progress':t.complete?'Session complete':'Paused')+'</p>'+
        '<div data-bmed-time role="timer" style="font-size:clamp(42px,13vw,70px);line-height:1.1;font-weight:650;font-variant-numeric:tabular-nums;color:#78334e">'+timeText(left)+'</div>'+
        '<div style="height:7px;border-radius:7px;background:#f1e5eb;overflow:hidden;margin:16px 0"><div data-bmed-progress style="height:100%;width:'+e/(t.duration*60)*100+'%;background:#a14e70"></div></div>'+
        (p.id==='breath'&&!t.complete?'<div aria-hidden="true" data-bmed-orb style="height:66px;width:66px;border-radius:50%;margin:16px auto;background:#d9a9ba;transition:transform .2s linear;transform:scale('+g.scale+')"></div>':'')+
        '<p data-bmed-guide style="font-weight:550;font-size:clamp(16px,4vw,20px);line-height:1.45">'+B.escape(t.complete?'Take a moment before returning to your day.':g.text)+'</p>'+
        '<p class="b-muted">'+B.escape(g.sub)+'</p>'+
      '</div>'+
      '<div class="b-actions">'+
        (!t.complete?B.button(t.running?'Pause':'Resume',t.running?'med-pause':'med-resume'):'')+
        B.button(t.complete?'Save session':'Finish & log','med-finish',' class="b-primary"')+
        B.button('Cancel session','med-cancel')+'</div>'+
      '<p class="b-muted">The timer pauses if you leave this screen or put Praxis in the background. There is no lock-screen alarm.</p>')
  }
  function library(B){
    return B.card('Practices for mind and character',
      '<p class="b-muted">Choose a practice. Each uses gentle text prompts during your timer; no streaming audio or internet needed.</p>'+
      practices.filter(p=>!course.includes(p)&&!moments.includes(p)).map(p=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #eadde4"><div style="flex:1;min-width:0"><strong>'+B.escape(p.title)+'</strong><p class="b-muted">'+B.escape(p.group)+' · '+p.minutes+' min</p><p style="font-size:14px">'+B.escape(p.summary)+'</p>'+B.button('Use practice','med-use-'+p.id)+'</div></div>').join(''))
  }
  function logScreen(B,s){
    const old=s.logDraft||{};
    return B.card(old.id?'Edit session':'Log a completed session',
      B.field('Date','bmed-date','date',old.date||B.today(),'max="'+B.today()+'" required')+
      '<label for="bmed-kind">Practice</label><select id="bmed-kind">'+practiceOptions(B,old.practice||'quiet')+'</select>'+
      B.field('Title','bmed-title','text',old.title||'','maxlength="100" placeholder="e.g. Quiet meditation"')+
      B.field('Actual duration (minutes)','bmed-actual','number',old.minutes??10,'min="0.1" max="1440" step="0.1" inputmode="decimal" required')+
      '<label for="bmed-notes">Notes / reflection</label><textarea id="bmed-notes" rows="4" maxlength="1200" placeholder="How did the session feel?">'+B.escape(old.notes||'')+'</textarea>'+
      '<div class="b-actions">'+B.button('‹ Back','med-log-back')+B.button('Save session','med-save',' class="b-primary"')+'</div>')
  }
  function history(B,s){
    let list=rows(B);
    if(!list.length)return chart(B)+B.card('Session history','<p class="b-muted">No sessions logged yet. Start a practice or record one manually.</p>'+B.button('Log a session','med-tab-log'));
    const limit=s.historyLimit||20;
    return chart(B)+B.card('Session history',
      '<p class="b-muted">'+list.length+' '+(list.length===1?'session':'sessions')+' · All dates</p>'+
      list.slice(0,limit).map(r=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #eadde4"><div style="flex:1;min-width:0;overflow-wrap:anywhere"><strong>'+B.escape(r.title||'Meditation')+'</strong><p class="b-muted">'+B.escape(r.date)+' · '+B.escape(fmtMinutes(Number(r.minutes)))+' · '+B.escape(r.kind||'Meditation')+'</p>'+(r.notes?'<p style="white-space:pre-wrap">'+B.escape(r.notes)+'</p>':'')+'<div class="b-actions">'+B.button('Edit','med-edit',' data-record="'+B.escape(r.id)+'"')+B.button('Delete','med-delete',' data-record="'+B.escape(r.id)+'"')+'</div></div></div>').join('')+
      (list.length>limit?B.button('Show more sessions','med-more'):''))
  }
  function completedCourse(B){return new Set(rows(B).filter(r=>course.some(p=>p.id===r.practice)).map(r=>r.practice))}
  function dailyCard(B){
    const day=B.today(),practical=[getPractice('quiet'),getPractice('awareness'),getPractice('body'),getPractice('kindness'),getPractice('control'),getPractice('morning'),getPractice('breath'),getPractice('foundation-6')];
    const ordinal=Math.floor(Date.parse(day+'T12:00:00Z')/86400000);
    const p=practical[ordinal%practical.length];
    const done=completedCourse(B),next=course.find(x=>!done.has(x.id));
    return B.card('Today’s practice','<p class="b-muted">'+B.escape(day)+'</p><strong>'+B.escape(p.title)+' · '+p.minutes+' min</strong><p>'+B.escape(p.summary)+'</p><div class="b-actions">'+B.button('Start daily practice','med-use-'+p.id,' class="b-primary"')+'</div>')+
      B.card('Foundations','<p>'+done.size+' of '+course.length+' practices logged</p><div style="height:7px;border-radius:7px;background:#efe4e8;overflow:hidden;margin:8px 0"><div style="height:100%;width:'+100*done.size/course.length+'%;background:#9b4565"></div></div>'+(next?'<p class="b-muted">Next: '+B.escape(next.title)+'</p>':'<p class="b-muted">All foundations explored. Revisit any lesson at your own pace.</p>')+B.button(next?'Continue foundations':'Revisit foundations',next?'med-lesson-'+next.id:'med-tab-course'));
  }
  function curriculum(B){
    const done=completedCourse(B);
    return B.card('Foundations of mindful attention','<p>Ten original lessons with guided practice. Follow the sequence or revisit any lesson. A lesson is marked practised only after you save its session.</p><p class="b-muted">'+done.size+' / '+course.length+' practised</p>'+course.map((p,i)=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #e8dce2"><div style="flex:1;min-width:0"><strong>'+String(i+1)+'. '+B.escape(p.title)+'</strong><p class="b-muted">'+p.minutes+' min · '+(done.has(p.id)?'Practised':'Not yet practised')+'</p><p>'+B.escape(p.summary)+'</p>'+B.button(done.has(p.id)?'Revisit lesson':'Open lesson','med-lesson-'+p.id)+'</div></div>').join(''));
  }
  function lessons(B,s){
    const p=course.find(x=>x.id===s.lesson),t=theory.find(x=>x.id===s.lesson);
    if(p)return B.card(p.title,'<p class="b-muted">Foundations · '+p.minutes+' min practice</p><p>'+B.escape(p.lesson)+'</p><div class="b-actions">'+B.button('‹ Back','med-tab-course')+B.button('Practise this lesson','med-use-'+p.id,' class="b-primary"')+'</div>');
    if(t)return B.card(t.title,'<p>'+B.escape(t.text)+'</p><p><strong>Reflect</strong></p><p>'+B.escape(t.question)+'</p><div class="b-actions">'+B.button('‹ Back','med-tab-theory')+B.button('Try the related practice','med-use-'+t.practice,' class="b-primary"')+'</div>');
    return curriculum(B);
  }
  function theoryPage(B){
    return B.card('Understanding meditation','<p>Explore the ideas behind attention, awareness and character. Each short reading includes a question and a related practice.</p>'+theory.map(t=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #e8dce2"><div style="flex:1;min-width:0"><strong>'+B.escape(t.title)+'</strong><p class="b-muted">Reading · reflection · practice</p>'+B.button('Read & reflect','med-lesson-'+t.id)+'</div></div>').join(''));
  }
  function momentsPage(B){
    return B.card('Everyday mindfulness','<p>Short original practices for ordinary moments. Choose one when you have a minute or two; there is no obligation to log it.</p>'+moments.map(p=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #e8dce2"><div style="flex:1;min-width:0"><strong>'+B.escape(p.title)+'</strong><p class="b-muted">'+p.minutes+' min</p><p>'+B.escape(p.summary)+'</p>'+B.button('Practise now','med-use-'+p.id)+'</div></div>').join(''));
  }
  function render(B){
    const s=initial(B);
    if(s.screen==='practice'&&s.timer?.running)startTicker(B,s.timer);
    const nav=tabs(B,s);
    if(s.screen==='history')return nav+history(B,s);
    if(s.screen==='log')return nav+logScreen(B,s);
    if(s.screen==='course')return nav+curriculum(B);
    if(s.screen==='theory')return nav+theoryPage(B);
    if(s.screen==='moments')return nav+momentsPage(B);
    if(s.screen==='lesson')return nav+lessons(B,s);
    if(s.screen==='explore')return nav+library(B);
    return nav+(s.timer?timerCard(B,s):dailyCard(B)+timerConfig(B,s));
  }
  function action(B,a,button){
    const s=initial(B);
    if(a.startsWith('med-tab-')){
      if(s.screen==='practice'&&s.timer?.running)pause(s.timer);
      const tab=a.slice(8);if(!screens.includes(tab)||tab==='lesson')return;
      if(tab==='log')s.logDraft=null;s.screen=tab;B.refresh();return
    }
    if(a.startsWith('med-preset-')){
      s.config=capture(B);s.config.minutes=+a.slice(11);B.refresh();return
    }
    if(a.startsWith('med-lesson-')){
      if(s.timer?.running)pause(s.timer);
      s.lesson=a.slice(11);s.screen='lesson';B.refresh();return
    }
    if(a.startsWith('med-use-')){
      const p=getPractice(a.slice(8));
      if(s.timer){s.screen='practice';B.refresh();B.notice('Finish or cancel the existing session before starting another.');return}
      if(s.screen==='practice')s.config=capture(B);
      s.config.practice=p.id;s.config.minutes=p.minutes;s.screen='practice';B.refresh();
      document.getElementById('bmed-practice')?.scrollIntoView({behavior:'smooth',block:'center'});return
    }
    if(a==='med-start'){
      const c=capture(B);
      if(!Number.isInteger(c.minutes)||c.minutes<1||c.minutes>180||!Number.isInteger(c.interval)||c.interval<0||c.interval>60){
        B.notice('Choose a duration from 1–180 minutes and an interval from 0–60 minutes.');return
      }
      s.config=c;
      s.timer={practice:c.practice,duration:c.minutes,elapsed:0,startedAt:Date.now(),running:true,bell:c.bell,interval:c.interval,nextBell:c.interval*60,date:B.today(),notes:c.notes};
      if(c.bell){const t=s.timer;enableSound().then(()=>{if(t.running&&document.visibilityState!=='hidden')ring()})}
      B.refresh();return
    }
    if(a==='med-pause'&&s.timer){pause(s.timer);B.refresh();return}
    if(a==='med-resume'&&s.timer&&!s.timer.complete){
      const t=s.timer;if(t.bell)enableSound();t.startedAt=Date.now();t.running=true;B.refresh();return
    }
    if(a==='med-cancel'&&s.timer){
      if(!confirm('Discard this session without logging it?'))return;
      pause(s.timer);s.timer=null;B.refresh();return
    }
    if(a==='med-finish'&&s.timer){
      const t=s.timer;pause(t);
      if(t.elapsed<6){B.notice('Practise for at least a few seconds before logging, or cancel the session.');B.refresh();return}
      const p=getPractice(t.practice);
      s.logDraft={date:t.date,title:p.title,practice:p.id,kind:p.group,minutes:Math.round(t.elapsed/6)/10,seconds:Math.round(t.elapsed),notes:t.notes||''};
      s.timer=null;s.screen='log';B.refresh();return
    }
    if(a==='med-edit'){
      const r=B.records().find(x=>String(x.id)===button.dataset.record);
      if(r){s.logDraft={...r};s.screen='log';B.refresh()}return
    }
    if(a==='med-delete'){B.remove(button.dataset.record);return}
    if(a==='med-more'){s.historyLimit=(s.historyLimit||20)+20;B.refresh();return}
    if(a==='med-log-back'){s.logDraft=null;s.screen='history';B.refresh();return}
    if(a==='med-save'){
      const date=B.value('bmed-date'),minutes=Number(B.value('bmed-actual')),p=getPractice(B.value('bmed-kind')),title=(B.value('bmed-title')||'').trim()||p.title,notes=(B.value('bmed-notes')||'').trim();
      if(!date||date>B.today()||!Number.isFinite(minutes)||minutes<.1||minutes>1440){
        B.notice('Choose a date no later than today and an actual duration from 0.1 to 1,440 minutes.');return
      }
      const prior=s.logDraft||{},rec={...prior,date,title:title.slice(0,100),practice:p.id,kind:p.group,minutes:Math.round(minutes*10)/10,notes:notes.slice(0,1200),loggedAt:prior.loggedAt||new Date().toISOString()};
      if(prior.seconds!==undefined&&prior.minutes!==rec.minutes)delete rec.seconds;
      // The core performs transactional storage and returns false on failure.
      s.screen='history';s.logDraft=null;
      if(!B.save(rec)){s.screen='log';s.logDraft=rec;B.refresh();return}
      B.notice('Session saved.');return
    }
  }
  function validateRecord(r){
    if(!r||typeof r!=='object'||Array.isArray(r))return false;
    const keys=['id','date','title','practice','kind','minutes','notes','loggedAt','seconds','habitCredit'];
    if(!Object.keys(r).every(k=>keys.includes(k)))return false;
    const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(id)&&!(id in Object.prototype);
    if(!idOK(r.id)||typeof r.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))return false;
    const day=new Date(r.date+'T12:00:00Z');
    if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==r.date)return false;
    const p=practices.find(p=>p.id===r.practice);
    if(!p||r.kind!==p.group||typeof r.title!=='string'||!r.title.trim()||r.title.length>100)return false;
    if(typeof r.minutes!=='number'||!Number.isFinite(r.minutes)||r.minutes<.1||r.minutes>1440||Math.round(r.minutes*10)/10!==r.minutes)return false;
    if(typeof r.notes!=='string'||r.notes.length>1200||typeof r.loggedAt!=='string'||r.loggedAt.length!==24)return false;
    const logged=new Date(r.loggedAt);
    if(!Number.isFinite(logged.getTime())||logged.toISOString()!==r.loggedAt)return false;
    if(r.seconds!==undefined&&(!Number.isInteger(r.seconds)||r.seconds<6||r.seconds>180*60||Math.abs(r.seconds-r.minutes*60)>4))return false;
    if(r.habitCredit!==undefined){
      if(typeof r.habitCredit!=='string')return false;
      const parts=r.habitCredit.split('|');if(parts.length!==2||!idOK(parts[0])||parts[1]!==r.date)return false
    }
    return true
  }
  BECOMING_MODULES.meditation={title:'Meditation & Mindfulness',icon:'◉',description:'Practise calm, awareness and reflective attention.',render,action,validateRecord,
    summary(B){const s=period(B,7);return fmtMinutes(s.minutes)+' · '+s.sessions+' '+(s.sessions===1?'session':'sessions')+' this week'},
    // Core can call this when switching pages to immediately stop the sound/timer.
    leave(B){const t=B.state.timer;if(t?.running)pause(t)}
  };
})();
;
/* Becoming · Exercise & Fitness. All records belong to the local Becoming store. */
(function(){
  'use strict';
  var MOD='fitness';
  var TYPES={strength:'Strength training',cardio:'Cardio',mobility:'Mobility',recovery:'Rest & recovery',sport:'Sport / other activity'};
  // Original catalog; names remain stable so earlier exercise history is preserved.
  var LIBRARY=[
    ['Chest','Bench press|Barbell','Incline dumbbell press|Dumbbells','Push-up|Bodyweight','Cable fly|Cable','Incline bench press|Barbell','Dumbbell bench press|Dumbbells','Pec deck|Machine','Chest press|Machine','Chest dip|Bodyweight'],
    ['Back','Pull-up|Bodyweight','Lat pulldown|Cable','Barbell row|Barbell','Seated cable row|Cable','Chin-up|Bodyweight','One-arm dumbbell row|Dumbbells','Chest-supported row|Dumbbells','T-bar row|Barbell','Straight-arm pulldown|Cable','Reverse fly|Dumbbells'],
    ['Shoulders','Overhead press|Barbell','Lateral raise|Dumbbells','Face pull|Cable','Dumbbell shoulder press|Dumbbells','Arnold press|Dumbbells','Cable lateral raise|Cable','Reverse pec deck|Machine','Front raise|Dumbbells'],
    ['Arms','Biceps curl|Dumbbells','Hammer curl|Dumbbells','Triceps pushdown|Cable','Triceps extension|Dumbbells','EZ-bar curl|Barbell','Preacher curl|Barbell','Cable curl|Cable','Overhead cable extension|Cable','Close-grip bench press|Barbell','Bench dip|Bodyweight'],
    ['Legs','Squat|Barbell','Leg press|Machine','Romanian deadlift|Barbell','Lunge|Bodyweight','Leg curl|Machine','Calf raise|Bodyweight','Deadlift|Barbell','Goblet squat|Dumbbells','Bulgarian split squat|Dumbbells','Leg extension|Machine','Hip thrust|Barbell','Glute bridge|Bodyweight','Seated calf raise|Machine','Step-up|Bodyweight','Hack squat|Machine','Farmer carry|Dumbbells'],
    ['Core','Plank|Bodyweight','Crunch|Bodyweight','Dead bug|Bodyweight','Pallof press|Cable','Side plank|Bodyweight','Bird dog|Bodyweight','Hanging knee raise|Bodyweight','Cable crunch|Cable','Ab wheel rollout|Other'],
    ['Cardio','Walking|Bodyweight','Running|Bodyweight','Cycling|Other','Swimming|Bodyweight','Rowing|Machine','Elliptical|Machine','Jump rope|Other','Stair climber|Machine'],
    ['Mobility','Stretching|Bodyweight','Yoga|Bodyweight','Dynamic warm-up|Bodyweight','Thoracic rotation|Bodyweight','Hip flexor stretch|Bodyweight','Band pull-apart|Resistance band']
  ];
  var TEMPLATES={
    push:['Push',['Bench press','Incline dumbbell press','Overhead press','Lateral raise','Triceps pushdown']],
    pull:['Pull',['Lat pulldown','Barbell row','Face pull','Biceps curl']],
    legs:['Legs',['Squat','Romanian deadlift','Leg press','Leg curl','Calf raise']],
    upper:['Upper body',['Bench press','Seated cable row','Dumbbell shoulder press','Lat pulldown','Biceps curl','Triceps pushdown']],
    lower:['Lower body',['Squat','Romanian deadlift','Leg curl','Leg extension','Calf raise']],
    full:['Full body',['Goblet squat','Dumbbell bench press','One-arm dumbbell row','Romanian deadlift','Dumbbell shoulder press','Plank']],
    home:['Home · no equipment',['Push-up','Lunge','Glute bridge','Bird dog','Crunch']]
  };
  var DEFAULT_ROW={exercise:'',sets:3,reps:10,repsMax:'',restSeconds:90,weight:''};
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
  function libraryEntries(B){var out=[];LIBRARY.forEach(function(g){g.slice(1).forEach(function(name){var parts=name.split('|');out.push({title:parts[0],group:g[0],equipment:parts[1]})})});return out.concat(records(B,'exercise'))}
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
      return '<div class="b-row"><span>'+esc(B,niceDate(w.begin).replace(/ \d{4}$/,''))+' – '+esc(B,niceDate(w.finish).replace(/ \d{4}$/,''))+'</span><strong>'+fmt(w.minutes)+' min · '+w.count+'</strong></div><progress value="'+w.minutes+'" max="'+mx+'" aria-label="'+esc(B,fmt(w.minutes)+' minutes')+'" style="width:100%;accent-color:var(--bc)"></progress>'
    }).join(''))
  }
  function plans(B){
    var ps=records(B,'plan');
    return card(B,'Workout plans','<p class="b-muted">Save routines and start a workout without re-entering every exercise.</p><div class="b-actions">'+primary(B,'New plan','fit-new-plan')+'</div>'+
      (ps.length?ps.map(function(p){return '<div class="b-card"><strong>'+esc(B,p.title)+'</strong><p class="b-muted">'+(p.rows||[]).length+' exercises · '+(p.rows||[]).reduce(function(n,r){return n+r.sets},0)+' sets planned</p><p>'+esc(B,(p.rows||[]).map(function(r){return r.exercise}).join(' · '))+'</p><div class="b-actions">'+primaryWithId(B,'Start','fit-start-plan',p.id)+btn(B,'Edit','fit-edit-plan',id(B,p.id))+btn(B,'Delete','fit-remove',id(B,p.id))+'</div></div>'}).join(''):'<p>No saved plans yet.</p>'))+
      card(B,'Start with a template','<p>Choose a Push, Pull, Legs, Upper/Lower, Full body or Home routine. Adjust the exercises, sets and loads to suit you before saving.</p><div class="b-actions">'+Object.entries(TEMPLATES).map(function(kv){return btn(B,kv[1][0],'fit-template',id(B,kv[0]))}).join('')+'</div>')+nav(B,'plans')
  }
  function primaryWithId(B,label,a,rid){return '<button type="button" class="b-btn b-primary" data-baction="'+esc(B,a)+'"'+id(B,rid)+'>'+esc(B,label)+'</button>'}
  function startPlan(B,p){
    var sets=[];(p.rows||[]).forEach(function(r){for(var j=0;j<r.sets&&sets.length<200;j++)sets.push({exercise:r.exercise,reps:r.reps,weight:r.weight??'',planned:true,done:false,targetReps:r.reps,targetMax:r.repsMax||r.reps,restSeconds:r.restSeconds||90})});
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
      '<h3>Exercises</h3><p class="b-muted">Choose sets, a repetition target or range, rest interval, and weight (kg). Leave weight blank for bodyweight or when not decided.</p>'+
      d.rows.map(function(r,i){return '<div class="b-card"><div class="b-row"><strong>Exercise '+(i+1)+'</strong>'+btn(B,'Remove','fit-remove-row',id(B,i))+'</div>'+txt(B,'Exercise','name-'+i,r.exercise,100)+'<div class="b-grid"><div>'+num(B,'Sets','sets-'+i,r.sets,1,50,1)+'</div><div>'+num(B,'Reps / set','reps-'+i,r.reps,1,1000,1)+'</div><div>'+num(B,'Max reps (range)','repsMax-'+i,r.repsMax??'',1,1000,1)+'</div><div>'+num(B,'Rest (seconds)','rest-'+i,r.restSeconds??90,10,900,1)+'</div><div>'+num(B,'Weight (kg)','weight-'+i,r.weight,0,2000,0.25)+'</div></div></div>'}).join('')+
      '<div class="b-actions">'+btn(B,'+ Add exercise','fit-add-row')+'</div>'+picker(B)+'<div class="b-actions">'+primary(B,'Save plan','fit-save-plan')+'</div>')
  }
  function sessionEditor(B,d){
    var strength=d.activity==='strength',recovery=d.activity==='recovery',planned=d.sets.filter(function(r){return r.planned});
    return formBack(B)+card(B,d.id?'Edit activity':'Log activity',txt(B,'Activity name','title',d.title)+select(B,'Activity type','type',TYPES,d.activity)+
      field(B,'Date','date','date',d.date,'max="'+B.today()+'"')+num(B,'Duration (minutes)','minutes',d.minutes,0,1440,1)+
      (d.startedAt&&!d.id?btn(B,'Use elapsed time','fit-elapsed'):'')+
      (d.activity==='cardio'?num(B,'Distance (km)','distance',d.distance,0,2000,0.01):'')+
      (recovery?'<p class="b-muted">Record intentional rest. Duration can be zero.</p>':'')+textarea(B,'Notes','notes',d.notes))+
      (strength?card(B,'Workout sets','<p class="b-muted">Enter actual repetitions and weight. In a planned workout tap Log set after each set you actually finish; unlogged planned sets are not saved. Leave weight blank for bodyweight.</p>'+(planned.length?'<p class="b-muted">'+planned.filter(function(r){return r.done}).length+' / '+planned.length+' planned sets logged</p>':'')+timer(B)+
        d.sets.map(function(r,i){return '<div class="b-card"><div class="b-row"><strong>Set '+(i+1)+'</strong>'+btn(B,'Remove','fit-remove-row',id(B,i))+'</div>'+txt(B,'Exercise','name-'+i,r.exercise,100)+(r.planned?'<small class="b-muted">Target: '+r.targetReps+(r.targetMax>r.targetReps?'–'+r.targetMax:'')+' reps · '+r.restSeconds+' s rest</small>':'')+previousSet(B,r.exercise,d.id)+'<div class="b-grid"><div>'+num(B,'Reps','reps-'+i,r.reps,1,1000,1)+'</div><div>'+num(B,'Weight (kg)','weight-'+i,r.weight,0,2000,0.25)+'</div></div>'+(r.planned?btn(B,r.done?'✓ Logged · undo':'Log set & rest','fit-log-set',id(B,i)+' aria-pressed="'+!!r.done+'"'):'')+'</div>'}).join('')+
        '<div class="b-actions">'+btn(B,'+ Add set','fit-add-row')+'</div>'+picker(B)):'')+
      card(B,'Finish','<div class="b-actions">'+primary(B,'Save activity','fit-save-session')+'</div><p class="b-muted">Saving creates one session in your history.</p>')
  }
  function filters(B){return B.state.libraryFilter||{search:'',group:'',equipment:''}}
  function libraryResults(B){
    var f=filters(B),q=f.search.toLowerCase();
    return libraryEntries(B).filter(function(e){return (!q||[e.title,e.group,e.equipment].join(' ').toLowerCase().includes(q))&&(!f.group||e.group===f.group)&&(!f.equipment||e.equipment===f.equipment)})
  }
  function filterFields(B){
    var f=filters(B),list=libraryEntries(B),groups=Object.assign(Object.create(null),{'':'All muscle groups'}),equipment=Object.assign(Object.create(null),{'':'All equipment'});
    list.forEach(function(e){if(e.group)groups[e.group]=e.group;if(e.equipment)equipment[e.equipment]=e.equipment});
    return txt(B,'Search exercises','filter-search',f.search,100)+'<div class="b-grid"><div>'+select(B,'Muscle group','filter-group',groups,f.group)+'</div><div>'+select(B,'Equipment','filter-equipment',equipment,f.equipment)+'</div></div><div class="b-actions">'+btn(B,'Apply filters','fit-filter')+btn(B,'Clear','fit-clear-filter')+'</div>'
  }
  function picker(B){
    var list=libraryResults(B);
    return '<details'+(B.state.pickerOpen?' open':'')+'><summary>Choose from exercise library</summary>'+filterFields(B)+'<p class="b-muted">'+list.length+' matching exercises</p>'+list.map(function(e){return btn(B,e.title,'fit-pick',id(B,e.title))}).join(' ')+'</details>'
  }
  function library(B){
    var list=libraryResults(B),custom=records(B,'exercise'),f=filters(B),grouped=new Map();list.forEach(function(e){var g=e.group||'Custom';if(!grouped.has(g))grouped.set(g,[]);grouped.get(g).push(e)});
    return nav(B,'library')+card(B,'Exercise library',filterFields(B)+primary(B,'Add custom exercise','fit-new-exercise')+'<p class="b-muted">'+list.length+' matching exercises · '+custom.length+' custom</p>'+
      (list.length?Array.from(grouped).map(function(g){return '<details'+(f.group||f.search||f.equipment?' open':'')+'><summary>'+esc(B,g[0])+' · '+g[1].length+'</summary>'+g[1].map(function(e){return '<div class="b-row"><div><strong>'+esc(B,e.title)+'</strong><p class="b-muted">'+esc(B,e.equipment||'Any equipment')+'</p>'+(e.notes?'<p>'+esc(B,e.notes)+'</p>':'')+'</div><div class="b-actions">'+btn(B,'Progress','fit-exercise-progress',id(B,e.title))+(e.id?btn(B,'Edit','fit-edit-exercise',id(B,e.id))+btn(B,'Delete','fit-remove',id(B,e.id)):'')+'</div></div>'}).join('')+'</details>'}).join(''):'<p>No matching exercises.</p>'))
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
  function estimated1RM(sets){
    var vals=sets.filter(function(r){return typeof r.weight==='number'&&r.weight>0&&r.reps>=1&&r.reps<=10}).map(function(r){return r.reps===1?r.weight:r.weight*(1+r.reps/30)});
    return vals.length?Math.max(...vals):null
  }
  function exerciseProgress(B){
    var name=B.state.exerciseName||'',key=name.trim().toLocaleLowerCase();
    var list=sessions(B).filter(function(s){return s.activity==='strength'}).map(function(s){var sets=(s.sets||[]).filter(function(r){return r.exercise.trim().toLocaleLowerCase()===key});return {date:s.date,sets:sets,volume:volume({sets:sets}),estimate:estimated1RM(sets)}}).filter(function(s){return s.sets.length});
    var max=Math.max(1,...list.map(function(s){return s.volume})),best=list.map(function(s){return s.estimate}).filter(function(n){return n!==null});
    return btn(B,'‹ Back','fit-progress-back')+card(B,name,'<div class="b-grid">'+stat(B,'Sessions',list.length)+stat(B,'Best estimated 1RM',best.length?fmt(Math.max(...best))+' kg':'Not available')+'</div><p class="b-muted">Estimated one-rep maximum uses Epley on logged weighted sets of 2–10 reps (a single rep uses its logged weight). It is not a recommended training weight. Volume includes recorded external weight only.</p>')+
      card(B,'Exercise history',list.length?list.map(function(s){return '<div class="b-card"><strong>'+esc(B,niceDate(s.date))+'</strong><p>'+esc(B,s.sets.map(function(r){return r.reps+' reps'+(r.weight!==''?' @ '+fmt(r.weight)+' kg':'')}).join(' · '))+'</p><p class="b-muted">'+fmt(s.volume)+' kg × reps'+(s.estimate!==null?' · Est. 1RM '+fmt(s.estimate)+' kg':'')+'</p><progress value="'+s.volume+'" max="'+max+'" aria-label="Logged weight times repetitions" style="width:100%;accent-color:var(--b-accent)"></progress></div>'}).join(''):'<p>No logged sets yet for this exercise.</p>')+nav(B,'history')
  }
  function personalRecords(B){
    var best=new Map();
    sessions(B).filter(function(s){return s.activity==='strength'}).forEach(function(s){(s.sets||[]).forEach(function(r){
      var k=r.exercise.trim().toLocaleLowerCase(),entry=best.get(k)||{name:r.exercise,weight:null,reps:0,day:s.date};
      if(r.weight!==''&&r.weight!=null&&(entry.weight===null||Number(r.weight)>entry.weight)){entry.weight=Number(r.weight);entry.weightDay=s.date}
      if(r.reps>entry.reps){entry.reps=r.reps;entry.repsDay=s.date}
      best.set(k,entry)
    })});
    var list=Array.from(best.values()).sort(function(a,b){return a.name.localeCompare(b.name)});
    return card(B,'Personal bests',list.length?'<p class="b-muted">Best single-set weight and repetitions are separate measures; they may come from different sessions.</p>'+list.map(function(r){return '<div class="b-row"><div><strong>'+esc(B,r.name)+'</strong><p class="b-muted">Most reps: '+r.reps+' · '+esc(B,niceDate(r.repsDay))+'</p>'+(r.weight!==null?'<small>Heaviest: '+fmt(r.weight)+' kg · '+esc(B,niceDate(r.weightDay))+'</small>':'')+'</div>'+btn(B,'Progress','fit-exercise-progress',id(B,r.name))+'</div>'}).join(''):'<p class="b-muted">Log your first strength session to see personal bests.</p>')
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
      d.rows.forEach(function(r,i){r.exercise=val(B,'name-'+i);r.sets=val(B,'sets-'+i);r.reps=val(B,'reps-'+i);r.repsMax=val(B,'repsMax-'+i);r.restSeconds=val(B,'rest-'+i);r.weight=val(B,'weight-'+i)})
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
      var item={exercise:r.exercise,reps:reps,weight:weight};if(plan){item.sets=n;var maxReps=r.repsMax===''||r.repsMax==null?'':valnum(r.repsMax,reps,1000,true),rest=valnum(String(r.restSeconds??90),10,900,true);if(maxReps===null||rest===null){B.notice('Check the repetition range and rest interval for exercise '+(i+1)+'.');return null}item.repsMax=maxReps;item.restSeconds=rest}out.push(item)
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
      var actual=d.sets.filter(function(r){return !r.planned||r.done});
      if(d.activity==='strength'&&actual.length<d.sets.length&&!confirm('Save only completed sets? Unlogged planned sets will not be saved.'))return;
      var sets=d.activity==='strength'?normalizeRows(B,actual,false):[];
      if(!sets)return;
      var distance=d.activity==='cardio'&&d.distance!==''?valnum(d.distance,0,2000,false):'';
      if(distance===null){B.notice('Enter a valid distance or leave it blank.');return}
      var session={id:d.id,kind:d.activity==='recovery'?'recovery':'session',title:d.title,date:d.date,activity:d.activity,minutes:mins,distance:distance,sets:sets,notes:d.notes,created:d.created||new Date().toISOString()};if(d.planId&&d.activity==='strength')session.planId=d.planId;
      save(B,'history',session)
    }else if(d.kind==='exercise'){
      if(d.title.length>100){B.notice('Exercise name must be 100 characters or fewer.');return}
      if(libraryEntries(B).some(function(r){return (!r.id||r.id!==d.id)&&r.title.trim().toLowerCase()===d.title.toLowerCase()})){B.notice('That exercise name already exists.');return}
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
    if(p==='progress')return exerciseProgress(B);
    return home(B)
  }
  function action(B,a,button){
    var rid=button&&button.dataset.fid,d=B.state.draft,r=rid!==undefined?find(B,rid):null;
    if(['fit-home','fit-plans','fit-library','fit-history'].includes(a))return go(B,a.slice(4));
    if(a==='fit-exercise-progress'){B.state.exerciseName=rid;B.state.progressFrom=B.state.page==='library'?'library':'history';return go(B,'progress')}
    if(a==='fit-progress-back')return go(B,B.state.progressFrom||'history');
    if(a==='fit-filter'||a==='fit-clear-filter'){if(d){capture(B);B.state.pickerOpen=true}B.state.libraryFilter=a==='fit-clear-filter'?{search:'',group:'',equipment:''}:{search:val(B,'filter-search'),group:val(B,'filter-group'),equipment:val(B,'filter-equipment')};B.refresh();return}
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
    if(a==='fit-log-set'&&d.kind==='session') {capture(B);var set=d.sets[Number(rid)];if(!set||!set.planned)return;if(set.done){set.done=false;B.refresh();return}if(!normalizeRows(B,[set],false))return;set.done=true;var sec=set.restSeconds||90;d.rest={seconds:sec,remaining:sec,deadline:Date.now()+sec*1000};B.refresh();return}
    if(['fit-add-row','fit-remove-row','fit-pick'].includes(a)){
      capture(B);var list=d.kind==='plan'?d.rows:d.sets;if(!list)return;
      if(a==='fit-remove-row'){var i=Number(rid);if(Number.isInteger(i)&&i>=0&&i<list.length)list.splice(i,1)}
      else{
        if(list.length>=200){B.notice('Maximum 200 entries.');return}
        var next=d.kind==='plan'?copy(DEFAULT_ROW):a==='fit-add-row'&&list.length?copy(list[list.length-1]):{exercise:'',reps:'',weight:''};
        if(a==='fit-pick'){next.exercise=rid;B.state.pickerOpen=false}if(a==='fit-add-row'&&next.planned)next.done=false;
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
    return rows.every(function(x){return x&&str(x.exercise,100)&&x.exercise.trim()&&n(x.reps,1,1000,true)&&(x.weight===''||n(x.weight,0,2000,false))&&(!isPlan||(n(x.sets,1,50,true)&&(x.repsMax===undefined||x.repsMax===''||n(x.repsMax,x.reps,1000,true))&&(x.restSeconds===undefined||n(x.restSeconds,10,900,true))))})&&(!isPlan||rows.reduce(function(sum,r){return sum+r.sets},0)<=200)
  }
  BECOMING_MODULES[MOD]={title:'Exercise & Fitness',icon:'🏋',description:'Plan workouts, record activity, recover and track your progress.',render:render,action:action,validateRecord:validateRecord};
})();
;
/* Becoming: Nutrition. Offline food reference: USDA ARS FoodData Central, SR Legacy April 2018.
   https://fdc.nal.usda.gov/download-datasets/ – CC0 1.0. Values per 100 g; unreported values omitted.
   Data subset extracted by FDC ID from original food.csv and food_nutrient.csv. */
(function(){
'use strict';
const PRESETS = [{"id":"fdc-170567","kind":"preset","title":"Almonds","sourceTitle":"Nuts, almonds","fdc":170567,"nutrients":{"vitD":0.0,"protein":21.15,"fibre":12.5,"iron":3.71,"magnesium":270.0,"satfat":3.802,"folate":44.0,"fat":49.93,"carbs":21.55,"kcal":579.0,"calcium":269.0,"potassium":733.0,"zinc":3.12,"vitC":0.0,"vitA":0.0,"sodium":1.0,"sugar":4.35,"vitB12":0.0}},{"id":"fdc-171688","kind":"preset","title":"Apple, raw, with skin","sourceTitle":"Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)","fdc":171688,"nutrients":{"folate":3.0,"carbs":13.81,"kcal":52.0,"satfat":0.028,"fat":0.17,"sugar":10.39,"calcium":6.0,"potassium":107.0,"zinc":0.04,"vitA":3.0,"fibre":2.4,"iron":0.12,"magnesium":5.0,"sodium":1.0,"protein":0.26,"vitB12":0.0,"vitC":4.6,"vitD":0.0}},{"id":"fdc-175168","kind":"preset","title":"Atlantic salmon, cooked","sourceTitle":"Fish, salmon, Atlantic, farmed, cooked, dry heat","fdc":175168,"nutrients":{"calcium":15.0,"sugar":0.0,"vitA":69.0,"vitD":13.1,"satfat":2.397,"potassium":384.0,"zinc":0.43,"fat":12.35,"carbs":0.0,"protein":22.1,"vitC":3.7,"folate":34.0,"vitB12":2.8,"fibre":0.0,"iron":0.34,"magnesium":30.0,"sodium":61.0,"kcal":206.0}},{"id":"fdc-171705","kind":"preset","title":"Avocado, raw","sourceTitle":"Avocados, raw, all commercial varieties","fdc":171705,"nutrients":{"vitC":10.0,"vitA":7.0,"protein":2.0,"fibre":6.7,"iron":0.55,"magnesium":29.0,"sodium":7.0,"fat":14.66,"sugar":0.66,"calcium":12.0,"potassium":485.0,"zinc":0.64,"folate":81.0,"vitB12":0.0,"satfat":2.126,"carbs":8.53,"kcal":160.0,"vitD":0.0}},{"id":"fdc-173944","kind":"preset","title":"Banana, raw","sourceTitle":"Bananas, raw","fdc":173944,"nutrients":{"satfat":0.112,"vitA":3.0,"carbs":22.84,"kcal":89.0,"vitB12":0.0,"vitD":0.0,"vitC":8.7,"folate":20.0,"fibre":2.6,"iron":0.26,"magnesium":27.0,"sodium":1.0,"protein":1.09,"sugar":12.23,"calcium":5.0,"potassium":358.0,"zinc":0.15,"fat":0.33}},{"id":"fdc-173227","kind":"preset","title":"Black tea, brewed, plain","sourceTitle":"Beverages, tea, black, brewed, prepared with tap water","fdc":173227,"nutrients":{"sugar":0.0,"vitA":0.0,"fibre":0.0,"iron":0.02,"magnesium":3.0,"sodium":3.0,"protein":0.0,"satfat":0.002,"vitC":0.0,"folate":5.0,"vitB12":0.0,"fat":0.0,"carbs":0.3,"kcal":1.0,"calcium":0.0,"potassium":37.0,"zinc":0.02,"vitD":0.0}},{"id":"fdc-171711","kind":"preset","title":"Blueberries, raw","sourceTitle":"Blueberries, raw","fdc":171711,"nutrients":{"potassium":77.0,"sodium":1.0,"vitC":9.7,"carbs":14.49,"kcal":57.0,"vitB12":0.0,"zinc":0.16,"sugar":9.96,"calcium":6.0,"fat":0.33,"satfat":0.028,"folate":6.0,"fibre":2.4,"iron":0.28,"magnesium":6.0,"vitA":3.0,"protein":0.74,"vitD":0.0}},{"id":"fdc-169967","kind":"preset","title":"Broccoli, boiled, unsalted","sourceTitle":"Broccoli, cooked, boiled, drained, without salt","fdc":169967,"nutrients":{"vitC":64.9,"vitB12":0.0,"fat":0.41,"sugar":1.39,"calcium":40.0,"potassium":293.0,"zinc":0.45,"folate":108.0,"fibre":3.3,"iron":0.67,"magnesium":21.0,"sodium":41.0,"protein":2.38,"carbs":7.18,"kcal":35.0,"satfat":0.079,"vitA":77.0,"vitD":0.0}},{"id":"fdc-170287","kind":"preset","title":"Bulgur, cooked","sourceTitle":"Bulgur, cooked","fdc":170287,"nutrients":{"vitA":0.0,"sugar":0.1,"fibre":4.5,"iron":0.96,"magnesium":32.0,"sodium":5.0,"satfat":0.042,"vitC":0.0,"folate":18.0,"vitB12":0.0,"protein":3.08,"fat":0.24,"carbs":18.58,"kcal":83.0,"calcium":10.0,"potassium":68.0,"zinc":0.57,"vitD":0.0}},{"id":"fdc-170393","kind":"preset","title":"Carrots, raw","sourceTitle":"Carrots, raw","fdc":170393,"nutrients":{"satfat":0.032,"iron":0.3,"magnesium":12.0,"sodium":69.0,"vitC":5.9,"folate":19.0,"protein":0.93,"fat":0.24,"calcium":33.0,"potassium":320.0,"zinc":0.24,"vitB12":0.0,"sugar":4.74,"carbs":9.58,"kcal":41.0,"vitA":835.0,"fibre":2.8,"vitD":0.0}},{"id":"fdc-171477","kind":"preset","title":"Chicken breast, roasted, meat only","sourceTitle":"Chicken, broilers or fryers, breast, meat only, cooked, roasted","fdc":171477,"nutrients":{"vitD":0.1,"vitA":6.0,"fat":3.57,"carbs":0.0,"kcal":165.0,"calcium":15.0,"potassium":256.0,"zinc":1.0,"protein":31.02,"fibre":0.0,"iron":1.04,"magnesium":29.0,"sodium":74.0,"satfat":1.01,"vitC":0.0,"folate":4.0,"vitB12":0.34,"sugar":0.0}},{"id":"fdc-173757","kind":"preset","title":"Chickpeas, cooked, unsalted","sourceTitle":"Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt","fdc":173757,"nutrients":{"fibre":7.6,"sugar":4.8,"vitA":1.0,"carbs":27.42,"kcal":164.0,"vitD":0.0,"fat":2.59,"calcium":49.0,"potassium":291.0,"zinc":1.53,"iron":2.89,"magnesium":48.0,"sodium":7.0,"protein":8.86,"vitC":1.3,"folate":172.0,"vitB12":0.0,"satfat":0.269}},{"id":"fdc-171890","kind":"preset","title":"Coffee, brewed, plain","sourceTitle":"Beverages, coffee, brewed, prepared with tap water","fdc":171890,"nutrients":{"vitC":0.0,"sugar":0.0,"kcal":1.0,"protein":0.12,"satfat":0.002,"fat":0.02,"carbs":0.0,"calcium":2.0,"potassium":49.0,"zinc":0.02,"fibre":0.0,"iron":0.01,"magnesium":3.0,"sodium":2.0,"folate":2.0,"vitB12":0.0,"vitA":0.0,"vitD":0.0}},{"id":"fdc-172182","kind":"preset","title":"Cottage cheese, 2% milkfat","sourceTitle":"Cheese, cottage, lowfat, 2% milkfat","fdc":172182,"nutrients":{"vitA":68.0,"fat":2.27,"carbs":4.76,"kcal":81.0,"sugar":4.0,"calcium":111.0,"potassium":125.0,"zinc":0.51,"protein":10.45,"satfat":1.235,"folate":8.0,"vitB12":0.47,"iron":0.13,"magnesium":9.0,"sodium":308.0,"vitC":0.0,"fibre":0.0,"vitD":0.0}},{"id":"fdc-169700","kind":"preset","title":"Couscous, cooked","sourceTitle":"Couscous, cooked","fdc":169700,"nutrients":{"sugar":0.1,"vitA":0.0,"vitD":0.0,"fat":0.16,"carbs":23.22,"kcal":112.0,"calcium":8.0,"potassium":58.0,"zinc":0.26,"vitC":0.0,"folate":15.0,"vitB12":0.0,"fibre":1.4,"iron":0.38,"magnesium":8.0,"sodium":5.0,"protein":3.79,"satfat":0.029}},{"id":"fdc-168409","kind":"preset","title":"Cucumber, raw, with peel","sourceTitle":"Cucumber, with peel, raw","fdc":168409,"nutrients":{"carbs":3.63,"kcal":15.0,"sugar":1.67,"vitA":5.0,"satfat":0.037,"sodium":2.0,"vitB12":0.0,"calcium":16.0,"potassium":147.0,"zinc":0.2,"fat":0.11,"vitC":2.8,"folate":7.0,"fibre":0.5,"iron":0.28,"magnesium":13.0,"protein":0.65,"vitD":0.0}},{"id":"fdc-173424","kind":"preset","title":"Egg, hard-boiled","sourceTitle":"Egg, whole, cooked, hard-boiled","fdc":173424,"nutrients":{"sugar":1.12,"fibre":0.0,"kcal":155.0,"vitA":149.0,"vitD":2.2,"protein":12.58,"iron":1.19,"magnesium":10.0,"sodium":124.0,"vitC":0.0,"folate":44.0,"vitB12":1.11,"satfat":3.267,"calcium":50.0,"potassium":126.0,"zinc":1.05,"fat":10.61,"carbs":1.12}},{"id":"fdc-173420","kind":"preset","title":"Feta cheese","sourceTitle":"Cheese, feta","fdc":173420,"nutrients":{"vitD":0.4,"vitA":125.0,"sugar":0.0,"fat":21.49,"carbs":3.88,"kcal":265.0,"satfat":13.3,"sodium":1139.0,"calcium":493.0,"potassium":62.0,"zinc":2.88,"protein":14.21,"fibre":0.0,"iron":0.65,"magnesium":19.0,"vitC":0.0,"folate":32.0,"vitB12":1.69}},{"id":"fdc-169230","kind":"preset","title":"Garlic, raw","sourceTitle":"Garlic, raw","fdc":169230,"nutrients":{"carbs":33.06,"kcal":149.0,"vitA":0.0,"sugar":1.0,"satfat":0.089,"vitC":31.2,"folate":3.0,"vitB12":0.0,"fibre":2.1,"iron":1.7,"magnesium":25.0,"sodium":17.0,"protein":6.36,"calcium":181.0,"potassium":401.0,"zinc":1.16,"fat":0.5,"vitD":0.0}},{"id":"fdc-174683","kind":"preset","title":"Grapes, raw","sourceTitle":"Grapes, red or green (European type, such as Thompson seedless), raw","fdc":174683,"nutrients":{"sugar":15.48,"calcium":10.0,"potassium":191.0,"fat":0.16,"protein":0.72,"folate":2.0,"vitA":3.0,"fibre":0.9,"iron":0.36,"magnesium":7.0,"sodium":2.0,"zinc":0.07,"carbs":18.1,"kcal":69.0,"satfat":0.054,"vitC":3.2,"vitB12":0.0,"vitD":0.0}},{"id":"fdc-170894","kind":"preset","title":"Greek yoghurt, plain, nonfat","sourceTitle":"Yogurt, Greek, plain, nonfat (Includes foods for USDA's Food Distribution Program)","fdc":170894,"nutrients":{"magnesium":11.0,"fibre":0.0,"vitC":0.0,"folate":7.0,"vitB12":0.75,"iron":0.07,"protein":10.19,"satfat":0.117,"sodium":36.0,"vitA":1.0,"vitD":0.0,"fat":0.39,"carbs":3.6,"kcal":59.0,"sugar":3.24,"calcium":110.0,"potassium":141.0,"zinc":0.52}},{"id":"fdc-171304","kind":"preset","title":"Greek yoghurt, plain, whole milk","sourceTitle":"Yogurt, Greek, plain, whole milk","fdc":171304,"nutrients":{"protein":9.0,"fibre":0.0,"iron":0.0,"magnesium":11.0,"sodium":35.0,"vitA":2.0,"vitD":0.0,"vitC":0.0,"folate":5.0,"vitB12":0.75,"sugar":4.0,"calcium":100.0,"potassium":141.0,"zinc":0.52,"fat":5.0,"carbs":3.98,"kcal":97.0,"satfat":2.395}},{"id":"fdc-171793","kind":"preset","title":"Ground beef patty, 90% lean, pan-broiled","sourceTitle":"Beef, ground, 90% lean meat / 10% fat, patty, cooked, pan-broiled","fdc":171793,"nutrients":{"kcal":204.0,"fibre":0.0,"vitC":0.0,"carbs":0.0,"sugar":0.0,"fat":10.68,"vitB12":2.79,"folate":8.0,"iron":2.77,"magnesium":23.0,"sodium":75.0,"protein":25.21,"calcium":15.0,"potassium":363.0,"zinc":6.33,"vitD":0.0,"vitA":3.0,"satfat":4.189}},{"id":"fdc-174289","kind":"preset","title":"Hummus, commercial","sourceTitle":"Hummus, commercial","fdc":174289,"nutrients":{"vitD":0.0,"vitB12":0.0,"vitC":0.0,"folate":48.0,"satfat":2.562,"protein":7.78,"fibre":5.5,"iron":2.54,"magnesium":75.0,"sodium":426.0,"vitA":1.0,"fat":17.82,"carbs":15.0,"kcal":237.0,"sugar":0.62,"calcium":47.0,"potassium":312.0,"zinc":1.44}},{"id":"fdc-172454","kind":"preset","title":"Hummus, homemade","sourceTitle":"Hummus, home prepared","fdc":172454,"nutrients":{"fat":8.59,"zinc":1.09,"vitC":7.9,"folate":59.0,"vitB12":0.0,"protein":4.86,"fibre":4.0,"sodium":242.0,"iron":1.56,"magnesium":29.0,"satfat":1.141,"vitA":0.0,"carbs":20.12,"kcal":177.0,"sugar":0.27,"calcium":49.0,"potassium":173.0,"vitD":0.0}},{"id":"fdc-167747","kind":"preset","title":"Lemon juice, raw","sourceTitle":"Lemon juice, raw","fdc":167747,"nutrients":{"vitB12":0.0,"vitD":0.0,"vitC":38.7,"folate":20.0,"vitA":0.0,"protein":0.35,"satfat":0.04,"fibre":0.3,"iron":0.08,"magnesium":6.0,"sodium":1.0,"sugar":2.52,"calcium":6.0,"potassium":103.0,"zinc":0.05,"fat":0.24,"carbs":6.9,"kcal":22.0}},{"id":"fdc-172421","kind":"preset","title":"Lentils, cooked, unsalted","sourceTitle":"Lentils, mature seeds, cooked, boiled, without salt","fdc":172421,"nutrients":{"sugar":1.8,"vitA":0.0,"carbs":20.13,"kcal":116.0,"vitD":0.0,"protein":9.02,"fibre":7.9,"iron":3.33,"magnesium":36.0,"sodium":2.0,"vitC":1.5,"folate":181.0,"vitB12":0.0,"satfat":0.053,"fat":0.38,"calcium":19.0,"potassium":369.0,"zinc":1.27}},{"id":"fdc-171986","kind":"preset","title":"Light tuna in water, drained, no salt","sourceTitle":"Fish, tuna, light, canned in water, without salt, drained solids","fdc":171986,"nutrients":{"protein":25.51,"iron":1.53,"magnesium":27.0,"folate":4.0,"vitB12":2.99,"satfat":0.234,"fat":0.82,"sugar":0.0,"calcium":11.0,"potassium":237.0,"kcal":116.0,"sodium":50.0,"zinc":0.77,"carbs":0.0,"fibre":0.0,"vitC":0.0}},{"id":"fdc-168191","kind":"preset","title":"Medjool dates","sourceTitle":"Dates, medjool","fdc":168191,"nutrients":{"fat":0.15,"sugar":66.47,"calcium":64.0,"potassium":696.0,"zinc":0.44,"protein":1.81,"fibre":6.7,"iron":0.9,"magnesium":54.0,"sodium":1.0,"vitA":7.0,"vitC":0.0,"folate":15.0,"carbs":74.97,"kcal":277.0,"vitD":0.0}},{"id":"fdc-171265","kind":"preset","title":"Milk, whole, fortified with vitamin D","sourceTitle":"Milk, whole, 3.25% milkfat, with added vitamin D","fdc":171265,"nutrients":{"vitA":46.0,"fat":3.25,"sugar":5.05,"carbs":4.8,"kcal":61.0,"satfat":1.865,"vitD":1.3,"folate":5.0,"fibre":0.0,"iron":0.03,"magnesium":10.0,"sodium":43.0,"protein":3.15,"vitC":0.0,"vitB12":0.45,"calcium":113.0,"potassium":132.0,"zinc":0.37}},{"id":"fdc-169705","kind":"preset","title":"Oats, dry","sourceTitle":"Oats (Includes foods for USDA's Food Distribution Program)","fdc":169705,"nutrients":{"fibre":10.6,"vitA":0.0,"iron":4.72,"magnesium":177.0,"sodium":2.0,"protein":16.89,"satfat":1.217,"vitC":0.0,"folate":56.0,"vitB12":0.0,"fat":6.9,"carbs":66.27,"kcal":389.0,"calcium":54.0,"potassium":429.0,"zinc":3.97,"vitD":0.0}},{"id":"fdc-171413","kind":"preset","title":"Olive oil","sourceTitle":"Oil, olive, salad or cooking","fdc":171413,"nutrients":{"fat":100.0,"carbs":0.0,"kcal":884.0,"calcium":1.0,"potassium":1.0,"zinc":0.0,"iron":0.56,"magnesium":0.0,"sodium":2.0,"protein":0.0,"vitA":0.0,"satfat":13.808,"fibre":0.0,"vitC":0.0,"folate":0.0,"vitB12":0.0,"sugar":0.0,"vitD":0.0}},{"id":"fdc-169094","kind":"preset","title":"Olives, canned, ripe","sourceTitle":"Olives, ripe, canned (small-extra large)","fdc":169094,"nutrients":{"sodium":735.0,"sugar":0.0,"calcium":88.0,"potassium":8.0,"zinc":0.22,"protein":0.84,"magnesium":4.0,"vitC":0.9,"folate":0.0,"vitB12":0.0,"satfat":2.279,"vitA":17.0,"fibre":1.6,"iron":6.28,"fat":10.9,"carbs":6.04,"kcal":116.0,"vitD":0.0}},{"id":"fdc-170000","kind":"preset","title":"Onions, raw","sourceTitle":"Onions, raw","fdc":170000,"nutrients":{"sugar":4.24,"calcium":23.0,"potassium":146.0,"zinc":0.17,"fat":0.1,"carbs":9.34,"kcal":40.0,"vitC":7.4,"folate":19.0,"satfat":0.042,"protein":1.1,"fibre":1.7,"iron":0.21,"magnesium":10.0,"sodium":4.0,"vitA":0.0,"vitB12":0.0,"vitD":0.0}},{"id":"fdc-169097","kind":"preset","title":"Orange, raw","sourceTitle":"Oranges, raw, all commercial varieties","fdc":169097,"nutrients":{"sugar":9.35,"vitA":11.0,"calcium":40.0,"potassium":181.0,"zinc":0.07,"fat":0.12,"carbs":11.75,"kcal":47.0,"satfat":0.015,"vitC":53.2,"folate":30.0,"vitB12":0.0,"fibre":2.4,"iron":0.1,"magnesium":10.0,"sodium":0.0,"protein":0.94,"vitD":0.0}},{"id":"fdc-170416","kind":"preset","title":"Parsley, fresh","sourceTitle":"Parsley, fresh","fdc":170416,"nutrients":{"carbs":6.33,"kcal":36.0,"vitA":421.0,"calcium":138.0,"potassium":554.0,"zinc":1.07,"fat":0.79,"protein":2.97,"fibre":3.3,"iron":6.2,"magnesium":50.0,"sodium":56.0,"satfat":0.132,"vitC":133.0,"folate":152.0,"vitB12":0.0,"sugar":0.85,"vitD":0.0}},{"id":"fdc-168928","kind":"preset","title":"Pasta, cooked, unsalted","sourceTitle":"Pasta, cooked, unenriched, without added salt","fdc":168928,"nutrients":{"fat":0.93,"protein":5.8,"fibre":1.8,"sodium":1.0,"carbs":30.86,"kcal":158.0,"sugar":0.56,"calcium":7.0,"potassium":44.0,"zinc":0.51,"magnesium":18.0,"satfat":0.176,"iron":0.5,"vitA":0.0,"vitC":0.0,"folate":7.0,"vitB12":0.0,"vitD":0.0}},{"id":"fdc-169928","kind":"preset","title":"Peach, yellow, raw","sourceTitle":"Peaches, yellow, raw","fdc":169928,"nutrients":{"carbs":9.54,"kcal":39.0,"satfat":0.019,"potassium":190.0,"sodium":0.0,"vitD":0.0,"vitC":6.6,"folate":4.0,"vitB12":0.0,"fibre":1.5,"iron":0.25,"magnesium":9.0,"vitA":16.0,"protein":0.91,"fat":0.25,"sugar":8.39,"calcium":6.0,"zinc":0.17}},{"id":"fdc-170184","kind":"preset","title":"Pistachios, raw","sourceTitle":"Nuts, pistachio nuts, raw","fdc":170184,"nutrients":{"folate":51.0,"potassium":1025.0,"iron":3.92,"sodium":1.0,"vitD":0.0,"vitC":5.6,"sugar":7.66,"calcium":105.0,"fat":45.32,"carbs":27.17,"kcal":560.0,"satfat":5.907,"fibre":10.6,"protein":20.16,"vitA":26.0,"zinc":2.2,"magnesium":121.0,"vitB12":0.0}},{"id":"fdc-172816","kind":"preset","title":"Pita, white","sourceTitle":"Bread, pita, white, unenriched","fdc":172816,"nutrients":{"vitA":0.0,"fat":1.2,"carbs":55.7,"kcal":275.0,"calcium":86.0,"potassium":120.0,"zinc":0.84,"vitC":0.0,"folate":24.0,"vitB12":0.0,"protein":9.1,"magnesium":26.0,"sodium":536.0,"satfat":0.166,"fibre":2.2,"iron":1.4}},{"id":"fdc-174916","kind":"preset","title":"Pita, whole wheat","sourceTitle":"Bread, pita, whole-wheat","fdc":174916,"nutrients":{"folate":35.0,"vitA":0.0,"fat":1.71,"sugar":2.87,"fibre":6.1,"sodium":421.0,"satfat":0.208,"magnesium":69.0,"protein":9.8,"vitB12":0.0,"calcium":15.0,"potassium":170.0,"zinc":1.52,"carbs":55.89,"kcal":262.0,"vitC":0.0,"iron":3.06,"vitD":0.0}},{"id":"fdc-170438","kind":"preset","title":"Potatoes, boiled, unsalted, flesh","sourceTitle":"Potatoes, boiled, cooked in skin, flesh, without salt","fdc":170438,"nutrients":{"carbs":20.13,"kcal":87.0,"vitA":0.0,"satfat":0.026,"fat":0.1,"calcium":5.0,"potassium":379.0,"zinc":0.3,"vitC":13.0,"folate":10.0,"vitB12":0.0,"protein":1.87,"fibre":1.8,"iron":0.31,"magnesium":22.0,"sodium":4.0,"sugar":0.91,"vitD":0.0}},{"id":"fdc-168462","kind":"preset","title":"Spinach, raw","sourceTitle":"Spinach, raw","fdc":168462,"nutrients":{"calcium":99.0,"potassium":558.0,"zinc":0.53,"protein":2.86,"iron":2.71,"magnesium":79.0,"sodium":79.0,"vitC":28.1,"folate":194.0,"vitB12":0.0,"fibre":2.2,"sugar":0.42,"fat":0.39,"carbs":3.63,"kcal":23.0,"vitA":469.0,"satfat":0.063,"vitD":0.0}},{"id":"fdc-167762","kind":"preset","title":"Strawberries, raw","sourceTitle":"Strawberries, raw","fdc":167762,"nutrients":{"zinc":0.14,"fat":0.3,"fibre":2.0,"magnesium":13.0,"protein":0.67,"vitC":58.8,"folate":24.0,"sodium":1.0,"potassium":153.0,"sugar":4.89,"calcium":16.0,"carbs":7.68,"kcal":32.0,"satfat":0.015,"iron":0.41,"vitA":1.0,"vitB12":0.0,"vitD":0.0}},{"id":"fdc-168483","kind":"preset","title":"Sweet potato, baked, flesh","sourceTitle":"Sweet potato, cooked, baked in skin, flesh, without salt","fdc":168483,"nutrients":{"carbs":20.71,"kcal":90.0,"vitA":961.0,"iron":0.69,"magnesium":27.0,"sodium":36.0,"calcium":38.0,"potassium":475.0,"zinc":0.32,"fat":0.15,"sugar":6.48,"satfat":0.052,"vitB12":0.0,"vitD":0.0,"folate":6.0,"vitC":19.6,"fibre":3.3,"protein":2.01}},{"id":"fdc-170189","kind":"preset","title":"Tahini, roasted sesame seeds","sourceTitle":"Seeds, sesame butter, tahini, from roasted and toasted kernels (most common type)","fdc":170189,"nutrients":{"sugar":0.49,"vitA":3.0,"vitD":0.0,"fat":53.76,"carbs":21.19,"kcal":595.0,"calcium":426.0,"potassium":414.0,"zinc":4.62,"protein":17.0,"vitC":0.0,"folate":98.0,"vitB12":0.0,"fibre":9.3,"iron":8.95,"magnesium":95.0,"sodium":115.0,"satfat":7.529}},{"id":"fdc-170457","kind":"preset","title":"Tomatoes, raw","sourceTitle":"Tomatoes, red, ripe, raw, year round average","fdc":170457,"nutrients":{"vitC":13.7,"vitB12":0.0,"sugar":2.63,"carbs":3.89,"kcal":18.0,"vitA":42.0,"satfat":0.028,"calcium":10.0,"potassium":237.0,"zinc":0.17,"fat":0.2,"fibre":1.2,"iron":0.27,"magnesium":11.0,"sodium":5.0,"protein":0.88,"folate":15.0,"vitD":0.0}},{"id":"fdc-170187","kind":"preset","title":"Walnuts, English","sourceTitle":"Nuts, walnuts, english","fdc":170187,"nutrients":{"calcium":98.0,"carbs":13.71,"kcal":654.0,"satfat":6.126,"vitD":0.0,"sugar":2.61,"vitB12":0.0,"vitA":1.0,"protein":15.23,"fibre":6.7,"iron":2.91,"magnesium":158.0,"sodium":2.0,"vitC":1.3,"folate":98.0,"potassium":441.0,"zinc":3.09,"fat":65.21}},{"id":"fdc-175203","kind":"preset","title":"White beans, cooked, unsalted","sourceTitle":"Beans, white, mature seeds, cooked, boiled, without salt","fdc":175203,"nutrients":{"vitA":0.0,"sugar":0.34,"carbs":25.09,"kcal":139.0,"vitD":0.0,"fibre":6.3,"iron":3.7,"magnesium":63.0,"sodium":6.0,"satfat":0.091,"vitC":0.0,"folate":81.0,"vitB12":0.0,"protein":9.73,"fat":0.35,"calcium":90.0,"potassium":561.0,"zinc":1.38}},{"id":"fdc-169757","kind":"preset","title":"White rice, cooked, without salt","sourceTitle":"Rice, white, long-grain, regular, unenriched, cooked without salt","fdc":169757,"nutrients":{"sugar":0.05,"fat":0.28,"carbs":28.17,"kcal":130.0,"calcium":10.0,"potassium":35.0,"zinc":0.49,"protein":2.69,"fibre":0.4,"iron":0.2,"magnesium":12.0,"sodium":1.0,"vitC":0.0,"folate":3.0,"vitB12":0.0,"satfat":0.077,"vitD":0.0,"vitA":0.0}},{"id":"fdc-171284","kind":"preset","title":"Yoghurt, plain, whole milk","sourceTitle":"Yogurt, plain, whole milk","fdc":171284,"nutrients":{"sugar":4.66,"kcal":61.0,"vitA":27.0,"vitD":0.1,"satfat":2.096,"protein":3.47,"fibre":0.0,"iron":0.05,"magnesium":12.0,"sodium":46.0,"vitC":0.5,"folate":7.0,"vitB12":0.37,"fat":3.25,"carbs":4.66,"calcium":121.0,"potassium":155.0,"zinc":0.59}}];
const NUT = [
['kcal','Energy','kcal'],['protein','Protein','g'],['carbs','Carbohydrates','g'],['fat','Fat','g'],['fibre','Fibre','g'],
['sugar','Total sugars','g'],['satfat','Saturated fat','g'],['calcium','Calcium','mg'],['iron','Iron','mg'],['magnesium','Magnesium','mg'],['potassium','Potassium','mg'],['sodium','Sodium','mg'],['zinc','Zinc','mg'],['vitA','Vitamin A (RAE)','µg'],['vitD','Vitamin D','µg'],['vitC','Vitamin C','mg'],['vitB12','Vitamin B12','µg'],['folate','Folate','µg']
];
const MEALS=['Breakfast','Lunch','Dinner','Snack','Other'];
// Editable illustrative recipes, not fixed regional recipes or dietary recommendations.
const TEMPLATES={
 tabbouleh:{title:'Tabbouleh',servings:4,components:[['170416',160],['170457',240],['170000',40],['170287',80],['167747',50],['171413',25]]},
 mujaddara:{title:'Mujaddara (lentils & rice)',servings:4,components:[['172421',400],['169757',300],['170000',150],['171413',35]]},
 hummus:{title:'Hummus (chickpeas & tahini)',servings:4,components:[['173757',400],['170189',60],['167747',50],['169230',6],['171413',15]]}
};
function recipeTemplate(id){let t=TEMPLATES[id];if(!t)return null;return {title:t.title,servings:t.servings,notes:'Example starting proportions. Adjust before saving.',ingredients:t.components.map(([id,g])=>{let f=PRESETS.find(x=>x.fdc===Number(id));return{foodRef:f.id,title:f.title,quantity:g,sourceNutrients:f.nutrients,nutrients:copyNut(f.nutrients,g/100)}})}}

const clean=s=>String(s||'').trim();
const num=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const fmt=n=>n===0?'0':!num(n)?'—':Number(n.toPrecision(4)).toLocaleString('en-GB',{maximumFractionDigits:3});
function dayOffset(date,n){let d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function validDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(new Date(d+'T12:00:00').getTime())&&dayOffset(d,0)===d}
function validNutrients(n){return !!n&&typeof n==='object'&&!Array.isArray(n)&&Object.keys(n).every(k=>NUT.some(t=>t[0]===k)&&num(n[k])&&n[k]<=1e15)}
function validRecord(r){
 if(!r||typeof r.title!=='string'||!r.title.trim()||r.title.length>120||!validDate(r.date))return false;
 const positive=(n,max=100000)=>num(n)&&n>0&&n<=max;
 const ref=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x);
 switch(r.kind){
 case 'food':return validNutrients(r.nutrients);
 case 'intake':return positive(r.quantity)&&['g','servings','ml','pieces'].includes(r.unit)&&MEALS.includes(r.meal)&&validNutrients(r.nutrients)&&(!r.sourceNutrients||validNutrients(r.sourceNutrients))&&(r.notes===undefined||typeof r.notes==='string');
 case 'water':return positive(r.ml);
 case 'target':return validNutrients(r.nutrients)&&num(r.water)&&r.water<=100000;
 case 'favourite':return ref(r.foodId);
 case 'recipe':return positive(r.servings,10000)&&validNutrients(r.nutrients)&&Array.isArray(r.ingredients)&&r.ingredients.length>0&&r.ingredients.every(i=>i&&typeof i.title==='string'&&positive(i.quantity)&&validNutrients(i.sourceNutrients)&&validNutrients(i.nutrients));
 default:return false
 }
}
function list(B,k){return B.records().filter(r=>r.kind===k&&validRecord(r))}
function find(B,k,id){return list(B,k).find(r=>r.id===id)}
function foods(B){return PRESETS.concat(list(B,'food')).slice().sort((a,b)=>a.title.localeCompare(b.title))}
function findFood(B,id){return foods(B).find(f=>f.id===id)}
function attr(B,k,v){return 'data-'+k+'="'+B.escape(v)+'"'}
function btn(B,label,a,id){return B.button(label,a,id===undefined?'':attr(B,'id',id))}
function input(B,label,id,type,value,extra=''){return B.field(label,id,type,value??'',extra)}
function fieldSelect(B,id,label,values,current){return '<label for="'+id+'">'+B.escape(label)+'</label><select id="'+id+'">'+values.map(v=>'<option value="'+B.escape(v)+'"'+(v===current?' selected':'')+'>'+B.escape(v)+'</option>').join('')+'</select>'}
function fieldNotes(B,id,value){return '<label for="'+id+'">Notes</label><textarea id="'+id+'" rows="2" maxlength="1600">'+B.escape(value||'')+'</textarea>'}
function day(B){return B.state.day||B.today()}
function meal(B){return MEALS.includes(B.state.meal)?B.state.meal:'Breakfast'}
function target(B){return list(B,'target')[0]||{title:'Daily targets',nutrients:{},water:0}}
function nutrientFields(B,values){return NUT.slice(0,5).map(([key,label,unit])=>input(B,label+' ('+unit+')','bn-'+key,'number',values[key],'min="0" max="100000" step="any" placeholder="Not entered"')).join('')+'<details><summary>More nutrients</summary>'+NUT.slice(5).map(([key,label,unit])=>input(B,label+' ('+unit+')','bn-'+key,'number',values[key],'min="0" max="100000" step="any" placeholder="Not entered"')).join('')+'</details>'}
function readNutrients(B){let results={};for(let [key,label] of NUT){let raw=clean(B.value('bn-'+key));if(!raw)continue;let n=Number(raw);if(!num(n)||n>100000){B.notice('Enter a valid non-negative amount for '+label+'.');return null}results[key]=n}return results}
function parsePositive(B,id,label,limit=100000){let raw=clean(B.value(id)),n=Number(raw);if(!raw||!Number.isFinite(n)||n<=0||n>limit){B.notice('Enter a valid '+label+'.');return null}return n}
function readDate(B,id){let d=B.value(id);if(!validDate(d)||d>B.today()){B.notice('Choose today or an earlier date.');return null}return d}
function copyNut(v,factor){let out={};for(let [k] of NUT)if(num(v?.[k]))out[k]=v[k]*factor;return out}
function totals(rows){let known={},coverage={};for(let [k] of NUT){let matched=rows.filter(r=>num(r.nutrients?.[k]));coverage[k]=matched.length; if(matched.length)known[k]=matched.reduce((n,r)=>n+r.nutrients[k],0)}return{known,coverage,count:rows.length}}
function nutritext(n){return [num(n?.kcal)?fmt(n.kcal)+' kcal':'Energy not entered',num(n?.protein)?fmt(n.protein)+' g protein':'',num(n?.carbs)?fmt(n.carbs)+' g carbs':'',num(n?.fat)?fmt(n.fat)+' g fat':''].filter(Boolean).join(' · ')}
// Goal comparisons use only known nutrient amounts, never impute unknown values.
function nutrientLine(B,a,k,label,unit,t){
 let g=t?.nutrients?.[k],value=a.count===0?0:a.known[k],partial=a.count>0&&a.coverage[k]!==a.count;
 let shown=fmt(value)+(num(value)?' '+unit:'')+(num(value)&&partial?'*':'');
 let hasTarget=num(g)&&g>0, balance=hasTarget&&num(value)&&!partial?g-value:null;
 let detail=hasTarget?' / '+fmt(g)+' '+unit:'';
 if(balance!==null)detail+=' · '+fmt(Math.abs(balance))+' '+unit+(balance<0?' above target':' remaining');
 if(hasTarget&&partial)detail+=' · incomplete data';
 let progress=hasTarget&&num(value)?'<progress aria-label="'+B.escape(label)+' logged progress" max="'+g+'" value="'+Math.min(g,value)+'" style="width:100%;height:8px;accent-color:var(--bd)"></progress>':'';
 return '<div style="padding:5px 0"><div class="b-row" style="padding:3px 0;border:0"><strong>'+B.escape(label)+'</strong><span>'+shown+'</span></div>'+(detail?'<small>'+B.escape(detail.replace(/^ \/ /,'Target '))+'</small>':'')+progress+'</div>';
}
function group(B,rows,t){let a=totals(rows),n=a.known;return nutrientLine(B,a,...NUT[0],t)+'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px">'+NUT.slice(1,5).map(v=>nutrientLine(B,a,...v,t)).join('')+'</div>'+(!rows.length?'<p class="b-muted">No food logged yet.</p>':NUT.some(([k])=>a.coverage[k]!==rows.length)?'<p class="b-muted">* Known amounts only. Remaining amounts are hidden where nutrient data is incomplete.</p>':'')+'<div class="b-actions">'+btn(B,'Edit targets','target-form')+'</div><details><summary>Additional nutrients</summary><div>'+NUT.slice(5).map(v=>nutrientLine(B,a,...v,t)).join('')+'</div></details>'}
function tabs(B){return '<div class="b-grid">'+[['diary','Diary'],['foods','Foods'],['recipes','Saved meals'],['insights','Trends & targets']].map(([id,label])=>B.button(label,'tab',attr(B,'id',id)+' aria-pressed="'+((B.state.tab||'diary')===id)+'"')).join('')+'</div>'}
function dayNav(B){let d=day(B);return '<div class="b-row">'+btn(B,'‹','prev')+'<strong>'+B.escape(new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}))+'</strong>'+B.button('›','next',d>=B.today()?'disabled':'')+'</div><div class="b-actions">'+btn(B,'Today','today')+input(B,'Choose date','bn-day','date',d,'max="'+B.today()+'"')+btn(B,'Go','go-day')+'</div>'}
function mealSummary(rows){let a=totals(rows),n=a.known;if(!rows.length)return 'No food logged';return [['kcal','kcal'],['protein','g P'],['carbs','g C'],['fat','g F']].map(([k,u])=>num(n[k])?fmt(n[k])+' '+u+(a.coverage[k]!==rows.length?'*':''):'— '+u).join(' · ')}
function recentEntries(B,m){let seen=new Set();return list(B,'intake').filter(r=>r.date<=day(B)).slice().reverse().sort((a,b)=>b.date.localeCompare(a.date)).sort((a,b)=>Number(b.meal===m)-Number(a.meal===m)).filter(r=>{let key=r.foodRef||r.recipeRef||r.title.toLowerCase();if(seen.has(key))return false;seen.add(key);return true}).slice(0,18)}
function recentList(B){let m=meal(B),items=recentEntries(B,m);return B.card('Repeat a recent entry','<p class="b-muted">Choose a previous food or meal to reuse its recorded nutrition and portion in '+B.escape(m.toLowerCase())+' on '+B.escape(day(B))+'. Review before saving.</p>'+btn(B,'‹ Back','diary-back')+(items.length?items.map(r=>'<div class="b-row"><div><strong>'+B.escape(r.title)+'</strong><div class="b-muted">'+B.escape(r.date)+' · '+B.escape(r.meal)+' · '+fmt(r.quantity)+' '+B.escape(r.unit)+' · '+B.escape(nutritext(r.nutrients))+'</div></div>'+btn(B,'Repeat','repeat-intake',r.id)+'</div>').join(''):'<p>No previous entries yet.</p>'))}
function diary(B){let d=day(B),entries=list(B,'intake').filter(r=>r.date===d),waters=list(B,'water').filter(r=>r.date===d),water=waters.reduce((n,r)=>n+r.ml,0),t=target(B);
 let w='<strong>'+fmt(water)+' ml'+(num(t.water)&&t.water>0?' / '+fmt(t.water)+' ml · '+fmt(Math.abs(t.water-water))+' ml'+(water>t.water?' above target':' remaining'):'')+'</strong>'+(num(t.water)&&t.water>0?'<progress aria-label="Water target progress" max="'+t.water+'" value="'+Math.min(t.water,water)+'" style="width:100%"></progress>':'')+'<div class="b-actions">'+btn(B,'+ 250 ml','water-quick','250')+btn(B,'+ 500 ml','water-quick','500')+btn(B,'Other amount','water-form')+'</div>'+(waters.length?'<details><summary>Water log ('+waters.length+')</summary>'+waters.map(r=>'<div class="b-row"><span>'+fmt(r.ml)+' ml</span><div class="b-actions">'+btn(B,'Edit','edit-water',r.id)+btn(B,'Delete','delete',r.id)+'</div></div>').join('')+'</details>':'');
 let groups=MEALS.map(m=>{let a=entries.filter(r=>r.meal===m);return B.card(m,'<p class="b-muted">'+B.escape(mealSummary(a))+'</p>'+
 (a.length?a.map(r=>'<div class="b-row"><div><strong>'+B.escape(r.title)+'</strong><div class="b-muted">'+fmt(r.quantity)+' '+B.escape(r.unit)+' · '+B.escape(nutritext(r.nutrients))+'</div>'+(r.notes?'<div class="b-muted">'+B.escape(r.notes)+'</div>':'')+'</div><div class="b-actions">'+btn(B,'Edit','edit-intake',r.id)+btn(B,'Delete','delete',r.id)+'</div></div>').join(''):'')+
 '<div class="b-actions">'+btn(B,'+ Add food','choose-for-meal',m)+btn(B,'Quick entry','quick-for-meal',m)+btn(B,'Saved meal','recipes-for-meal',m)+(recentEntries(B,m).length?btn(B,'Repeat recent','recent-for-meal',m):'')+'</div>')}).join('');
 return B.card('Day',dayNav(B))+B.card('Daily nutrition',group(B,entries,t))+groups+B.card('Water',w)
}
function favorites(B){return new Set(list(B,'favourite').map(r=>r.foodId))}
function foodList(B){let q=clean(B.state.query).toLowerCase(),favs=favorites(B),a=foods(B).filter(f=>(!B.state.onlyFavourites||favs.has(f.id))&&(!q||f.title.toLowerCase().includes(q))).sort((a,b)=>Number(favs.has(b.id))-Number(favs.has(a.id))||a.title.localeCompare(b.title));
 let contents='<p class="b-muted">'+(B.state.recipePick?'Choose an ingredient.':'Choose a food and enter its amount in grams.')+'</p><div class="b-actions">'+input(B,'Search foods','bn-search','search',B.state.query||'','maxlength="100"')+btn(B,'Search','search')+B.button(B.state.onlyFavourites?'Show all':'Favourites','favourites','aria-pressed="'+!!B.state.onlyFavourites+'"')+btn(B,'+ Custom food','new-food')+'</div><p class="b-muted">'+a.length+' foods</p>';
 contents+=a.map(f=>'<div class="b-card"><strong>'+B.escape(f.title)+'</strong><p class="b-muted">'+B.escape(nutritext(f.nutrients))+' per 100 g</p><div class="b-actions">'+btn(B,B.state.recipePick?'Add ingredient':'Log food','choose-food',f.id)+B.button(favs.has(f.id)?'★ Favourite':'☆ Favourite','favourite',attr(B,'id',f.id)+' aria-pressed="'+favs.has(f.id)+'"')+(f.kind==='food'?btn(B,'Edit','edit-food',f.id)+btn(B,'Delete','delete',f.id):btn(B,'Source','food-source',f.id))+'</div></div>').join('');
 return B.card('Food library',contents+(a.length?'':'<p>No matching food. You can add your own.</p>')+'<p class="b-muted">51 reference foods from <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener noreferrer">USDA ARS FoodData Central</a>, SR Legacy (April 2018), CC0. Values are estimates per 100 g; recipes and brands vary.</p>')
}
function foodForm(B){let f=B.state.foodDraft||{title:'',nutrients:{}};
 return B.card(f.id?'Edit custom food':'New custom food',input(B,'Food name','bn-name','text',f.title,'maxlength="120"')+'<p class="b-muted">Enter nutrient values per 100 g from your food label or another reliable source. Leave unknown amounts blank.</p>'+nutrientFields(B,f.nutrients||{})+'<div class="b-actions">'+btn(B,'‹ Back','back')+btn(B,'Save food','save-food')+'</div>')
}
function intakeForm(B){let d=B.state.intakeDraft||{},f=d.foodRef?findFood(B,d.foodRef):null,recipe=d.recipeRef?find(B,'recipe',d.recipeRef):null,source=d.sourceNutrients||(f?.nutrients||recipe?.nutrients||null);
 let unit=d.unit||'g',amount=d.quantity??(unit==='g'?100:1);
 let body=source?'<strong>'+B.escape(d.title||f?.title||recipe?.title)+'</strong><p class="b-muted">'+B.escape(nutritext(source))+' per '+(unit==='g'?'100 g':'serving')+'</p>':input(B,'Food or meal name','bn-name','text',d.title||'','maxlength="120"');
 body+=input(B,'Date','bn-date','date',d.date||day(B),'max="'+B.today()+'"')+fieldSelect(B,'bn-meal','Meal',MEALS,d.meal||meal(B));
 if(source){body+=input(B,'Quantity ('+unit+')','bn-amount','number',amount,'min="0.001" max="100000" step="any"')}
 else{body+=input(B,'Quantity / serving count','bn-amount','number',amount,'min="0.001" max="100000" step="any"')+fieldSelect(B,'bn-unit','Unit',['g','servings','ml','pieces'],d.unit||'servings')+'<p class="b-muted">Enter totals for the entire quantity you are logging, not per 100 g. Unknown values can remain blank.</p>'+nutrientFields(B,d.nutrients||{})}
 return B.card(d.id?'Edit intake':'Log food or meal',body+fieldNotes(B,'bn-notes',d.notes)+'<div class="b-actions">'+btn(B,'‹ Back','back')+btn(B,'Save entry','save-intake')+'</div>')
}
function waterForm(B){let r=B.state.waterDraft||{};return B.card(r.id?'Edit water':'Log water',input(B,'Date','bn-date','date',r.date||day(B),'max="'+B.today()+'"')+input(B,'Water (ml)','bn-water','number',r.ml??'','min="1" max="100000" step="any"')+'<div class="b-actions">'+btn(B,'‹ Back','back')+btn(B,'Save','save-water')+'</div>')}
function recipes(B){let all=list(B,'recipe');return B.card('Saved meals & recipes','<p class="b-muted">Create your own meal from ingredients, including Lebanese recipes. Save a recipe with a serving count, then log it in one tap.</p>'+btn(B,'+ New recipe','new-recipe')+all.map(r=>'<div class="b-card"><strong>'+B.escape(r.title)+'</strong><p class="b-muted">'+r.ingredients.length+' ingredient'+(r.ingredients.length!==1?'s':'')+' · '+fmt(r.servings)+' servings · '+B.escape(nutritext(r.nutrients))+' per serving</p><div class="b-actions">'+btn(B,'Log meal','choose-recipe',r.id)+btn(B,'Edit','edit-recipe',r.id)+btn(B,'Delete','delete',r.id)+'</div></div>').join('')+(all.length?'':'<p class="b-muted">No saved meals yet.</p>')+'<details><summary>Lebanese recipe starters</summary><p class="b-muted">Illustrative portions: adjust ingredients and servings to your own preparation before saving.</p>'+Object.keys(TEMPLATES).map(k=>btn(B,TEMPLATES[k].title,'recipe-template',k)).join('')+'</details>')}
function recipeForm(B){let r=B.state.recipeDraft||{title:'',servings:1,ingredients:[],notes:''},total=totals(r.ingredients);
 return B.card(r.id?'Edit recipe':'New recipe',input(B,'Name','bn-name','text',r.title,'maxlength="120"')+input(B,'Servings in recipe','bn-servings','number',r.servings,'min="0.01" max="10000" step="any"')+fieldNotes(B,'bn-notes',r.notes)+'<h3>Ingredients</h3>'+r.ingredients.map((x,i)=>'<div class="b-row"><span>'+B.escape(x.title)+' · '+fmt(x.quantity)+' g</span>'+btn(B,'Edit','edit-ingredient',String(i))+btn(B,'Remove','remove-ingredient',String(i))+'</div>').join('')+'<div class="b-actions">'+btn(B,'+ Add ingredient','pick-ingredient')+'</div><p class="b-muted">Recipe total (known values): '+B.escape(nutritext(total.known))+'</p><div class="b-actions">'+btn(B,'‹ Back','back')+btn(B,'Save recipe','save-recipe')+'</div>')
}
function captureRecipe(B){let r=B.state.recipeDraft;r.title=clean(B.value('bn-name'));r.servings=B.value('bn-servings');r.notes=clean(B.value('bn-notes'));return r}
function ingredientForm(B){let r=B.state.ingredientDraft;return B.card('Recipe ingredient','<strong>'+B.escape(r.title)+'</strong><p class="b-muted">'+B.escape(nutritext(r.sourceNutrients))+' per 100 g</p>'+input(B,'Amount (g)','bn-amount','number',r.quantity||100,'min="0.001" max="100000" step="any"')+'<div class="b-actions">'+btn(B,'‹ Back','ingredients-back')+btn(B,'Add to recipe','save-ingredient')+'</div>')}
function targetForm(B){let t=target(B);return B.card('Your targets','<p class="b-muted">Set your own daily targets if useful. Praxis does not prescribe nutrition or hydration amounts. Leave any field blank to remove its target.</p>'+nutrientFields(B,t.nutrients||{})+input(B,'Water (ml)','bn-water','number',t.water||'','min="0" max="100000" step="any"')+'<div class="b-actions">'+btn(B,'‹ Back','back')+btn(B,'Save targets','save-targets')+'</div>')}
function insights(B){let count=B.state.period===30?30:7,all=list(B,'intake'),waters=list(B,'water'),days=Array.from({length:count},(_,i)=>dayOffset(B.today(),i-count+1)),t=target(B),
 data=days.map(d=>({date:d,rows:all.filter(r=>r.date===d),water:waters.filter(r=>r.date===d)})),logged=data.filter(d=>d.rows.length).length;
 let avg=NUT.slice(0,5).map(([k,l,u])=>{let full=data.filter(d=>d.rows.length&&d.rows.every(r=>num(r.nutrients?.[k]))),a=full.length?full.reduce((n,d)=>n+totals(d.rows).known[k],0)/full.length:undefined;return '<div class="b-row"><span>'+B.escape(l)+'</span><strong>'+fmt(a)+(num(a)?' '+u+' · '+full.length+' day(s)':'')+'</strong></div>'}).join('');
 let energy=data.map(d=>d.rows.length?totals(d.rows).known.kcal:undefined),max=Math.max(1,...energy.filter(num)),chart=data.map((d,i)=>'<div class="b-row"><small>'+B.escape(d.date.slice(5))+'</small><progress aria-label="'+B.escape(d.date)+' known energy" value="'+(num(energy[i])?energy[i]:0)+'" max="'+max+'" style="flex:1;width:45%"></progress><span>'+fmt(energy[i])+(num(energy[i])&&d.rows.some(r=>!num(r.nutrients?.kcal))?'*':'')+'</span></div>').join('');
 let waterDays=data.filter(d=>d.water.length),avgWater=waterDays.length?waterDays.reduce((n,d)=>n+d.water.reduce((s,r)=>s+r.ml,0),0)/waterDays.length:undefined;
 return B.card('Trends','<div class="b-actions">'+B.button('7 days','period',attr(B,'id','7')+' aria-pressed="'+(count===7)+'"')+B.button('30 days','period',attr(B,'id','30')+' aria-pressed="'+(count===30)+'"')+'</div><p>'+logged+' of '+count+' days with food entries</p><h3>Average per logged day</h3>'+avg+'<div class="b-row"><span>Water</span><strong>'+fmt(avgWater)+(num(avgWater)?' ml · '+waterDays.length+' day(s)':'')+'</strong></div><p class="b-muted">Only days with known values for every logged item contribute to each nutrient average. Missing days are not zero, and logged intake may not represent a full day.</p><details'+(count===7?' open':'')+'><summary>Daily energy (kcal)</summary>'+chart+'</details>')+B.card('Personal targets','<p class="b-muted">Targets are optional. Use values appropriate for your circumstances.</p>'+NUT.filter(([k])=>num(t.nutrients?.[k])&&t.nutrients[k]>0).map(([k,l,u])=>'<div class="b-row"><span>'+B.escape(l)+'</span><strong>'+fmt(t.nutrients[k])+' '+u+'</strong></div>').join('')+(t.water?'<div class="b-row"><span>Water</span><strong>'+fmt(t.water)+' ml</strong></div>':'')+btn(B,'Edit targets','target-form'))
}
function render(B){let s=B.state;
 if(s.screen==='recent')return recentList(B);
 if(s.screen==='foodForm')return foodForm(B);
 if(s.screen==='intakeForm')return intakeForm(B);
 if(s.screen==='waterForm')return waterForm(B);
 if(s.screen==='recipeForm')return recipeForm(B);
 if(s.screen==='ingredientForm')return ingredientForm(B);
 if(s.screen==='targetForm')return targetForm(B);
 if(s.screen==='ingredients')return B.card('Choose ingredient',btn(B,'‹ Back to recipe','ingredients-back'))+foodList(B);
 let tab=s.tab||'diary';return tabs(B)+(tab==='foods'?foodList(B):tab==='recipes'?recipes(B):tab==='insights'?insights(B):diary(B))
}
function go(B,tab){B.state.fromRecent=false;B.state.tab=tab;B.state.screen='';B.state.recipePick=false;B.refresh()}
function action(B,a,b){let s=B.state,id=b?.dataset?.id;
 switch(a){
 case 'tab':go(B,id);return;
 case 'prev':s.day=dayOffset(day(B),-1);B.refresh();return;
 case 'next':s.day=dayOffset(day(B),1);if(s.day>B.today())s.day=B.today();B.refresh();return;
 case 'today':s.day=B.today();B.refresh();return;
 case 'go-day':{let d=readDate(B,'bn-day');if(!d)return;s.day=d;B.refresh();return}
 case 'choose-for-meal':s.meal=id;s.query='';s.onlyFavourites=false;go(B,'foods');return;
 case 'recent-for-meal':s.meal=id;s.screen='recent';s.tab='diary';B.refresh();return;
 case 'diary-back':go(B,'diary');return;
 case 'repeat-intake':{let r=find(B,'intake',id);if(!r)return;let d=JSON.parse(JSON.stringify(r));delete d.id;delete d.habitCredit;d.date=day(B);d.meal=meal(B);s.intakeDraft=d;s.screen='intakeForm';s.fromRecent=true;B.refresh();return}
 case 'recipes-for-meal':s.meal=id;go(B,'recipes');return;
 case 'quick-for-meal':s.meal=id;s.intakeDraft={meal:id,date:day(B),unit:'servings'};s.screen='intakeForm';B.refresh();return;
 case 'search':s.query=clean(B.value('bn-search'));B.refresh();return;
 case 'favourites':s.onlyFavourites=!s.onlyFavourites;B.refresh();return;
 case 'food-source':{let f=findFood(B,id);if(f)B.notice('USDA FoodData Central SR Legacy · FDC '+f.fdc+' · '+f.sourceTitle);return}
 case 'favourite':{let r=list(B,'favourite').find(x=>x.foodId===id),f=findFood(B,id);if(r){B.remove(r.id);return}if(f)B.save({kind:'favourite',title:f.title,foodId:id,date:B.today()});return}
 case 'new-food':s.foodDraft={title:'',nutrients:{}};s.returnScreen=s.screen;s.screen='foodForm';B.refresh();return;
 case 'edit-food':{let f=find(B,'food',id);if(!f)return;s.foodDraft=f;s.returnScreen=s.screen;s.screen='foodForm';B.refresh();return}
 case 'save-food':{let title=clean(B.value('bn-name'));if(!title||title.length>120){B.notice('Enter a food name (up to 120 characters).');return}let n=readNutrients(B);if(!n)return;if(foods(B).some(f=>f.id!==s.foodDraft.id&&f.title.toLowerCase()===title.toLowerCase())){B.notice('A food with this name already exists.');return}let old=s.screen;s.screen=s.returnScreen||'';if(!B.save({...s.foodDraft,kind:'food',title,date:s.foodDraft.date||B.today(),nutrients:n})){s.screen=old;return}return}
 case 'choose-food':{let f=findFood(B,id);if(!f)return;if(s.recipePick){s.ingredientDraft={foodRef:id,title:f.title,sourceNutrients:f.nutrients,quantity:100};s.ingredientIndex=null;s.screen='ingredientForm'}else{s.intakeDraft={foodRef:id,title:f.title,sourceNutrients:f.nutrients,quantity:100,unit:'g',date:day(B),meal:meal(B)};s.screen='intakeForm'}B.refresh();return}
 case 'choose-recipe':{let r=find(B,'recipe',id);if(!r)return;s.intakeDraft={recipeRef:id,title:r.title,sourceNutrients:r.nutrients,quantity:1,unit:'servings',date:day(B),meal:meal(B)};s.screen='intakeForm';B.refresh();return}
 case 'edit-intake':{let r=find(B,'intake',id);if(!r)return;s.intakeDraft=r;s.screen='intakeForm';B.refresh();return}
 case 'save-intake':{
  let d=s.intakeDraft||{},date=readDate(B,'bn-date'),quantity=parsePositive(B,'bn-amount','quantity'),m=B.value('bn-meal');if(!date||quantity===null)return;
  let title,unit,n,source=d.sourceNutrients;
  if(source){title=d.title;unit=d.unit;n=copyNut(source,quantity/(unit==='g'?100:1))}
  else{title=clean(B.value('bn-name'));unit=B.value('bn-unit');n=readNutrients(B);if(!n)return}
  if(!title||title.length>120||!MEALS.includes(m)){B.notice('Enter a valid food or meal name.');return}
  let r={...d,kind:'intake',title,date,quantity,unit,meal:m,nutrients:n,notes:clean(B.value('bn-notes'))};
  s.screen='';s.tab='diary';s.day=date;if(!B.save(r)){s.screen='intakeForm'}else{s.fromRecent=false}return}
 case 'water-quick':B.save({kind:'water',title:'Water',date:day(B),ml:Number(id)});return;
 case 'water-form':s.waterDraft={date:day(B)};s.screen='waterForm';B.refresh();return;
 case 'edit-water':{let r=find(B,'water',id);if(!r)return;s.waterDraft=r;s.screen='waterForm';B.refresh();return}
 case 'save-water':{let date=readDate(B,'bn-date'),ml=parsePositive(B,'bn-water','water amount');if(!date||ml===null)return;let r={...s.waterDraft,kind:'water',title:'Water',date,ml};s.screen='';s.tab='diary';s.day=date;if(!B.save(r))s.screen='waterForm';return}
 case 'recipe-template':{let r=recipeTemplate(id);if(!r)return;s.recipeDraft=r;s.screen='recipeForm';B.refresh();return}
 case 'new-recipe':s.recipeDraft={title:'',servings:1,ingredients:[],notes:''};s.screen='recipeForm';B.refresh();return;
 case 'edit-recipe':{let r=find(B,'recipe',id);if(!r)return;s.recipeDraft=JSON.parse(JSON.stringify(r));s.screen='recipeForm';B.refresh();return}
 case 'pick-ingredient':captureRecipe(B);s.recipePick=true;s.screen='ingredients';B.refresh();return;
 case 'edit-ingredient':{let r=captureRecipe(B),i=Number(id);if(!r.ingredients[i])return;s.ingredientDraft={...r.ingredients[i]};s.ingredientIndex=i;s.screen='ingredientForm';B.refresh();return}
 case 'remove-ingredient':captureRecipe(B).ingredients.splice(Number(id),1);B.refresh();return;
 case 'ingredients-back':s.screen='recipeForm';s.recipePick=false;B.refresh();return;
 case 'save-ingredient':{let q=parsePositive(B,'bn-amount','ingredient amount');if(q===null)return;let d=s.ingredientDraft,r={...d,quantity:q,nutrients:copyNut(d.sourceNutrients,q/100)};if(s.ingredientIndex===null)s.recipeDraft.ingredients.push(r);else s.recipeDraft.ingredients[s.ingredientIndex]=r;s.screen='recipeForm';s.recipePick=false;B.refresh();return}
 case 'save-recipe':{let r=captureRecipe(B),servings=Number(r.servings);if(!r.title||r.title.length>120||!num(servings)||servings<=0||servings>10000||!r.ingredients.length){B.notice('Enter a name, positive serving count, and at least one ingredient.');return}
  let t=totals(r.ingredients),n={};for(let [k] of NUT)if(t.coverage[k]===t.count&&num(t.known[k]))n[k]=t.known[k]/servings;
  s.screen='';s.tab='recipes';s.recipePick=false;
  if(!B.save({...r,kind:'recipe',date:r.date||B.today(),servings,nutrients:n}))s.screen='recipeForm';return}
 case 'target-form':s.screen='targetForm';B.refresh();return;
 case 'save-targets':{let n=readNutrients(B),raw=clean(B.value('bn-water')),w=Number(raw||0);if(!n||!num(w)||w>100000){if(n)B.notice('Enter a valid water target.');return}s.screen='';s.tab='insights';if(!B.save({...target(B),kind:'target',title:'Daily targets',date:B.today(),nutrients:n,water:w}))s.screen='targetForm';return}
 case 'period':s.period=Number(id)===30?30:7;B.refresh();return;
 case 'back':if(s.screen==='intakeForm'&&s.fromRecent){s.fromRecent=false;s.screen='recent';B.refresh();return}if(s.screen==='foodForm'&&s.returnScreen==='ingredients'){s.screen='ingredients';B.refresh();return}s.screen='';s.recipePick=false;B.refresh();return;
 case 'delete':{let r=B.records().find(x=>x.id===id);if(r&&['intake','water','food','recipe'].includes(r.kind))B.remove(id);return}
 }
}
BECOMING_MODULES.nutrition={title:'Nutrition',icon:'◉',description:'Meals, hydration, nutrients and mindful nutrition.',render,action,validateRecord:validRecord,validRecord};
})();
;
/* Becoming: private daily wellbeing check-ins and descriptive trends. */
(function(){
  'use strict';
  const SCALES={
    sleepQuality:['Very poor','Poor','Fair','Good','Excellent'],
    mood:['Very low','Low','Neutral','Good','Very good'],
    energy:['Very low','Low','Moderate','High','Very high'],
    stress:['Very low','Low','Moderate','High','Very high']
  };
  const LABELS={sleepQuality:'Sleep quality',mood:'Mood',energy:'Energy',stress:'Stress'};
  const NUMERIC=[
    ['sleep','Sleep duration (hours)',0,24,'.25'],
    ['weight','Weight (kg)',0,1000,'.1'],
    ['waist','Waist (cm)',0,1000,'.1'],
    ['hips','Hips (cm)',0,1000,'.1']
  ];
  const blank=date=>({kind:'checkin',title:'Daily check-in',date,custom:[],notes:''});
  const hasNumber=x=>typeof x==='number'&&Number.isFinite(x);
  const fmt=(x,d=1)=>hasNumber(x)?Number(x.toFixed(d)).toLocaleString('en-GB'):'—';
  const average=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const clone=x=>JSON.parse(JSON.stringify(x));
  const fromDate=s=>new Date(s+'T00:00:00');
  const readable=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?fromDate(s).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'';
  function shifted(s,n){
    const d=fromDate(s);d.setDate(d.getDate()+n);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function validDate(s,today){
    return /^\d{4}-\d\d-\d\d$/.test(s||'')&&s>= '1900-01-01'&&s<=today&&Number.isFinite(fromDate(s).getTime())&&shifted(s,0)===s;
  }
  const records=B=>B.records().filter(r=>r.kind==='checkin').slice().sort((a,b)=>b.date.localeCompare(a.date));
  function current(B){
    if(!B.state.draft)B.state.draft=clone(records(B).find(r=>r.date===B.today())||blank(B.today()));
    if(!Array.isArray(B.state.draft.custom))B.state.draft.custom=[];
    return B.state.draft;
  }
  function scaleField(B,k,value){
    return '<label for="bw-'+k+'">'+LABELS[k]+'</label><select id="bw-'+k+'"><option value="">Not recorded</option>'+
      SCALES[k].map((v,i)=>'<option value="'+(i+1)+'"'+(+value===i+1?' selected':'')+'>'+(i+1)+' · '+v+'</option>').join('')+'</select>';
  }
  function numberField(B,k,label,min,max,step,d){
    return B.field(label,'bw-'+k,'number',d[k]??'','min="'+min+'" max="'+max+'" step="'+step+'" inputmode="decimal" placeholder="Not recorded"');
  }
  function readDraft(B){
    const prev=current(B), d=blank(B.value('bw-date')||B.today());
    if(prev.id)d.id=prev.id;
    NUMERIC.forEach(([k])=>{const v=B.value('bw-'+k);if(String(v??'').trim()!=='')d[k]=String(v).trim()});
    Object.keys(SCALES).forEach(k=>{const v=B.value('bw-'+k);if(String(v??'').trim()!=='')d[k]=String(v).trim()});
    d.notes=String(B.value('bw-notes')||'').trim().slice(0,1500);
    d.custom=prev.custom.map((m,i)=>({
      name:String(B.value('bw-custom-name-'+i)||'').trim().slice(0,60),
      unit:String(B.value('bw-custom-unit-'+i)||'').trim().slice(0,24),
      value:String(B.value('bw-custom-value-'+i)??'').trim()
    }));
    return d;
  }
  function validation(B,d){
    if(!validDate(d.date,B.today()))return 'Choose a valid date, today or earlier.';
    if(records(B).some(r=>r.date===d.date&&r.id!==d.id))return 'There is already a check-in for that date. Open it from History to edit.';
    for(const [k,label,min,max] of NUMERIC){
      if(!own(d,k))continue;
      const n=Number(d[k]);
      if(!hasNumber(n)||n<min||n>max)return 'Check the value for '+label+'.';
      d[k]=n;
    }
    for(const k of Object.keys(SCALES)){
      if(!own(d,k))continue;
      const n=Number(d[k]);if(!Number.isInteger(n)||n<1||n>5)return 'Choose a value for '+LABELS[k]+'.';
      d[k]=n;
    }
    const used=new Set(), custom=[];
    for(const m of d.custom){
      if(!m.name&&!m.unit&&m.value==='')continue;
      if(!m.name||m.value==='')return 'Each custom measurement needs a name and a value.';
      const n=Number(m.value);if(!hasNumber(n))return 'Use a valid number for '+m.name+'.';
      const key=m.name.toLowerCase()+'\0'+m.unit.toLowerCase();
      if(used.has(key))return 'A custom measurement can only appear once per day.';
      used.add(key);custom.push({name:m.name,unit:m.unit,value:n});
    }
    d.custom=custom;
    if(!d.notes&&!d.custom.length&&!Object.keys(SCALES).some(k=>own(d,k))&&!NUMERIC.some(([k])=>own(d,k)))
      return 'Record at least one measure or a note before saving.';
    return '';
  }
  function nav(B){
    const selected=B.state.tab||'checkin';
    return '<div class="b-actions" role="group" aria-label="Wellbeing views">'+
      [['Daily check-in','checkin'],['History','history'],['Trends','trends']].map(([label,tab])=>B.button(label,'wellbeing-nav','data-tab="'+tab+'" aria-pressed="'+(tab===selected)+'"')).join('')+'</div>';
  }
  function form(B){
    const d=current(B);
    let html='<p class="b-muted">A minute to notice how you feel. Record only the measures that matter to you.</p>'+
      '<p role="status" class="b-muted">'+(d.id?'Editing '+B.escape(readable(d.date))+'.':'One check-in per day.')+'</p>'+
      B.field('Date','bw-date','date',d.date,'min="1900-01-01" max="'+B.escape(B.today())+'"')+
      numberField(B,...NUMERIC[0],d)+scaleField(B,'sleepQuality',d.sleepQuality)+
      '<div class="b-grid">'+['mood','energy','stress'].map(k=>'<div>'+scaleField(B,k,d[k])+'</div>').join('')+'</div>';
    html+= '<details'+(B.state.bodyOpen?' open':'')+' id="bw-body"><summary>Body measurements</summary>'+
      '<p class="b-muted">Optional. Leave blank if you do not measure these regularly.</p>'+
      NUMERIC.slice(1).map(args=>numberField(B,...args,d)).join('')+
      '<h3>Other measurements</h3><p class="b-muted">Use consistent names and units to see their trends, e.g. steps (count).</p>'+
      d.custom.map((m,i)=>'<div class="b-card">'+B.field('Name','bw-custom-name-'+i,'text',m.name||'','maxlength="60" placeholder="e.g. Steps"')+
      B.field('Value','bw-custom-value-'+i,'number',m.value??'','step="any" inputmode="decimal"')+
      B.field('Unit','bw-custom-unit-'+i,'text',m.unit||'','maxlength="24" placeholder="e.g. count"')+
      B.button('Remove measurement','wellbeing-remove-metric','data-index="'+i+'"')+'</div>').join('')+
      B.button('+ Add measurement','wellbeing-add-metric')+'</details>';
    html+='<label for="bw-notes">Comments or notes</label><textarea id="bw-notes" rows="3" maxlength="1500" placeholder="What affected your day?">'+B.escape(d.notes||'')+'</textarea>'+
      '<div class="b-actions">'+B.button(d.id?'Save changes':'Save check-in','wellbeing-save','class="b-primary"')+
      (d.id?B.button('New check-in','wellbeing-new'):'')+'</div>';
    return B.card('Daily check-in',html);
  }
  function summary(B,r){
    const bits=[];
    if(hasNumber(r.sleep))bits.push('Sleep '+fmt(r.sleep,2)+' h');
    for(const k of ['mood','energy','stress'])if(hasNumber(r[k])&&SCALES[k][r[k]-1])bits.push(LABELS[k]+' '+SCALES[k][r[k]-1].toLowerCase());
    if(hasNumber(r.weight))bits.push(fmt(r.weight)+' kg');
    return bits.length?B.escape(bits.join(' · ')):'Other measures or notes';
  }
  function history(B){
    const rs=records(B);
    const max=B.state.historyLimit||30,shown=rs.slice(0,max);
    let html='<p class="b-muted">'+rs.length+' '+(rs.length===1?'check-in':'check-ins')+' saved on this device.</p>';
    if(!rs.length)html+='<p>No check-ins yet.</p>';
    html+=shown.map(r=>'<div class="b-row"><div><strong>'+B.escape(readable(r.date))+'</strong><p class="b-muted">'+summary(B,r)+'</p>'+
      (r.notes?'<p>'+B.escape(r.notes)+'</p>':'')+'</div><div class="b-actions">'+
      B.button('Edit','wellbeing-edit','data-id="'+B.escape(r.id)+'"')+
      B.button('Delete','wellbeing-delete','data-id="'+B.escape(r.id)+'"')+'</div></div>').join('');
    if(rs.length>shown.length)html+=B.button('Show more','wellbeing-more');
    return B.card('History',html);
  }
  function stamp(rs,k,unit){
    const xs=rs.filter(r=>hasNumber(r[k]));
    if(!xs.length)return null;
    const numeric=xs.map(r=>r[k]);
    const first=xs[xs.length-1],last=xs[0];
    return {average:fmt(average(numeric),k==='sleep'?2:1),count:xs.length,latest:fmt(last[k],2),change:xs.length>1?last[k]-first[k]:null,unit};
  }
  function avgCard(B,k,label,rs,unit,change){
    const t=stamp(rs,k,unit);
    if(!t)return '<div class="b-row"><strong>'+label+'</strong><p class="b-muted">Not recorded in this period.</p></div>';
    const delta=t.change;
    return '<div class="b-row"><div><strong>'+label+'</strong><p class="b-muted">'+t.count+' recorded '+(t.count===1?'day':'days')+'</p></div>'+
      '<div><strong>'+B.escape(change?t.latest:t.average)+' '+unit+'</strong><p class="b-muted">'+(change?'Latest':'Average')+
      (change&&delta!==null?' · '+(delta>0?'+':'')+fmt(delta,2)+' '+unit+' from first recorded value':'')+'</p></div></div>';
  }
  function miniPlot(B,rs,k,label,unit,floor,ceil){
    const points=rs.filter(r=>hasNumber(r[k])).slice(0,14).reverse();
    if(points.length<2)return '';
    // Calendar-day x positions and dots only: unrecorded days are never interpolated.
    const serial=s=>Date.parse(s+'T00:00:00Z')/86400000;
    const start=serial(points[0].date),span=Math.max(1,serial(points[points.length-1].date)-start);
    const high=Math.max(ceil,...points.map(r=>r[k])),low=Math.min(floor,...points.map(r=>r[k]));
    const x=r=>30+250*(serial(r.date)-start)/span,y=r=>92-70*(r[k]-low)/(Math.max(1,high-low));
    const dots=points.map(r=>'<circle cx="'+x(r).toFixed(2)+'" cy="'+y(r).toFixed(2)+'" r="3" fill="currentColor"><title>'+B.escape(readable(r.date)+': '+fmt(r[k],2)+' '+unit)+'</title></circle>').join('');
    return '<div class="b-card"><strong>'+label+'</strong><p class="b-muted">Up to 14 most recent recorded days</p>'+
      '<svg viewBox="0 0 300 112" width="100%" role="img" aria-label="'+B.escape(label+' from '+readable(points[0].date)+' to '+readable(points[points.length-1].date))+'">'+
      '<g opacity=".3" stroke="currentColor"><path d="M30 22H280M30 57H280M30 92H280" fill="none"/></g>'+
      '<g fill="currentColor" font-size="9"><text x="2" y="25">'+fmt(high)+'</text><text x="2" y="95">'+fmt(low)+'</text>'+
      '<text x="30" y="106">'+B.escape(fromDate(points[0].date).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+'</text>'+
      '<text x="280" y="106" text-anchor="end">'+B.escape(fromDate(points[points.length-1].date).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+'</text></g>'+dots+'</svg></div>';
  }
  // Co-occurrence only: compare each person's observations on either side of their own median.
  function comparison(B,rs,a,b,aLabel,bLabel,unit){
    const pairs=rs.filter(r=>hasNumber(r[a])&&hasNumber(r[b]));
    if(pairs.length<7)return '<p class="b-muted">'+aLabel+' and '+bLabel.toLowerCase()+': record both on at least 7 days to compare observations.</p>';
    const sorted=pairs.map(r=>r[a]).sort((x,y)=>x-y),mid=Math.floor(sorted.length/2);
    const median=sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
    const low=pairs.filter(r=>r[a]<median),high=pairs.filter(r=>r[a]>median);
    if(low.length<3||high.length<3)return '<p class="b-muted">'+aLabel+' and '+bLabel.toLowerCase()+': not enough varied measurements for a comparison.</p>';
    return '<div class="b-row"><div><strong>'+aLabel+' &amp; '+bLabel.toLowerCase()+'</strong><p class="b-muted">Compared with your median of '+fmt(median,2)+' '+unit+'. Days at the median are excluded.</p>'+
      '<p>Below median: average '+bLabel.toLowerCase()+' '+fmt(average(low.map(r=>r[b])))+'/5 ('+low.length+' days).</p>'+
      '<p>Above median: average '+bLabel.toLowerCase()+' '+fmt(average(high.map(r=>r[b])))+'/5 ('+high.length+' days).</p></div></div>';
  }
  function trends(B){
    const range=B.state.range??30,rs=records(B).filter(r=>r.date<=B.today()&&(range===0||r.date>=shifted(B.today(),1-range)));
    const selector='<div class="b-actions" role="group" aria-label="Trend period">'+[[7,'7 days'],[30,'30 days'],[90,'90 days'],[0,'All time']].map(([n,label])=>B.button(label,'wellbeing-range','data-range="'+n+'" aria-pressed="'+(range===n)+'"')).join('')+'</div>';
    let html=selector+B.card('Wellbeing trends','<p class="b-muted">'+rs.length+' recorded '+(rs.length===1?'day':'days')+'. Missing measures are excluded, not treated as zero.</p>'+
      avgCard(B,'sleep','Sleep duration',rs,'h',false)+Object.keys(SCALES).map(k=>avgCard(B,k,LABELS[k],rs,'/5',false)).join('')+
      '<h3>Body measurements</h3>'+avgCard(B,'weight','Weight',rs,'kg',true)+avgCard(B,'waist','Waist',rs,'cm',true)+avgCard(B,'hips','Hips',rs,'cm',true));
    const plots=miniPlot(B,rs,'sleep','Sleep duration','h',0,24)+['mood','energy','stress'].map(k=>miniPlot(B,rs,k,LABELS[k],'/5',1,5)).join('');
    if(plots)html+=B.card('Recent measurements',plots);
    const groups=new Map();
    for(const r of rs)for(const m of Array.isArray(r.custom)?r.custom:[]){
      if(typeof m.name!=='string'||!hasNumber(m.value))continue;
      const unit=typeof m.unit==='string'?m.unit:'',key=m.name.toLowerCase()+'\0'+unit.toLowerCase();
      if(!groups.has(key))groups.set(key,{name:m.name,unit,values:[]});
      groups.get(key).values.push(m.value);
    }
    if(groups.size)html+=B.card('Your measurements',[...groups.values()].map(g=>'<div class="b-row"><div><strong>'+B.escape(g.name)+'</strong><p class="b-muted">'+g.values.length+' recorded days</p></div><div><strong>'+fmt(g.values[0],2)+' '+B.escape(g.unit)+'</strong><p class="b-muted">Latest'+(g.values.length>1?' · Average '+fmt(average(g.values),2):'')+'</p></div></div>').join(''));
    html+=B.card('Explore observations',comparison(B,rs,'sleep','energy','Sleep duration','Energy','h')+comparison(B,rs,'stress','energy','Stress','Energy','/5')+
      '<p class="b-muted">These are descriptions of your recorded days, not a diagnosis, prediction or proof that one factor caused another.</p>');
    return html;
  }
  function action(B,a,button){
    const data=button.dataset;
    if(a==='wellbeing-nav'){
      if((B.state.tab||'checkin')==='checkin'&&document.getElementById('bw-date'))B.state.draft=readDraft(B);
      B.state.tab=data.tab;B.refresh();return;
    }
    if(a==='wellbeing-range'){
      const r=Number(data.range);if([0,7,30,90].includes(r)){B.state.range=r;B.refresh()}return;
    }
    if(a==='wellbeing-more'){B.state.historyLimit=(B.state.historyLimit||30)+30;B.refresh();return}
    if(a==='wellbeing-edit'){
      const r=records(B).find(x=>x.id===data.id);
      if(!r)return;
      B.state.draft=clone(r);B.state.tab='checkin';B.state.bodyOpen=!!(r.custom?.length||r.weight!==undefined||r.waist!==undefined||r.hips!==undefined);B.refresh();return;
    }
    if(a==='wellbeing-delete'){
      if(B.remove(data.id)!==false&&B.state.draft?.id===data.id)delete B.state.draft;return;
    }
    if(a==='wellbeing-new'){
      B.state.draft=clone(records(B).find(r=>r.date===B.today())||blank(B.today()));
      B.state.bodyOpen=false;B.refresh();return;
    }
    if(a==='wellbeing-add-metric'||a==='wellbeing-remove-metric'){
      const d=readDraft(B);
      if(a==='wellbeing-add-metric'){
        if(d.custom.length>=24)return B.notice('This check-in already has 24 custom measurements.');
        d.custom.push({name:'',unit:'',value:''});
      }else{
        const i=Number(data.index);if(!Number.isInteger(i)||i<0||i>=d.custom.length)return;d.custom.splice(i,1);
      }
      B.state.draft=d;B.state.bodyOpen=true;B.refresh();return;
    }
    if(a==='wellbeing-save'){
      const d=readDraft(B),error=validation(B,d);
      if(error){B.notice(error);return;}
      B.state.bodyOpen=!!document.getElementById('bw-body')?.open;
      B.state.draft=clone(d);
      if(B.save(d)!==false){
        B.state.draft=clone(records(B).find(r=>r.date===d.date)||d);
        B.refresh();B.notice('Check-in saved.');
      }
    }
  }
  function validateRecord(r){
    if(!r||typeof r!=='object'||Array.isArray(r)||r.kind!=='checkin'||r.title!=='Daily check-in'||!validDate(r.date,'9999-12-31'))return false;
    if(r.notes!==undefined&&(typeof r.notes!=='string'||r.notes.length>1500))return false;
    for(const [k,,min,max] of NUMERIC)if(r[k]!==undefined&&(!hasNumber(r[k])||r[k]<min||r[k]>max))return false;
    for(const k of Object.keys(SCALES))if(r[k]!==undefined&&(!Number.isInteger(r[k])||r[k]<1||r[k]>5))return false;
    if(r.custom!==undefined){
      if(!Array.isArray(r.custom)||r.custom.length>24)return false;
      const used=new Set();
      for(const m of r.custom){
        if(!m||typeof m!=='object'||Array.isArray(m)||typeof m.name!=='string'||!m.name.trim()||m.name.length>60||
           typeof m.unit!=='string'||m.unit.length>24||!hasNumber(m.value))return false;
        const key=m.name.trim().toLowerCase()+'\0'+m.unit.trim().toLowerCase();
        if(used.has(key))return false;used.add(key);
      }
    }
    return !!(r.notes?.trim()||r.custom?.length||Object.keys(SCALES).some(k=>r[k]!==undefined)||NUMERIC.some(([k])=>r[k]!==undefined));
  }
  BECOMING_MODULES.wellbeing={
    title:'Health & Wellbeing',icon:'♡',description:'Sleep, mood, energy, stress and body measurements.',
    render(B){return nav(B)+(B.state.tab==='history'?history(B):B.state.tab==='trends'?trends(B):form(B))},
    action,validateRecord
  };
})();
;
/* Becoming: Self-Development. All records are stored through the core's local state API.
   No external services, accounts, or copied commercial course content. */
(function () {
  'use strict';
  const kinds = { book: 'Book', skill: 'Skill', session: 'Practice session', milestone: 'Milestone', wisdom: 'Wisdom note', reflection: 'Reflection' };
  const virtues = ['Wisdom', 'Courage', 'Justice', 'Temperance'];
  const prompts = {
    Wisdom: 'What did I learn today? What assumption deserves to be tested?',
    Courage: 'What useful action did I take despite uncertainty or discomfort?',
    Justice: 'How did I act fairly and contribute to someone else’s wellbeing?',
    Temperance: 'Where did I act with restraint, patience or moderation?'
  };
  const learningTypes = ['Reading', 'Study', 'Skill practice', 'Course', 'Other'];
  const statuses = ['Not started', 'In progress', 'Completed', 'Paused'];
  const readStatuses = ['Want to read', 'Reading', 'Finished', 'On hold'];
  const f = (B, label, id, value, max) => B.field(label, id, 'text', value || '', 'maxlength="' + (max || 120) + '"');
  function area(B, label, id, value, max) {
    return '<label for="' + id + '">' + B.escape(label) + '</label><textarea id="' + id + '" rows="3" maxlength="' + (max || 2000) + '">' + B.escape(value || '') + '</textarea>';
  }
  function select(B, label, id, choices, value) {
    return '<label for="' + id + '">' + B.escape(label) + '</label><select id="' + id + '">' + choices.map(c => {
      const [v, t] = Array.isArray(c) ? c : [c, c];
      return '<option value="' + B.escape(v) + '"' + (v === value ? ' selected' : '') + '>' + B.escape(t) + '</option>';
    }).join('') + '</select>';
  }
  function num(B, label, id, value, max, step) {
    return B.field(label, id, 'number', value == null ? '' : value, 'min="0" max="' + max + '" step="' + (step || 1) + '" inputmode="decimal"');
  }
  function btn(B, label, action, id, cls) {
    const html=B.button(label, action, id ? ' data-bid="' + B.escape(id) + '"' : '');
    return cls ? html.replace('class="b-btn"','class="b-btn '+cls+'"') : html;
  }
  function actions(B, r, extra) {
    return '<div class="b-actions">' + (extra || '') + btn(B, 'Edit', 'edit', r.id) + btn(B, 'Delete', 'delete', r.id) + '</div>';
  }
  function row(B, title, details, buttons) {
    return '<div class="b-row"><div><strong>' + B.escape(title) + '</strong><div class="b-muted">' + B.escape(details) + '</div></div>' + (buttons || '') + '</div>';
  }
  const sorted = rs => rs.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.id || '').localeCompare(a.id || ''));
  const sum = (rs, k) => rs.reduce((n, r) => n + (Number(r[k]) || 0), 0);
  function dayBefore(day, count) {
    const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - count);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  function span(B, rs, days) { const start = dayBefore(B.today(), days - 1); return rs.filter(r => r.date >= start && r.date <= B.today()); }
  function text(B, id, max) {
    const s = String(B.value(id) || '').trim();
    if (s.length > max) throw new Error('Please shorten the entry.');
    return s;
  }
  function number(B, id, max, mandatory) {
    const raw = B.value(id);
    if (raw === '' || raw === undefined || raw === null) {
      if (mandatory) throw new Error('Enter a duration.');
      return null;
    }
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n > max || (mandatory && n <= 0)) throw new Error('Check the numeric values.');
    return n;
  }
  function date(B) {
    const value = text(B, 'bd-date', 10);
    const d = new Date(value + 'T12:00:00');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(d.getTime()) || dayBefore(value, 0) !== value || value > B.today()) {
      throw new Error('Choose a valid date, no later than today.');
    }
    return value;
  }
  function bookProgress(B, r, sessions) {
    const logs = sessions.filter(s => s.parentId === r.id && s.activity === 'Reading');
    const pages = (Number(r.startPage) || 0) + sum(logs, 'pages');
    const total = Number(r.totalPages) || 0;
    return (total ? pages + ' / ' + total + ' pages' : pages + ' pages logged') + ' · ' + sum(logs, 'minutes') + ' min';
  }
  function tabs(B) {
    const active = B.state.tab || 'dashboard';
    return '<div class="b-actions">' + [['dashboard','Overview'],['books','Reading'],['skills','Skills'],['wisdom','Wisdom'],['history','History']].map(([key,label]) =>
      B.button(label, 'tab', ' data-btab="' + key + '" aria-pressed="' + (key === active) + '"')).join('') + '</div>';
  }
  function list(B, rs, empty, formatter) {
    return rs.length ? sorted(rs).map(formatter).join('') : '<p class="b-muted">' + B.escape(empty) + '</p>';
  }
  function overview(B, rs) {
    const sessions = rs.filter(r => r.kind === 'session');
    const recent = span(B, sessions, 7);
    const month = span(B, sessions, 30);
    const days = new Set(recent.map(r => r.date)).size;
    const books = rs.filter(r => r.kind === 'book' && r.status === 'Finished');
    const milestones = rs.filter(r => r.kind === 'milestone' && r.done);
    return B.card('Your progress', '<p class="b-muted">Small steps, accumulated over time.</p><div class="b-grid">' +
      '<div><strong>' + sum(recent,'minutes') + ' min</strong><br><span class="b-muted">Learning in 7 days</span></div>' +
      '<div><strong>' + days + ' / 7</strong><br><span class="b-muted">Learning days</span></div>' +
      '<div><strong>' + sum(month,'minutes') + ' min</strong><br><span class="b-muted">Learning in 30 days</span></div>' +
      '<div><strong>' + books.length + ' books · ' + milestones.length + ' milestones</strong><br><span class="b-muted">Completed</span></div></div>') +
      B.card('Take one step today', '<div class="b-actions">' + btn(B,'Log a session','new-session',null,'b-primary') +
        btn(B,'Add book','new-book') + btn(B,'Add skill','new-skill') + btn(B,'Reflect','new-reflection') + '</div>') +
      B.card('Recently learned', list(B, rs.filter(r=>['session','wisdom','reflection'].includes(r.kind)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5),'Your activity will appear here.',r=>formatEntry(B,r,rs)));
  }
  function books(B, rs) {
    const sessions = rs.filter(r=>r.kind==='session');
    return B.card('My books', '<div class="b-actions">' + btn(B,'Add book','new-book',null,'b-primary') + btn(B,'Log reading','new-reading') + '</div>' +
      list(B,rs.filter(r=>r.kind==='book'),'Add a book to begin your reading journey.',r =>
      row(B,r.title,[r.author,r.status,bookProgress(B,r,sessions)].filter(Boolean).join(' · '),
      actions(B,r,btn(B,'Log reading','link-reading',r.id)))));
  }
  function skills(B, rs) {
    const sessions = rs.filter(r=>r.kind==='session');
    const skillList = rs.filter(r=>r.kind==='skill');
    return B.card('My skills', '<div class="b-actions">' + btn(B,'Add skill','new-skill',null,'b-primary') + btn(B,'Log practice','new-session') + '</div>' +
      list(B,skillList,'Add a skill you want to develop.',r=>{
        const logs = sessions.filter(x=>x.parentId===r.id);
        const ms = rs.filter(x=>x.kind==='milestone'&&x.parentId===r.id), done = ms.filter(x=>x.done).length;
        const progress = (sum(logs,'minutes')/60).toFixed(1) + ' h practised' + (r.targetHours ? ' / ' + r.targetHours + ' h target' : '');
        return row(B,r.title,r.status+' · '+progress+' · '+done+'/'+ms.length+' milestones',
          actions(B,r,btn(B,'Log practice','link-skill',r.id)+btn(B,'Add milestone','link-milestone',r.id))) +
          list(B,ms,'No milestones yet.',m=>row(B,'↳ '+m.title,m.done?'Completed':'In progress',actions(B,m,btn(B,m.done?'Mark open':'Complete','toggle',m.id))));
      })) +
      (rs.some(x=>x.kind==='milestone'&&!skillList.some(s=>s.id===x.parentId)) ? B.card('Previous milestones', list(B,rs.filter(x=>x.kind==='milestone'&&!skillList.some(s=>s.id===x.parentId)),'',m=>row(B,m.title,(m.parentTitle||'Archived skill')+' · '+(m.done?'Completed':'Open'),actions(B,m)))) : '');
  }
  function wisdom(B, rs) {
    const month = span(B, rs.filter(r=>r.kind==='reflection'),30);
    return B.card('The four Stoic virtues','<p class="b-muted">Reflection is a practice, not a score. Choose a virtue and consider how to apply it.</p>'+
      virtues.map(v=>'<div class="b-row"><div><strong>'+v+'</strong><p class="b-muted">'+B.escape(prompts[v])+'</p></div>'+B.button('Reflect','virtue',' data-bvirtue="'+v+'"')+'</div>').join('')+
      '<p class="b-muted">'+month.length+' reflections in the last 30 days.</p>') +
      B.card('Wisdom library','<div class="b-actions">'+btn(B,'Add idea or quotation','new-wisdom',null,'b-primary')+btn(B,'Personal reflection','new-reflection')+'</div>'+
      list(B,rs.filter(r=>r.kind==='wisdom'||r.kind==='reflection'),'Keep the ideas you want to live by.',r=>formatEntry(B,r,rs)));
  }
  function formatEntry(B,r,rs){
    const linked = rs.find(x=>x.id===r.parentId);
    let details=[r.date,kinds[r.kind],r.activity,r.minutes!=null?r.minutes+' min':'',r.pages!=null?r.pages+' pages':'',linked?.title||r.parentTitle,r.virtue].filter(Boolean).join(' · ');
    let more='';
    for (const [label, value] of [['Source',r.source],['Idea',r.idea],['Reflection',r.notes],['Next action',r.next],['Reason',r.reason]]) {
      if(value)more += '<p><strong>'+label+':</strong> '+B.escape(value)+'</p>';
    }
    return '<div class="b-row"><div><strong>'+B.escape(r.title)+'</strong><div class="b-muted">'+B.escape(details)+'</div>'+more+'</div>'+actions(B,r)+'</div>';
  }
  function history(B,rs){
    const filter = B.state.filter || 'all';
    const entries = rs.filter(r=>filter === 'all' ? ['session','wisdom','reflection','milestone'].includes(r.kind) : r.kind===filter);
    return B.card('Activity history','<div class="b-actions">'+[['all','All'],['session','Sessions'],['wisdom','Ideas'],['reflection','Reflections'],['milestone','Milestones']].map(([k,t])=>B.button(t,'filter',' data-bfilter="'+k+'" aria-pressed="'+(k===filter)+'"')).join('')+'</div>'+
      list(B,entries,'Nothing logged yet.',r=>formatEntry(B,r,rs)));
  }
  function form(B,rs){
    const r=B.state.form;
    if(!r)return '';
    let fields=f(B,r.kind==='book'?'Book title':r.kind==='skill'?'Skill name':r.kind==='milestone'?'Milestone':r.kind==='wisdom'?'Title or keyword':'Title','bd-title',r.title,120)+
      B.field('Date','bd-date','date',r.date||B.today(),'max="'+B.today()+'"');
    if(r.kind==='book'){
      fields+=f(B,'Author','bd-author',r.author,100)+select(B,'Status','bd-status',readStatuses,r.status||readStatuses[0])+num(B,'Total pages','bd-total',r.totalPages,100000)+num(B,'Already read before tracking','bd-startpage',r.startPage,100000)+area(B,'Notes','bd-notes',r.notes);
    } else if(r.kind==='skill'){
      fields+=select(B,'Status','bd-status',statuses,r.status||'In progress')+num(B,'Target hours','bd-target',r.targetHours,100000,0.1)+area(B,'Why this skill matters','bd-reason',r.reason)+area(B,'Notes','bd-notes',r.notes);
    } else if(r.kind==='session'){
      let options=[['','Independent session']].concat(rs.filter(x=>x.kind==='book'||x.kind==='skill').map(x=>[x.id,x.title+' ('+kinds[x.kind]+')']));
      if(r.parentId&&!options.some(x=>x[0]===r.parentId))options.push([r.parentId,r.parentTitle||'Previous item']);
      fields+=select(B,'Activity','bd-activity',learningTypes,r.activity||'Reading')+select(B,'Link to a book or skill','bd-parent',options,r.parentId||'')+
        num(B,'Minutes','bd-minutes',r.minutes,1440)+num(B,'Pages read (if applicable)','bd-pages',r.pages,10000)+area(B,'What did you learn?','bd-notes',r.notes)+area(B,'Next action','bd-next',r.next,500);
    } else if(r.kind==='milestone'){
      let options=rs.filter(x=>x.kind==='skill').map(x=>[x.id,x.title]);
      if(r.parentId&&!options.some(x=>x[0]===r.parentId))options.push([r.parentId,r.parentTitle||'Previous skill']);
      fields+=select(B,'Skill','bd-parent',options,r.parentId||'')+select(B,'Status','bd-done',[['no','In progress'],['yes','Completed']],r.done?'yes':'no')+area(B,'Notes','bd-notes',r.notes);
    } else if(r.kind==='wisdom'){
      fields+=f(B,'Source / author','bd-source',r.source,200)+area(B,'Idea or quotation','bd-idea',r.idea)+area(B,'How can I apply it?','bd-next',r.next,500);
    } else if(r.kind==='reflection'){
      fields+=select(B,'Virtue','bd-virtue',[['','General reflection']].concat(virtues),r.virtue||'')+(r.virtue?'<p class="b-muted">'+B.escape(prompts[r.virtue]||'')+'</p>':'')+
        area(B,'Reflection','bd-notes',r.notes)+area(B,'One action to apply','bd-next',r.next,500);
    }
    return B.card((r.id?'Edit ':'Add ')+kinds[r.kind].toLowerCase(),fields+'<div class="b-actions">'+btn(B,'‹ Back','cancel')+btn(B,'Save','save',null,'b-primary')+'</div>');
  }
  function edit(B,r){ B.state.form=Object.assign({},r); B.refresh(); }
  function save(B,rs) {
    let r=B.state.form;if(!r)return;
    const entry=Object.assign({},r);
    entry.title=text(B,'bd-title',120); entry.date=date(B);
    if(!entry.title)throw new Error('Enter a title.');
    switch(entry.kind){
      case 'book':
        entry.author=text(B,'bd-author',100);entry.status=text(B,'bd-status',30);entry.totalPages=number(B,'bd-total',100000,false);entry.startPage=number(B,'bd-startpage',100000,false);entry.notes=text(B,'bd-notes',2000);
        if(entry.startPage && entry.totalPages && entry.startPage>entry.totalPages)throw new Error('Pages already read cannot exceed total pages.');
        break;
      case 'skill':
        entry.status=text(B,'bd-status',30);entry.targetHours=number(B,'bd-target',100000,false);entry.reason=text(B,'bd-reason',2000);entry.notes=text(B,'bd-notes',2000);break;
      case 'session':
        entry.activity=text(B,'bd-activity',30);entry.minutes=number(B,'bd-minutes',1440,true);entry.pages=number(B,'bd-pages',10000,false);entry.notes=text(B,'bd-notes',2000);entry.next=text(B,'bd-next',500);
        // A linked reading session contributes to the book's pages and minutes once.
        entry.parentId=text(B,'bd-parent',200);entry.parentTitle=rs.find(x=>x.id===entry.parentId)?.title||(entry.parentId===r.parentId?r.parentTitle:'')||'';
        break;
      case 'milestone':
        entry.parentId=text(B,'bd-parent',200);if(!entry.parentId)throw new Error('Choose a skill.');
        entry.parentTitle=rs.find(x=>x.id===entry.parentId)?.title||r.parentTitle||'';entry.done=B.value('bd-done')==='yes';entry.notes=text(B,'bd-notes',2000);break;
      case 'wisdom':
        entry.source=text(B,'bd-source',200);entry.idea=text(B,'bd-idea',2000);entry.next=text(B,'bd-next',500);if(!entry.idea)throw new Error('Enter an idea or quotation.');break;
      case 'reflection':
        entry.virtue=text(B,'bd-virtue',30);entry.notes=text(B,'bd-notes',2000);entry.next=text(B,'bd-next',500);if(!entry.notes&&!entry.next)throw new Error('Write a reflection or an action.');break;
    }
    B.state.form=null;
    if(!B.save(entry)){B.state.form=entry; B.refresh();return;}
    B.notice('Saved.');
  }
  // Restore validation mirrors the editor's allowed kinds, values and limits.
  function validateRecord(r) {
    if (!r || !Object.prototype.hasOwnProperty.call(kinds,r.kind) || typeof r.title !== 'string' || !r.title.trim() || r.title.length>120) return false;
    const strings={author:100,source:200,idea:2000,notes:2000,next:500,reason:2000,parentId:200,parentTitle:120};
    if(!Object.entries(strings).every(([k,max])=>r[k]===undefined||(typeof r[k]==='string'&&r[k].length<=max)))return false;
    const numbers={totalPages:100000,startPage:100000,targetHours:100000,minutes:1440,pages:10000};
    if(!Object.entries(numbers).every(([k,max])=>r[k]===undefined||r[k]===null||(typeof r[k]==='number'&&Number.isFinite(r[k])&&r[k]>=0&&r[k]<=max)))return false;
    if(r.activity!==undefined&&!learningTypes.includes(r.activity))return false;
    if(r.virtue!==undefined&&r.virtue!==''&&!virtues.includes(r.virtue))return false;
    if(r.done!==undefined&&typeof r.done!=='boolean')return false;
    if(r.kind==='book')return readStatuses.includes(r.status)&&(!r.totalPages||!r.startPage||r.startPage<=r.totalPages);
    if(r.kind==='skill')return statuses.includes(r.status);
    if(r.kind==='session')return typeof r.minutes==='number'&&r.minutes>0&&learningTypes.includes(r.activity);
    if(r.kind==='milestone')return typeof r.parentId==='string'&&!!r.parentId&&typeof r.done==='boolean';
    if(r.kind==='wisdom')return typeof r.idea==='string'&&!!r.idea.trim();
    return !!(r.notes?.trim()||r.next?.trim());
  }
  BECOMING_MODULES.development={
    validateRecord,
    title:'Self-Development',icon:'✦',description:'Learn continuously and practise what you learn.',
    render(B){
      const rs=B.records();
      if(B.state.form)return form(B,rs);
      const tab=B.state.tab||'dashboard';
      return tabs(B)+({dashboard:overview,books,skills,wisdom,history}[tab]||overview)(B,rs);
    },
    action(B,a,button){
      const rs=B.records(),id=button.dataset.bid,r=rs.find(x=>x.id===id);
      try{
        if(a==='tab'){B.state.form=null;B.state.tab=button.dataset.btab;B.refresh();return;}
        if(a==='filter'){B.state.filter=button.dataset.bfilter;B.refresh();return;}
        if(a==='cancel'){B.state.form=null;B.refresh();return;}
        if(a==='edit'&&r){edit(B,r);return;}
        if(a==='delete'&&r){B.remove(id);return;}
        if(a==='toggle'&&r&&r.kind==='milestone'){B.save(Object.assign({},r,{done:!r.done}));return;}
        if(a==='save'){save(B,rs);return;}
        const defaults={date:B.today(),title:''};
        if(a==='virtue'){edit(B,Object.assign(defaults,{kind:'reflection',virtue:button.dataset.bvirtue,title:button.dataset.bvirtue+' reflection'}));return;}
        if(a==='link-reading'||a==='link-skill'||a==='link-milestone'){
          if(!r)return;const kind=a==='link-milestone'?'milestone':'session';
          edit(B,Object.assign(defaults,{kind,activity:a==='link-reading'?'Reading':'Skill practice',parentId:r.id,parentTitle:r.title,title:kind==='session'?(a==='link-reading'?'Read '+r.title:'Practise '+r.title).slice(0,120):''}));return;
        }
        if(a==='new-reading'){edit(B,Object.assign(defaults,{kind:'session',activity:'Reading'}));return;}
        if(a.startsWith('new-')&&kinds[a.slice(4)]){edit(B,Object.assign(defaults,{kind:a.slice(4)}));return;}
      }catch(e){B.notice(e.message||'Unable to save this entry.');}
    }
  };
})();
;
/* Becoming: Relationships & Meaning. Personal intentions and reflections, not a
   dossier on other people. No scoring or external data. All records local. */
(function(){
  'use strict';
  const activityTypes=['Quality time','Kindness','Community & service','Hobbies & passions','Meaningful experience','Connection','Other'];
  const kinds={session:'Meaningful activity',gratitude:'Gratitude',purpose:'Purpose',reflection:'Reflection'};
  const prompts=[
    'What moment today was worth remembering?',
    'What small kindness could I offer, without expecting anything in return?',
    'When did I feel most present today?',
    'What is one thing I appreciate that I often take for granted?',
    'Which small action would make this day more meaningful?',
    'What do I want to give more attention to this week?',
    'How did my choices reflect what matters to me?'
  ];
  const area=(B,label,id,value,max=2000)=>'<label for="'+id+'">'+B.escape(label)+'</label><textarea id="'+id+'" rows="3" maxlength="'+max+'">'+B.escape(value||'')+'</textarea>';
  const field=(B,label,id,value,max=120)=>B.field(label,id,'text',value||'','maxlength="'+max+'"');
  function select(B,label,id,choices,value){
    return '<label for="'+id+'">'+B.escape(label)+'</label><select id="'+id+'">'+choices.map(x=>{
      const [v,t]=Array.isArray(x)?x:[x,x];return '<option value="'+B.escape(v)+'"'+(v===value?' selected':'')+'>'+B.escape(t)+'</option>';
    }).join('')+'</select>';
  }
  const sorted=rs=>rs.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.id||'').localeCompare(a.id||''));
  function daysBefore(day,n){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  function prompt(B){const d=new Date(B.today()+'T12:00:00');return prompts[d.getDay()];}
  function btn(B,label,action,id,cls){const html=B.button(label,action,id?' data-bid="'+B.escape(id)+'"':'');return cls?html.replace('class="b-btn"','class="b-btn '+cls+'"'):html;}
  function list(B,rs,msg,formatter){return rs.length?sorted(rs).map(formatter).join(''):'<p class="b-muted">'+B.escape(msg)+'</p>'}
  function detail(B,r){
    const lines=[['What mattered',r.notes],['Why it matters',r.reason],['Next action',r.next],['What I appreciate',r.gratitude]];
    return '<div class="b-row"><div><strong>'+B.escape(r.title)+'</strong><p class="b-muted">'+B.escape([r.date,kinds[r.kind],r.activity,r.minutes!=null?r.minutes+' min':''].filter(Boolean).join(' · '))+'</p>'+
      lines.filter(x=>x[1]).map(([label,val])=>'<p><strong>'+label+':</strong> '+B.escape(val)+'</p>').join('')+
      (r.kind==='purpose'&&r.next?'<p class="b-muted">'+(r.done?'Action completed':'Next step is open')+'</p>':'')+'</div><div class="b-actions">'+
      (r.kind==='purpose'&&r.next?btn(B,r.done?'Reopen action':'Complete action','toggle',r.id):'')+btn(B,'Edit','edit',r.id)+btn(B,'Delete','delete',r.id)+'</div></div>';
  }
  function tabs(B){
    const active=B.state.tab||'today';
    return '<div class="b-actions">'+[['today','Today'],['purpose','My purpose'],['history','History']].map(([k,label])=>B.button(label,'tab',' data-btab="'+k+'" aria-pressed="'+(active===k)+'"')).join('')+'</div>';
  }
  function today(B,rs){
    const recent=rs.filter(r=>r.date>=daysBefore(B.today(),6)&&r.date<=B.today());
    const prior=rs.filter(r=>r.date>=daysBefore(B.today(),13)&&r.date<daysBefore(B.today(),6));
    const recentDates=new Set(recent.filter(r=>r.kind!=='purpose').map(r=>r.date)).size;
    const priorDates=new Set(prior.filter(r=>r.kind!=='purpose').map(r=>r.date)).size;
    const activities=recent.filter(r=>r.kind==='session'), mins=activities.reduce((n,r)=>n+(Number(r.minutes)||0),0);
    const types=[...new Set(activities.map(r=>r.activity).filter(Boolean))];
    return B.card('Live deliberately','<p>“'+B.escape(prompt(B))+'”</p><p class="b-muted">Record what matters to you. There is no relationship score and nothing is shared.</p>'+
      '<div class="b-actions">'+btn(B,'Log meaningful activity','new-session',null,'b-primary')+btn(B,'Gratitude','new-gratitude')+btn(B,'Reflect','new-reflection')+btn(B,'Define purpose','new-purpose')+'</div>')+
      B.card('Moments of meaning','<p class="b-muted">Your last seven days, without targets or judgement.</p><div class="b-grid">'+
        '<div><strong>'+recentDates+' days</strong><br><span class="b-muted">With something recorded</span></div><div><strong>'+priorDates+' days</strong><br><span class="b-muted">Previous seven days</span></div>'+
        '<div><strong>'+recent.filter(r=>r.kind==='gratitude').length+'</strong><br><span class="b-muted">Gratitude entries</span></div><div><strong>'+mins+' min</strong><br><span class="b-muted">Logged intentional time</span></div></div>'+
        (types.length?'<p class="b-muted">Activities: '+B.escape(types.join(', '))+'</p>':'<p class="b-muted">Time logging is optional. Your experience matters more than the numbers.</p>'))+
      B.card('Today’s moments',list(B,rs.filter(r=>r.date===B.today()&&r.kind!=='purpose'),'Nothing recorded today. Start when you feel ready.',r=>detail(B,r)));
  }
  function purpose(B,rs){
    const all=rs.filter(r=>r.kind==='purpose');
    return B.card('What gives life meaning?','<p class="b-muted">Choose values and meaningful priorities for yourself, then turn them into practical intentions.</p>'+
      '<div class="b-actions">'+btn(B,'Add purpose or value','new-purpose',null,'b-primary')+'</div>'+
      list(B,all,'Try answering: What matters enough to make time for?',r=>detail(B,r)));
  }
  function history(B,rs){
    const active=B.state.filter||'all';
    return B.card('Your moments & reflections','<div class="b-actions">'+[['all','All'],['session','Activities'],['gratitude','Gratitude'],['reflection','Reflections'],['purpose','Purpose']].map(([k,t])=>
      B.button(t,'filter',' data-bfilter="'+k+'" aria-pressed="'+(active===k)+'"')).join('')+'</div>'+
      list(B,rs.filter(x=>active==='all'||active===x.kind),'Your personal history will appear here.',r=>detail(B,r)));
  }
  function edit(B,r){B.state.form=Object.assign({},r);B.refresh();}
  function form(B){
    const r=B.state.form;
    let html=field(B,r.kind==='purpose'?'Value or purpose':'Title','br-title',r.title)+B.field('Date','br-date','date',r.date||B.today(),'max="'+B.today()+'"');
    if(r.kind==='session'){
      html+=select(B,'Type of activity','br-activity',activityTypes,r.activity||activityTypes[0])+B.field('Minutes (if you wish to track time)','br-minutes','number',r.minutes==null?'':r.minutes,'min="0" max="1440" step="1" inputmode="numeric"')+
      area(B,'What made this meaningful?','br-notes',r.notes);
    }else if(r.kind==='gratitude'){
      html+=area(B,'What am I grateful for?','br-gratitude',r.gratitude)+area(B,'What made it meaningful?','br-notes',r.notes);
    }else if(r.kind==='purpose'){
      html+=area(B,'Why does this matter?','br-reason',r.reason)+area(B,'A small next action','br-next',r.next,500)+select(B,'Action status','br-done',[['no','Open'],['yes','Completed']],r.done?'yes':'no');
    }else if(r.kind==='reflection'){
      html+='<p class="b-muted">'+B.escape(prompt(B))+'</p>'+area(B,'Reflection','br-notes',r.notes)+area(B,'Something I want to do differently','br-next',r.next,500);
    }
    return B.card((r.id?'Edit ':'Add ')+kinds[r.kind].toLowerCase(),html+'<div class="b-actions">'+btn(B,'‹ Back','cancel')+btn(B,'Save','save',null,'b-primary')+'</div>');
  }
  function value(B,id,max){const v=String(B.value(id)||'').trim();if(v.length>max)throw new Error('Please shorten the entry.');return v}
  function save(B){
    const r=B.state.form;if(!r)return;const entry=Object.assign({},r);
    entry.date=value(B,'br-date',10);entry.title=value(B,'br-title',120);
    const d=new Date(entry.date+'T12:00:00');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)||!Number.isFinite(d.getTime())||daysBefore(entry.date,0)!==entry.date||entry.date>B.today())throw new Error('Choose a valid date, no later than today.');
    switch(entry.kind){
      case 'session':{
        entry.activity=value(B,'br-activity',30);entry.notes=value(B,'br-notes',2000);
        const raw=B.value('br-minutes');entry.minutes=raw===''||raw==null?null:Number(raw);
        if(entry.minutes!==null&&(!Number.isFinite(entry.minutes)||entry.minutes<0||entry.minutes>1440))throw new Error('Enter minutes between 0 and 1440.');
        if(!entry.title)entry.title=entry.activity;break;
      }
      case 'gratitude':
        entry.gratitude=value(B,'br-gratitude',2000);entry.notes=value(B,'br-notes',2000);
        if(!entry.gratitude)throw new Error('Write something you appreciate.');
        if(!entry.title)entry.title='Gratitude';break;
      case 'purpose':
        entry.reason=value(B,'br-reason',2000);entry.next=value(B,'br-next',500);entry.done=!!entry.next&&B.value('br-done')==='yes';
        if(!entry.title)throw new Error('Enter a value or purpose.');break;
      case 'reflection':
        entry.notes=value(B,'br-notes',2000);entry.next=value(B,'br-next',500);
        if(!entry.notes&&!entry.next)throw new Error('Write a reflection or an action.');
        if(!entry.title)entry.title='Reflection';break;
    }
    B.state.form=null;
    if(!B.save(entry)){B.state.form=entry;B.refresh();return}
    B.notice('Saved.');
  }
  function validateRecord(r) {
    if(!r||!Object.prototype.hasOwnProperty.call(kinds,r.kind)||typeof r.title!=='string'||!r.title.trim()||r.title.length>120)return false;
    const strings={notes:2000,reason:2000,gratitude:2000,next:500};
    if(!Object.entries(strings).every(([k,max])=>r[k]===undefined||(typeof r[k]==='string'&&r[k].length<=max)))return false;
    if(r.minutes!==undefined&&r.minutes!==null&&!(typeof r.minutes==='number'&&Number.isFinite(r.minutes)&&r.minutes>=0&&r.minutes<=1440))return false;
    if(r.done!==undefined&&typeof r.done!=='boolean')return false;
    if(r.activity!==undefined&&!activityTypes.includes(r.activity))return false;
    if(r.kind==='session')return activityTypes.includes(r.activity);
    if(r.kind==='gratitude')return typeof r.gratitude==='string'&&!!r.gratitude.trim();
    if(r.kind==='purpose')return typeof r.done==='boolean';
    return !!(r.notes?.trim()||r.next?.trim());
  }
  BECOMING_MODULES.relationships={
    validateRecord,
    title:'Relationships & Meaning',icon:'♡',description:'Make space for connection, gratitude and purpose.',
    render(B){if(B.state.form)return form(B);const rs=B.records();return tabs(B)+({today,purpose,history}[B.state.tab||'today']||today)(B,rs)},
    action(B,a,button){
      const r=B.records().find(x=>x.id===button.dataset.bid);
      try{
        if(a==='tab'){B.state.tab=button.dataset.btab;B.state.form=null;B.refresh();return}
        if(a==='filter'){B.state.filter=button.dataset.bfilter;B.refresh();return}
        if(a==='cancel'){B.state.form=null;B.refresh();return}
        if(a==='edit'&&r){edit(B,r);return}
        if(a==='delete'&&r){B.remove(r.id);return}
        if(a==='toggle'&&r&&r.kind==='purpose'){B.save(Object.assign({},r,{done:!r.done}));return}
        if(a==='save'){save(B);return}
        if(a.startsWith('new-')&&kinds[a.slice(4)]){edit(B,{kind:a.slice(4),date:B.today(),title:''});return}
      }catch(e){B.notice(e.message||'Unable to save this entry.')}
    }
  };
})();
;
/* Becoming — cognitive practice, focus and recovery. All exercises run locally. */
(function(){
'use strict';
var domains = {
 reasoning: ['Reasoning','Logic, patterns and critical thinking'],
 memory: ['Memory','Working memory, recall and spaced learning'],
 attention: ['Attention','Notice details and sustain concentration'],
 speed: ['Mental agility','Work accurately at a comfortable pace'],
 endurance: ['Mental endurance','Focus blocks, breaks and energy awareness']
};
var critical = [
 ['A headline says people who read more tend to sleep better. What does this establish?',['Reading makes everyone sleep better','An association, not necessarily cause','People who sleep well cannot read'],1,'Two things can occur together without one causing the other.'],
 ['One friend says a method worked for them. What is a sensible next step?',['Treat it as proof for everyone','Dismiss it immediately','Look for further evidence and context'],2,'Anecdotes can be a starting point, not the whole evidence.'],
 ['A colleague proposes a solution you dislike. Which approach tests it fairly?',['Clarify the goal and compare the evidence','Reject it because you dislike it','Agree without examining the details'],0,'Compare methods against the same relevant criteria.'],
 ['Two explanations fit the same facts. What helps distinguish them?',['Choose the one stated most confidently','Find evidence that would differ between them','Choose whichever is familiar'],1,'Look for a test that produces different predictions.'],
 ['You finish a puzzle faster but make more errors. What should you conclude?',['You definitely improved','Accuracy and speed traded off','Your intelligence decreased'],1,'Speed alone is not a useful measure if accuracy changes.'],
 ['A plan has failed before, but conditions have changed. What is most reasonable?',['Reassess its risks under the new conditions','Assume it must fail again','Ignore the earlier failure entirely'],0,'Past evidence matters, but so do changed assumptions.'],
 ['Most respondents to an online poll support a proposal. What question matters first?',['How attractive was the poll design?','Who responded and how were they selected?','Which answer do I prefer?'],1,'Sampling and selection can affect how representative the result is.'],
 ['You are tired and face a complex but non-urgent decision. What is a useful option?',['Rush to finish before you forget','Make it harder to prove endurance','Record what matters and revisit after recovery'],2,'A deliberate pause can support careful judgement.'],
 ['A test suggests a new idea conflicts with your preferred explanation. What next?',['Examine the test quality and update if warranted','Hide the conflicting result','Keep repeating the original belief'],0,'Good reasoning remains open to credible contrary evidence.'],
 ['A chart reports an increase from 2 to 4 cases. Which description is accurate?',['An increase of two cases and 100%','An increase of 2%','Exactly four times as many'],0,'The absolute change is 2 and relative change is 100%.'],
 ['A claim sounds precise but provides no source. Which response is appropriate?',['Accept it because it has numbers','Check the supporting evidence','Assume every number is false'],1,'Precision does not substitute for evidence.'],
 ['A choice has several trade-offs and no universally best answer. What helps?',['Identify priorities and compare options against them','Pick the option with the longest list of features','Let an unrelated metric decide'],0,'A decision can be reasoned without a single universally correct choice.']
];
var words=['apple','river','chair','cloud','stone','lamp','book','garden','ocean','leaf','bell','bread','moon','glass','trail','clock','star','boat','pine','door','brush','hill','map','seed','train','rain','shell','bridge','flower','cup'];
var titles={training:'Practice',flash:'Recall cards',focus:'Focus & Recovery',plan:'Training plan',history:'History'};
var timerHandle=null;
function rnd(n){return Math.floor(Math.random()*n)}
function shuffle(list){var a=list.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function choices(correct,wrong){return shuffle([String(correct)].concat(Array.from(new Set(wrong.map(String))).filter(function(x){return x!==String(correct)}).slice(0,3)))}
function q(prompt,correct,wrong,explain){return {prompt:prompt,answer:String(correct),options:choices(correct,wrong),explain:explain}}
function numericChoices(x){return [x+1,x-1,x+2,x-2,x+3].filter(function(v){return v>=0})}
function question(domain,level,index){
 var n,a,b,c,d,i;
 if(domain==='reasoning'){
  if(index%4===0){
   a=2+rnd(8);b=1+rnd(level+2);c=level>=3?1+rnd(3):0;
   var arr=[];for(i=0;i<5;i++){arr.push(a);a+=b+c*i}
   return q('Complete the pattern: '+arr.join(', ')+', ?',a,numericChoices(a),c?'The difference increases by '+c+' each step.':'Add '+b+' each step.');
  }
  if(index%4===1){
   var terms=shuffle(['cedars','roses','elms','ferns','willows','pines','maples','olives']);a=terms[0];b=terms[1];c=terms[2];
   return q('All '+a+' are '+b+'. No '+b+' are '+c+'. Which must be true?','No '+a+' are '+c,['All '+c+' are '+a,'Some '+a+' are '+c,'All '+b+' are '+a],'If A belongs to B and B never overlaps C, A cannot overlap C.');
  }
  if(index%4===2){
   a=1+rnd(10);b=2+rnd(level+3);c=1+rnd(5);d=a*b+c;
   return q('A shop has '+a+' packets of '+b+' items and '+c+' loose items. How many items altogether?',d,[d+b,d-c,d+a],a+' × '+b+' + '+c+' = '+d);
  }
  var item=critical[rnd(critical.length)];
  return q(item[0],item[1][item[2]],item[1].filter(function(_,i){return i!==item[2]}),item[3]);
 }
 if(domain==='memory'){
  n=Math.min(8,2+level);
  if(index%2===0){
   var digits=[];for(i=0;i<n;i++)digits.push(rnd(10));
   return {prompt:'Study these digits, then recall them in the same order.',study:digits.join(' '),answer:digits.join(''),mode:'digits',explain:'Recall: '+digits.join(' ')};
  }
  var list=shuffle(words).slice(0,n),wrong=shuffle(words.filter(function(w){return !list.includes(w)})).slice(0,3);
  return Object.assign(q('Which word was in the set?',list[rnd(list.length)],wrong,'Studied words: '+list.join(', ')),{study:list.join(' · ')});
 }
 if(domain==='attention'){
  if(index%2===0){
   var chars=['A','D','E','H','K','M','N','R','T','V','W','X'],target=chars[rnd(chars.length)],arr=[];
   n=9+level*3;for(i=0;i<n;i++)arr.push(i%4===0?target:chars[rnd(chars.length)]);
   var count=arr.filter(function(x){return x===target}).length;
   return q('How many '+target+'s are in this row? '+arr.join(' '),count,numericChoices(count),'There are '+count+' occurrences. Scan steadily.');
  }
  var letters='ABDEFGHJKLMNPQRTUVWXY',base='';for(i=0;i<4+level;i++)base+=letters[rnd(letters.length)];
  var variants=[];for(i=0;i<3;i++){var pos=rnd(base.length),next=letters[rnd(letters.length)];if(next===base[pos])next=letters[(letters.indexOf(next)+1)%letters.length];var v=base.slice(0,pos)+next+base.slice(pos+1);if(!variants.includes(v))variants.push(v)}
  while(variants.length<3){var p=variants.length;var v=base.slice(0,p)+(base[p]==='X'?'Y':'X')+base.slice(p+1);if(!variants.includes(v))variants.push(v);else variants.push(base+'X'.repeat(p+1))}
  return q('Select the exact match for: '+base,base,variants,'The exact sequence was '+base+'.');
 }
 a=2+rnd(5+level*4);b=2+rnd(4+level*2);
 if(index%3===0){c=a+b;return q(a+' + '+b+' = ?',c,numericChoices(c),'The sum is '+c+'.')}
 if(index%3===1){c=a*b;return q(a+' × '+b+' = ?',c,[c+a,c-b,c+1],'The product is '+c+'.')}
 c=a+b;return q(c+' − '+b+' = ?',a,numericChoices(a),'Subtract '+b+' from '+c+'.');
}
function domainName(name){return domains[name]?domains[name][0]:String(name||'Practice')}
function datePlus(day,n){var d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function localTime(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function sessions(B){return B.records().filter(function(r){return r.kind==='session'}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))||String(b.time||'').localeCompare(String(a.time||''))})}
function lastLevel(B,domain){
 var recent=sessions(B).filter(function(r){return r.domain===domain&&Number.isFinite(r.accuracy)&&Number.isInteger(r.level)&&r.level>=1&&r.level<=5}).slice(0,3);
 if(!recent.length)return 1;
 var level=recent[0].level, same=recent.filter(function(r){return r.level===level});
 if(same.length>=2&&same.every(function(r){return r.accuracy>=80}))return Math.min(5,level+1);
 if(same.length>=2&&same.every(function(r){return r.accuracy<60}))return Math.max(1,level-1);
 return level;
}
function opts(B,options,selected){return options.map(function(x){var a=Array.isArray(x)?x:[x,x];return '<option value="'+B.escape(a[0])+'"'+(String(a[0])===String(selected)?' selected':'')+'>'+B.escape(a[1])+'</option>'}).join('')}
function select(B,id,label,options,value){return '<label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts(B,options,value)+'</select>'}
function textArea(B,id,label,value,placeholder){return '<label for="'+id+'">'+label+'</label><textarea id="'+id+'" maxlength="600" rows="3" placeholder="'+placeholder+'">'+B.escape(value||'')+'</textarea>'}
function btn(B,label,act,data,className){return '<button type="button" class="b-btn '+(className||'')+'" data-baction="'+B.escape(act)+'" '+(data||'')+'>'+B.escape(label)+'</button>'}
function energy(B,id,label,value){return select(B,id,label,[['','Not recorded'],['1','Very low'],['2','Low'],['3','Moderate'],['4','High'],['5','Very high']],value||'')}
function fatigue(B,id,label,value){return select(B,id,label,[['','Not recorded'],['1','Very little'],['2','Mild'],['3','Moderate'],['4','High'],['5','Very high']],value||'')}
function currentPlan(B){var p=B.records().find(function(r){return r.kind==='plan'})||{};return Object.assign({},p,{days:Number.isInteger(p.days)&&p.days>=1&&p.days<=7?p.days:3,minutes:Number.isInteger(p.minutes)&&p.minutes>=1&&p.minutes<=120?p.minutes:5,domains:Array.isArray(p.domains)?p.domains.filter(function(k){return typeof k==='string'&&Object.prototype.hasOwnProperty.call(domains,k)}):['reasoning','memory','attention']})}
function clearTimer(){if(timerHandle!==null){clearInterval(timerHandle);timerHandle=null}}
function showClock(B){
 var el=document.getElementById('cog-clock'),f=B.state.focus;
 if(!f||!f.running){clearTimer();return}
 if(!el||document.hidden){f.elapsed=Math.min(f.total,Math.max(0,Date.now()-f.started));f.running=false;clearTimer();return}
 var elapsed=Math.min(f.total,Math.max(0,Date.now()-f.started)),remaining=Math.max(0,Math.ceil((f.total-elapsed)/1000));
 el.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 if(!remaining){f.elapsed=f.total;f.running=false;f.finished=true;clearTimer();B.refresh()}
}
function startClock(B){clearTimer();setTimeout(function(){showClock(B);if(B.state.focus&&B.state.focus.running&&document.getElementById('cog-clock'))timerHandle=setInterval(function(){showClock(B)},250)},0)}
function tabs(B,tab){return '<div class="b-actions cog-tabs" role="group" aria-label="Cognitive fitness sections">'+Object.keys(titles).map(function(k){return btn(B,titles[k],'tab','data-tab="'+k+'" aria-pressed="'+(tab===k)+'"',tab===k?'b-primary':'')}).join('')+'</div>'}
function training(B){
 var s=B.state.train;
 if(!s){
  var body='<p class="b-muted">Five short challenges. No race, no penalty for taking your time. Difficulty adjusts gradually from your own recent practice; you can always choose a different level.</p>'+
   select(B,'cog-domain','Area',Object.keys(domains).filter(function(x){return x!=='endurance'}).map(function(x){return [x,domains[x][0]]}),B.state.domain||'reasoning')+
   select(B,'cog-level','Difficulty',[['auto','Adapt to my practice'],[1,'1 · Gentle'],[2,'2'],[3,'3'],[4,'4'],[5,'5 · Advanced']],'auto')+
   fatigue(B,'cog-fatigue','Mental fatigue before practice','')+
   energy(B,'cog-energy','Energy before practice','')+
   '<div class="b-actions">'+btn(B,'Start practice','start','','b-primary')+'</div>';
  return B.card('A little practice today',body)+B.card('Your training areas',Object.keys(domains).map(function(k){return '<div class="b-row"><div><strong>'+B.escape(domains[k][0])+'</strong><p class="b-muted">'+B.escape(domains[k][1])+'</p></div>'+(k!=='endurance'?'':'<div>'+btn(B,'Open focus','tab','data-tab="focus"')+'</div>')+'</div>'}).join(''));
 }
 var ex=s.questions[s.index];
 if(s.index>=s.questions.length){
  var acc=Math.round(100*s.correct/s.questions.length),elapsed=Math.max(1,Math.round((Date.now()-s.started)/1000));
  return B.card('Practice complete','<p><strong>'+s.correct+' / '+s.questions.length+' correct · '+acc+'%</strong></p><p class="b-muted">'+domainName(s.domain)+' · Level '+s.level+' · '+Math.floor(elapsed/60)+'m '+elapsed%60+'s. These are practice results, not a measure of intelligence or health.</p>'+
   fatigue(B,'cog-after','Mental fatigue after practice','')+textArea(B,'cog-notes','Notes','','What did you notice?')+'<div class="b-actions">'+btn(B,'Save session','save-training','','b-primary')+btn(B,'Discard','discard')+'</div>');
 }
 var head='<p class="b-muted">'+B.escape(domainName(s.domain))+' · Level '+s.level+' · Challenge '+(s.index+1)+'/'+s.questions.length+'</p><h3>'+B.escape(ex.prompt)+'</h3>';
 // Memory study is self-paced and the recall timer starts only after the study material is hidden.
 var content='';
 if(ex.study&&!s.recalled&&!s.answered){
  content='<div class="b-card" style="text-align:center;font-size:1.5rem;line-height:1.8;font-weight:700;letter-spacing:.045em">'+B.escape(ex.study)+'</div><p class="b-muted">Study at your own pace. Hide when you are ready to recall.</p>'+btn(B,'Hide & recall','recall','','b-primary');
 }else if(s.answered){
  content='<p role="status"><strong>'+(s.answerCorrect?'Correct':'Not quite')+'</strong></p><p>'+B.escape(ex.explain)+'</p>'+btn(B,s.index===s.questions.length-1?'Finish':'Next challenge','next','','b-primary');
 }else if(ex.mode==='digits'){
  content=B.field('Recall the digits','cog-answer','text','','inputmode="numeric" autocomplete="off" maxlength="16"')+btn(B,'Check answer','answer-digits','','b-primary');
 }else{
  content='<div class="b-actions" style="display:grid;gap:8px">'+ex.options.map(function(a,i){return btn(B,a,'answer','data-choice="'+i+'"')}).join('')+'</div>';
 }
 return B.card('Practice session',head+content+'<p class="b-muted">Take a pause whenever you need one.</p>'+btn(B,'End without saving','discard'));
}
function flash(B){
 var cards=B.records().filter(function(r){return r.kind==='flashcard'}),s=B.state.flash||{},today=B.today();
 if(s.mode==='edit'){
  var edit=cards.find(function(r){return r.id===s.id})||{};
  return B.card(edit.id?'Edit recall card':'New recall card',B.field('Prompt','cog-front','text',edit.front||'','maxlength="160"')+textArea(B,'cog-back','Answer',edit.back||'','Meaning, fact or response')+'<div class="b-actions">'+btn(B,'Save card','flash-save','','b-primary')+btn(B,'‹ Back','flash-cancel')+'</div>');
 }
 if(s.mode==='review'){
  var card=cards.find(function(r){return r.id===s.id});
  if(!card){B.state.flash={};return flash(B)}
  return B.card('Recall practice','<h3>'+B.escape(card.front)+'</h3><p class="b-muted">Try to recall the answer before revealing it.</p>'+
   (s.reveal?'<p style="white-space:pre-wrap">'+B.escape(card.back)+'</p><p>How easily did you remember?</p><div class="b-actions">'+btn(B,'Again tomorrow','flash-rate','data-grade="again"')+btn(B,'Some effort','flash-rate','data-grade="hard"')+btn(B,'Remembered easily','flash-rate','data-grade="easy"','b-primary')+'</div>':btn(B,'Reveal answer','flash-reveal','','b-primary'))+
   '<div class="b-actions">'+btn(B,'‹ Back','flash-cancel')+'</div>');
 }
 var due=cards.filter(function(c){return !c.nextDate||c.nextDate<=today}).sort(function(a,b){return String(a.nextDate||'').localeCompare(String(b.nextDate||''))});
 return B.card('Spaced recall','<p><strong>'+due.length+' due today · '+cards.length+' cards</strong></p><p class="b-muted">Create cards for meaningful learning. Self-rate recall; cards you remember easily return less often.</p><div class="b-actions">'+btn(B,'+ Add recall card','flash-new','','b-primary')+(due.length?btn(B,'Review next','flash-review','data-id="'+B.escape(due[0].id)+'"'):'')+'</div>')+
 B.card('My recall cards',cards.length?cards.map(function(c){return '<div class="b-row"><div><strong>'+B.escape(c.front)+'</strong><p class="b-muted">Next review: '+B.escape(c.nextDate||today)+' · '+(Number.isInteger(c.reviews)?c.reviews:0)+' reviews</p></div><div class="b-actions">'+btn(B,'Review','flash-review','data-id="'+B.escape(c.id)+'"')+btn(B,'Edit','flash-edit','data-id="'+B.escape(c.id)+'"')+btn(B,'Delete','delete','data-id="'+B.escape(c.id)+'"')+'</div></div>'}).join(''):'<p class="b-muted">No recall cards yet.</p>');
}
function focus(B){
 var f=B.state.focus;
 if(!f){
  return B.card('Focus intentionally','<p class="b-muted">Work in a comfortable block. A break is a useful part of mental endurance, not a failure. The timer is for foreground use only.</p>'+B.field('Focus activity','cog-focus-title','text','','maxlength="80" placeholder="Read, write, think…"')+
   select(B,'cog-focus-min','Focus duration',[['5','5 minutes'],['10','10 minutes'],['15','15 minutes'],['25','25 minutes'],['40','40 minutes'],['50','50 minutes']],'25')+
   select(B,'cog-break-min','Break duration',[['2','2 minutes'],['5','5 minutes'],['10','10 minutes'],['15','15 minutes']],'5')+
   fatigue(B,'cog-focus-fatigue','Mental fatigue before focus','')+energy(B,'cog-focus-energy','Energy before focus','')+btn(B,'Start focus','focus-start','','b-primary'))+
   B.card('Log a recovery check-in','<p class="b-muted">Notice your energy and fatigue without forcing a score.</p>'+fatigue(B,'cog-log-fatigue','Mental fatigue','')+energy(B,'cog-log-energy','Energy','')+B.field('Time','cog-log-time','time',localTime())+textArea(B,'cog-log-note','Notes','','What might be influencing your energy?')+btn(B,'Save check-in','checkin-save','','b-primary'));
 }
 var remaining=Math.max(0,Math.ceil((f.total-(f.running?Math.min(f.total,Date.now()-f.started):f.elapsed))/1000));
 var display=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 if(f.finished&&f.phase==='focus'){
  return B.card('Finish your focus block','<h3>'+B.escape(f.title)+'</h3><p class="b-muted">'+Math.max(0,Math.round(f.elapsed/60000*10)/10)+' minutes recorded. Time to recover.</p>'+fatigue(B,'cog-focus-after','Mental fatigue after focus','')+textArea(B,'cog-focus-notes','Notes','','How was your concentration?')+'<div class="b-actions">'+btn(B,'Save & take a break','focus-save','','b-primary')+btn(B,'Discard','focus-discard')+'</div>');
 }
 if(f.finished&&f.phase==='break'){
  return B.card('Break complete','<p>Ease into your next activity when you feel ready.</p><div class="b-actions">'+btn(B,'Done','focus-discard','','b-primary')+'</div>');
 }
 if(f.running)startClock(B);
 return B.card(f.phase==='focus'?'Focus block':'Recovery break','<h3>'+B.escape(f.phase==='focus'?f.title:'Rest your attention')+'</h3><div id="cog-clock" style="text-align:center;font-size:3rem;font-weight:700;font-variant-numeric:tabular-nums">'+display+'</div><p class="b-muted" style="text-align:center">'+(f.running?'Timer running':'Paused')+' · Keep Praxis visible. No background alarm is promised.</p><div class="b-actions">'+btn(B,f.running?'Pause':'Resume','focus-toggle','','b-primary')+btn(B,f.phase==='focus'?'Finish early':'End break','focus-finish')+btn(B,'Discard','focus-discard')+'</div>');
}
function plan(B){
 var p=currentPlan(B),start=datePlus(B.today(),-6),ss=sessions(B).filter(function(r){return r.date>=start&&r.date<=B.today()&&(p.domains||[]).includes(r.domain)}),days=new Set(ss.map(function(r){return r.date})),minutes=ss.reduce(function(n,r){return n+Number(r.minutes||0)},0);
 return B.card('Personal training plan','<p class="b-muted">Choose sustainable practice goals, with rest and flexibility.</p>'+select(B,'cog-plan-days','Practice days per week',Array.from({length:7},function(_,i){return [i+1,i+1]}),p.days)+
 B.field('Target minutes per practice day','cog-plan-minutes','number',p.minutes,'min="1" max="120" step="1" inputmode="numeric"')+
 '<fieldset><legend>Training areas</legend>'+Object.keys(domains).map(function(k){return '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-cog-plan="'+k+'" '+((p.domains||[]).includes(k)?'checked':'')+' style="width:auto"> '+B.escape(domains[k][0])+'</label>'}).join('')+'</fieldset>'+btn(B,'Save plan','plan-save','','b-primary'))+
 B.card('Last seven days','<p><strong>'+days.size+' of '+p.days+' practice days</strong></p><progress value="'+Math.min(days.size,p.days)+'" max="'+p.days+'" style="width:100%"></progress><p>'+Math.round(minutes*10)/10+' minutes practised across selected areas.</p><p class="b-muted">Your plan is a flexible goal; rest days are not missed commitments.</p>');
}
function history(B){
 var s=B.state.history||{},records=B.records().filter(function(r){return ['session','checkin'].includes(r.kind)}).sort(function(a,b){return String(b.date).localeCompare(String(a.date))||String(b.time||'').localeCompare(String(a.time||''))});
 if(s.edit){
  var r=records.find(function(x){return x.id===s.edit});if(!r){B.state.history={};return history(B)}
  return B.card('Edit log',B.field('Date','cog-edit-date','date',r.date,'max="'+B.today()+'"')+B.field('Time','cog-edit-time','time',r.time||'')+
  B.field('Title','cog-edit-title','text',r.title||'','maxlength="80"')+
  (r.kind==='session'?B.field('Actual minutes','cog-edit-min','number',r.minutes,'min="0" max="600" step=".1"'):'')+
  fatigue(B,'cog-edit-fatigue',r.kind==='session'?'Mental fatigue before':'Mental fatigue',r.fatigue)+energy(B,'cog-edit-energy','Energy',r.energy)+
  (r.kind==='session'?fatigue(B,'cog-edit-after','Mental fatigue after',r.fatigueAfter):'')+
  textArea(B,'cog-edit-notes','Notes',r.notes,'')+'<div class="b-actions">'+btn(B,'Save changes','history-save','','b-primary')+btn(B,'‹ Back','history-cancel')+'</div>');
 }
 var since=datePlus(B.today(),-29),recent=records.filter(function(r){return r.date>=since&&r.date<=B.today()}),practice=recent.filter(function(r){return r.kind==='session'}),score=practice.filter(function(r){return Number.isFinite(r.accuracy)});
 var summary='<p><strong>'+practice.length+' sessions · '+Math.round(practice.reduce(function(n,r){return n+Number(r.minutes||0)},0)*10)/10+' minutes</strong></p>';
 summary+=Object.keys(domains).map(function(k){var list=practice.filter(function(r){return r.domain===k}),sc=list.filter(function(r){return Number.isFinite(r.accuracy)});return '<div class="b-row"><div><strong>'+B.escape(domainName(k))+'</strong><p class="b-muted">'+list.length+' sessions'+(sc.length?' · '+Math.round(sc.reduce(function(n,r){return n+r.accuracy},0)/sc.length)+'% average accuracy':'')+'</p></div></div>'}).join('');
 var byLevel=function(high){return score.filter(function(r){return r.fatigue!==undefined&&r.fatigue!==''&&(high?Number(r.fatigue)>=4:Number(r.fatigue)<=2)})},low=byLevel(false),high=byLevel(true);
 if(low.length>=3&&high.length>=3){
  var avg=function(a){return Math.round(a.reduce(function(n,r){return n+r.accuracy},0)/a.length)};
  summary+='<p>Logged low-fatigue practice: '+avg(low)+'% average ('+low.length+' sessions). High-fatigue practice: '+avg(high)+'% ('+high.length+' sessions).</p><p class="b-muted">Exercises, difficulty and circumstances vary. This descriptive comparison does not establish a causal effect.</p>';
 }
 var bands=[['Morning','05','12'],['Afternoon','12','17'],['Evening','17','22'],['Night','22','05']];
 var energyLogs=recent.filter(function(r){return typeof r.time==='string'&&/^\d{2}:\d{2}$/.test(r.time)&&Number.isFinite(r.energy)&&r.energy>=1&&r.energy<=5});
 if(energyLogs.length>=3){
  summary+='<h3>Energy by time of day</h3>'+bands.map(function(b){var entries=energyLogs.filter(function(r){var h=r.time.slice(0,2);return b[1]<b[2]?h>=b[1]&&h<b[2]:h>=b[1]||h<b[2]});return entries.length?'<p>'+b[0]+': '+(entries.reduce(function(n,r){return n+Number(r.energy)},0)/entries.length).toFixed(1)+'/5 ('+entries.length+' logs)</p>':''}).join('')+'<p class="b-muted">Self-rated energy may help you choose comfortable work times.</p>';
 }
 summary+='<p class="b-muted">Practice accuracy varies with difficulty and task; this is not a brain age, IQ or clinical assessment.</p>';
 var options=[['','All logs']].concat(Object.keys(domains).map(function(x){return [x,domainName(x)]}),[['checkin','Recovery check-ins']]);
 var filtered=records.filter(function(r){return !s.filter||(s.filter==='checkin'?r.kind==='checkin':r.domain===s.filter)});
 return B.card('30-day progress',summary)+B.card('Practice history',select(B,'cog-history-filter','Filter',options,s.filter||'')+btn(B,'Apply filter','history-filter')+(filtered.length?filtered.map(function(r){return '<div class="b-row"><div><strong>'+B.escape(r.title||domainName(r.domain))+'</strong><p class="b-muted">'+B.escape(r.date)+' '+B.escape(r.time||'')+(r.kind==='session'?' · '+Number(r.minutes||0)+' min':'')+(Number.isFinite(r.accuracy)?' · '+r.accuracy+'% accuracy · Level '+B.escape(r.level):'')+(r.fatigue?' · Fatigue '+B.escape(r.fatigue)+'/5':'')+(r.energy?' · Energy '+B.escape(r.energy)+'/5':'')+'</p>'+(r.notes?'<p>'+B.escape(r.notes)+'</p>':'')+'</div><div class="b-actions">'+btn(B,'Edit','history-edit','data-id="'+B.escape(r.id)+'"')+btn(B,'Delete','delete','data-id="'+B.escape(r.id)+'"')+'</div></div>'}).join(''):'<p class="b-muted">No sessions or check-ins match yet.</p>'));
}
function getRating(B,id){var v=B.value(id);return ['1','2','3','4','5'].includes(String(v))?Number(v):''}
function recordAnswer(B,answer){
 var s=B.state.train;if(!s||s.answered||s.index>=s.questions.length)return;
 var ex=s.questions[s.index];if(ex.study&&!s.recalled)return;
 var correct=ex.mode==='digits'?String(answer).replace(/\s/g,'')===ex.answer:String(answer)===ex.answer;
 s.answered=true;s.answerCorrect=correct;if(correct)s.correct++;B.refresh();
}
function saveRemove(B,id){if(id)B.remove(id)}
function validRecord(r){
 if(!r||typeof r!=='object'||Array.isArray(r))return false;
 function string(v,max,required){return typeof v==='string'&&v.length<=max&&(!required||!!v.trim())}
 function n(v,min,max){return typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max}
 function whole(v,min,max){return n(v,min,max)&&Number.isInteger(v)}
 function day(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;var d=new Date(v+'T12:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===v}
 function rating(v){return v===undefined||v===''||whole(v,1,5)}
 function time(v){return v===''|| (typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))}
 function allowed(extra){return Object.keys(r).every(function(k){return ['id','date','kind','title','habitCredit'].concat(extra).includes(k)})}
 function domain(v){return typeof v==='string'&&Object.prototype.hasOwnProperty.call(domains,v)}
 if(!string(r.id,120,true)||!day(r.date)||!string(r.kind,80,true)||!string(r.title,r.kind==='flashcard'?160:80,true))return false;
 if(r.habitCredit!==undefined&&(!string(r.habitCredit,132,true)||r.kind!=='session'))return false;
 if(r.kind==='session'){
  if(!allowed(['domain','minutes','seconds','time','level','score','total','accuracy','fatigue','energy','fatigueAfter','notes'])||!domain(r.domain)||!n(r.minutes,0,600)||(r.seconds!==undefined&&!whole(r.seconds,0,36000))||!time(r.time)||!rating(r.fatigue)||!rating(r.energy)||!rating(r.fatigueAfter)||!string(r.notes,600,false))return false;
  if(r.domain==='endurance')return ['level','score','total','accuracy'].every(function(k){return r[k]===undefined});
  return whole(r.level,1,5)&&whole(r.total,1,20)&&whole(r.score,0,r.total)&&r.accuracy===Math.round(100*r.score/r.total)
 }
 if(r.kind==='checkin')return allowed(['time','fatigue','energy','notes'])&&time(r.time)&&rating(r.fatigue)&&rating(r.energy)&&string(r.notes,600,false);
 if(r.kind==='flashcard')return allowed(['front','back','nextDate','lastReview','interval','reviews'])&&string(r.front,160,true)&&string(r.back,600,true)&&day(r.nextDate)&&(r.lastReview===undefined||day(r.lastReview))&&whole(r.interval,1,120)&&whole(r.reviews,0,1000000);
 if(r.kind==='plan')return allowed(['days','minutes','domains'])&&whole(r.days,1,7)&&whole(r.minutes,1,120)&&Array.isArray(r.domains)&&r.domains.length>=1&&r.domains.length<=5&&new Set(r.domains).size===r.domains.length&&r.domains.every(domain);
 return false;
}
BECOMING_MODULES.cognition={
 validateRecord:validRecord, title:'Cognitive Fitness & Mental Sharpness',icon:'◉',description:'Reasoning, recall, attention, mental agility and sustainable focus.',
 render:function(B){
  var tab=B.state.tab||'training';
  return '<div class="b-cognition">'+tabs(B,tab)+(tab==='training'?training(B):tab==='flash'?flash(B):tab==='focus'?focus(B):tab==='plan'?plan(B):history(B))+'</div>';
 },
 action:function(B,action,button){
 var ds=button&&button.dataset||{},s=B.state.train,f=B.state.focus,r;
 switch(action){
 case 'tab':
  if(!titles[ds.tab])return;
  if(B.state.tab==='focus'&&f&&f.running){f.elapsed=Math.min(f.total,Date.now()-f.started);f.running=false;clearTimer()}
  B.state.tab=ds.tab;B.refresh();return;
 case 'start':
  var domain=B.value('cog-domain'),level=B.value('cog-level');
  if(!domains[domain]||domain==='endurance')return;
  level=level==='auto'?lastLevel(B,domain):Math.max(1,Math.min(5,Number(level)||1));
  var questions=[];for(var i=0;i<5;i++)questions.push(question(domain,level,i));
  B.state.domain=domain;B.state.train={domain:domain,level:level,index:0,correct:0,questions:questions,started:Date.now(),date:B.today(),time:localTime(),fatigue:getRating(B,'cog-fatigue'),energy:getRating(B,'cog-energy'),recalled:false,answered:false};B.refresh();return;
 case 'recall':if(s){s.recalled=true;B.refresh()}return;
 case 'answer':if(s&&s.questions[s.index])recordAnswer(B,s.questions[s.index].options[Number(ds.choice)]);return;
 case 'answer-digits':if(s){var ans=B.value('cog-answer').trim();if(ans)recordAnswer(B,ans);else B.notice('Enter your recalled digits.')}return;
 case 'next':if(s&&s.answered){s.index++;if(s.index>=s.questions.length)s.finishedAt=Date.now();s.recalled=false;s.answered=false;B.refresh()}return;
 case 'discard':if(s&&confirm('Discard this unsaved practice?')){B.state.train=null;B.refresh()}return;
 case 'save-training':
  if(!s||s.index<s.questions.length)return;
  var seconds=Math.min(36000,Math.max(1,Math.round(((s.finishedAt||Date.now())-s.started)/1000)));
  r={kind:'session',title:domainName(s.domain)+' practice',domain:s.domain,minutes:Math.round(seconds/6)/10,seconds:seconds,date:s.date,time:s.time,level:s.level,score:s.correct,total:s.questions.length,accuracy:Math.round(100*s.correct/s.questions.length),fatigue:s.fatigue,energy:s.energy,fatigueAfter:getRating(B,'cog-after'),notes:B.value('cog-notes').trim()};
  B.state.train=null;if(!B.save(r)){B.state.train=s;B.refresh()}return;
 case 'flash-new':B.state.flash={mode:'edit'};B.refresh();return;
 case 'flash-edit':B.state.flash={mode:'edit',id:ds.id};B.refresh();return;
 case 'flash-cancel':B.state.flash={};B.refresh();return;
 case 'flash-save':
  var old=B.records().find(function(x){return x.id===(B.state.flash||{}).id})||{},front=B.value('cog-front').trim(),back=B.value('cog-back').trim();
  if(!front||!back){B.notice('Enter a prompt and answer.');return}
  var flashState=B.state.flash;B.state.flash={};
  if(!B.save(Object.assign({},old,{kind:'flashcard',title:front,front:front,back:back,date:old.date||B.today(),nextDate:old.nextDate||B.today(),interval:old.interval||1,reviews:old.reviews||0}))){B.state.flash=flashState;B.refresh()}return;
 case 'flash-review':B.state.flash={mode:'review',id:ds.id,reveal:false};B.refresh();return;
 case 'flash-reveal':if(B.state.flash){B.state.flash.reveal=true;B.refresh()}return;
 case 'flash-rate':
  var fs=B.state.flash||{},card=B.records().find(function(x){return x.id===fs.id});
  if(!card||!fs.reveal||!['again','hard','easy'].includes(ds.grade))return;
  var oldInterval=Number.isFinite(card.interval)?Math.max(1,card.interval):1;var interval=ds.grade==='again'?1:ds.grade==='hard'?Math.max(2,Math.round(oldInterval*1.3)):Math.max(3,Math.round(oldInterval*2.2));
  interval=Math.min(interval,120);B.state.flash={};
  if(!B.save(Object.assign({},card,{interval:interval,nextDate:datePlus(B.today(),interval),lastReview:B.today(),reviews:(Number.isInteger(card.reviews)?card.reviews:0)+1}))){B.state.flash=fs;B.refresh()}return;
 case 'focus-start':
  var minutes=Number(B.value('cog-focus-min')),breakMin=Number(B.value('cog-break-min'));
  if(![5,10,15,25,40,50].includes(minutes)||![2,5,10,15].includes(breakMin))return;
  B.state.focus={phase:'focus',title:B.value('cog-focus-title').trim()||'Focus practice',total:minutes*60000,breakMin:breakMin,elapsed:0,started:Date.now(),running:true,finished:false,date:B.today(),time:localTime(),fatigue:getRating(B,'cog-focus-fatigue'),energy:getRating(B,'cog-focus-energy')};B.refresh();return;
 case 'focus-toggle':
  if(!f)return;
  if(f.running){f.elapsed=Math.min(f.total,Date.now()-f.started);f.running=false;clearTimer()}
  else{f.started=Date.now()-f.elapsed;f.running=true}B.refresh();return;
 case 'focus-finish':
  if(!f)return;if(f.running)f.elapsed=Math.min(f.total,Math.max(0,Date.now()-f.started));
  f.running=false;f.finished=true;clearTimer();B.refresh();return;
 case 'focus-discard':
  if(f&&f.phase==='focus'&&!confirm('Discard this unsaved focus block?'))return;
  clearTimer();B.state.focus=null;B.refresh();return;
 case 'focus-save':
  if(!f||f.phase!=='focus'||!f.finished)return;
  r={kind:'session',title:f.title,domain:'endurance',minutes:Math.round(f.elapsed/6000)/10,seconds:Math.round(f.elapsed/1000),date:f.date,time:f.time,fatigue:f.fatigue,energy:f.energy,fatigueAfter:getRating(B,'cog-focus-after'),notes:B.value('cog-focus-notes').trim()};
  B.state.focus={phase:'break',total:f.breakMin*60000,elapsed:0,started:Date.now(),running:true,finished:false};
  if(!B.save(r)){B.state.focus=f;B.refresh()}return;
 case 'checkin-save':
  var fat=getRating(B,'cog-log-fatigue'),en=getRating(B,'cog-log-energy'),note=B.value('cog-log-note').trim();
  if(fat===''&&en===''&&!note){B.notice('Record fatigue, energy or a note first.');return}
  B.save({kind:'checkin',title:'Recovery check-in',date:B.today(),time:B.value('cog-log-time')||localTime(),fatigue:fat,energy:en,notes:note});return;
 case 'plan-save':
  var p=currentPlan(B),days=Number(B.value('cog-plan-days')),n=Number(B.value('cog-plan-minutes')),areas=Array.from(document.querySelectorAll('[data-cog-plan]:checked')).map(function(x){return x.dataset.cogPlan}).filter(function(x){return !!domains[x]});
  if(!Number.isInteger(days)||days<1||days>7||!Number.isInteger(n)||n<1||n>120||!areas.length){B.notice('Choose valid days, minutes and at least one training area.');return}
  B.save(Object.assign({},p,{kind:'plan',title:'Cognitive training plan',date:B.today(),days:days,minutes:n,domains:areas}));return;
 case 'history-filter':B.state.history={filter:B.value('cog-history-filter')};B.refresh();return;
 case 'history-edit':B.state.history=Object.assign({},B.state.history,{edit:ds.id});B.refresh();return;
 case 'history-cancel':B.state.history=Object.assign({},B.state.history,{edit:null});B.refresh();return;
 case 'history-save':
  var hs=B.state.history||{},rec=B.records().find(function(x){return x.id===hs.edit});if(!rec)return;
  var date=B.value('cog-edit-date'),title=B.value('cog-edit-title').trim(),mn=rec.kind==='session'?Number(B.value('cog-edit-min')):0;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>B.today()||!title||(rec.kind==='session'&&(!Number.isFinite(mn)||mn<0||mn>600))){B.notice('Enter a valid date, title and actual duration.');return}
  r=Object.assign({},rec,{date:date,time:B.value('cog-edit-time'),title:title,fatigue:getRating(B,'cog-edit-fatigue'),energy:getRating(B,'cog-edit-energy'),notes:B.value('cog-edit-notes').trim()});
  if(rec.kind==='session'){r.minutes=mn;r.seconds=Math.round(mn*60);r.fatigueAfter=getRating(B,'cog-edit-after')}
  B.state.history=Object.assign({},hs,{edit:null});if(!B.save(r)){B.state.history=hs;B.refresh()}return;
 case 'delete':saveRemove(B,ds.id);return;
 }
 }
};
})();
/* END GENERATED BECOMING MODULES */
var SEC={
 Habits:{c:'#DDF6EC',a:'#19B37A',d:'#0B7A52',h:'rgba(25,179,122,.2)',i:'<path d="M3 12h4l2-5 3 10 2-5h5"/><path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 12 19 16 12 21z"/>'},
 'To-do':{c:'#E3EDFE',a:'#3A7BF0',d:'#1F55C7',h:'rgba(58,123,240,.2)',i:'<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>'},
 Events:{c:'#FEF0DC',a:'#F59A23',d:'#9A5206',h:'rgba(245,154,35,.24)',i:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'},
 Medicine:{c:'#FCE3EE',a:'#EC4E86',d:'#B8235E',h:'rgba(236,78,134,.2)',i:'<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>'},
 Groceries:{c:'#D9F5F8',a:'#14B8C8',d:'#0A6F7B',h:'rgba(20,184,200,.2)',i:'<path d="M3 10h18l-2 9H5z"/><path d="M8 10l3-6M16 10l-3-6"/>'},
 Notes:{c:'#ECE6FD',a:'#8B67F0',d:'#5B3FC4',h:'rgba(139,103,240,.2)',i:'<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M9 9h4M9 13h3M15 18l5-5"/>'}
};
var PURCHASE_TYPES=['Supermarket','Pharmacy','Pet Stores','Household & Hardware','Personal Care & Beauty','Clothing & Accessories','Electronics','Books & Stationery','Other'];
function sectionTitle(k){return k==='Groceries'?'Shopping':k}
function purchaseTypes(){return PURCHASE_TYPES.slice(0,-1).concat(HS?.purchaseCustomTypes||[],['Other'])}
function purchaseType(x){return purchaseTypes().includes(x.purchaseType)?x.purchaseType:'Other'}
function purchaseTypeFields(x,editing){
  var value=editing?purchaseType(x):PURCHASE_TYPES[0];
  return '<label for="purchase-type">Type</label><select id="purchase-type">'+purchaseTypes().map(function(type){
    return '<option value="'+esc(type)+'"'+(type===value?' selected':'')+'>'+esc(type)+'</option>'
  }).join('')+'</select>'
}
var D={Habits:[], 'To-do':[], Events:[], Medicine:[], Groceries:[], Notes:[]};
var today=mid(new Date()),sel=today,view='home',medHidden=true;
// Only the launch preference is persisted. Demo has its own in-memory store.
var privacyKey='praxis_launch_view',privateLaunch=false,privacyMessage='';
var pageQuery=typeof location==='undefined'?null:new URLSearchParams(location.search);
var demoMode=!!pageQuery&&pageQuery.get('demo')==='1';
if(!demoMode)try{privateLaunch=localStorage.getItem(privacyKey)==='private'}catch(ignore){}
var privacyHidden=!demoMode&&(privateLaunch||(!!pageQuery&&pageQuery.get('conceal')==='1'));
if(pageQuery&&pageQuery.has('conceal'))try{
  var cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('conceal');history.replaceState(null,'',cleanUrl.href)
}catch(ignore){}
function switchDemo(start){
  var url=new URL(location.href);
  url.searchParams.delete('demo');url.searchParams.delete('conceal');
  // Exiting a presentation must not immediately display real records.
  url.searchParams.set(start?'demo':'conceal','1');
  location.replace(url.href)
}
function privacyEye(){
  return '<button type="button" class="ib privacy-eye" data-privacy-eye aria-label="'+(privacyHidden?'Reveal personal details':'Hide personal details')+'" title="'+(privacyHidden?'Reveal personal details':'Hide personal details')+'"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.4 10-6.4 10 6.4 10 6.4-3.6 6.4-10 6.4S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>'+(privacyHidden?'<path d="M3 3l18 18" stroke-width="2.1"/>':'')+'</svg></button>'
}
function togglePrivacy(){
  privacyHidden=!privacyHidden;
  // The eye must never reveal Medicine or carry over a previous Show.
  medHidden=true;
  render();document.querySelector('[data-privacy-eye]')?.focus({preventScroll:true})
}
function privacySettings(){
  return '<div class="wc privacy-settings"><h3>Privacy</h3><h4>Launch view</h4><div class="privacy-choices" role="group" aria-label="Launch view">'+
    '<button type="button" class="settings-action" data-a="privacy-standard" aria-pressed="'+!privateLaunch+'">Standard</button>'+
    '<button type="button" class="settings-action" data-a="privacy-private" aria-pressed="'+privateLaunch+'">Private</button></div>'+
    '<p class="hp">Private hides personal details until you tap the eye on Home. Medicine always has its own Show button.</p>'+
    '<div class="privacy-demo"><h4>Show someone Praxis</h4><p class="hp">Explore with sample data only. Demo changes aren’t saved.</p>'+
    '<button type="button" class="settings-action" data-a="privacy-demo">Start demo</button></div>'+
    (privacyMessage?'<p class="hp" role="alert">'+esc(privacyMessage)+'</p>':'')+'</div>'
}
function mid(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function addD(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function same(a,b){return a.getTime()===b.getTime()}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function svg(k,s){return '<svg width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+SEC[k].i+'</svg>'}
function tm(h){var H=Math.floor(h),m=Math.round((h-H)*60),ap=H>=12?'PM':'AM',h12=H%12||12;return h12+':'+(m<10?'0':'')+m+' '+ap}
function checkedCircle(){
  return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4f8a5e" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>'
}
function homeTimeSummary(label,more){
  return (label||(more?'Any time':''))+(more?' +'+more:'')
}
function habitHomeTime(h,state){
  if(h.type==='daily'&&h.slots.length>1){
    var left=state.sk?[]:h.slots.filter(function(k){return !state.l.includes(k)});
    return left.length?homeTimeSummary(SLN[left[0]],left.length-1):''
  }
  return f12(h.time)||SLN[h.slots[0]]||''
}
function homeMedicineEntries(ds){
  var groups=new Map();
  medEntries(ds).forEach(function(dose){
    if(!groups.has(dose.id))groups.set(dose.id,[]);
    groups.get(dose.id).push(dose)
  });
  return Array.from(groups.values(),function(doses){
    if(doses.length===1){
      var x=doses[0];
      return {dose:x,done:x.done,detail:x.medStatus==='skipped'?'Skipped':x.medStatus==='missed'?'Missed':x.medSlot===undefined?f12(x.time):x.medHomeTime}
    }
    var left=doses.filter(function(dose){return !dose.done&&!['skipped','missed'].includes(dose.medStatus)});
    var target=left[0]||doses.find(function(d){return !d.done})||doses[doses.length-1];
    return {dose:target,done:doses.every(function(dose){return dose.done}),detail:left.length?homeTimeSummary(target.medHomeTime||'Any time',left.length-1):target.medStatus==='skipped'?'Skipped':target.medStatus==='missed'?'Missed':''}
  })
}
function rows(k,isT){
  if(!isT)return '';
  if(k==='Habits')return HS.habits.filter(function(h){return due(h,sel)}).map(function(h){
    var state=st(h,sel),checked=homeHabitChecked(h,state),canTap=h.type!=='weekly'||weekEligible(h,sel),detail=habitHomeTime(h,state);
    return '<button type="button" class="row home-habit-row" data-a="ht" data-i="'+esc(h.id)+'" aria-label="Toggle '+esc(h.name)+'" aria-pressed="'+checked+'"'+(canTap?'':' disabled')+'><span class="ck'+(checked?' on':'')+'" aria-hidden="true"></span><span>'+esc(h.name)+'</span>'+(detail?'<em class="home-habit-time">'+esc(detail)+'</em>':'')+'</button>'
  }).join('');
  if(k==='To-do')return todoHomeRows(dk(sel));
  if(k==='Medicine')return homeMedicineEntries(dk(sel)).map(function(row){
    var x=row.dose,key=esc('Medicine|'+x.id+(x.medSlot===undefined?'':'|'+x.medSlot));
    var detail=row.detail;
    var locked=x.medSlot!==undefined&&dk(sel)>dk(new Date());
    return '<div class="row"><button class="ck'+(row.done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="'+(x.medSlot===undefined?'Toggle ':'Log ')+esc(x.name+(x.medSlot===undefined?'':' '+x.medLabel))+'" aria-pressed="'+row.done+'"'+(locked?' disabled':'')+'></button><span>'+esc(x.name)+'</span>'+(detail?'<em class="med-dose">'+esc(detail)+'</em>':'')+'</div>'
  }).join('');
  return D[k].map(function(x){if(k==='Events')return '<div class="row"><svg class="event-clock" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>'+esc(x[0])+'</span>'+(x[1]===null?'':'<em>'+tm(x[1])+'</em>')+'</div>';return '<div class="row"><span>'+esc(x[0])+'</span></div>'}).join('')
}
function count(k,isT){
  if(!isT)return '0/0';var L=D[k];
  return L.filter(function(x){return k==='Events'?x[2]==='completed':x[1]}).length+'/'+L.length}
function card(k,isT){
  var s=SEC[k],body;
  var ft='<div class="ft"><span></span><button class="ar" data-sc="'+k+'" aria-label="Scroll '+esc(sectionTitle(k))+' list">⌄</button></div>';
  if(privacyHidden)body='<div class="list"><div class="empty">Hidden</div></div>'+(k==='Medicine'?'<div class="ft" aria-hidden="true"></div>':ft);
  else if(k==='Medicine'){
    if(medHidden)body='<div class="show"><button data-med="show">Show</button></div>';
    else body='<div class="list" id="l-'+k+'">'+(isT&&D[k].length?rows(k,isT):'<div class="empty">Nothing scheduled.</div>')+'</div><div class="ft"><span></span><button data-med="hide">Hide</button><button class="ar" data-sc="'+k+'" aria-label="Scroll Medicine list">⌄</button></div>';
  }else body='<div class="list" id="l-'+k+'">'+(isT?rows(k,isT):'<div class="empty">Nothing scheduled.</div>')+'</div>'+ft;
  return '<section class="card" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd"'+(privacyHidden?' disabled':' data-go="'+k+'"')+'>'+svg(k)+'<h2>'+k+'</h2>'+(privacyHidden?'':'<b>'+count(k,isT)+'</b>')+'</button>'+body+'</section>'}
function wide(k,isT){
  var s=SEC[k],n=D[k].length,inner;
  if(privacyHidden)inner='<div class="home-tail '+(k==='Groceries'?'chips':'nl')+'"><div class="empty">Hidden</div></div>';
  else if(k==='Groceries'){var items=HS.lists[k].filter(function(x){return !x.done});n=items.length;inner='<div class="chips home-tail" id="l-Groceries">'+items.map(function(x){return '<button class="chip" data-a="gt" data-i="Groceries|'+esc(x.id)+'">'+esc(x.name)+'</button>'}).join('')+'</div>'}
  else inner='<div class="nl home-tail" id="l-Notes">'+D[k].map(function(x){return '<div class="row"><span>'+esc(x)+'</span></div>'}).join('')+'</div>';
  return '<section class="card wide-card '+(k==='Groceries'?'groceries-card':'notes-card')+'" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd"'+(privacyHidden?' disabled':' data-go="'+k+'"')+'>'+svg(k)+'<h2>'+esc(sectionTitle(k))+'</h2>'+(privacyHidden?'':'<b>'+n+'</b>')+'</button>'+inner+'<div class="ft wide-ft"><button class="ar" data-sc="'+k+'" aria-label="Scroll '+esc(sectionTitle(k))+' list">⌄</button></div></section>'
}
document.addEventListener('click',function(e){
  var b=e.target.closest?.('button[data-time-clear]');if(!b)return;
  var t=document.getElementById(b.dataset.timeClear);if(!t||t.disabled||t.type!=='time')return;
  t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));updateTimeClear(t)
});
document.addEventListener('input',function(e){updateTimeClear(e.target)});
document.addEventListener('change',function(e){
  var t=e.target;if(t.tagName==='SELECT'&&!t.multiple){
    t.blur();
    // The editor may have replaced the element during its own change handler.
    var replacement=t.id&&document.getElementById(t.id);
    if(replacement?.tagName==='SELECT'&&document.activeElement===replacement)replacement.blur()
  }
  if(t.id==='event-all-day'){updateTimeClear(document.getElementById('gt'));updateTimeClear(document.getElementById('event-end'))}
  updateTimeClear(t)
});
function progress(isT){
  if(!isT)return [0,0];var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
function home(){
  var isT=same(sel,today),p=[0,0];
  if(!privacyHidden){
    D.Habits=HS.habits.filter(function(h){return due(h,sel)}).map(function(h){var s=st(h,sel);return [h.name,s.done||s.sk?1:0]});
    LK.forEach(function(k){D[k]=lsD(k)});p=progress(isT);
  }
  var progressControl=privacyHidden?'<span class="cap home-private-progress" aria-label="Progress hidden"><b>···</b><span class="bar"></span></span>':
    '<button type="button" class="cap becoming-entry" data-go="Becoming" title="Open Becoming" aria-label="Open Becoming, daily progress '+p[0]+' of '+p[1]+'"><b>'+sectionChart+p[0]+'/'+p[1]+'</b><span class="bar"><i style="width:'+(p[1]?p[0]/p[1]*100:0)+'%"></i></span></button>';
  return '<div class="hdr"><div class="home-brand"><img class="home-brand-mark" src="./assets/praxis-circle-mark.svg" width="42" height="42" alt=""><div><h1 class="home-wordmark">Praxis</h1><p class="tag home-tagline">Your life, in every tense.</p></div></div><div class="rt">'+(demoMode?'<button class="privacy-exit" type="button" data-demo-exit title="Exit demo">Exit demo</button>':'')+progressControl+(demoMode?'':privacyEye())+'<button class="ib" data-go="Settings" aria-label="Settings"><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="praxis-cog-face" x1="0%" y1="0%" x2="36%" y2="100%"><stop offset="0%" stop-color="#fff"/><stop offset="34%" stop-color="#f7fbff"/><stop offset="54%" stop-color="#ccd9e7"/><stop offset="73%" stop-color="#9cb0c7"/><stop offset="100%" stop-color="#eef5ff"/></linearGradient><linearGradient id="praxis-cog-rim" x1="8%" y1="0%" x2="30%" y2="100%"><stop offset="0%" stop-color="#8295ad"/><stop offset="33%" stop-color="#b9c7d7"/><stop offset="100%" stop-color="#415875"/></linearGradient></defs><path d="M9.5 2.5h5l.5 2.7 1.5.9 2.6-.9 2.5 4.3-2.1 1.8v1.4l2.1 1.8-2.5 4.3-2.6-.9-1.5.9-.5 2.7h-5L9 18.8l-1.5-.9-2.6.9-2.5-4.3 2.1-1.8v-1.4L2.4 9.5l2.5-4.3 2.6.9L9 5.2z M15.4 12a3.4 3.4 0 1 0-6.8 0 3.4 3.4 0 1 0 6.8 0z" fill="#5b708b" stroke="#526984" stroke-width=".55" stroke-linejoin="round" fill-rule="evenodd" transform="translate(0 .75)"/><path d="M9.5 2.5h5l.5 2.7 1.5.9 2.6-.9 2.5 4.3-2.1 1.8v1.4l2.1 1.8-2.5 4.3-2.6-.9-1.5.9-.5 2.7h-5L9 18.8l-1.5-.9-2.6.9-2.5-4.3 2.1-1.8v-1.4L2.4 9.5l2.5-4.3 2.6.9L9 5.2z M15.4 12a3.4 3.4 0 1 0-6.8 0 3.4 3.4 0 1 0 6.8 0z" fill="url(#praxis-cog-face)" stroke="url(#praxis-cog-rim)" stroke-width=".72" stroke-linejoin="round" fill-rule="evenodd"/><path d="M9.9 3.1H14m-8.6 3 2.1.7m9.2 0 2.1-.7" stroke="#fff" stroke-width=".55" stroke-linecap="round" fill="none"/></svg></button></div></div>'+
  dpanel()+
  '<div class="grid'+(privacyHidden?' grid-private':'')+'">'+['Habits','To-do','Events','Medicine'].map(function(k){return card(k,!privacyHidden&&(real(k)||isT))}).join('')+'</div>'+
  '<div class="home-card-spacer" aria-hidden="true"></div>'+wide('Groceries')+wide('Notes')+'<button type="button" class="becoming-launch" data-go="Becoming" aria-label="Becoming, personal growth"'+(privacyHidden?' disabled title="Reveal personal details on Home first"':'')+'><span class="becoming-launch-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V8M12 13c-6 0-8-4-8-8 5 0 8 3 8 8zm0 4c5 0 8-3 8-8-5 0-8 3-8 8zM7 21h10"/><path d="m12 3 .7 1.7L14.4 5.4l-1.7.7L12 7.8l-.7-1.7-1.7-.7 1.7-.7z"/></svg></span><span class="becoming-launch-text"><strong>Becoming</strong><small>Become who you choose to be.</small></span><span class="becoming-launch-arrow" aria-hidden="true">'+(privacyHidden?'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>':'<svg class="becoming-chevron" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l6 7-6 7"/></svg>')+'</span></button>'}
var sectionChart='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 20v-6M12 20V8M18 20v-9"/></svg>';
function sectionHeader(title,subtitle,bubble){
  return '<div class="hh section-header"><h1>'+esc(title)+'</h1>'+
    '<button type="button" class="section-home" data-go="Home" aria-label="Home" title="Home"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.3 12 3.5l8.5 6.8M5.5 9.1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-10M10 20.1v-5.2h4v5.2"/></svg></button>'+
    '<p class="tag section-subtitle">'+esc(subtitle)+'</p>'+(bubble||'')+'</div>';
}
function sectionProgress(label,done,total){
  return '<div class="hcap section-progress" role="group" aria-label="'+esc(label+': '+done+' of '+total)+'">'+
    '<span>'+sectionChart+esc(label)+' · '+done+'/'+total+'</span><div class="bar" aria-hidden="true"><i style="width:'+(total?100*done/total:0)+'%"></i></div></div>';
}
function listSectionProgress(k,records,now){
  if(k==='Notes'){
    return '<div class="hcap section-progress section-count"><span>'+svg('Notes',13)+records.length+(records.length===1?' note':' notes')+'</span></div>';
  }
  if(k==='Events')return sectionProgress('Passed',records.filter(function(r){return eventState(r,now)==='completed'}).length,records.length);
  var visible=k==='Medicine'?records.filter(visibleMedicine):records;
  var label=k==='Groceries'?'Bought':k==='Medicine'?'Taken':'Done';
  return sectionProgress(label,visible.filter(function(r){return r.done}).length,visible.length);
}
function placeholder(k){
 if(k==='Custom lists')return lookupPage();
 if(k!=='Settings')return '<div class="ph"><h1>'+esc(k)+'</h1><button data-go="Home">Back to Home</button></div>';
 if(demoMode)return '<div class="sv settings-page">'+sectionHeader('Settings','Demo mode · Sample data only.')+
   '<div class="wc"><h3>Demo mode</h3><p class="hp">Personal data and backups aren’t available here.</p><button type="button" class="settings-action" data-demo-exit>Exit demo</button></div>'+praxisTourSettings()+'</div>';
 return '<div class="sv settings-page">'+sectionHeader('Settings','Your Praxis data and preferences.')+privacySettings()+praxisTourSettings()+
   (privacyHidden?'<div class="wc"><p class="hp">Reveal on Home to access personal settings and backups.</p></div></div>':'<div class="wc">'+backupSettings()+'</div><div class="wc"><h3>Storage</h3>'+storageSettings()+'</div>'+lookupSettings()+calCleanupSettings()+'</div>')
}
function downloadFile(data,name){
  var b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},30000)
}
function hasBackupRecords(){return HS.habits.length||LK.some(function(k){return HS.lists[k].length})||Object.keys(HS.reviews||{}).length||!!HS.becoming&&(HS.becoming.journeys.length||Object.values(HS.becoming.records).some(function(r){return r.length}))}
function noteBackupSince(){
  if(hbad||!hasBackupRecords())return;
  try{if(localStorage.getItem(BK+'-since')===null)localStorage.setItem(BK+'-since',new Date().toISOString())}catch(ignore){}
}
function backupStatus(){
  var stamp='',since='';
  try{stamp=localStorage.getItem(BK)||'';since=localStorage.getItem(BK+'-since')||''}catch(ignore){}
  var confirmed=Date.parse(stamp),when=Number.isFinite(confirmed)?confirmed:Date.parse(since),age=(Date.now()-when)/864e5;
  var label=Number.isFinite(confirmed)?'Last copy confirmed: '+new Date(confirmed).toLocaleDateString():'No safe copy confirmed yet.';
  return {label:label,warning:age>=14?'Backup overdue (14 days or more). Save a fresh copy in Files.':age>=7?'Praxis hasn’t seen a confirmed backup in at least 7 days.':''}
}
function backupNotice(){
  if(privacyHidden||demoMode)return '';
  if(storageIssue)return '<p class="ms" role="alert">'+esc(storageIssue)+'</p>';
  if(view!=='home')return '';
  if(Array.isArray(HS.migrationReview)&&HS.habits.some(function(h){return h.status==='paused'&&HS.migrationReview.includes(h.id)}))
    return '<p class="hp" role="status">Some early-version schedules were paused because their details were not recorded. Review them under Habits → Filter → Paused.</p>';
  var status=backupStatus();
  if(!hasBackupRecords()||!status.warning)return '';
  return '<p class="hp" role="status">'+esc(status.warning)+' <button class="ib" data-go="Settings">Backup settings</button></p>'
}
function exportBackup(){
  if(hbad){alert('Praxis data is in recovery mode. Save the unreadable data instead.');return}
  var now=new Date().toISOString(),p={app:BACKUP_APP,schemaVersion:4,createdAt:now,data:HS};
  try{
    validState(HS);downloadFile(p,'praxis-backup-'+now.slice(0,10)+'.json');pendingBackup=now;try{localStorage.setItem(BK+'-pending',now)}catch(ignore){}render()
  }catch(e){alert('Could not prepare the backup file.')}
}
function confirmBackupCopy(){
  if(!pendingBackup)return;
  if(!confirm('Have you opened Files and checked that your Praxis JSON copy is present in a private folder, such as iCloud Drive?'))return;
  try{localStorage.setItem(BK,pendingBackup);pendingBackup='';localStorage.removeItem(BK+'-pending');render()}catch(e){alert('The copy may be safe, but Praxis could not save the confirmation on this device.')}
}
function recoveryDownload(previous){
  try{
    var raw=previous?JSON.parse(localStorage.getItem(PK)||'null')?.raw:(recoveryRaw??committedRaw);
    if(typeof raw!=='string')throw Error('No recovery snapshot is available.');
    var data;
    try{data=validState(JSON.parse(raw))}catch(ignore){}
    var date=new Date().toISOString().slice(0,10),name=previous?'praxis-pre-restore-':'praxis-recovery-';
    if(data)downloadFile({app:BACKUP_APP,schemaVersion:4,createdAt:new Date().toISOString(),data:data},name+date+'.json');
    else downloadFile({app:BACKUP_APP+' recovery snapshot',storageKey:previous?SK:recoveryKey,raw:raw},name+date+'.json')
  }catch(e){alert(e.message)}
}
function restoreBackup(file){
  if(file.size>20*1024*1024){alert('The backup file is too large to import on this device.');return}
  var r=new FileReader();
  r.onerror=function(){alert('Could not read the selected backup file.')};
  r.onload=function(){
    var incoming,version;
    try{
      var p=JSON.parse(r.result);incoming=prepareBackup(p);version=p.schemaVersion
    }catch(e){alert('Restore cancelled: '+e.message);return}
    var count=incoming.habits.length+LK.reduce(function(n,k){return n+incoming.lists[k].length},0);
    var details=(HS.calendarLinks?.length||incoming.calendarLinks?.length)?' Apple Calendar copies are separate and are not added or removed by a restore. Review them in Calendar afterward.':'';
     details+=version===2?' Undated habit history stays in the archive. Schedules with missing details are paused for review.':'';
    if(incoming.reviews===undefined&&HS.reviews&&Object.keys(HS.reviews).length){
      incoming=Object.assign({},incoming,{reviews:HS.reviews});
      details+=' This backup has no weekly review section. Your existing reviews will stay on this device.';
    }else if(incoming.reviews!==undefined){
      var nReviews=Object.keys(incoming.reviews).length;
      details+=' Weekly reviews will also be replaced with the '+nReviews+' in this backup.';
    }
    if(incoming.becoming===undefined&&HS.becoming){
      incoming=Object.assign({},incoming,{becoming:HS.becoming});
      // An older backup has no growth data. Preserve it, but don't keep auto-credit
      // ownership claims over restored habit logs.
      incoming.becoming=JSON.parse(JSON.stringify(incoming.becoming));incoming.becoming.credits={};incoming.becoming.suppressed={};
      Object.values(incoming.becoming.records).forEach(function(list){list.forEach(function(r){delete r.habitCredit})});
      details+=' This backup predates the Becoming dashboard. Your existing growth records will stay on this device.';
    }else if(incoming.becoming!==undefined){
      var growthCount=Object.values(incoming.becoming.records).reduce(function(n,list){return n+list.length},0);
      details+=' Becoming will be replaced with '+growthCount+' growth records and '+incoming.becoming.journeys.length+' journeys from this backup.';
    }
    if(!confirm('Replace the records on this device with '+count+' records from the backup? Praxis will keep a local copy of the prior data when available.'+details))return;
    if(!writeState(incoming,true)){alert(storageIssue);render();return}
    try{localStorage.removeItem(BK);localStorage.removeItem(BK+'-since');localStorage.removeItem(BK+'-pending')}catch(ignore){}
    noteBackupSince();pendingBackup='';view='home';render();alert('Backup restored. Export a fresh copy and verify it in Files.')
  };
  r.readAsText(file)
}
function backupSettings(){
  var s=backupStatus(),snapshot=false;
  try{snapshot=localStorage.getItem(PK)!==null}catch(ignore){}
  return '<h3>Backup &amp; restore</h3><p class="hp settings-backup-status" role="status">'+esc(s.label)+'</p>'+(s.warning?'<p class="hp">'+esc(s.warning)+'</p>':'')+
    '<p class="hp">Export a JSON backup, then open it in Files to verify it was saved. Keep it in a private folder, such as iCloud Drive. Praxis cannot save or verify that copy for you. The file is not encrypted.</p>'+
    '<div class="settings-actions">'+
    (hbad?'<button type="button" class="settings-action settings-action-primary" data-a="raw-recovery">Save unreadable data</button>':'<button type="button" class="settings-action settings-action-primary" data-a="export">Export JSON backup</button>')+
    (pendingBackup?'<button type="button" class="settings-action" data-a="confirm-copy">I verified my copy in Files</button>':'')+
    (snapshot?'<button type="button" class="settings-action" data-a="prior-backup">Download copy from before last restore</button>':'')+
    '<label class="settings-action settings-restore"><span>Restore backup</span><input id="restore" type="file" accept="application/json,.json" aria-describedby="settings-restore-help"></label></div>'+
    '<p class="hp settings-restore-help" id="settings-restore-help">Restoring replaces records on this device only after you confirm.</p>'
}
// This flag is independent of records and backups.
var storageAutoKey='praxis_persistence_auto_requested_v1',storageMode='Checking…';
function storageSettings(){
  return '<p class="hp" id="settings-storage-status" role="status">Storage Protection Status: '+storageMode+'</p>';
}
function setStorageMode(mode){
  storageMode=mode;
  var p=document.getElementById('settings-storage-status');
  if(p)p.textContent='Storage Protection Status: '+mode;
}
function inInstalledApp(){
  return typeof navigator!=='undefined' && (navigator.standalone===true ||
    (typeof window.matchMedia==='function' && window.matchMedia('(display-mode: standalone)').matches));
}
async function checkStorageProtection(){
  var manager=typeof navigator==='undefined'?null:navigator.storage;
  if(!manager||typeof manager.persisted!=='function'){setStorageMode('Unavailable');return}
  try{
    if(await manager.persisted()){setStorageMode('On');return}
    if(!inInstalledApp()||typeof manager.persist!=='function'){setStorageMode('Off');return}
    // If the flag cannot be written, do not risk asking on every launch.
    try{
      if(localStorage.getItem(storageAutoKey)!==null){setStorageMode('Off');return}
      localStorage.setItem(storageAutoKey,'1');
    }catch(e){setStorageMode('Off');return}
    setStorageMode(await manager.persist()?'On':'Off');
  }catch(e){setStorageMode('Could not check')}
}
// Sample records exist exclusively in the isolated demo store.
function addSampleItems(){
  if(!demoMode)return;
  var candidate=JSON.parse(JSON.stringify(HS)), day=dk(new Date()), added=0;
  function add(records,item){
    var name=item.name.trim().toLowerCase();
    if(records.some(function(r){return r.id===item.id||r.name.trim().toLowerCase()===name}))return false;
    records.push(item);added++;return true;
  }
  ['Read','Stretch','Walk','Meditate','Journal'].forEach(function(name,i){
    var id='praxis-sample-habit-'+i;
    if(add(candidate.habits,Object.assign(newDraft(),{id:id,name:name,type:'daily',start:day}))&&(i===0||i===2)&&!candidate.log[id]){
      candidate.log[id]={};candidate.log[id][day]=['done'];
    }
  });
  var groups=[
    ['To-do','todo',['Send invoice','Call tailor','Book service','Water plants','File receipt']],
    ['Events','event',['Coffee','Team call','Book club','Dinner','Planning']],
    ['Medicine','medicine',['Demo reminder']],
    ['Groceries','grocery',['Apples','Oats','Yogurt','Coffee','Berries']],
    ['Notes','note',['Weekend ideas','Books to read','Travel costs']]
  ];
  groups.forEach(function(group){
    var k=group[0];
    group[2].forEach(function(name,i){
      var item={id:'praxis-sample-'+group[1]+'-'+i,name:name,done:k==='To-do'&&i===3};
      if(k==='Events'){item.date=day;item.time=['09:00','11:15','14:30','18:00','20:00'][i]}
      if(k==='Medicine')item.body='Sample item only. Not a medication.';
      if(k==='Groceries')item.purchaseType='Supermarket';
      if(k==='Notes'){
        item.noteArchived=false;item.noteKind=['text','checklist','records'][i];item.noteCategory=i===2?'Travel':'Personal';
        if(i===0){item.noteFormatted=true;item.body='**Weekend ideas**\n- Read a chapter\n- Plan a walk'}
        if(i===1)item.noteItems=[{id:'sample-book-1',text:'Pick a book',done:true},{id:'sample-book-2',text:'Read the first chapter',done:false}];
        if(i===2){item.body='Example of a reusable record template.';item.noteFields=[{id:'sample-date',name:'Date',type:'date'},{id:'sample-item',name:'Item',type:'text'},{id:'sample-amount',name:'Amount',type:'currency'},{id:'sample-kind',name:'Type',type:'select',options:['Transport','Food','Other']}];item.noteRows=[{id:'sample-expense-1',created:new Date().toISOString(),values:{'sample-date':day,'sample-item':'Taxi','sample-amount':'12','sample-kind':'Transport'}},{id:'sample-expense-2',created:new Date().toISOString(),values:{'sample-date':day,'sample-item':'Lunch','sample-amount':'18.5','sample-kind':'Food'}}]}
      }
      add(candidate.lists[k],item);
    });
  });
  if(!candidate.becoming&&typeof bDemoData==='function')candidate.becoming=bDemoData(day);
  if(added&&writeState(candidate,false)){today=mid(new Date());sel=today}
  render();
}
/* User-maintained dropdown lists. Presets are protected; record history stays intact. */
var lookupFeedback={},lookupOpen='',lookupMerge=null;
function lookupKinds(){return ['Habits','To-do','Events','Groceries','Notes'].concat(noteLookupKinds())}
function lookupConfig(kind){
  if(kind==='Habits')return {presets:['Health','Fitness','Home','Personal','Pets','Work'],values:HS.cats,refs:HS.habits.map(function(h){return [h,'cat']}),key:'cats',label:'categories',max:80};
  if(kind==='To-do')return {presets:todoDefaultCategories(),values:HS.taskCategories||[],refs:HS.lists['To-do'].map(function(x){return [x,'taskCategory']}),key:'taskCategories',label:'categories',max:80};
  if(kind==='Events'){
    var refs=[];
    HS.lists.Events.forEach(function(x){
      if(!x.eventOptions)return;refs.push([x.eventOptions,'category']);
      Object.values(x.eventOptions.exceptions||{}).forEach(function(v){if(v.eventOptions)refs.push([v.eventOptions,'category'])})
    });
    return {presets:EVENT_CATEGORIES,values:HS.eventCustomCategories||[],refs:refs,key:'eventCustomCategories',label:'categories',max:80,omit:true};
  }
  if(kind==='Groceries')return {presets:PURCHASE_TYPES,values:HS.purchaseCustomTypes||[],refs:HS.lists.Groceries.map(function(x){return [x,'purchaseType']}),key:'purchaseCustomTypes',label:'types',max:60};
  return noteLookupConfig(kind)
}
function lookupName(c){return todoCleanCategory(c)}
function lookupKey(c){return todoCategoryKey(c)}
function lookupChoices(kind){
  var cfg=lookupConfig(kind);if(!cfg)return [];
  var seen=new Set(),choices=[];
  cfg.presets.concat(cfg.values,kind==='Habits'||kind==='To-do'||cfg.includeRefs?cfg.refs.map(function(r){return r[0][r[1]]||''}):[]).forEach(function(c){
    c=lookupName(c);var key=lookupKey(c);
    if(c&&!seen.has(key)){seen.add(key);choices.push(c)}
  });
  return choices
}
function lookupCustom(kind){
  var cfg=lookupConfig(kind),presetKeys=new Set(cfg.presets.map(lookupKey));
  return lookupChoices(kind).filter(function(c){return !presetKeys.has(lookupKey(c))})
}
function lookupCanonical(kind,c){var key=lookupKey(c);return lookupChoices(kind).find(function(x){return lookupKey(x)===key})||''}
function lookupRefMatches(r,key){var v=r[0][r[1]];return Array.isArray(v)?v.some(function(x){return lookupKey(x)===key}):lookupKey(v)===key}
function lookupWrite(kind,action,old,value){
  var cfg=lookupConfig(kind);if(!cfg||hbad)return 'Changes are unavailable in recovery mode.';
  var existing=lookupChoices(kind),presetKeys=new Set(cfg.presets.map(lookupKey)),key=lookupKey(old),custom=lookupCustom(kind);
  if(action!=='add'&&(!key||presetKeys.has(key)||!custom.some(function(x){return lookupKey(x)===key})))return 'Built-in choices cannot be changed.';
  value=lookupName(value);
  if(action!=='remove'&&(!value||value.length>cfg.max||/[\x00-\x1f\x7f]/.test(value)||(kind==='Events'&&lookupKey(value)==='uncategorised')))return 'Enter a valid name, up to '+cfg.max+' characters.';
  var duplicate=action==='remove'?null:existing.find(function(c){return lookupKey(c)===lookupKey(value)&&(action==='add'||lookupKey(c)!==key)});
  if(action==='add'&&duplicate)return 'That choice already exists. Choose it from the list.';
  if(action==='merge'){if(!duplicate)return 'Choose another existing choice to merge into.';action='rename'}
  if(action==='rename'&&duplicate)value=duplicate;
  if(!['add','rename','remove'].includes(action))return 'Unknown change.';
  // Only write the actual list, preserving unrelated legacy choices and all records.
  var next=cfg.values.filter(function(c){return action==='add'||lookupKey(c)!==key});
  if(action!=='remove'&&!duplicate)next.push(value);
  if(kind==='To-do'&&!validTodoCategories(next))return 'The category list is full or contains invalid names.';
  if(kind==='Events'&&!validEventCategories(next))return 'The category list is full or contains invalid names.';
  if(kind==='Groceries'&&!validPurchaseTypes(next))return 'The purchase type list is full or contains invalid names.';
  if(kind==='Notes'&&!noteOptionsValid(next,noteDefaultCategories()))return 'Choose a unique category name.';
  if(cfg.validate&&!cfg.validate(next))return 'Choose a unique valid choice name.';
  if(action!=='add'){
    cfg.refs.forEach(function(r){
      if(!lookupRefMatches(r,key))return;
      if(Array.isArray(r[0][r[1]])){
        r[0][r[1]]=Array.from(new Set(r[0][r[1]].map(function(v){return lookupKey(v)===key?(action==='remove'?'':value):v}).filter(Boolean)));
      }else if(action==='remove'&&cfg.omit)delete r[0][r[1]];else r[0][r[1]]=action==='remove'?'':value
    });
  }
  if(cfg.write)cfg.write(next);else HS[cfg.key]=next;
  if(!hsave())return storageIssue;
  if(kind==='Habits'&&lookupKey(hf.c)===key&&action!=='add')hf.c=action==='remove'?'':value;
  if(kind==='To-do'&&todoFilter===todoCategoryChoice(old)&&action!=='add')todoFilter=action==='remove'?'':todoCategoryChoice(value);
  if(kind==='Events'&&lookupKey(eventCategory)===key&&action!=='add')eventCategory=action==='remove'?'':value;
  if(kind==='Groceries'&&lookupKey(purchaseFilter)===key&&action!=='add')purchaseFilter=action==='remove'?'':value;
  return ''
}
function lookupManager(kind){
  var cfg=lookupConfig(kind);if(!cfg)return '';
  var custom=lookupCustom(kind),attr=' data-lookup-kind="'+esc(kind)+'"';
  function button(action,c,label,aria){
    return '<button type="button" data-lookup-action="'+action+'"'+attr+' data-choice="'+esc(c)+'" aria-label="'+esc(aria||label+' '+c)+'">'+label+'</button>'
  }
  return '<details class="lookup-manager"'+(lookupOpen===kind?' open':'')+'><summary>'+esc(cfg.title||sectionTitle(kind)+' · '+cfg.label)+' <span class="lookup-count">'+custom.length+' custom</span></summary>'+
    '<p class="hp">'+(cfg.presets.length?'Built-in choices (fixed): '+cfg.presets.map(esc).join(' · '):'All choices in this list are custom.')+'</p>'+
    '<div class="lookup-add"><input aria-label="New '+(cfg.label==='types'?'type':cfg.label==='choices'?'choice':'category')+'" placeholder="New '+(cfg.label==='types'?'type':cfg.label==='choices'?'choice':'category')+'" maxlength="'+cfg.max+'"><button type="button" data-lookup-action="add"'+attr+'>Add</button></div>'+
    (custom.length?custom.map(function(c){
      var panel=lookupMerge&&lookupMerge.kind===kind&&lookupMerge.choice===c?
        '<div class="lookup-merge"><label>Merge into<select aria-label="Merge '+esc(c)+' into"><option value="">Choose existing entry</option>'+lookupChoices(kind).filter(function(x){return lookupKey(x)!==lookupKey(c)}).map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join('')+'</select></label><div class="lookup-actions">'+button('merge-cancel',c,'Cancel','Cancel merge')+button('merge-confirm',c,'Merge entries','Confirm merge '+c)+'</div></div>':'';
      return '<div class="lookup-row"><span>'+esc(c)+'</span><div class="lookup-actions">'+button('rename',c,'Rename')+button('merge',c,'Merge')+button('remove',c,'Delete')+'</div>'+panel+'</div>'
    }).join(''):'<p class="hp">No custom choices yet.</p>')+
    '<p class="hp" role="status">'+esc(lookupFeedback[kind]||'')+'</p></details>'
}
function lookupSettings(){
  return '<div class="wc lookup-settings"><button class="settings-action" type="button" data-go="Custom lists">Edit custom lists ›</button></div>'
}
function lookupPage(){
  if(privacyHidden)return '<div class="sv settings-page">'+sectionHeader('Custom lists','Reveal on Home to manage personal choices.')+'<button class="bk" data-go="Settings">‹ Back</button></div>';
  return '<div class="sv settings-page lookup-page">'+sectionHeader('Custom lists','Manage dropdown choices throughout Praxis.')+
    '<button class="bk lookup-back" type="button" data-go="Settings">‹ Back</button><div class="wc lookup-settings"><p class="hp">Built-in choices are protected. Rename, merge or delete your own choices without deleting any records.</p>'+lookupKinds().map(lookupManager).join('')+'</div></div>'
}
document.addEventListener?.('click',function(e){
  var b=e.target.closest?.('[data-lookup-action]');if(!b||privacyHidden||listEditorOpen||view!=='Custom lists')return;
  var kind=b.dataset.lookupKind,action=b.dataset.lookupAction,old=b.dataset.choice||'',cfg=lookupConfig(kind),value='';
  if(!cfg)return;
  lookupOpen=kind;
  if(action==='merge'){
    if(!lookupCustom(kind).includes(old))return;
    lookupFeedback[kind]='';lookupMerge={kind:kind,choice:old};render();return
  }else if(action==='merge-cancel'){lookupMerge=null;render();return}
  else if(action==='merge-confirm'){
    var field=b.closest('.lookup-merge').querySelector('select');value=field.value;
    if(!value||lookupKey(value)===lookupKey(old)||!lookupCanonical(kind,value)){lookupFeedback[kind]='Choose another existing entry.';render();return}
    if(!confirm('Merge "'+old+'" into "'+value+'"? All linked fields will change to the selected entry. No records will be deleted.'))return;
    action='merge'
  }else if(action==='add')value=b.closest('.lookup-manager').querySelector('.lookup-add input').value;
  else if(action==='rename'){value=prompt('Rename '+old,old);if(value===null)return;var merge=lookupCanonical(kind,value);if(merge&&lookupKey(merge)!==lookupKey(old)&&!confirm('Merge '+old+' into '+merge+'? All linked values will change to '+merge+'.'))return}
  else if(action==='remove'){
    var used=cfg.refs.filter(function(r){return lookupRefMatches(r,lookupKey(old))}).length;
    if(!confirm('Delete "'+old+'"? '+(used?'This clears the value in '+used+' linked '+(used===1?'entry':'entries')+'. ':'')+'No records will be deleted.'))return;
  }else return;
  lookupFeedback[kind]=lookupWrite(kind,action,old,value)||({add:'Choice added.',rename:'Choice renamed.',remove:'Choice deleted.',merge:'Choices merged.'})[action];
  lookupMerge=null;render()
});
function validEventCategories(xs){
  if(xs===undefined)return true;
  if(!Array.isArray(xs)||xs.length>200)return false;
  var seen=new Set(EVENT_CATEGORIES.map(lookupKey).concat('uncategorised'));
  return xs.every(function(c){
    if(typeof c!=='string'||!c||c.length>80||lookupName(c)!==c||seen.has(lookupKey(c)))return false;
    seen.add(lookupKey(c));return true
  })
}
function eventCategories(){return EVENT_CATEGORIES.concat(HS.eventCustomCategories||[])}
function settingsAct(a){
  if(demoMode)return;
  if(a==='privacy-demo'){switchDemo(true);return}
  if(a==='privacy-standard'||a==='privacy-private'){
    var next=a==='privacy-private';
    try{localStorage.setItem(privacyKey,next?'private':'standard');privateLaunch=next;privacyHidden=next;medHidden=true;privacyMessage=''}
    catch(ignore){privacyMessage='Couldn’t save the launch view on this device.'}
    render();document.querySelector('[data-a="'+a+'"]')?.focus({preventScroll:true});return
  }
  if(privacyHidden)return;
  if(a==='export')exportBackup();else if(a==='confirm-copy')confirmBackupCopy();else if(a==='prior-backup')recoveryDownload(true);else if(a==='raw-recovery')recoveryDownload(false);}

var homeListWasScrollable=new WeakMap();
function refreshHomeOverflow(){
  document.querySelectorAll('.fit .list, .fit .home-tail').forEach(function(l){
    var over=l.scrollHeight>l.clientHeight+2;
    // WebKit may snap to a lower row when a previously unscrollable list becomes scrollable.
    if(over&&homeListWasScrollable.get(l)===false)l.scrollTop=0;
    homeListWasScrollable.set(l,over);
    upd(l);
  });
}
// The wide view rearranges existing controls; it never replaces drafts or touches saved data.
var wideScreen=typeof window.matchMedia==='function'?window.matchMedia('(min-width: 1000px)'):null;
var touchTablet=typeof navigator!=='undefined'&&(/iPad/.test(navigator.userAgent||'')||
  (/Mac/.test(navigator.platform||navigator.userAgent||'')&&navigator.maxTouchPoints>1));
var undoWideLayout=null;
function fitWideScreen(){
  var app=document.getElementById('app');
  if(!wideScreen||!app||typeof document.createComment!=='function')return;
  if(touchTablet||!wideScreen.matches){
    if(undoWideLayout){undoWideLayout();undoWideLayout=null}
    return;
  }
  if(undoWideLayout||view==='Custom lists'||view==='Notes'||view==='Becoming')return;
  var saved=[],made=[],focus=document.activeElement;
  function node(tag,cls,label){
    var el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;made.push(el);return el;
  }
  function move(el,dest){
    if(!el)return;
    var spot=document.createComment('compact layout position');
    el.before(spot);saved.push([el,spot]);dest.append(el);
  }
  function split(parent,first,second,anchor){
    var el=node('div','desktop-split');
    if(anchor)parent.insertBefore(el,anchor);else parent.append(el);
    el.append(first,second);
  }
  if(view==='home'){
    var hdr=app.querySelector('.hdr');
    var title=node('h2','desktop-overview','Daily overview');
    var rail=node('aside','desktop-sidebar'),dashboard=node('div','desktop-dashboard');
    var calendar=node('div','desktop-rail-card'),progressPanel=node('div','desktop-rail-card');
    var line=node('div','desktop-progress-line'),tails=node('div','desktop-tails');
    var cols=node('div','desktop-columns');app.append(title,cols);
    cols.append(rail,dashboard);rail.append(calendar,progressPanel);
    move(app.querySelector('.dp'),calendar);
    progressPanel.append(node('p','desktop-eyebrow','Daily progress'),line,node('p','desktop-quiet','Look back. Choose what comes next.'));
    line.append(node('strong','','Daily overview'));move(hdr.querySelector('.cap'),line);
    move(app.querySelector('.grid'),dashboard);
    dashboard.append(tails);move(app.querySelector('.groceries-card'),tails);move(app.querySelector('.notes-card'),tails);move(app.querySelector('.becoming-launch'),dashboard);
  }else if(view==='wiz'){
    // The first step is a CSS grid; split the existing inputs or summary of the other steps.
    if(wst>1){
      var wiz=app.querySelector('.wp'),cards=Array.from(wiz.querySelectorAll(':scope > .wc'));
      var first=node('div','desktop-editor'),second=node('div','desktop-editor');
      split(wiz,first,second,cards[0]);
      if(wst===2){
        var timing=node('div','wc');second.append(timing);
        var fields=Array.from(cards[0].children),duration=fields.findIndex(function(el){return el.matches('h3')&&el.nextElementSibling&&el.nextElementSibling.classList.contains('duration-fields')});
        if(duration>=0)fields.slice(duration).forEach(function(el){move(el,timing)});
      }else move(cards[1],second);
      move(cards[0],first);
    }
  }else if(!listEditorOpen){
    var root=app.querySelector(':scope > .sv')||app,head=root.querySelector(':scope > .section-header');
    if(!head)return;
    var list=node('div',view==='Habits'||LK.indexOf(view)>=0?'desktop-list':'desktop-editor');
    var edit=node('div','desktop-editor');
    var date=root.querySelector(':scope > .dp');
    split(root,list,edit);
    if(date)move(date,edit);
    if(view==='Habits'){
      move(root.querySelector('#hl'),list);
      ['.sr','.fp','[data-a="new"]'].forEach(function(sel){move(root.querySelector(':scope > '+sel),edit)});
    }else if(view==='Settings'||view==='Becoming'){
      var panels=Array.from(root.querySelectorAll(':scope > .wc'));
      panels.forEach(function(el,i){move(el,i===0?list:edit)});
    }else{
      var labels={'To-do':'Tasks',Events:'Schedule',Medicine:'Medicine list',Groceries:'Shopping list',Notes:'Saved notes'};
      list.append(node('h2','desktop-list-title',labels[view]||view));
      root.querySelectorAll(':scope > .list-groups').forEach(function(el){move(el,list)});
      move(root.querySelector(':scope > [data-a="gnew"]'),date?edit:list);
      if(!date)edit.parentElement.classList.add('desktop-list-only');
    }
  }
  app.classList.add('wide-view');
  if(focus&&app.contains(focus)&&document.activeElement!==focus)focus.focus({preventScroll:true});
  undoWideLayout=function(){
    var active=document.activeElement;
    saved.forEach(function(pair){pair[1].replaceWith(pair[0])});
    made.forEach(function(el){el.remove()});
    app.classList.remove('wide-view');
    if(active&&app.contains(active)&&document.activeElement!==active)active.focus({preventScroll:true});
  };
}
if(wideScreen){
  function onWideChange(){fitWideScreen();if(view==='home')refreshHomeOverflow()}
  if(typeof wideScreen.addEventListener==='function')wideScreen.addEventListener('change',onWideChange);
  else if(typeof wideScreen.addListener==='function')wideScreen.addListener(onWideChange);
}
/* Single-choice controls dismiss on selection; time values can be cleared explicitly on iOS. */
function updateTimeClear(t){
  if(!t||t.tagName!=='INPUT'||t.type!=='time'||!t.id)return;
  var b=t.nextElementSibling;if(b?.dataset.timeClear!==t.id)return;
  b.hidden=t.disabled||!t.value;b.disabled=t.disabled||!t.value
}
function installTimeClearControls(root){
  if(typeof document.createElement!=='function'||typeof root.querySelectorAll!=='function')return;
  root.querySelectorAll('input[type="time"][id]').forEach(function(t){
    if(t.nextElementSibling?.dataset.timeClear!==t.id){
      var b=document.createElement('button');b.type='button';b.className='time-clear';b.dataset.timeClear=t.id;b.textContent='Clear time';
      var label=t.getAttribute('aria-label')||t.labels?.[0]?.textContent||'time';b.setAttribute('aria-label','Clear '+label);
      t.insertAdjacentElement('afterend',b)
    }
    updateTimeClear(t)
  })
}
function render(){
  undoWideLayout=null;
  if(!privacyHidden&&(view==='Events'||view==='home')&&!listEditorOpen)eventViewStamp=eventClockStamp();
  var a=document.getElementById('app'),stepOneScroll=a.querySelector?.('.w1-content')?.scrollTop||0;a.className=view==='home'?'fit':'';a.innerHTML=view==='home'?home():view==='Habits'?hv():view==='Becoming'?becomingScreen():view==='wiz'?wz():LK.indexOf(view)>-1?(listEditorOpen?listEditor(view):view==='Medicine'&&medScreen==='history'?medHistoryScreen():view==='Medicine'&&medScreen==='log'&&medLogDraft?medLogScreen():gv(view)):placeholder(view);
  if(stepOneScroll){var stepOne=a.querySelector?.('.w1-content');if(stepOne)stepOne.scrollTop=stepOneScroll}
  var notice=backupNotice();if(notice)a.insertAdjacentHTML('afterbegin',notice);
  installTimeClearControls(a);
  fitWideScreen();
  if(view==='home')refreshHomeOverflow();
  else document.querySelectorAll('.list, .home-tail').forEach(upd);
  document.title=view==='home'?'Praxis':'Praxis · '+(listEditorOpen?listEditorTitle(view):sectionTitle(view))}
function renderAtTop(){
  var currentView=view,currentStep=wst,active=document.activeElement;
  if(active&&typeof active.blur==='function')active.blur();
  render();window.scrollTo(0,0);
  if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(function(){
    if(view===currentView&&wst===currentStep&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement&&document.activeElement.tagName||''))window.scrollTo(0,0)
  });
}
function upd(l){var b=l.parentNode.querySelector('.ar');if(!b)return;var over=l.scrollHeight>l.clientHeight+2;b.style.visibility=over?'visible':'hidden';b.classList.toggle('up',l.scrollTop+l.clientHeight>=l.scrollHeight-2)}
// Recheck overflow after responsive layout changes, without re-rendering or losing list position.
var homeResizeFrame=0;
if(typeof window.addEventListener==='function')window.addEventListener('resize',function(){
  if(view!=='home'||homeResizeFrame)return;
  homeResizeFrame=window.requestAnimationFrame(function(){
    homeResizeFrame=0;
    if(view==='home')refreshHomeOverflow();
  });
});
document.addEventListener('scroll',function(e){if(e.target.classList&&(e.target.classList.contains('list')||e.target.classList.contains('home-tail')))upd(e.target)},true);
document.addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t){var c=e.target.closest('.card');if(c){var h=c.querySelector('[data-go]');if(h){editListId=null;listEditorOpen=false;view=h.dataset.go;medScreen='today';medLogDraft=null;render();window.scrollTo(0,0)}}return}
  var d=t.dataset;
  if(d.demoExit!==undefined&&demoMode){switchDemo(false);return}
  if(d.privacyEye!==undefined&&view==='home'&&!demoMode){togglePrivacy();return}
  if(privacyHidden&&d.go&&d.go!=='Home'&&d.go!=='Settings')return;
  if(d.go){if(view==='Notes'||d.go==='Notes')noteResetView();if(view==='Custom lists'||d.go==='Custom lists'){lookupMerge=null;lookupOpen=''}if(view==='Becoming'&&!bLeave())return;if(d.go==='Becoming'){reviewMessage='';reviewOffset=0;bReset()}editListId=null;listEditorOpen=false;view=d.go==='Home'?'home':d.go;medScreen='today';medLogDraft=null;render();window.scrollTo(0,0)}
  else if(d.step){sel=addD(sel,+d.step);render()}
  else if(d.day!==undefined){sel=addD(addD(sel,-((sel.getDay()+6)%7)),+d.day);render()}
  else if(d.today){today=mid(new Date());sel=today;render()}
  else if(d.pick){var p=document.getElementById('dpick');try{p.showPicker()}catch(x){p.focus();p.click()}}
  else if(d.med&&!privacyHidden){medHidden=d.med==='hide';render()}
  else if(d.sc){var l=document.getElementById('l-'+d.sc);if(l){var end=l.scrollTop+l.clientHeight>=l.scrollHeight-2;l.scrollTo({top:end?0:l.scrollTop+(l.closest(".fit .grid")?l.clientHeight:112),behavior:'smooth'})}}
});
document.addEventListener('change',function(e){if(e.target.id==='dpick'&&e.target.value){var p=e.target.value.split('-');sel=new Date(+p[0],+p[1]-1,+p[2]);render()}});
/* ===== Habits + basic sections ===== */
// Compatibility identifiers: keep existing device records and backup files readable.
var BACKUP_APP='Daywell';
var SK='daywell_v4',PK=SK+'_pre_restore',BK=SK+'_backup_copy',LK=['To-do','Events','Medicine','Groceries','Notes'],editListId=null,listEditorOpen=false;
var HS=freshStore(),hbad=false,hq='',hf={c:'',t:'',s:'active'},hfo=false,dr=null,wst=1,editId=null,hdet=null,wmsg='',dar=null;
var committedRaw=null,committedState=JSON.stringify(HS),storageIssue='',pendingBackup='',recoveryRaw=null,recoveryKey=SK;
function failWrite(message){
  HS=JSON.parse(committedState);storageIssue=message;wmsg=message;return false
}
function writeState(candidate,allowRecovery){
  if(demoMode){if(allowRecovery)return false;validState(candidate);HS=candidate;return true}
  if(hbad&&!allowRecovery)return failWrite('Praxis is in recovery mode. Restore a valid backup before making edits.');
  try{
    validState(candidate);
    var next=JSON.stringify(candidate),before=localStorage.getItem(SK);
    if(before!==committedRaw)return failWrite('Praxis data changed in another window. Reopen the app before editing.');
    if(allowRecovery&&before!==null){
      // If the snapshot cannot fit, do not replace the primary record.
      var previous=localStorage.getItem(PK),snapshot=JSON.stringify({raw:before,createdAt:new Date().toISOString()});
      localStorage.setItem(PK,snapshot);
      try{localStorage.setItem(SK,next)}catch(e){
        try{if(previous===null)localStorage.removeItem(PK);else localStorage.setItem(PK,previous)}catch(ignore){}
        throw e
      }
    }else localStorage.setItem(SK,next);
    committedRaw=next;committedState=next;HS=candidate;hbad=false;storageIssue='';wmsg='';recoveryRaw=null;recoveryKey=SK;noteBackupSince();return true
  }catch(e){return failWrite('Nothing was saved. Check available browser storage or export a backup first.')}
}
function hsave(){return writeState(HS,false)}
function loadPraxis(){
  try{
    committedRaw=localStorage.getItem(SK);
    if(committedRaw!==null){
      recoveryRaw=committedRaw;HS=validState(JSON.parse(committedRaw));committedState=committedRaw;recoveryRaw=null;return
    }
    // Prefer the newest existing schema. Do not silently downgrade or overwrite legacy keys.
    var legacy=localStorage.getItem('daywell_v3'),version=3;
    if(legacy===null){legacy=localStorage.getItem('daywell_v2');version=2}
    if(legacy!==null){
      recoveryRaw=legacy;recoveryKey='daywell_v'+version;
      var converted=validState(migrateLegacy(JSON.parse(legacy),version));
      if(!writeState(converted,false))hbad=true;else recoveryRaw=null
    }
  }catch(e){hbad=true;storageIssue='Existing Praxis data could not be read. Preserve it in Settings before restoring a backup.'}
}
var REVIEW_FIELDS=['worked','blocked','change','focus','action'];
/* Calendar reminders: export separate recurring copies, never claim a native sync.
   Track the exact handoffs locally so an edit or deletion can reopen old UIDs. */
var CAL_ALERTS=[['','No reminder set'],['At the time','At the time'],['10 minutes before','10 minutes before'],['1 hour before','1 hour before'],['The day before','The day before']];
var CAL_TRIGGERS={'At the time':'PT0S','10 minutes before':'-PT10M','1 hour before':'-PT1H','The day before':'-P1D'};
var CAL_DAY=['SU','MO','TU','WE','TH','FR','SA'];
var EVENT_CATEGORIES=['Personal','Work','Medical','Family','Social','Other'];
var EVENT_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var EVENT_ORDINALS=[[1,'First'],[2,'Second'],[3,'Third'],[4,'Fourth'],[-1,'Last']];
var MED_DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
var MED_TIMES={any:'No fixed time',morning:'Morning',noon:'Noon',afternoon:'Afternoon',evening:'Evening',night:'Night',exact:'Specific time'};
if(!demoMode){
  loadPraxis();
  try{var previousExport=localStorage.getItem(BK+'-pending');if(previousExport&&Number.isFinite(Date.parse(previousExport)))pendingBackup=previousExport}catch(ignore){}
  noteBackupSince();
}
function validObject(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function safeId(x){
  return typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x)&&!(x in Object.prototype)
}
function validDay(x){
  if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;
  var d=new Date(x+'T12:00:00Z');
  return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===x
}
// Backward-compatible optional Becoming section; malformed imports never replace records.
function validBecoming(b){
  var keys=['meditation','fitness','nutrition','wellbeing','development','relationships','cognition'];
  if(!validObject(b)||b.version!==1||!Array.isArray(b.disabled)||new Set(b.disabled).size!==b.disabled.length||!b.disabled.every(k=>keys.includes(k))||!validObject(b.records)||!Array.isArray(b.journeys)||!validObject(b.habitLinks)||!validObject(b.credits))return false;
  function jsonValue(v,depth){
    if(depth>12)return false;
    if(v===null||typeof v==='boolean')return true;
    if(typeof v==='string')return v.length<=20000;
    if(typeof v==='number')return Number.isFinite(v)&&Math.abs(v)<=1e15;
    if(Array.isArray(v))return v.length<=10000&&v.every(x=>jsonValue(x,depth+1));
    return validObject(v)&&Object.keys(v).length<=300&&Object.keys(v).every(k=>k.length<=120&&!['__proto__','prototype','constructor'].includes(k)&&jsonValue(v[k],depth+1))
  }
  function unique(list,test){var seen=new Set();return list.length<=20000&&list.every(x=>validObject(x)&&safeId(x.id)&&!seen.has(x.id)&&seen.add(x.id)&&test(x))}
  if(!Object.keys(b.records).every(k=>keys.includes(k)&&Array.isArray(b.records[k])&&unique(b.records[k],r=>validDay(r.date)&&typeof r.kind==='string'&&!!r.kind&&r.kind.length<=80&&jsonValue(r,0)&&(typeof BECOMING_MODULES==='undefined'||typeof BECOMING_MODULES[k]?.validateRecord!=='function'||BECOMING_MODULES[k].validateRecord(r)))))return false;
  if(!unique(b.journeys,j=>typeof j.title==='string'&&!!j.title.trim()&&j.title.length<=120&&typeof j.why==='string'&&j.why.length<=1200&&validDay(j.start)&&validDay(j.end)&&j.end>=j.start&&typeof j.archived==='boolean'&&Array.isArray(j.objectives)&&unique(j.objectives,o=>typeof o.title==='string'&&!!o.title.trim()&&o.title.length<=120&&['manual','habit','task',...keys].includes(o.source)&&typeof o.link==='string'&&(o.link===''||safeId(o.link))&&['count','days','minutes'].includes(o.metric)&&Number.isInteger(o.target)&&o.target>=1&&o.target<=100000&&['weekly','total'].includes(o.period)&&typeof o.done==='boolean')))return false;
  if(!Object.keys(b.habitLinks).every(k=>keys.includes(k)&&safeId(b.habitLinks[k])))return false;
  if(!Object.entries(b.credits).every(([k,c])=>validObject(c)&&safeId(c.habitId)&&validDay(c.day)&&k===c.habitId+'|'+c.day&&Array.isArray(c.sources)&&c.sources.length>0&&new Set(c.sources).size===c.sources.length&&c.sources.every(safeId)))return false;
  if(b.suppressed!==undefined&&(!validObject(b.suppressed)||!Object.keys(b.suppressed).every(k=>{var p=k.split('|');return p.length===2&&safeId(p[0])&&validDay(p[1])&&b.suppressed[k]===true})))return false;
  var all=Object.values(b.records).flat(),seenIds=new Set();
  if(!all.every(r=>!seenIds.has(r.id)&&seenIds.add(r.id)&&(!r.habitCredit||typeof r.habitCredit==='string'&&b.credits[r.habitCredit]?.sources.includes(r.id)&&b.credits[r.habitCredit].day===r.date)))return false;
  if(!Object.entries(b.credits).every(([k,c])=>c.sources.every(id=>all.some(r=>r.id===id&&r.habitCredit===k))))return false;
  if(b.records.wellbeing&&new Set(b.records.wellbeing.map(r=>r.date)).size!==b.records.wellbeing.length)return false;
  return true
}
function validReminderFields(x,habit){
  if(x.calendarReminder!==undefined&&!calValidAlarm(x.calendarReminder))return false;
  if(x.calendarTimes!==undefined){
    if(habit){
      if(!validObject(x.calendarTimes)||!Object.keys(x.calendarTimes).every(function(k){return ['custom','morning','afternoon','evening','night'].includes(k)&&(x.calendarTimes[k]===''||calTime(x.calendarTimes[k]))}))return false
    }else if(!Array.isArray(x.calendarTimes)||x.calendarTimes.length>12||!x.calendarTimes.every(function(t){return t===''||calTime(t)}))return false
  }
  if(habit&&x.calendarDays!==undefined&&(!Array.isArray(x.calendarDays)||!x.calendarDays.every(function(d){return Number.isInteger(d)&&d>=0&&d<7})))return false;
  if(habit&&x.calendarWeekday!==undefined&&x.calendarWeekday!==null&&(!Number.isInteger(x.calendarWeekday)||x.calendarWeekday<0||x.calendarWeekday>6))return false;
  return true
}
function validState(d) {
  var hb=['daily','weekdays','weekly','monthly','interval'],slots=['morning','afternoon','evening','night'];
  function optionalText(o,k){return o[k]===undefined||typeof o[k]==='string'}
  function optionalDay(o,k){return o[k]===undefined||o[k]===''||validDay(o[k])}
  function optionalTime(o,k){return o[k]===undefined||o[k]===''||(typeof o[k]==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/.test(o[k]))}
  function uniqueIds(records,valid){var ids=new Set();return records.every(function(x){
    if(!validObject(x)||!safeId(x.id)||ids.has(x.id)||typeof x.name!=='string'||!valid(x))return false;
    ids.add(x.id);return true
  })}
  function integer(x,a,b){return Number.isInteger(x)&&x>=a&&x<=b}
  function days(xs){return Array.isArray(xs)&&xs.every(function(x){return integer(x,0,6)})}
  if(!validObject(d)||d.v!==1||!Array.isArray(d.habits)||!Array.isArray(d.cats)||!d.cats.every(function(x){return typeof x==='string'})||!validObject(d.log)||!validObject(d.lists))throw Error('Backup does not contain a complete Praxis data structure.');
  if(!validEventCategories(d.eventCustomCategories))throw Error('Backup contains invalid event categories.');
  var allowedEventCategories=EVENT_CATEGORIES.concat(d.eventCustomCategories||[]);
  var ok=uniqueIds(d.habits,function(x){
    return validReminderFields(x,true)&&hb.includes(x.type)&&['active','paused','archived'].includes(x.status)&&optionalText(x,'cat')&&optionalText(x,'reminder')&&['start','end','iDate'].every(function(k){return optionalDay(x,k)})&&optionalTime(x,'time')&&days(x.days)&&days(x.iDays)&&Array.isArray(x.slots)&&x.slots.every(function(k){return slots.includes(k)})&&integer(x.target,1,7)&&integer(x.every,1,Number.MAX_SAFE_INTEGER)&&['days','weeks','months'].includes(x.unit)&&['','date','week'].includes(x.mMode)&&integer(x.mDate,0,31)&&integer(x.mWeek,0,5)&&(x.mWd===null||integer(x.mWd,0,6))&&typeof x.restrict==='boolean'
  })&&LK.every(function(k){
    return Object.prototype.hasOwnProperty.call(d.lists,k)&&Array.isArray(d.lists[k])&&uniqueIds(d.lists[k],function(x){
      return optionalDay(x,'date')&&optionalTime(x,'time')&&['body','quantity','dose','frequency','status'].every(function(f){return optionalText(x,f)})&&(x.done===undefined||typeof x.done==='boolean')&&(k!=='Medicine'||(validReminderFields(x,false)&&validMedRecord(x)))&&(k!=='Events'||(validEventOptions(x,allowedEventCategories)&&(x.calendarKnown===undefined||typeof x.calendarKnown==='boolean')))&&(k!=='Groceries'||validPurchaseRecord(x))&&(k!=='To-do'||validTodoRecord(x))&&(k!=='Notes'||validNoteRecord(x))
    })
  })&&Object.keys(d.log).every(function(id){
    return safeId(id)&&validObject(d.log[id])&&Object.keys(d.log[id]).every(function(day){
      var xs=d.log[id][day];
      return validDay(day)&&Array.isArray(xs)&&xs.every(function(x){return ['skip','x','done'].includes(x)||slots.includes(x)})
    })
  });
  if(!ok||!validPurchaseTypes(d.purchaseCustomTypes)||!validTodoCategories(d.taskCategories)||!noteOptionsValid(d.noteCategories,noteDefaultCategories())||!validCalendarLinks(d.calendarLinks)||(d.reviews!==undefined&&!validReviews(d.reviews))||(d.becoming!==undefined&&!validBecoming(d.becoming)))throw Error('Backup contains invalid Praxis records. Existing data was not replaced.');
  return d
}
function prepareBackup(p){
  if(!validObject(p)||p.app!==BACKUP_APP||!validObject(p.data))throw Error('Not a Praxis backup.');
  if(p.schemaVersion===4)return validState(p.data);
  if(p.schemaVersion===3||p.schemaVersion===2)return validState(migrateLegacy(p.data,p.schemaVersion));
  throw Error('Unsupported Praxis backup version.')
}
function freshStore(){
  var lists={};
  LK.forEach(function(k){lists[k]=[]});
  return {v:1,cats:['Health','Fitness','Home','Personal','Pets','Work'],habits:[],log:{},lists:lists}
}
function migrateLegacy(old,version){
  var names={todos:'To-do',events:'Events',medicines:'Medicine',groceries:'Groceries',notes:'Notes'};
  if(!validObject(old)||!Array.isArray(old.habits)||!Object.keys(names).every(function(k){return Array.isArray(old[k])}))throw Error('Legacy backup is missing a record section.');
  if(old.categories!==undefined&&!Array.isArray(old.categories))throw Error('Legacy categories are invalid.');
  var out=freshStore(),ord={First:1,Second:2,Third:3,Fourth:4,Last:5};
  out.cats=(old.categories||[]).map(function(c){return typeof c==='string'?c:(c&&c.name)}).filter(function(c){return typeof c==='string'});
  // Retain fields with no faithful mapping, including v2 undated done flags and v3 history.
  out['legacyV'+version]=old;
  var review=[];
  var types={'Every day':'daily','Specific weekdays':'weekdays','Times per week':'weekly','Monthly':'monthly','Custom interval':'interval'};
  var slots=['Morning','Afternoon','Evening','Night'];
  old.habits.forEach(function(h){
    if(!validObject(h)||typeof h.name!=='string'||!Object.prototype.hasOwnProperty.call(types,h.schedule))throw Error('Unsupported legacy habit.');
    var t=h.time||'',type=types[h.schedule],slot=slots.includes(t)?t.toLowerCase():'';
    var interval=Number(h.interval),target=Number(h.target),n=Number(h.monthDate);
    var x={id:h.id||uid(),name:h.name,cat:h.category||'',type:type,days:(h.days||[]).map(Number),target:target||3,restrict:!!h.restrict,
      mMode:h.monthMode||'date',mDate:n||1,mWeek:ord[h.monthWeek]||Number(h.monthWeek)||1,mWd:h.monthDay==null||h.monthDay===''?null:Number(h.monthDay),
      every:interval||1,unit:String(h.unit||'Weeks').toLowerCase(),iDays:h.intervalDay==null||h.intervalDay===''?[]:[Number(h.intervalDay)],iDate:version===3&&type==='interval'&&String(h.unit).toLowerCase()==='months'&&Number.isInteger(n)&&n>=1&&n<=31?'2000-01-'+String(n).padStart(2,'0'):'',
      slots:slot?[slot]:[],time:h.specificTime||(!slot&&/^(\d{2}):(\d{2})(?::(\d{2}))?$/.test(t)?t:''),start:h.start||'',end:h.end||'',reminder:h.reminder||'',status:h.status||'active'};
    if(!safeId(x.id))throw Error('Unsupported legacy habit identifier.');
    // V2 did not record weekdays, weekly targets, or monthly/custom parameters.
    if(version===2&&type!=='daily'){x.status='paused';review.push(x.id)}
    // Only convert dated logs. V2's single Boolean cannot reliably identify a day.
    if(h.logs!==undefined&&!Array.isArray(h.logs))throw Error('Legacy habit logs are invalid.');
    var log=Object.create(null);
    (h.logs||[]).forEach(function(day){if(!validDay(day))throw Error('Legacy log date is invalid.');log[day]=['done']});
    out.log[x.id]=log;out.habits.push(x)
  });
  Object.keys(names).forEach(function(k){out.lists[names[k]]=old[k].map(function(x){
    if(!validObject(x))throw Error('Legacy list record is invalid.');
    return {...x,id:x.id||uid(),name:x.name||x.title||'',body:x.body||'',done:!!x.done}
  })});
  if(review.length)out.migrationReview=review;
  return out
}

function dk(d){var m=d.getMonth()+1,x=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(x<10?'0':'')+x}
function pd(k){return new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10))}
function mw(d){return addD(mid(d),-((d.getDay()+6)%7))}
function dim(d){return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
var WDS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WO=[1,2,3,4,5,6,0],ORD=['','First','Second','Third','Fourth','Last'],SLN={morning:'Morning',afternoon:'Afternoon',evening:'Evening',night:'Night'},SLK=['morning','afternoon','evening','night'];
var IC={morning:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v4M9 8l3-3 3 3"/>',afternoon:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',evening:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v4M9 8l3 3 3-3"/>',night:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'};
function sd(a){return WO.filter(function(x){return a.indexOf(x)>-1}).map(function(x){return WDS[x]})}
/* --- schedule engine --- */
function lg(h,d){return (HS.log[h.id]||{})[dk(d)]||[]}
function weekEligible(h,d){return d<=today&&sched(h,d)}
function wkc(h,d){var m=mw(d),n=0;for(var i=0;i<7;i++){var day=addD(m,i),l=lg(h,day);if(weekEligible(h,day)&&l.length&&l[0]!=='skip')n++}return n}
function win(h,d){var n=dim(d),w=h.mWeek,a=w===5?n-6:(w-1)*7+1;return [a,w===5?n:a+6]}
function sched(h,d){
  var s=h.start?pd(h.start):null,e=h.end?pd(h.end):null;if((s&&d<s)||(e&&d>e))return false;var t=h.type;
  if(t==='daily')return true;
  if(t==='weekdays')return h.days.indexOf(d.getDay())>-1;
  if(t==='weekly')return !h.restrict||h.days.indexOf(d.getDay())>-1;
  if(t==='monthly'){if(h.mMode==='date')return d.getDate()===Math.min(h.mDate||1,dim(d));var w=win(h,d),x=d.getDate();if(x<w[0]||x>w[1])return false;return h.mWd==null||d.getDay()===h.mWd}
  if(t==='interval'){var a=s||d,n=h.every||1;
    if(h.unit==='days')return d>=a&&Math.round((d-a)/864e5)%n===0;
    if(h.unit==='weeks'){var k=Math.round((mw(d)-mw(a))/864e5)/7;if(k<0||k%n)return false;return h.iDays&&h.iDays.length?h.iDays.indexOf(d.getDay())>-1:d.getDay()===a.getDay()}
    var mm=(d.getFullYear()-a.getFullYear())*12+d.getMonth()-a.getMonth();if(mm<0||mm%n)return false;var dd=h.iDate?pd(h.iDate).getDate():a.getDate();return d.getDate()===Math.min(dd,dim(d))}
  return false}
function due(h,d){
  if(h.status!=='active')return false;
  if(h.type==='weekly'){if(!sched(h,d))return false;return wkc(h,d)<h.target||lg(h,d).length>0}
  if(h.type==='monthly'&&h.mMode==='week'&&h.mWd==null){if(!sched(h,d))return false;var w=win(h,d),any=false;for(var x=w[0];x<=w[1];x++){if(lg(h,new Date(d.getFullYear(),d.getMonth(),x)).length)any=true}return !any||lg(h,d).length>0}
  return sched(h,d)}
function st(h,d){var l=lg(h,d),sk=l[0]==='skip',w=h.type==='weekly',tg=w?h.target:(h.type==='daily'&&h.slots&&h.slots.length>1?h.slots.length:1),c=w?wkc(h,d):(sk?0:l.length);return{l:l,sk:sk,tg:tg,c:Math.min(c,tg),done:!sk&&c>=tg}}
function nxt(h,d){
  if(h.status!=='active')return null;
  var first=addD(d,1),start=h.start?pd(h.start):null,end=h.end?pd(h.end):null;
  if(start&&first<start)first=start;
  if(end&&first>end)return null;
  // Jump to the next interval window; a valid interval may be years away.
  if(h.type==='interval'&&start){
    var n=Number(h.every)||1,candidate;
    if(!Number.isSafeInteger(n)||n<1)return null;
    if(h.unit==='days'){
      var elapsed=Math.round((first-start)/864e5);
      candidate=addD(first,(n-elapsed%n)%n);
    }else if(h.unit==='weeks'){
      var monday=mw(first),weeks=Math.round((monday-mw(start))/864e5)/7;
      var nextWeek=addD(monday,((n-weeks%n)%n)*7);
      var days=h.iDays&&h.iDays.length?h.iDays:[start.getDay()];
      for(var block=0;block<2;block++){
        for(var i=0;i<7;i++){var x=addD(nextWeek,i);if(x>=first&&days.indexOf(x.getDay())>=0){candidate=x;break}}
        if(candidate)break;
        nextWeek=addD(nextWeek,n*7);
      }
    }else{
      var month=(first.getFullYear()-start.getFullYear())*12+first.getMonth()-start.getMonth();
      var skip=(n-month%n)%n;
      var date=h.iDate?pd(h.iDate).getDate():start.getDate();
      function onMonth(offset){
        var anchor=new Date(first.getFullYear(),first.getMonth()+offset,1);
        return new Date(anchor.getFullYear(),anchor.getMonth(),Math.min(date,dim(anchor)));
      }
      candidate=onMonth(skip);
      if(candidate<first)candidate=onMonth(skip+n);
    }
    return candidate&&candidate>=first&&(!end||candidate<=end)&&due(h,candidate)?candidate:null;
  }
  for(var j=0;j<400;j++){var day=addD(first,j);if(end&&day>end)break;if(due(h,day))return day}return null}
function nxtTxt(h,x){if(!x)return '';if(h.type==='monthly'&&h.mMode==='week'&&h.mWd==null){var w=win(h,x);return 'Next: '+w[0]+'–'+w[1]+' '+x.toLocaleDateString('en-GB',{month:'short'})}return 'Next: '+x.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function ord(h){var t=h.type;
  if(t==='daily')return 'Daily'+(h.slots&&h.slots.length===1?' · '+SLN[h.slots[0]]:h.time?' · '+h.time:'');
  if(t==='weekdays')return sd(h.days).join(' · ');
  if(t==='weekly')return h.restrict?sd(h.days).join(' · '):'Any days';
  if(t==='monthly')return h.mMode==='date'?'Monthly · Day '+h.mDate:'Monthly · '+ORD[h.mWeek]+(h.mWd!=null?' '+WDS[h.mWd]:' week');
  return 'Every '+h.every+' '+h.unit}
/* --- landing --- */
function match(h){var q=hq.toLowerCase();return(!q||h.name.toLowerCase().indexOf(q)>-1)&&(!hf.c||lookupKey(h.cat)===lookupKey(hf.c))&&(!hf.t||h.type===hf.t)&&h.status===hf.s}
function exb(h){if(hdet!==h.id)return '';var a=h.status==='active';return '<div class="ex"><button data-a="edit" data-i="'+esc(h.id)+'">Edit</button>'+(a&&due(h,sel)&&!st(h,sel).done&&!st(h,sel).sk?'<button data-a="skip" data-i="'+esc(h.id)+'">Skip today</button>':'')+(a?'<button data-a="pause" data-i="'+esc(h.id)+'">Pause</button>':'<button data-a="resume" data-i="'+esc(h.id)+'">Resume</button>')+(h.status!=='archived'?'<button data-a="arch" data-i="'+esc(h.id)+'">Archive</button>':'')+calItemControl('Habits',h.id)+'<button class="dg" data-a="hdel" data-i="'+esc(h.id)+'">'+(dar===h.id?'Confirm delete':'Delete')+'</button></div>'}
function chev(h){return '<button class="hv" data-a="exp" data-i="'+esc(h.id)+'" aria-label="Details">'+(hdet===h.id?'⌃':'⌄')+'</button>'}
function wrow(h){var m=mw(sel),r='<div class="wr" role="group" aria-label="Days this week">';for(var i=0;i<7;i++){var d=addD(m,i),l=lg(h,d),on=l.length&&l[0]!=='skip',off=!weekEligible(h,d);r+='<button class="wd'+(on?' on':'')+(same(d,sel)?' cur':'')+'" data-a="wday" data-i="'+esc(h.id)+'" data-s="'+dk(d)+'"'+(off?' disabled':'')+' aria-pressed="'+(!!on)+'" aria-label="'+d.toDateString()+(on?', done. Tap to undo':'. Tap to mark done')+'"><span>'+'MTWTFSS'.charAt(i)+'</span><i></i></button>'}return r+'</div>'}
function hc(h){
  var s=st(h,sel),done=s.done||s.sk,w=h.type==='weekly',txt=s.sk?'Skipped':(w?s.c+'/'+s.tg+' this week · '+ord(h)+(s.l.length?' · Logged':''):(s.tg>1?s.c+'/'+s.tg+' today · Daily':ord(h)));
  if(done)return '<div class="hc g"><div class="hr">'+checkedCircle()+'<button class="hm" style="border:0;background:none;text-align:left;padding:0" data-a="exp" data-i="'+esc(h.id)+'"><b>'+esc(h.name)+'</b><span>'+esc(txt)+'</span></button><button class="un" data-a="undo" data-i="'+esc(h.id)+'">Undo</button></div>'+(w?wrow(h):'')+exb(h)+'</div>';
  var reps='';if(h.type==='daily'&&h.slots&&h.slots.length>1){reps='<div class="reps">'+h.slots.map(function(k){return '<button class="rp'+(s.l.indexOf(k)>-1?' on':'')+'" data-a="slot" data-i="'+esc(h.id)+'" data-s="'+k+'"><i></i>'+SLN[k]+'</button>'}).join('')+'</div>'}
  return '<div class="hc b"><div class="hr"><button class="hk'+(w&&s.l.length&&!s.sk?' on':'')+'" data-a="tick" data-i="'+esc(h.id)+'" aria-label="Complete '+esc(h.name)+'"></button><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(txt)+'</span>'+'</div>'+chev(h)+'</div>'+(w?wrow(h):reps)+exb(h)+'</div>'}
function hlist(){
  var L=HS.habits.filter(match),out='';
  if(hf.s!=='active'){return L.length?L.map(function(h){return '<div class="hc o"><div class="hr"><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(ord(h))+' · '+esc(h.status)+'</span></div>'+chev(h)+'</div>'+exb(h)+'</div>'}).join(''):'<p class="empty">No '+hf.s+' habits.</p>'}
  var dl=L.filter(function(h){return due(h,sel)}),inc=dl.filter(function(h){var s=st(h,sel);return !s.done&&!s.sk}),com=dl.filter(function(h){var s=st(h,sel);return s.done||s.sk}),oth=L.filter(function(h){return !due(h,sel)}).map(function(h){return{h:h,next:nxt(h,sel)}}).sort(function(a,b){return (a.next?a.next.getTime():Infinity)-(b.next?b.next.getTime():Infinity)||0});
  out+='<div class="hs">'+(same(sel,today)?'Today\'s habits':'Habits for this day')+'</div>'+(inc.length?inc.map(hc).join(''):'<p class="empty">'+(dl.length?'All done.':'Nothing due.')+'</p>');
  out+='<div class="hs s">Completed</div>'+(com.length?com.map(hc).join(''):'<p class="empty">Nothing completed yet.</p>');
  if(oth.length)out+='<div class="hs">Another day</div>'+oth.map(function(entry){var h=entry.h,next=nxtTxt(h,entry.next);return '<div class="hc o"><div class="hr"><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(ord(h))+(next?' · '+esc(next):'')+'</span></div>'+chev(h)+'</div>'+exb(h)+'</div>'}).join('');
  if(!L.length)out+='<p class="empty">No habits yet. Tap Add Habit to create one.</p>';
  return out}
function dpanel(){var mon=mw(sel),wk='';for(var i=0;i<7;i++){var d=addD(mon,i);wk+='<button data-day="'+i+'" class="'+(same(d,sel)?'on':'')+'" aria-label="'+d.toDateString()+'"><span>'+'MTWTFSS'.charAt(i)+'</span><b>'+d.getDate()+'</b></button>'}
  return '<div class="dp praxis-calendar"><div class="dn"><button data-step="-1" aria-label="Previous day">‹</button><b>'+sel.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</b><button data-step="1" aria-label="Next day">›</button></div><div class="wk">'+wk+'</div><div class="lk"><button data-today="1">Today</button><button data-pick="1">Choose date</button></div><input type="date" id="dpick" value="'+dk(sel)+'" style="position:absolute;opacity:0;pointer-events:none;width:1px;height:1px" aria-label="Choose date"></div>'}
function hv(){
  var dl=HS.habits.filter(function(h){return due(h,sel)}),dn=dl.filter(function(h){var s=st(h,sel);return s.done||s.sk}).length;
  var opt=function(a,v){return a.map(function(x){return '<option value="'+esc(x[0])+'"'+(v===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')};
  var fp=hfo?'<div class="fp"><select id="fc" aria-label="Category">'+opt([['','All categories']].concat(lookupChoices('Habits').map(function(c){return [c,esc(c)]})),hf.c)+'</select><select id="ft" aria-label="Schedule type">'+opt([['','All schedules'],['daily','Every day'],['weekdays','Specific weekdays'],['weekly','Times per week'],['monthly','Monthly'],['interval','Custom interval']],hf.t)+'</select><select id="fs" aria-label="Status">'+opt([['active','Active'],['paused','Paused'],['archived','Archived']],hf.s)+'</select></div>':'';
  var progressLabel=same(sel,today)?'Today':sel.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  return sectionHeader('Habits','Build consistency, one day at a time.',sectionProgress(progressLabel,dn,dl.length))+dpanel()+
  '<div class="sr"><input id="hsq" type="search" placeholder="Search habits" aria-label="Search habits" value="'+esc(hq)+'"><button data-a="filt">Filter</button></div>'+fp+(hbad?'<p class="ms">Stored data could not be read. Changes will not be saved.</p>':'')+calPanel('Habits')+'<div id="hl">'+hlist()+'</div><button class="add" data-a="new">+ Add Habit</button>'}
/* --- actions --- */
function fh(i){return HS.habits.filter(function(h){return h.id===i})[0]}
function homeHabitChecked(h,state){return state.sk||(h.type==='weekly'?state.l.length>0:state.done)}
function setLog(h,l){if(typeof bForgetCredit==='function')bForgetCredit(h,dk(sel));var L=HS.log[h.id]=HS.log[h.id]||{},k=dk(sel);if(l&&l.length)L[k]=l;else delete L[k]}
function act(a,i,s){
  var h=fh(i),calJob=null;
  if(a==='homeTick'&&h){
    if(!due(h,sel)||(h.type==='weekly'&&!weekEligible(h,sel)))return;
    var homeState=st(h,sel);
    if(homeHabitChecked(h,homeState))setLog(h,[]);
    else if(h.type==='daily'&&h.slots&&h.slots.length>1){
      var nextSlot=h.slots.find(function(k){return homeState.l.indexOf(k)<0});
      if(nextSlot)setLog(h,homeState.l.concat([nextSlot]));
    }else setLog(h,['x']);
  }
  else if(a==='tick'&&h){var status=st(h,sel),l=status.l;if(h.type==='weekly'&&!weekEligible(h,sel))return;if(l[0]==='skip')l=[];if(h.type==='daily'&&h.slots&&h.slots.length>1){var nx=h.slots.filter(function(k){return l.indexOf(k)<0})[0];if(nx)setLog(h,l.concat([nx]))}else if(h.type==='weekly'&&l.length)setLog(h,[]);else setLog(h,['x'])}
  else if(a==='slot'&&h){var l2=st(h,sel).l.filter(function(x){return x!=='skip'}),ix=l2.indexOf(s);if(ix>-1)l2.splice(ix,1);else l2.push(s);setLog(h,l2)}
  else if(a==='undo'&&h)setLog(h,[]);
  else if(a==='wday'&&h&&h.type==='weekly'&&typeof s==='string'&&weekEligible(h,pd(s))&&same(mw(pd(s)),mw(sel))){if(typeof bForgetCredit==='function')bForgetCredit(h,s);var L=HS.log[h.id]=HS.log[h.id]||{};if((L[s]||[]).length)delete L[s];else L[s]=['x']}
  else if(a==='skip'&&h)setLog(h,['skip']);
  else if(['pause','resume','arch'].includes(a)&&h){
    var updated=Object.assign({},h,{status:a==='pause'?'paused':a==='resume'?'active':'archived'});
    try{calJob=calStage('Habits',h,updated,a==='resume'&&!!updated.reminder)}catch(e){alert(e.message);return}
    h.status=updated.status
  }
  else if(a==='exp'){hdet=hdet===i?null:i;dar=null;render();return}
  else if(a==='hdel'&&h){if(dar===i){calJob=calStage('Habits',h,null,false);HS.habits=HS.habits.filter(function(x){return x.id!==i});delete HS.log[i];dar=null;hdet=null}else{dar=i;render();return}}
  else if(a==='filt'){hfo=!hfo;render();return}
  else if(a==='new'){dr=newDraft();editId=null;wst=1;wmsg='';view='wiz';renderAtTop();return}
  else if(a==='edit'&&h){dr=JSON.parse(JSON.stringify(h));editId=h.id;wst=1;wmsg='';view='wiz';renderAtTop();return}
  else return;
  wmsg='';var saved=hsave();render();if(saved&&calJob)calAdvance(calJob)}
/* --- wizard --- */
function newDraft(){return{name:'',cat:'',type:'',days:[],target:3,restrict:false,mMode:'',mDate:0,mWeek:0,mWd:null,every:2,unit:'weeks',iDays:[],iDate:'',slots:[],time:'',start:'',end:'',reminder:'',status:'active'}}
var TC={daily:['#4f8a5e','#E5F3E8'],weekdays:['#b8793f','#FBEBDD'],weekly:['#4a64a0','#DCEBFA'],monthly:['#b45f80','#F8E6ED'],interval:['#3f8387','#DDF0F0']},SC={morning:'#e0a030',afternoon:'#e07a3a',evening:'#c4607a',night:'#5a63b8'};
var TNUM={daily:1,weekdays:2,weekly:3,monthly:4,interval:5};
var TN={daily:'Every day',weekdays:'Specific weekdays',weekly:'Times per week',monthly:'Monthly',interval:'Custom interval'};
var PH={daily:'e.g. Meditate',weekdays:"e.g. Clean Cindy's litter",weekly:'e.g. Go to the gym',monthly:"e.g. Clean Cindy's water fountain",interval:'e.g. Replace water filter'};
function chb(a,i,txt,on,extra){return '<button class="'+(on?'on':'')+'" data-a="'+a+'" data-i="'+i+'" aria-pressed="'+(on?'true':'false')+'">'+(extra||'')+txt+'</button>'}
function w1(){var h=dr,o=[['daily','1. Every day','Daily · Time: Morning, Afternoon, Evening, Night or specific time'],['weekdays','2. Specific weekdays','Select days · Preferred time'],['weekly','3. Times per week','Target 1–7 times · Any days or selected weekdays · Time'],['monthly','4. Monthly','Specific date, or First / Second / Third / Fourth / Last week · Weekday and time'],['interval','5. Custom interval','Every X days, weeks or months · Weekday, date and time']];
  return '<div class="w1-content"><div class="wc"><h3>Habit name</h3><input id="wn" placeholder="e.g. Meditate" maxlength="60" value="'+esc(h.name)+'"><div class="rh w1-category"><h3 style="margin:0">Category</h3></div><select id="wcat" aria-label="Category" style="margin-top:6px"><option value="">None</option>'+lookupChoices('Habits').map(function(c){return '<option value="'+esc(c)+'"'+(lookupKey(h.cat)===lookupKey(c)?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><div class="sr w1-category-add"><input id="nc" placeholder="Add a category" maxlength="30" aria-label="New category"><button data-a="ncat">Add</button></div></div>'+
  '<div class="wc"><h3>Frequency</h3><p class="hp">Choose how often you want to do this habit.</p>'+o.map(function(x){return '<button class="fo'+(h.type===x[0]?' on':'')+'" data-a="ftype" data-i="'+esc(x[0])+'" aria-pressed="'+(h.type===x[0])+'"><i class="rd"></i><div><b>'+x[1]+'</b>'+(x[0]==='weekdays'?'<div class="dc">'+'MTWTFSS'.split('').map(function(c){return '<i>'+c+'</i>'}).join('')+'</div>':'')+'<span>'+x[2]+'</span></div></button>'}).join('')+'</div></div>'+
  (wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="cancel">‹ Back</button><button class="pr" data-a="next">Continue →</button></div>'}
function dayChips(arr,a,names,single){return '<div class="ch">'+WO.map(function(n,ix){return chb(a,n,names?WDS[n]:'MTWTFSS'.charAt(ix),single?arr===n:arr.indexOf(n)>-1)}).join('')+'</div>'}
function w2(){var h=dr,t=h.type,b='<div class="wc"><p class="selected-schedule">Selected schedule: '+TNUM[t]+'. '+TN[t]+'</p><h3>Habit name</h3><input id="wn" placeholder="'+esc(PH[t])+'" maxlength="60" value="'+esc(h.name)+'">';
  if(t==='weekly')b+='<h3>Weekly target</h3><div class="sp"><button data-a="tm" aria-label="Fewer">−</button><b>'+h.target+'</b><span class="hp" style="margin:0">times per week</span><button data-a="tp" aria-label="More">+</button></div><h3>Which days?</h3><button class="rr'+(h.restrict?'':' on')+'" data-a="rs" data-i="0"><i></i>Any days of the week</button><button class="rr'+(h.restrict?' on':'')+'" data-a="rs" data-i="1"><i></i>Restrict to selected weekdays</button>'+(h.restrict?dayChips(h.days,'day'):'');
  if(t==='monthly'){b+='<h3>Monthly schedule</h3><p class="hp">Choose a date or a week of the month.</p><button class="rr'+(h.mMode==='date'?' on':'')+'" data-a="mm" data-i="date"><i></i>Specific date</button><button class="rr'+(h.mMode==='week'?' on':'')+'" data-a="mm" data-i="week"><i></i>A week of the month</button>';
    if(h.mMode==='date'){var op='<option value="0">Select day</option>';for(var x=1;x<=31;x++)op+='<option value="'+x+'"'+(h.mDate===x?' selected':'')+'>'+x+'</option>';b+='<h3>Day of the month</h3><select id="wmd" aria-label="Day of month">'+op+'</select><p class="hp" style="margin-top:6px">In shorter months it falls on the last day.</p>'}
    if(h.mMode==='week'){b+='<h3>Which week?</h3><div class="ch">'+[1,2,3,4,5].map(function(n){return chb('wk',n,ORD[n],h.mWeek===n)}).join('')+'</div><h3>Weekday</h3>'+dayChips(h.mWd,'mwd',true,true)}}
  if(t==='interval'){b+='<h3>Custom interval</h3><p class="hp">Repeat this habit every:</p><div class="g2" style="grid-template-columns:90px 1fr"><input id="wev" type="number" min="1" max="99" inputmode="numeric" value="'+h.every+'" aria-label="Interval"><select id="wu" aria-label="Unit">'+['days','weeks','months'].map(function(u){return '<option value="'+u+'"'+(h.unit===u?' selected':'')+'>'+u.charAt(0).toUpperCase()+u.slice(1)+'</option>'}).join('')+'</select></div>';
    if(h.unit==='weeks')b+='<h3>Weekday</h3>'+dayChips(h.iDays,'iday',true);
    if(h.unit==='months')b+='<h3>Date</h3><input id="wd" type="date" value="'+esc(h.iDate)+'" aria-label="Date">'}
  b+='<h3>Preferred time</h3><div class="ch t">'+SLK.map(function(k){return chb('ps',k,SLN[k],h.slots.indexOf(k)>-1,'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:'+SC[k]+'">'+IC[k]+'</svg>')}).join('')+'</div>'+(t==='daily'?'<p class="hp" style="margin-top:6px">Pick several to repeat the habit, for example Morning, Afternoon and Evening.</p>':'')+'<h3 style="font-size:15px;color:var(--mut);font-weight:400">Or set a specific time</h3><input id="wt" type="time" aria-label="Specific time" value="'+esc(h.time)+'">'+
  (t==='weekdays'?'<h3>Which days?</h3>'+dayChips(h.days,'day'):'')+
  '<h3>Duration</h3><div class="g2 duration-fields"><div><label for="ws">Start date</label><input id="ws" type="date" value="'+esc(h.start)+'"></div><div><label for="we">End date</label><input id="we" type="date" value="'+esc(h.end)+'"></div></div><p class="hp" style="margin-top:6px">Leave the end date empty for Never. An empty start date means today.</p>'+
  '<div class="rh"><h3 style="margin:16px 0 8px">Reminder</h3></div><select id="wr" aria-label="Reminder">'+[['','No reminder set'],['At the time','At the time'],['10 minutes before','10 minutes before'],['1 hour before','1 hour before'],['The day before','The day before']].map(function(o){return '<option value="'+o[0]+'"'+(h.reminder===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><p class="hp" style="margin-top:6px">For phone alerts, choose a reminder and confirm its Calendar copy.</p>'+calHabitFields(h)+'</div>'+
  (wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="back">‹ Back</button><button class="pr" data-a="next">Continue</button></div>';return b}
function rvr(a,b){return b?'<div class="rv"><span>'+a+'</span><b>'+esc(b)+'</b></div>':''}
function w3(){var h=dr,r='<div class="wc"><div class="rh"><h3 style="margin:0">Habit details</h3><button data-a="goto" data-i="1">Edit</button></div>'+rvr('Name',h.name)+rvr('Category',h.cat)+'</div>';
  var sc=rvr('Frequency',TN[h.type]);
  if(h.type==='weekdays')sc+=rvr('Days',sd(h.days).join(', '));
  if(h.type==='weekly')sc+=rvr('Target',h.target+' times per week')+rvr('Days',h.restrict?sd(h.days).join(', '):'Any days');
  if(h.type==='monthly')sc+=h.mMode==='date'?rvr('When','Day '+h.mDate):rvr('When',ORD[h.mWeek]+' week')+rvr('Preferred weekday',h.mWd!=null?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][h.mWd]:'');
  if(h.type==='interval')sc+=rvr('Repeats','Every '+h.every+' '+h.unit)+(h.unit==='weeks'&&h.iDays.length?rvr('Weekday',sd(h.iDays).join(', ')):'')+(h.iDate?rvr('Date',h.iDate):'');
  sc+=rvr('Preferred time',h.slots.map(function(k){return SLN[k]}).join(', '))+rvr('Specific time',h.time);
  r+='<div class="wc"><div class="rh"><h3 style="margin:0">Schedule</h3><button data-a="goto" data-i="2">Edit</button></div>'+sc+'<h3>Duration</h3><div class="duration-summary">'+rvr('Start date',h.start||dk(today)+' (today)')+rvr('End date',h.end||'Never')+'</div><h3>Reminder</h3>'+rvr('Reminder',h.reminder||'No reminder set')+(h.reminder?calHabitSlots(h).map(function(s){return rvr(s.label,s.time?f12(s.time):'Not set')}).join(''):'')+'</div>';
  return r+(wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="back">‹ Back</button><button class="pr" data-a="save">✓ Save habit</button></div>'}
function wz(){var sub=wst===1?'Build consistency, one day at a time.':wst===2?'Habit settings':'Review your habit';
  return '<div class="wp'+(wst===1?' wizard-step-1':'')+'"><div class="wt"><div><h1>'+(editId?'Edit habit':'New habit')+'</h1><p>'+sub+'</p></div><span class="bd">'+wst+' of 3</span></div><div class="sg">'+[1,2,3].map(function(x){return '<i class="'+(x<=wst?'on':'')+'"></i>'}).join('')+'</div>'+(wst===1?w1():wst===2?w2():w3())+'</div>'}
function vld(){var h=dr;h.name=h.name.trim();
  if(wst===1){if(!h.name)return 'Enter a habit name.';if(!h.type)return 'Choose a frequency.';return ''}
  if(!h.name)return 'Enter a habit name.';
  if((h.type==='weekdays'||(h.type==='weekly'&&h.restrict))&&!h.days.length)return 'Select at least one day.';
  if(h.type==='weekly'&&h.restrict&&h.target>h.days.length)return 'Weekly target cannot exceed the number of selected days.';
  if(h.type==='monthly'){if(!h.mMode)return 'Choose a date or a week of the month.';if(h.mMode==='date'&&!h.mDate)return 'Select a day of the month.';if(h.mMode==='week'&&!h.mWeek)return 'Select which week.'}
  if(h.type==='interval'&&(!(h.every>=1)))return 'Enter an interval of 1 or more.';
  if(h.start&&h.end&&h.end<h.start)return 'The end date must be after the start date.';
  if(h.reminder&&!demoMode){try{calHabitSchedule(h)}catch(e){return e.message}}
  return ''}
function wact(a,i){var h=dr;
  if(a==='ftype'){h.type=i;if(i==='monthly'&&!h.mMode)h.mMode='';wmsg=''}
  else if(a==='ncat'){var v=lookupName(document.getElementById('nc').value),canonical=lookupCanonical('Habits',v);if(v&&!canonical){var err=lookupWrite('Habits','add','',v);if(err){wmsg=err;render();return}canonical=v}if(canonical){h.cat=canonical;wmsg=''}}
  else if(a==='cancel'){dr=null;editId=null;wmsg='';view='Habits';renderAtTop();return}
  else if(a==='next'){wmsg=vld();if(wmsg){render();return}wst++;wmsg='';renderAtTop();return}
  else if(a==='back'){wst=Math.max(1,wst-1);wmsg='';renderAtTop();return}
  else if(a==='goto'){wst=+i;wmsg='';renderAtTop();return}
  else if(a==='day'){var n=+i,k=h.days.indexOf(n);if(k>-1)h.days.splice(k,1);else h.days.push(n)}
  else if(a==='iday'){var m=+i,k2=h.iDays.indexOf(m);if(k2>-1)h.iDays.splice(k2,1);else h.iDays.push(m)}
  else if(a==='mwd'){h.mWd=h.mWd===+i?null:+i}
  else if(a==='wk')h.mWeek=+i;else if(a==='mm')h.mMode=i;
  else if(a==='calday'){h.calendarDays=h.calendarDays||[];var d=+i;h.calendarDays=h.calendarDays.includes(d)?h.calendarDays.filter(function(x){return x!==d}):h.calendarDays.concat(d)}
  else if(a==='rs')h.restrict=i==='1';
  else if(a==='tm')h.target=Math.max(1,h.target-1);else if(a==='tp')h.target=Math.min(7,h.target+1);
  else if(a==='ps'){var q=h.slots.indexOf(i);if(q>-1)h.slots.splice(q,1);else if(h.type==='daily')h.slots.push(i);else h.slots=[i];h.slots=SLK.filter(function(x){return h.slots.indexOf(x)>-1})}
  else if(a==='save'){wmsg=vld();if(wmsg){render();return}var c=JSON.parse(JSON.stringify(h));if(!c.start)c.start=dk(today);if(c.type!=='interval'&&(!Number.isInteger(c.every)||c.every<1))c.every=1;if(c.type==='daily'&&c.slots.length>1)c.every=1;
    var old=editId?fh(editId):null;c.id=editId||uid();var job;
    try{job=calStage('Habits',old,c,!!c.reminder)}catch(e){wmsg=e.message;render();return}
    if(editId){HS.habits=HS.habits.map(function(x){return x.id===editId?c:x})}else HS.habits.push(c);
    if(!hsave()){render();return}dr=null;editId=null;view='Habits';renderAtTop();if(job)calAdvance(job);return}
  else return;
  render()}
/* --- basic sections --- */
function f12(t){if(!t)return '';var H=+t.slice(0,2),m=t.slice(3,5);return (H%12||12)+':'+m+' '+(H>=12?'PM':'AM')}
function isDT(k){return k==='To-do'||k==='Events'}
function eventRepeatLabel(mode){
  return ({daily:'Daily',weekly:'Weekly',weekdays:'Selected weekdays',monthly:'Monthly',ordinal:'Monthly weekday',yearly:'Yearly'})[mode]||''
}
function eventDayGap(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)}
function eventShift(a,n){return dk(addD(pd(a),n))}
function eventEndDate(x){return x.eventOptions?.endDate||x.date}
function eventDuration(x){return x.date?eventDayGap(x.date,eventEndDate(x)):0}
function eventValidDetails(x,o,categories){
  return validDay(x.date)&&typeof o.location==='string'&&o.location.length<=160&&
    (o.category===undefined||(categories||eventCategories()).includes(o.category))&&
    (o.reminder===undefined||calValidAlarm(o.reminder))&&
    (o.endDate===undefined||(validDay(o.endDate)&&o.endDate>=x.date&&eventDayGap(x.date,o.endDate)<=3660))&&
    (!x.time||calTime(x.time))&&
    (o.end===''?(!x.time||eventEndDate(x)===x.date):(calTime(o.end)&&x.time&&new Date(eventEndDate(x)+'T'+o.end)>new Date(x.date+'T'+x.time)))
}
function validEventOptions(x,categories){
  if(x.eventOptions===undefined)return true;
  var o=x.eventOptions;
  return validObject(o)&&eventValidDetails(x,o,categories)&&
    ['','daily','weekly','weekdays','monthly','ordinal','yearly'].includes(o.repeat)&&
    (o.until===''||(o.repeat&&validDay(o.until)&&o.until>=x.date))&&
    (o.interval===undefined||(o.repeat==='weekly'||o.repeat==='weekdays')&&Number.isInteger(o.interval)&&o.interval>=1&&o.interval<=99)&&
    (o.weekdays===undefined||(o.repeat==='weekdays'&&Array.isArray(o.weekdays)&&o.weekdays.length>0&&o.weekdays.length<=7&&new Set(o.weekdays).size===o.weekdays.length&&o.weekdays.every(function(d){return Number.isInteger(d)&&d>=0&&d<=6})))&&
    (o.repeat!=='weekdays'||Array.isArray(o.weekdays))&&
    (o.repeat!=='ordinal'||([1,2,3,4,-1].includes(o.ordinal)&&Number.isInteger(o.weekday)&&o.weekday>=0&&o.weekday<=6))&&
    (o.exceptions===undefined||(o.repeat&&validObject(o.exceptions)&&Object.keys(o.exceptions).length<=500&&Object.entries(o.exceptions).every(function(e){
      var v=e[1];return validDay(e[0])&&validObject(v)&&(v.cancelled===true||
        (typeof v.name==='string'&&typeof v.body==='string'&&typeof v.time==='string'&&validObject(v.eventOptions)&&!v.eventOptions.repeat&&v.eventOptions.exceptions===undefined&&eventValidDetails(v,v.eventOptions,categories)))
    })))
}
function eventState(event,now){
  if(/^cancell?ed$/i.test(event.status||''))return 'cancelled';
  if(!event.date)return 'open';
  if(!event.time)return eventEndDate(event)<dk(now)?'completed':'open';
  return new Date(eventEndDate(event)+'T'+(event.eventOptions?.end||event.time))<=now?'completed':'open'
}
function eventStartsOn(x,day){
  if(!x.date)return true;
  if(day<x.date)return false;
  var o=x.eventOptions||{},mode=o.repeat,d=pd(day),anchor=pd(x.date);
  if(!mode)return x.date===day;
  if(o.until&&day>o.until)return false;
  if(mode==='daily')return true;
  if(mode==='weekly'||mode==='weekdays'){
    var weekGap=Math.floor((eventDayGap(x.date,day)+(anchor.getDay()+6)%7)/7);
    return weekGap%(o.interval||1)===0&&(mode==='weekdays'?o.weekdays||[]:[anchor.getDay()]).includes(d.getDay())
  }
  if(mode==='monthly')return x.date.slice(8)===day.slice(8);
  if(mode==='ordinal')return d.getDay()===o.weekday&&(o.ordinal===-1?addD(d,7).getMonth()!==d.getMonth():Math.ceil(d.getDate()/7)===o.ordinal);
  return mode==='yearly'&&x.date.slice(5)===day.slice(5)
}
function eventOccurrence(x,day){
  var o=x.eventOptions||{},exception=o.exceptions?.[day],options=Object.assign({},o);
  delete options.exceptions;
  var copy=Object.assign({},x,{date:day,_eventOriginal:day,eventOptions:options});
  if(o.endDate)options.endDate=eventShift(day,eventDuration(x));
  if(exception?.cancelled){copy.status='cancelled';return copy}
  if(exception){copy=Object.assign(copy,exception,{eventOptions:Object.assign({},options,exception.eventOptions),_eventOriginal:day});if(!exception.eventOptions.endDate)delete copy.eventOptions.endDate;if(!exception.eventOptions.reminder)delete copy.eventOptions.reminder;if(!exception.eventOptions.category)delete copy.eventOptions.category;copy.eventOptions.repeat=o.repeat;copy.eventOptions.until=o.until}
  return copy
}
function eventOnDay(x,day){
  if(!x.date)return [x];
  var out=[],seen=new Set(),duration=eventDuration(x);
  function consider(origin){if(seen.has(origin))return;seen.add(origin);
    var e=eventOccurrence(x,origin);
    if(e.date<=day&&eventEndDate(e)>=day)out.push(e)
  }
  for(var i=0;i<=duration;i++){var origin=eventShift(day,-i);if(eventStartsOn(x,origin))consider(origin)}
  Object.keys(x.eventOptions?.exceptions||{}).forEach(consider);
  return out
}
function eventOccursOn(x,day){return eventOnDay(x,day).length>0}
function eventRecords(day){
  return HS.lists.Events.flatMap(function(x){return eventOnDay(x,day)}).sort(function(a,b){return (a.time||'99').localeCompare(b.time||'99')})
}
function eventNext(x,day){
  if(!x.date||/^cancell?ed$/i.test(x.status||''))return null;
  var best=null,o=x.eventOptions||{};
  function consider(e){if(eventState(e,pd(day))==='cancelled'||e.date<=day)return;
    if(!best||tasksByDate(e,best)<0)best=e
  }
  Object.keys(o.exceptions||{}).forEach(function(origin){consider(eventOccurrence(x,origin))});
  if(!o.repeat){if(x.date>day)consider(eventOccurrence(x,x.date));return best}
  var from=x.date>day?x.date:eventShift(day,1);
  // Leap-day yearly events can be eight years apart through a century boundary.
  for(var i=0;i<3300;i++){
    var date=eventShift(from,i);
    if((o.until&&date>o.until)||(best&&date>best.date))break;
    if(eventStartsOn(x,date)){consider(eventOccurrence(x,date));if(best&&best.date<=date)break}
  }
  return best
}
function visibleMedicine(x){return x.status!=='archived'&&x.status!=='inactive'&&x.status!=='paused'}
/* To-do: fixed recurrence, independent occurrence logs and local checklists. */
var todoSearch='',todoFilter='',todoPriorityFilter='';
function todoDefaultCategories(){return ['Family','Finance','Fitness','Health','Home','Personal','Pets','Shopping','Work','Other']}
function todoCleanCategory(s){return String(s||'').trim().replace(/\s+/g,' ')}
function todoCategoryKey(s){return todoCleanCategory(s).normalize('NFKC').toLowerCase()}
function validTodoCategories(xs){
  if(xs===undefined)return true;
  if(!Array.isArray(xs)||xs.length>200)return false;
  var seen=new Set(todoDefaultCategories().map(todoCategoryKey));
  return xs.every(function(c){
    if(typeof c!=='string'||!c||c.length>80||todoCleanCategory(c)!==c||seen.has(todoCategoryKey(c)))return false;
    seen.add(todoCategoryKey(c));return true
  })
}
function todoPriorityChoices(){return [['','None'],['low','Low'],['medium','Medium'],['high','High']]}
function todoCategoryChoice(c){var key=todoCategoryKey(c);return key?'cat:'+key:''}
function todoCategoryLabel(c){var key=todoCategoryKey(c);return todoCategories().find(function(v){return todoCategoryKey(v)===key})||todoCleanCategory(c)}
function todoCategoryOptions(){return todoCategories().map(function(c){return [todoCategoryChoice(c),c]})}

function validTodoRecord(x){
  if(x.taskPriority!==undefined&&!['','low','medium','high'].includes(x.taskPriority))return false;
  if(x.taskCategory!==undefined&&typeof x.taskCategory!=='string')return false;
  if(x.completedOn!==undefined&&x.completedOn!==''&&!validDay(x.completedOn))return false;
  var r=x.taskRepeat;
  if(r!==undefined&&r!==null&&(!validObject(r)||!validDay(x.date)||!['days','weeks','months','years'].includes(r.unit)||!Number.isInteger(r.every)||r.every<1||r.every>365||typeof r.until!=='string'||(r.until&&(!validDay(r.until)||r.until<x.date))))return false;
  var steps=x.taskChecklist;
  if(steps!==undefined&&(!Array.isArray(steps)||steps.length>100||new Set(steps.map(function(s){return s&&s.id})).size!==steps.length||!steps.every(function(s){return validObject(s)&&safeId(s.id)&&typeof s.name==='string'})))return false;
  var logs=x.taskCompletions;
  if(logs!==undefined&&(!validObject(logs)||!Object.keys(logs).every(function(d){return validDay(d)&&(logs[d]===''||validDay(logs[d]))})))return false;
  var checks=x.taskChecks;
  return checks===undefined||(validObject(checks)&&Object.keys(checks).every(function(d){return (d==='single'||validDay(d))&&Array.isArray(checks[d])&&checks[d].every(safeId)}))
}
function todoDayNumber(d){return Math.round(Date.parse(d+'T00:00:00Z')/86400000)}
function todoDateAt(x,n){
  if(n<0||!x.taskRepeat)return '';
  var r=x.taskRepeat,s=x.date,dt;
  if(r.unit==='days'||r.unit==='weeks'){
    dt=new Date((todoDayNumber(s)+n*r.every*(r.unit==='weeks'?7:1))*86400000);
    if(!Number.isFinite(dt.getTime()))return '';
    var d=dt.toISOString().slice(0,10);return validDay(d)?d:''
  }
  var y=+s.slice(0,4),m=+s.slice(5,7)-1,day=+s.slice(8,10),index=y*12+m+n*r.every*(r.unit==='years'?12:1),yr=Math.floor(index/12),month=index%12+1;
  if(yr>9999)return '';
  var key=String(yr).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  return validDay(key)?key:''
}
function todoIndexOnOrAfter(x,day){
  if(day<=x.date)return 0;
  var r=x.taskRepeat;
  if(r.unit==='days'||r.unit==='weeks')return Math.ceil((todoDayNumber(day)-todoDayNumber(x.date))/(r.every*(r.unit==='weeks'?7:1)));
  var diff=(+day.slice(0,4)-+x.date.slice(0,4))*12+(+day.slice(5,7)-+x.date.slice(5,7));
  return Math.max(0,Math.floor(diff/(r.every*(r.unit==='years'?12:1))))
}
function todoIsOccurrence(x,d){
  if(!x.taskRepeat||!validDay(d)||d<x.date||(x.taskRepeat.until&&d>x.taskRepeat.until))return false;
  return todoDateAt(x,todoIndexOnOrAfter(x,d))===d
}
function todoLogged(x,d){return Object.prototype.hasOwnProperty.call(x.taskCompletions||{},d)}
function todoNext(x,from,limit,includeDone){
  if(!x.taskRepeat||!validDay(x.date))return '';
  var r=x.taskRepeat,until=r.until||'9999-12-31';
  if(limit&&limit<until)until=limit;
  if(from>until||x.date>until)return '';
  var n=todoIndexOnOrAfter(x,from),budget=(Object.keys(x.taskCompletions||{}).length+2)*16;
  for(var i=0;i<budget;i++,n++){
    var d=todoDateAt(x,n);
    if(!d)continue;
    if(d>until)return '';
    if(d>=from&&(includeDone||!todoLogged(x,d)))return d
  }
  return ''
}
function todoOccurrence(x,d,history){
  var recurring=history||!!x.taskRepeat;
  return {record:x,date:d||'',key:recurring?d:'',done:recurring?todoLogged(x,d):!!x.done,completedOn:recurring?(x.taskCompletions||{})[d]:x.completedOn}
}
function todoHomeEntries(day){
  return HS.lists['To-do'].map(function(x){
    if(!x.taskRepeat)return !x.date||x.date<=day?todoOccurrence(x,x.date):null;
    // One Home row per series. Prefer today's outstanding occurrence; otherwise
    // the oldest outstanding one. Completed series only appear for their due day.
    if(todoIsOccurrence(x,day)&&!todoLogged(x,day))return todoOccurrence(x,day);
    var next=todoNext(x,x.date,day,false);
    if(next)return todoOccurrence(x,next);
    return todoIsOccurrence(x,day)?todoOccurrence(x,day):null
  }).filter(Boolean).sort(function(a,b){return Number(a.done)-Number(b.done)||todoSort(a,b)})
}
function todoHomeRows(day){
  return todoHomeEntries(day).map(function(o){
    var x=o.record,time=o.date===day?f12(x.time):'';
    return '<div class="row"><button type="button" class="ck'+(o.done?' on':'')+'" data-a="gt" data-i="'+esc('To-do|'+x.id+(o.key?'|'+o.key:''))+'" aria-label="Toggle '+esc(x.name)+'" aria-pressed="'+o.done+'"></button><span>'+esc(x.name)+'</span>'+(time?'<em class="home-task-time">'+esc(time)+'</em>':'')+'</div>'
  }).join('')
}
function todoSort(a,b){
  var ranks={high:3,medium:2,low:1};
  return (a.date||'').localeCompare(b.date||'')||(ranks[b.record.taskPriority]||0)-(ranks[a.record.taskPriority]||0)||(a.record.time||'99').localeCompare(b.record.time||'99')
}
function todoGroups(day){
  var g={overdue:[],today:[],upcoming:[],undated:[],completed:[]};
  HS.lists['To-do'].forEach(function(x){
    if(x.taskRepeat){
      var past=todoNext(x,x.date,day,false);
      if(past&&past<day)g.overdue.push(todoOccurrence(x,past));
      if(todoIsOccurrence(x,day)&&!todoLogged(x,day))g.today.push(todoOccurrence(x,day));
      var tomorrow=dk(addD(pd(day),1)),future=todoNext(x,tomorrow,'',false);
      if(future)g.upcoming.push(todoOccurrence(x,future))
    }else{
      var o=todoOccurrence(x,x.date);
      g[o.done?'completed':!x.date?'undated':x.date<day?'overdue':x.date===day?'today':'upcoming'].push(o)
    }
    Object.keys(x.taskCompletions||{}).filter(function(d){return d<=day}).forEach(function(d){g.completed.push(todoOccurrence(x,d,true))})
  });
  Object.keys(g).forEach(function(k){g[k].sort(k==='completed'?function(a,b){return (b.completedOn||b.date||'').localeCompare(a.completedOn||a.date||'')}:todoSort)});
  return g
}
function todoDateLabel(d){return d?pd(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''}
function todoRepeatLabel(r){if(!r)return '';var unit=r.unit.slice(0,-1);return r.every===1?{days:'Daily',weeks:'Weekly',months:'Monthly',years:'Yearly'}[r.unit]:'Every '+r.every+' '+r.unit}
function todoKey(o){return 'To-do|'+o.record.id+(o.key?'|'+o.key:'')}
function todoChecklist(o){
  var steps=o.record.taskChecklist||[];if(!steps.length)return '';
  var checked=(o.record.taskChecks||{})[o.key||'single']||[];
  return '<details class="todo-checklist"'+(todoOpenChecklists.has(todoKey(o))?' open':'')+' data-todo-checklist="'+esc(todoKey(o))+'"><summary>Checklist · '+steps.filter(function(s){return checked.includes(s.id)}).length+'/'+steps.length+'</summary>'+steps.map(function(s){
    return '<label><input type="checkbox" data-todo-step="'+esc(todoKey(o)+'|'+s.id)+'"'+(checked.includes(s.id)?' checked':'')+'>'+esc(s.name)+'</label>'
  }).join('')+'</details>'
}
var todoOpenChecklists=new Set();
function todoRow(o,state){
  var x=o.record,key=esc(todoKey(o)),priority=x.taskPriority||'',label=esc(x.name),detail=[o.date?todoDateLabel(o.date):'',x.time?f12(x.time):'',todoRepeatLabel(x.taskRepeat),todoCategoryLabel(x.taskCategory)].filter(Boolean).join(' · ');
  return '<div class="gr todo-row" data-state="'+(o.done?'completed':state==='upcoming'?'upcoming':'open')+'"><button type="button" class="gk'+(o.done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="Toggle '+label+'" aria-pressed="'+o.done+'">'+(o.done?checkedCircle():'')+'</button><div class="hm"><b>'+label+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(priority?'<span class="todo-priority" data-priority="'+priority+'">'+esc(priority[0].toUpperCase()+priority.slice(1))+' priority</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+(o.done?'<span>'+(o.completedOn?'Completed '+esc(todoDateLabel(o.completedOn)):'Completion date not recorded')+'</span>':'')+todoChecklist(o)+'</div>'+
    (o.done?'<button type="button" class="un list-undo" data-a="gt" data-i="'+key+'" aria-label="Undo '+label+'">Undo</button>':'')+'<button type="button" class="hv" data-a="ge" data-i="'+esc('To-do|'+x.id)+'" aria-label="'+(x.taskRepeat?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" style="'+(dar===x.id?'color:#a33;font-size:14px':'')+'" data-a="gd" data-i="'+esc('To-do|'+x.id)+'" aria-label="'+(x.taskRepeat?'Delete series':'Delete')+'">'+(dar===x.id?(x.taskRepeat?'Delete series':'Confirm'):'×')+'</button></div>'
}
function todoMatches(o){
  var x=o.record,q=todoSearch.trim().toLowerCase();
  return (!todoFilter||(todoFilter==='none'?!todoCategoryChoice(x.taskCategory):todoCategoryChoice(x.taskCategory)===todoFilter))&&(!todoPriorityFilter||(x.taskPriority||'none')===todoPriorityFilter)&&(!q||[x.name,x.body,x.taskCategory].concat((x.taskChecklist||[]).map(function(s){return s.name})).some(function(s){return String(s||'').toLowerCase().includes(q)}))
}
function todoGroupHTML(g){
  var day=dk(sel);
  return [['overdue','Overdue','No overdue tasks.'],['today',day===dk(new Date())?'Today':'Selected day','Nothing due.'],['upcoming','Upcoming','No upcoming tasks.'],['undated','No date','No undated tasks.'],['completed','Completed','Nothing completed yet.']].map(function(z){
    var a=g[z[0]].filter(todoMatches);return '<section class="list-group" aria-label="'+z[1]+'" data-group="'+z[0]+'"><h2 class="hs'+(z[0]==='completed'?' s':'')+'">'+z[1]+'</h2>'+(a.length?a.map(function(o){return todoRow(o,z[0])}).join(''):'<p class="empty">'+z[2]+'</p>')+'</section>'
  }).join('')
}
function todoCategories(){
  var seen=new Set(),categories=[];
  todoDefaultCategories().concat(HS.taskCategories||[],HS.lists['To-do'].map(function(x){return x.taskCategory||''})).forEach(function(c){
    c=todoCleanCategory(c);var key=todoCategoryKey(c);
    if(c&&!seen.has(key)){seen.add(key);categories.push(c)}
  });
  return categories.sort(function(a,b){return a.localeCompare(b)})
}
function todoView(){
  var day=dk(sel),g=todoGroups(day),rows=todoHomeEntries(day);
  var choices=todoCategoryOptions();
  if(todoFilter&&todoFilter!=='none'&&!choices.some(function(c){return c[0]===todoFilter}))todoFilter='';
  return listSectionStart('To-do','todo-page')+sectionHeader(sectionTitle('To-do'),'Your tasks',sectionProgress('Done',rows.filter(function(o){return o.done}).length,rows.length))+dpanel()+
    '<div class="sr todo-filters"><input type="search" id="todo-search" aria-label="Search tasks" placeholder="Search tasks" value="'+esc(todoSearch)+'">'+
    todoSelect('todo-filter',[['','All categories'],['none','No category']].concat(choices),todoFilter,'Filter category')+
    todoSelect('todo-priority-filter',[['','All priorities'],['none','No priority']].concat(todoPriorityChoices().slice(1)),todoPriorityFilter,'Filter priority')+
    '</div><div class="list-groups" id="todo-groups">'+todoGroupHTML(g)+'</div><button class="add list-open" type="button" data-a="gnew" data-i="To-do">+ Add task</button></div>'
}
function todoSelect(id,choices,value,label){return '<select id="'+id+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+choices.map(function(c){return '<option value="'+esc(c[0])+'"'+(c[0]===value?' selected':'')+'>'+esc(c[1])+'</option>'}).join('')+'</select>'}
function todoEditor(){
  var old=editListId?HS.lists['To-do'].find(function(x){return x.id===editListId}):null,x=old||{},r=x.taskRepeat;
  var title=listEditorTitle('To-do');
  return listSectionStart('To-do','list-editor todo-editor')+'<header class="wt"><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>To-do</p></header><form id="list-editor-form" aria-labelledby="list-editor-title"><div class="wc">'+
    '<label for="gn">Name</label><input id="gn" maxlength="80" required placeholder="Name" value="'+esc(x.name||'')+'"><label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(old?x.date||'':dk(sel))+'"><label for="gt">Time</label><input id="gt" type="time" value="'+esc(x.time||'')+'">'+
    '<label for="todo-priority">Priority</label>'+todoSelect('todo-priority',todoPriorityChoices(),x.taskPriority||'')+
    '<label for="todo-category">Category</label>'+todoSelect('todo-category',[['','No category']].concat(todoCategoryOptions(),[['new','+ New category']]),todoCategoryChoice(x.taskCategory))+
    '<div id="todo-new-category-fields" hidden><label for="todo-new-category">New category name</label><input id="todo-new-category" maxlength="80" placeholder="Category name" disabled><p class="hp">Existing category names are reused automatically.</p></div>'+
    '<label for="todo-repeat">Repeat</label>'+todoSelect('todo-repeat',[['','Never'],['days','Days'],['weeks','Weeks'],['months','Months'],['years','Years']],r?r.unit:'')+
    '<div id="todo-repeat-fields"'+(r?'':' hidden')+'><label for="todo-every">Repeat every</label><input id="todo-every" type="number" min="1" max="365" step="1" value="'+(r?r.every:1)+'"'+(r?'':' disabled')+'><label for="todo-until">Repeat until</label><input id="todo-until" type="date" value="'+esc(r?r.until:'')+'"'+(r?'':' disabled')+'><p class="hp">Fixed schedule from the task date. Monthly and yearly repeats skip dates that do not exist. Leave the end date blank to repeat indefinitely.</p></div>'+
    '<label for="gb">Details</label><textarea id="gb" rows="2">'+esc(x.body||'')+'</textarea><label for="todo-steps">Checklist</label><textarea id="todo-steps" rows="3" placeholder="One step per line">'+esc((x.taskChecklist||[]).map(function(s){return s.name}).join('\n'))+'</textarea></div>'+
    '<p id="list-editor-error" role="alert" class="ms" hidden></p><div class="list-editor-actions"><button type="button" class="bk" data-a="gx">‹ Back</button><button type="submit" class="add" data-a="ga" data-i="To-do">'+(old?'Save changes':'Save task')+'</button></div></form></div>'
}
function todoSave(){
  var L=HS.lists['To-do'],old=editListId?L.find(function(x){return x.id===editListId}):null;
  function val(id){return document.getElementById(id).value}
  var n=val('gn').trim(),date=val('gdte'),time=val('gt'),unit=val('todo-repeat'),every=Number(val('todo-every')),until=val('todo-until');
  if(!n){listEditorError('Enter a name.');return}
  if((time||unit)&&!validDay(date)){listEditorError('Choose a date if you set a time or repeat for this task.');return}
  if(unit&&(!Number.isInteger(every)||every<1||every>365)){listEditorError('Choose a repeat interval from 1 to 365.');return}
  if(unit&&until&&(!validDay(until)||until<date)){listEditorError('Choose a repeat end date on or after the task date.');return}
  var names=val('todo-steps').split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean);
  if(names.length>100){listEditorError('Use up to 100 checklist steps.');return}
  var category=val('todo-category'),newCategory=null,chosen='';
  if(category==='new'){
    chosen=todoCleanCategory(val('todo-new-category'));
    if(!chosen||chosen.length>80){listEditorError('Enter a category name.');return}
    var canonical=todoCategories().find(function(c){return todoCategoryKey(c)===todoCategoryKey(chosen)});
    if(canonical)chosen=canonical;
    else{
      newCategory=(HS.taskCategories||[]).concat(chosen);
      if(!validTodoCategories(newCategory)){listEditorError('Choose an existing category or enter a unique new category.');return}
    }
  }else if(category){
    chosen=todoCategories().find(function(c){return todoCategoryChoice(c)===category});
    if(!chosen){listEditorError('Choose a valid category.');return}
  }
  var previous=(old&&old.taskChecklist||[]).slice(),steps=names.map(function(name){var i=previous.findIndex(function(s){return s.name===name});return i>=0?previous.splice(i,1)[0]:{id:uid(),name:name}});
  var item=Object.assign({},old||{id:uid(),done:false},{name:n,date:date,time:time,body:val('gb').trim(),taskPriority:val('todo-priority'),taskCategory:chosen,taskRepeat:unit?{unit:unit,every:every,until:until}:null,taskChecklist:steps});
  // When changing a one-off completed task into a series, keep its completion
  // linked to its original scheduled day, rather than completing all repeats.
  if(unit&&old&&!old.taskRepeat&&old.done){
    var oldDay=old.date||old.completedOn||date;
    item.taskCompletions=Object.assign({},old.taskCompletions||{});
    item.taskCompletions[oldDay]=old.completedOn||'';
    item.done=false;delete item.completedOn
  }
  if(unit&&old&&!old.taskRepeat&&old.taskChecks?.single){
    var checkedDay=old.date||date;
    item.taskChecks=Object.assign({},old.taskChecks);
    item.taskChecks[checkedDay]=Array.from(new Set((item.taskChecks[checkedDay]||[]).concat(old.taskChecks.single)))
  }
  if(!unit&&old&&old.taskRepeat){item.done=false;delete item.completedOn}
  if(!validTodoRecord(item)){listEditorError('Check the task details.');return}
  if(newCategory)HS.taskCategories=newCategory;
  HS.lists['To-do']=old?L.map(function(x){return x.id===old.id?item:x}):L.concat(item);
  if(!hsave()){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;renderAtTop();focusSectionAdd()
}
function todoToggle(x,d){
  if(!x)return;
  if(d){
    if(!todoIsOccurrence(x,d)&&!todoLogged(x,d))return;
    x.taskCompletions=x.taskCompletions||{};
    if(todoLogged(x,d))delete x.taskCompletions[d];else x.taskCompletions[d]=dk(new Date())
  }else if(!x.taskRepeat){
    x.done=!x.done;
    if(x.done)x.completedOn=dk(new Date());else delete x.completedOn
  }else return;
  hsave();render()
}
document.addEventListener('input',function(e){
  if(e.target.id==='todo-search'){todoSearch=e.target.value;document.getElementById('todo-groups').innerHTML=todoGroupHTML(todoGroups(dk(sel)))}
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='todo-filter'||t.id==='todo-priority-filter'){
    if(t.id==='todo-filter')todoFilter=t.value;else todoPriorityFilter=t.value;
    document.getElementById('todo-groups').innerHTML=todoGroupHTML(todoGroups(dk(sel)));return
  }
  if(t.id==='todo-category'){
    var fields=document.getElementById('todo-new-category-fields'),input=document.getElementById('todo-new-category');
    fields.hidden=t.value!=='new';input.disabled=fields.hidden;return
  }
  if(t.id==='todo-repeat'){var f=document.getElementById('todo-repeat-fields');f.hidden=!t.value;document.getElementById('todo-every').disabled=!t.value;document.getElementById('todo-until').disabled=!t.value;return}
  if(!t.dataset.todoStep)return;
  var p=t.dataset.todoStep.split('|'),x=HS.lists['To-do'].find(function(v){return v.id===p[1]});
  if(!x)return;
  var step=p.pop(),d=p[2]||'single',old=x.taskChecks;
  if(!(x.taskChecklist||[]).some(function(s){return s.id===step})||(d!=='single'&&!todoIsOccurrence(x,d)&&!todoLogged(x,d)))return;
  var checks=(old&&old[d]||[]).filter(function(id){return id!==step});
  if(t.checked)checks.push(step);
  x.taskChecks=Object.assign({},old||{});x.taskChecks[d]=checks;
  hsave();render()
});
document.addEventListener('toggle',function(e){
  var t=e.target;if(!t.dataset||!t.dataset.todoChecklist)return;
  if(t.open)todoOpenChecklists.add(t.dataset.todoChecklist);else todoOpenChecklists.delete(t.dataset.todoChecklist)
},true);

function tasksByDate(a,b){
  return (a.date||'').localeCompare(b.date||'')||(a.time||'99').localeCompare(b.time||'99')
}
function lsD(k){
  var L=HS.lists[k],ds=dk(sel);
  if(k==='To-do')return todoHomeEntries(ds).map(function(o){return [o.record.name,o.done?1:0]});
  if(k==='Groceries')return L.filter(function(x){return !x.done}).map(function(x){return x.name});
  if(k==='Notes')return noteHomeNames();
  if(k==='Medicine')return medEntries(ds).map(function(x){return [x.name,x.done?1:0]});
  if(k==='Events'){
    var now=new Date();
    return eventRecords(ds).map(function(x){return [x.name,x.time?Number(x.time.slice(0,2))+Number(x.time.slice(3,5))/60:null,eventState(x,now)]})
  }
  return L.filter(function(x){return !x.date||x.date<=ds}).sort(tasksByDate).map(function(x){return [x.name,x.done?1:0]})
}
function real(k){return k==='Habits'?HS.habits.length>0:!!(HS.lists[k]&&HS.lists[k].length)}
var EVENT_CLOCK='<svg class="event-clock" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
/* Groceries: locally stored shopping records and repeat-purchase history. */
var purchaseQuery='',purchaseFilter='',purchaseMessage='';
function purchaseNormal(x){return String(x||'').trim().replace(/\s+/g,' ').toLocaleLowerCase()}
function validPurchaseRecord(x){
  return (x.purchaseType===undefined||typeof x.purchaseType==='string')&&
    (x.purchaseStore===undefined||typeof x.purchaseStore==='string'&&x.purchaseStore.length<=120)&&
    (x.purchasedAt===undefined||typeof x.purchasedAt==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(x.purchasedAt)&&!isNaN(Date.parse(x.purchasedAt)))
}
function validPurchaseTypes(xs){
  if(xs===undefined)return true;
  if(!Array.isArray(xs)||xs.length>100)return false;
  var seen=new Set(PURCHASE_TYPES.map(purchaseNormal));
  return xs.every(function(x){
    if(typeof x!=='string'||x!==x.trim()||!x||x.length>60||seen.has(purchaseNormal(x)))return false;
    seen.add(purchaseNormal(x));return true
  })
}
function purchaseDuplicate(name,exclude){return HS.lists.Groceries.some(function(x){return !x.done&&x.id!==exclude&&purchaseNormal(x.name)===purchaseNormal(name)})}
function purchaseHistory(){
  return HS.lists.Groceries.filter(function(x){return !!x.done}).slice().sort(function(a,b){
    return String(b.purchasedAt||'').localeCompare(String(a.purchasedAt||''))||HS.lists.Groceries.indexOf(b)-HS.lists.Groceries.indexOf(a)
  })
}
function purchaseMatching(x,q,type){
  return (!type||purchaseType(x)===type)&&(!q||purchaseNormal([x.name,x.quantity,x.purchaseStore,x.body,purchaseType(x)].filter(Boolean).join(' ')).includes(purchaseNormal(q)))
}
function purchaseSuggestions(query,quantity){
  query=purchaseParseLine(query,quantity).name;
  var seen=new Set();
  return purchaseHistory().filter(function(x){
    var key=purchaseNormal(x.name);
    if(seen.has(key)||purchaseDuplicate(x.name)||!purchaseMatching(x,query,purchaseFilter))return false;
    seen.add(key);return true
  }).slice(0,6)
}
function purchaseSuggestionHtml(query,quantity){
  var items=purchaseSuggestions(query,quantity);
  return items.length?'<span class="purchase-caption">Buy again</span>'+items.map(function(x){return '<button type="button" class="purchase-suggestion" data-purchase-action="again" data-id="'+esc(x.id)+'">'+esc(x.name)+'</button>'}).join(''):''
}
function purchaseTypeOptions(value,all){return (all?'<option value="">All types</option>':'')+purchaseTypes().map(function(t){
  return '<option value="'+esc(t)+'"'+(t===value?' selected':'')+'>'+esc(t)+'</option>'
}).join('')}
function purchaseRow(x,state){
  var done=state==='completed',key=esc('Groceries|'+x.id),label=esc(x.name);
  var detail=[done?purchaseType(x):'',x.quantity,x.purchaseStore,done&&x.purchasedAt?new Date(x.purchasedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''].filter(Boolean).join(' · ');
  return '<div class="gr" data-state="'+state+'"><button type="button" class="gk'+(done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="Toggle '+label+'" aria-pressed="'+done+'">'+(done?checkedCircle():'')+'</button>'+
    '<div class="hm"><b>'+label+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+'</div>'+
    (done?'<button type="button" class="un list-undo" data-a="gt" data-i="'+key+'" aria-label="Undo '+label+'">Undo</button><button type="button" class="purchase-again" data-purchase-action="again" data-id="'+esc(x.id)+'" aria-label="Buy '+label+' again">Buy again</button>':'')+
    '<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="Edit">✎</button><button type="button" class="hv" data-a="gd" data-i="'+key+'" aria-label="Delete">'+(dar===x.id?'Confirm':'×')+'</button></div>'
}
function purchaseGroup(type,state,items,empty){return '<section class="list-group" aria-label="'+esc(type)+'" data-group="'+state+'"><h2 class="hs'+(state==='completed'?' s':'')+'">'+esc(type)+'</h2>'+(items.length?items.map(function(x){return purchaseRow(x,state)}).join(''):'<p class="empty">'+esc(empty)+'</p>')+'</section>'}
function purchaseGroupHtml(){
  var list=HS.lists.Groceries.filter(function(x){return purchaseMatching(x,purchaseQuery,purchaseFilter)}),open=list.filter(function(x){return !x.done});
  var groups=purchaseTypes().map(function(t){var items=open.filter(function(x){return purchaseType(x)===t});return items.length?purchaseGroup(t,'open',items,''):''}).join('');
  return (groups||purchaseGroup('To buy','open',[],'Nothing pending.'))+purchaseGroup('Completed','completed',purchaseHistory().filter(function(x){return purchaseMatching(x,purchaseQuery,purchaseFilter)}),'Nothing completed yet.')
}
function groceriesView(){
  if(purchaseFilter&&!purchaseTypes().includes(purchaseFilter))purchaseFilter='';
  return listSectionStart('Groceries')+sectionHeader(sectionTitle('Groceries'),'Your shopping list',listSectionProgress('Groceries',HS.lists.Groceries,new Date()))+
    '<div class="wc purchase-tools"><div class="purchase-search-row"><input id="purchase-search" type="search" aria-label="Search purchases" placeholder="Search purchases" value="'+esc(purchaseQuery)+'"></div><form id="purchase-quick-form" class="purchase-inline"><input id="purchase-quick" aria-label="Quick add item" placeholder="Quick add item" maxlength="120" required><input id="purchase-qty" aria-label="Quick add quantity" placeholder="Qty" maxlength="60"><button class="purchase-button" type="submit">Add</button></form>'+
    '<p class="hp purchase-quantity-hint">Enter a quantity or type e.g. 4 socks, 2 kg apples.</p><div id="purchase-suggestions">'+purchaseSuggestionHtml('')+'</div>'+
    '<details><summary>Add several items</summary><form id="purchase-batch-form"><label for="purchase-batch">One item per line</label><textarea id="purchase-batch" rows="3" required placeholder="2 milk&#10;1 bread&#10;4 socks"></textarea><button class="purchase-button" type="submit">Add items</button></form></details>'+
    '<div class="purchase-inline purchase-filters"><label for="purchase-filter">Purchase type · Filter / Quick Add</label><select id="purchase-filter" aria-label="Filter purchase type">'+purchaseTypeOptions(purchaseFilter,true)+'</select></div>'+
    '<p id="purchase-message" class="purchase-message" role="status">'+esc(purchaseMessage)+'</p></div>'+
    '<div id="purchase-groups" class="list-groups">'+purchaseGroupHtml()+'</div><button class="add list-open" type="button" data-a="gnew" data-i="Groceries">+ Add item</button></div>'
}
function purchaseToggle(id){
  var record=HS.lists.Groceries.find(function(x){return x.id===id});
  if(!record)return;
  record.done=!record.done;
  if(record.done)record.purchasedAt=new Date().toISOString();else delete record.purchasedAt;
  hsave();render()
}
function purchaseFlash(message){purchaseMessage=message;render()}
function purchaseCopy(name,prior){
  return {id:uid(),name:name,done:false,purchaseType:prior?purchaseType(prior):(purchaseFilter||PURCHASE_TYPES[0]),quantity:prior?.quantity||'',purchaseStore:prior?.purchaseStore||'',body:prior?.body||''}
}
// Quick and batch input use the same quantity parser. An explicit Qty field
// overrides parsing, allowing product names that themselves begin with a number.
function purchaseParseLine(raw,explicit){
  var name=String(raw||'').trim(),quantity=String(explicit||'').trim();
  if(quantity)return {name:name,quantity:quantity};
  var amount='(?:[0-9]+(?:[.,][0-9]+)?|[0-9]+/[0-9]+)';
  var lead=new RegExp('^('+amount+')(?:\\s*[x×]\\s+|\\s+)(.+)$','i').exec(name);
  if(lead){
    quantity=lead[1];name=lead[2].trim();
    var unit=/^(kg|g|mg|l|ml|lb|lbs|oz|packs?|box(?:es)?|bags?|bottles?|pairs?|pcs|pieces?|dozen|rolls?|cans?|jars?|litres?|liters?)\s+(?:of\s+)?(.+)$/i.exec(name);
    if(unit){quantity+=' '+unit[1];name=unit[2].trim()}
  }else{
    var tail=new RegExp('^(.+?)\\s+[x×]\\s*('+amount+')$','i').exec(name);
    if(tail){name=tail[1].trim();quantity=tail[2]}
  }
  return {name:name,quantity:quantity}
}
function purchaseAddNames(names,explicitQuantity){
  var added=0,duplicates=0,invalid=0,history=purchaseHistory();
  names.forEach(function(raw){
    var parsed=purchaseParseLine(raw,explicitQuantity),name=parsed.name;if(!name)return;
    if(name.length>80||parsed.quantity.length>60){invalid++;return}
    if(purchaseDuplicate(name)){duplicates++;return}
    var prior=history.find(function(x){return purchaseNormal(x.name)===purchaseNormal(name)&&(!purchaseFilter||purchaseType(x)===purchaseFilter)});
    var record=purchaseCopy(name,prior);record.quantity=parsed.quantity||record.quantity||'1';
    HS.lists.Groceries.push(record);added++
  });
  if(added&&!hsave()){purchaseFlash(storageIssue);return}
  purchaseFlash([added?added+' item'+(added===1?'':'s')+' added.':'',duplicates?duplicates+' already on your shopping list.':'',invalid?invalid+' name or quantity too long.':''].filter(Boolean).join(' ')||'Enter an item.')
}
document.addEventListener('input',function(e){
  if(view!=='Groceries'||listEditorOpen)return;
  if(e.target.id==='purchase-search'){purchaseQuery=e.target.value;document.getElementById('purchase-groups').innerHTML=purchaseGroupHtml()}
  if(['purchase-quick','purchase-qty'].includes(e.target.id))document.getElementById('purchase-suggestions').innerHTML=purchaseSuggestionHtml(document.getElementById('purchase-quick').value,document.getElementById('purchase-qty').value)
});
document.addEventListener('change',function(e){
  if(e.target.id==='purchase-filter'){
    purchaseFilter=e.target.value;document.getElementById('purchase-groups').innerHTML=purchaseGroupHtml();
    document.getElementById('purchase-suggestions').innerHTML=purchaseSuggestionHtml(document.getElementById('purchase-quick').value,document.getElementById('purchase-qty').value)
  }
});
document.addEventListener('submit',function(e){
  if(view!=='Groceries'||listEditorOpen||!['purchase-quick-form','purchase-batch-form'].includes(e.target.id))return;
  e.preventDefault();
  var field=document.getElementById(e.target.id==='purchase-quick-form'?'purchase-quick':'purchase-batch');
  purchaseAddNames(e.target.id==='purchase-quick-form'?[field.value]:field.value.split(/\r?\n/),e.target.id==='purchase-quick-form'?document.getElementById('purchase-qty').value:'')
});
document.addEventListener('click',function(e){
  var button=e.target.closest('[data-purchase-action]');
  if(!button||view!=='Groceries'||listEditorOpen)return;
  var action=button.dataset.purchaseAction;
  if(action==='again'){
    var x=HS.lists.Groceries.find(function(x){return x.id===button.dataset.id&&x.done});if(!x)return;
    if(purchaseDuplicate(x.name)){purchaseFlash(x.name+' is already on your shopping list.');return}
    var record=purchaseCopy(x.name,x);
    if(button.classList.contains('purchase-suggestion')){
      var parsed=purchaseParseLine(document.getElementById('purchase-quick').value,document.getElementById('purchase-qty').value);
      if(parsed.quantity)record.quantity=parsed.quantity
    }
    HS.lists.Groceries.push(record);purchaseFlash(hsave()?x.name+' added.':storageIssue);return
  }

});
var eventSearch='',eventCategory='',eventEditOrigin=null;
function eventGroupRow(x,state){
  var series=!!x.eventOptions?.repeat,key=esc('Events|'+x.id),origin=esc(x._eventOriginal||x.date||''),time=x.time?f12(x.time):'All day';
  if(x.eventOptions?.end)time+=' – '+f12(x.eventOptions.end);
  var date=!x.date?'No date':(x.date!==dk(sel)||eventDuration(x)>0?pd(x.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'');
  if(eventDuration(x)>0)date+=' – '+pd(eventEndDate(x)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  var detail=[date,time,x.eventOptions?.category,x.eventOptions?.location,eventRepeatLabel(x.eventOptions?.repeat)].filter(Boolean).join(' · ');
  return '<div class="gr event-row" data-state="'+state+'">'+(state==='completed'?'<span class="passed-mark">'+checkedCircle()+'</span>':EVENT_CLOCK)+
    '<div class="hm"><b>'+esc(x.name)+'</b><span>'+esc(detail)+'</span>'+(x.body?'<span>'+esc(x.body)+'</span>':'')+
    (series?'<div class="event-occurrence-actions"><button type="button" data-event-action="edit" data-event-id="'+esc(x.id)+'" data-event-origin="'+origin+'">Edit occurrence</button>'+(state!=='cancelled'?'<button type="button" data-event-action="cancel" data-event-id="'+esc(x.id)+'" data-event-origin="'+origin+'">Cancel occurrence</button>':'')+'</div>':'')+'</div>'+
    calItemControl('Events',x.id)+'<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="'+(series?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" data-a="gd" data-i="'+key+'" aria-label="'+(series?'Delete series':'Delete')+'">'+(dar===x.id?'Confirm':'×')+'</button></div>'
}
function eventCategoryOptions(value,all){
  return '<option value="">'+(all?'All categories':'Uncategorised')+'</option>'+eventCategories().map(function(c){return '<option'+(c===value?' selected':'')+'>'+esc(c)+'</option>'}).join('')+(all?'<option value="uncategorised"'+(value==='uncategorised'?' selected':'')+'>Uncategorised</option>':'')
}
function eventGroups(ds,now){
  function matches(x){var term=eventSearch.trim().toLowerCase(),cat=x.eventOptions?.category||'uncategorised';return (!eventCategory||cat===eventCategory)&&(!term||[x.name,x.body,x.eventOptions?.location].join(' ').toLowerCase().includes(term))}
  var records=eventRecords(ds).filter(matches),open=[],completed=[],cancelled=[];
  records.forEach(function(x){({open:open,completed:completed,cancelled:cancelled})[eventState(x,now)].push(x)});
  var upcoming=HS.lists.Events.map(function(x){return eventNext(x,ds)}).filter(function(x){return x&&matches(x)}).sort(tasksByDate);
  return listGroup('Events',ds===dk(now)?'Upcoming today':'Scheduled','open',open,'No upcoming events for this day.')+listGroup('Events','Completed','completed',completed,'Nothing completed yet.')+
    (cancelled.length?listGroup('Events','Cancelled','cancelled',cancelled,''):'')+listGroup('Events','Upcoming','upcoming',upcoming,'No future events.')
}
function eventGroupView(){
  var ds=dk(sel),now=new Date();
  return listSectionStart('Events')+sectionHeader(sectionTitle('Events'),'Events for this day',listSectionProgress('Events',eventRecords(ds),now))+dpanel()+
    (eventCalendarMessage?'<p class="ms" role="status">'+esc(eventCalendarMessage)+'</p>':'')+calPanel('Events')+
    '<div class="event-filters"><input type="search" id="event-search" aria-label="Search events" placeholder="Search events" value="'+esc(eventSearch)+'"><select aria-label="Filter event category" id="event-category-filter">'+eventCategoryOptions(eventCategory,true)+'</select></div>'+
    '<div class="list-groups" id="event-groups">'+eventGroups(ds,now)+'</div><button class="add list-open" type="button" data-a="gnew" data-i="Events">+ Add event</button></div>'
}
function eventUpdateGroups(){var element=document.getElementById('event-groups');if(element)element.innerHTML=eventGroups(dk(sel),new Date())}
document.addEventListener('input',function(e){if(e.target.id==='event-search'){eventSearch=e.target.value;eventUpdateGroups()}});
document.addEventListener('change',function(e){if(e.target.id==='event-category-filter'){eventCategory=e.target.value;eventUpdateGroups()}});
document.addEventListener('click',function(e){
  var btn=e.target.closest?.('[data-event-action]');if(!btn||view!=='Events'||listEditorOpen)return;
  var id=btn.dataset.eventId,origin=btn.dataset.eventOrigin,x=HS.lists.Events.find(function(r){return r.id===id});
  if(!x?.eventOptions?.repeat||!validDay(origin))return;
  if(btn.dataset.eventAction==='edit'){eventEditOrigin=origin;editListId=id;listEditorOpen=true;dar=null;renderAtTop();focusListScreen('list-editor-title');return}
  if(btn.dataset.eventAction==='cancel'){
    var old=JSON.parse(JSON.stringify(x)),item=JSON.parse(JSON.stringify(x));
    item.eventOptions.exceptions=Object.assign({},item.eventOptions.exceptions,{[origin]:{cancelled:true}});
    if(!validEventOptions(item)){eventCalendarMessage='Too many individual occurrence changes.';render();return}
    if(!confirm('Cancel only this occurrence? Other dates stay scheduled.'+(calFind('Events',id)?' Your Apple Calendar copy must be replaced separately.':'')))return;
    var job;try{job=calStage('Events',old,item,false)}catch(err){eventCalendarMessage=err.message;render();return}
    HS.lists.Events=HS.lists.Events.map(function(r){return r.id===id?item:r});if(hsave()){render();if(job)calAdvance(job)}
  }
});
function groupRow(k,x,state){
  if(k==='Events')return eventGroupRow(x,state);
  if(k==='Medicine'&&state==='another-day'&&x.nextDay)return '<div class="gr" data-state="another-day"><div class="hm"><b>'+esc(x.name)+'</b><span>'+esc([x.dose,x.medLabel].filter(Boolean).join(' · '))+'</span></div><button type="button" class="hv med-next-day" data-med-action="view-day" data-med-day="'+esc(x.nextDay)+'" aria-label="View next scheduled day for '+esc(x.name)+'">›</button></div>';
  var hasSlot=x.medSlot!==undefined,locked=hasSlot&&dk(sel)>dk(new Date());
  var done=state==='completed'||(state==='upcoming'&&!!x.done),toggle=k!=='Events'&&state!=='inactive'&&state!=='another-day'&&(state!=='not-taken'||(k==='Medicine'&&hasSlot)),
    key=esc(k+'|'+x.id),toggleKey=key+(hasSlot?'|'+x.medSlot:''),label=esc(x.name+(hasSlot?' '+x.medLabel:''));
  var indicator=toggle?'<button type="button" class="gk'+(done?' on':'')+'" data-a="gt" data-i="'+toggleKey+'" aria-label="'+(k==='Medicine'&&hasSlot?'Log ':'Toggle ')+label+'" aria-pressed="'+done+'"'+(locked?' disabled':'')+'>'+(done?checkedCircle():'')+'</button>':k==='Events'?(done?'<span class="passed-mark">'+checkedCircle()+'</span>':EVENT_CLOCK):'';
  var date=k==='To-do'&&x.date&&x.date!==dk(sel)?pd(x.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
  var series=k==='Events'&&!!x.eventOptions?.repeat;
  var time=x.time?f12(x.time):k==='Events'&&x.date?'All day':'';
  if(k==='Events'&&x.time&&x.eventOptions?.end)time+=' – '+f12(x.eventOptions.end);
  var detail=[date,time,k==='Events'?x.eventOptions?.location:'',series?eventRepeatLabel(x.eventOptions.repeat):'',k==='Medicine'?[x.dose,x.frequency].filter(Boolean).join(' · '):'',x.medLabel,x.medActual?'Taken '+f12(x.medActual):'',x.medStatus==='skipped'?'Skipped':x.medStatus==='missed'?'Missed':'',x.quantity,k==='Groceries'&&state==='completed'?purchaseType(x):''].filter(Boolean).join(' · ');
  return '<div class="gr" data-state="'+state+'">'+indicator+
    '<div class="hm"><b>'+esc(x.name)+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+'</div>'+
    (toggle&&done&&!locked&&!(k==='Medicine'&&hasSlot)?'<button type="button" class="un list-undo" data-a="gt" data-i="'+toggleKey+'" aria-label="Undo '+label+'">Undo</button>':'')+
    (!hasSlot||x.medEditable?(calSection(k)?calItemControl(k,x.id):'')+'<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="'+(series?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" style="'+(dar===x.id?'color:#a33;font-size:14px':'')+'" data-a="gd" data-i="'+key+'" aria-label="'+(series?'Delete series':'Delete')+'">'+(dar===x.id?(series?'Delete series':'Confirm'):'×')+'</button>':'')+'</div>'
}
function listGroup(k,label,state,items,empty){
  return '<section class="list-group" aria-label="'+esc(label)+'" data-group="'+state+'"><h2 class="hs'+(state==='completed'?' s':'')+'">'+esc(label)+'</h2>'+
    (items.length?items.map(function(x){return groupRow(k,x,state)}).join(''):'<p class="empty">'+esc(empty)+'</p>')+'</section>'
}
function gv(k){
  if(k==='To-do')return todoView();
  if(k==='Notes')return noteView();
  if(k==='Groceries')return groceriesView();
  if(k==='Events')return eventGroupView();
  var L=HS.lists[k],ds=dk(sel),now=new Date(),isToday=ds===dk(now),f=L;
  var subtitle={'To-do':'Tasks due by this day',Events:'Events for this day',Medicine:'Your medicine list',Groceries:'Your shopping list',Notes:'Your notes'}[k];
  var heading={'To-do':isToday?'Tasks due by today':'Tasks due by this day',Events:isToday?'Upcoming today':'Scheduled',Medicine:isToday?'To take':ds<dk(now)?'Not logged':'Scheduled',Groceries:'To buy',Notes:'Active notes'}[k];
  var open=[],completed=[],later=[],other=[],notTaken=[];
  if(k==='To-do'){
    later=L.filter(function(x){return x.date&&x.date>ds}).sort(tasksByDate);
    f=L.filter(function(x){return !x.date||x.date<=ds}).sort(tasksByDate)
  }else if(k==='Events')f=eventRecords(ds);
  if(k==='Medicine')f=medEntries(ds).concat(L.filter(function(x){return !visibleMedicine(x)}));
  f.forEach(function(x){
    var state=k==='Events'?eventState(x,now):k==='Medicine'&&!visibleMedicine(x)?'inactive':x.done?'completed':'open';
    if(state==='completed')completed.push(x);
    else if(state==='inactive'||state==='cancelled')other.push(x);
    else if(k==='Medicine'&&['skipped','missed'].includes(x.medStatus))notTaken.push(x);
    else open.push(x)
  });
  var openGroups=k==='Groceries'?PURCHASE_TYPES.map(function(type){
    var items=open.filter(function(x){return purchaseType(x)===type});
    return items.length?listGroup(k,type,'open',items,''):''
  }).join(''):listGroup(k,heading,'open',open,k==='Events'?'No upcoming events for this day.':'Nothing pending.');
  if(!openGroups)openGroups=listGroup(k,heading,'open',[],'Nothing pending.');
  var groups=openGroups+listGroup(k,'Completed','completed',completed,'Nothing completed yet.');
  if(k==='Medicine'){if(notTaken.length)groups+=listGroup(k,'Skipped / Missed','not-taken',notTaken,'');groups+=medPRNSection(ds)}
  if(k==='Medicine'){var upcoming=medOther(ds);if(upcoming.length)groups+=listGroup(k,'Upcoming','another-day',upcoming,'')}
  if(later.length)groups+=listGroup(k,'Upcoming tasks','upcoming',later,'');
  if(other.length&&k!=='Medicine')groups+=listGroup(k,k==='Events'?'Cancelled':'Inactive',k==='Events'?'cancelled':'inactive',other,'');
  return listSectionStart(k)+sectionHeader(sectionTitle(k),subtitle,listSectionProgress(k,f,now))+(isDT(k)||k==='Medicine'?dpanel():'')+(k==='Medicine'?'<button type="button" class="bk med-history-button" data-med-action="medicines">Medicines &amp; History ›</button>':'')+(k==='Medicine'&&medLogMessage?'<p class="ms" role="alert">'+esc(medLogMessage)+'</p>':'')+(k==='Events'&&eventCalendarMessage?'<p class="ms" role="status">'+esc(eventCalendarMessage)+'</p>':'')+
    (calSection(k)?calPanel(k):'')+'<div class="list-groups">'+groups+'</div><button class="add list-open" type="button" data-a="gnew" data-i="'+esc(k)+'">+ Add '+LIST_ITEM_KIND[k]+'</button></div>'
}
// Re-check the visible schedule as time passes or the app returns from the background.
// Never change stored records, interrupt an editor, or close a pending delete confirmation.
var eventViewStamp='';
function eventClockStamp(){
  var now=new Date(),ds=dk(sel);
  return dk(now)+'|'+eventRecords(ds).map(function(x){return eventState(x,now)}).join(',')
}
function updateLiveDate(){
  var current=mid(new Date());
  if(same(today,current))return false;
  if(same(sel,today))sel=current;
  today=current;return true
}
function refreshEventClock(){
  if(privacyHidden){if(updateLiveDate())render();return}
  if(praxisTourLayer||!['home','Events','Medicine'].includes(view)||listEditorOpen||(view==='Medicine'&&medScreen==='log')||dar||document.visibilityState==='hidden')return;
  if(updateLiveDate()||((view==='Events'||view==='home')&&eventClockStamp()!==eventViewStamp))render()
}

var LIST_ITEM_KIND={'To-do':'task',Events:'event',Medicine:'medicine',Groceries:'item',Notes:'note'};
function listSectionStart(k,extra){
  var s=SEC[k];
  return '<div class="sv'+(extra?' '+extra:'')+'" data-section="'+esc(k)+'" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'">'
}
function listEditorTitle(k){return (editListId?'Edit ':'New ')+LIST_ITEM_KIND[k]}
function eventEditorFields(x,editing,body){
  var o=x.eventOptions||{},timed=!!x.time,mode=o.repeat||'';
  var repeatOptions=[['','Never'],['daily','Daily'],['weekly','Weekly'],['weekdays','Selected weekdays'],['monthly','Monthly'],['ordinal','Monthly weekday'],['yearly','Yearly']];
  return '<label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(editing?x.date||'':dk(sel))+'" required>'+
    '<label for="event-end-date">End date</label><input id="event-end-date" type="date" value="'+esc(o.endDate||'')+'">'+
    '<label class="event-all-day" for="event-all-day"><input id="event-all-day" type="checkbox"'+(timed?'':' checked')+'> All day</label>'+
    '<div class="event-times">'+
      '<div><label for="gt">Start time</label><input id="gt" type="time" step="any" value="'+esc(x.time||'')+'"'+(timed?' required':' disabled')+'></div>'+
      '<div><label for="event-end">End time</label><input id="event-end" type="time" step="any" value="'+esc(o.end||'')+'"'+(timed?'':' disabled')+'></div></div>'+
    '<div class="event-extra">'+
      '<label for="event-location">Location</label><input id="event-location" maxlength="160" value="'+esc(o.location||'')+'">'+
      '<label for="gb">Notes</label><textarea id="gb" rows="2">'+esc(body||'')+'</textarea>'+
      '<label for="event-category">Category</label><select id="event-category">'+eventCategoryOptions(o.category||'',false)+'</select>'+
      '<div'+(eventEditOrigin?' hidden':'')+'><label for="event-repeat">Repeat</label><select id="event-repeat">'+repeatOptions.map(function(choice){
        return '<option value="'+choice[0]+'"'+(choice[0]===mode?' selected':'')+'>'+choice[1]+'</option>'
      }).join('')+'</select>'+
      '<div class="event-recurrence" id="event-interval-fields"'+(['weekly','weekdays'].includes(mode)?'':' hidden')+'><label for="event-interval">Every (weeks)</label><input id="event-interval" type="number" min="1" max="99" value="'+(o.interval||1)+'"></div>'+
      '<div class="event-recurrence" id="event-weekday-fields"'+(mode==='weekdays'?'':' hidden')+'><label>Weekdays</label><div class="event-weekdays">'+EVENT_DAYS.map(function(label,i){return '<label><input type="checkbox" value="'+i+'" data-event-weekday'+((o.weekdays||[]).includes(i)?' checked':'')+'>'+label.slice(0,3)+'</label>'}).join('')+'</div></div>'+
      '<div class="event-recurrence" id="event-ordinal-fields"'+(mode==='ordinal'?'':' hidden')+'><label for="event-ordinal">Week of month</label><select id="event-ordinal">'+EVENT_ORDINALS.map(function(v){return '<option value="'+v[0]+'"'+(o.ordinal===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select><label for="event-ordinal-day">Weekday</label><select id="event-ordinal-day">'+EVENT_DAYS.map(function(v,i){return '<option value="'+i+'"'+(o.weekday===i?' selected':'')+'>'+v+'</option>'}).join('')+'</select></div>'+
      '<label for="event-until">Repeat until</label>'+
      '<input id="event-until" type="date" value="'+esc(o.until||'')+'"'+(mode?'':' disabled')+'>'+
      '<p class="event-hint" id="event-repeat-hint"'+(mode?'':' hidden')+'>Leave blank to repeat indefinitely. Monthly and yearly repeats skip dates that don’t exist. Edits here apply to the whole series.</p></div><label for="event-reminder">Reminder</label><select id="event-reminder">'+calOptions(o.reminder||'')+'</select><p class="hp">Confirm the Calendar alert before adding. All-day reminders are relative to midnight; choose a timed event for a precise alert time.</p></div>'
}
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='event-all-day'){
    var start=document.getElementById('gt');
    start.disabled=t.checked;start.required=!t.checked;
    document.getElementById('event-end').disabled=t.checked
  }else if(t.id==='event-repeat'){
    document.getElementById('event-repeat-hint').hidden=!t.value;
    document.getElementById('event-until').disabled=!t.value;
    document.getElementById('event-interval-fields').hidden=!['weekly','weekdays'].includes(t.value);
    document.getElementById('event-weekday-fields').hidden=t.value!=='weekdays';
    document.getElementById('event-ordinal-fields').hidden=t.value!=='ordinal'
  }
});
/* Calendar handoff: a private, short-lived file served entirely by this app's worker. */
var eventCalendarMessage='';
var CALENDAR_CACHE='praxis-calendar-local-v1';
function icsText(value){
  return String(value||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')
}
function icsFold(line){
  var bytes=0,out='',encoder=new TextEncoder();
  for(var ch of line){
    var n=encoder.encode(ch).length;
    if(bytes+n>75){out+='\r\n ';bytes=1}
    out+=ch;bytes+=n
  }
  return out
}
function icsDate(day){return day.replace(/-/g,'')}
function icsTime(time){return time.slice(0,8).replace(/:/g,'').padEnd(6,'0')}
function eventCalendarRule(x){
  var o=x.eventOptions||{};
  if(o.repeat==='weekly'||o.repeat==='weekdays'){
    var rule='FREQ=WEEKLY';
    if(o.interval)rule+=';INTERVAL='+o.interval;
    if(o.repeat==='weekdays')rule+=';'+calDayRule(o.weekdays)+';WKST=MO';
    return rule
  }
  if(o.repeat==='ordinal')return 'FREQ=MONTHLY;BYDAY='+o.ordinal+CAL_DAY[o.weekday];
  return o.repeat?'FREQ='+o.repeat.toUpperCase():''
}
function eventCalendarFile(item){
  var o=item.eventOptions||{},day=icsDate(item.date),timed=!!item.time;
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Praxis//Events//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:praxis-'+item.id+'@praxis.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),
    'SUMMARY:'+icsText(item.name)];
  if(timed){
    lines.push('DTSTART:'+day+'T'+icsTime(item.time));
    if(o.end)lines.push('DTEND:'+icsDate(o.endDate||item.date)+'T'+icsTime(o.end))
  }else{
    lines.push('DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+icsDate(dk(addD(pd(o.endDate||item.date),1))))
  }
  if(o.location)lines.push('LOCATION:'+icsText(o.location));
  if(item.body)lines.push('DESCRIPTION:'+icsText(item.body));
  if(o.repeat){
    lines.push('RRULE:'+eventCalendarRule(item)+(o.until?';UNTIL='+icsDate(o.until)+(timed?'T235959':''):''))
  }
  lines.push('END:VEVENT','END:VCALENDAR');
  return lines.map(icsFold).join('\r\n')+'\r\n'
}
async function purgeCalendarExports(){
  if(typeof caches==='undefined')return;
  try{
    var cache=await caches.open(CALENDAR_CACHE),keys=await cache.keys();
    await Promise.all(keys.map(async function(key){
      var response=await cache.match(key);
      if(!response||!(Number(response.headers.get('X-Praxis-Expires'))>Date.now()))await cache.delete(key)
    }))
  }catch(ignore){}
}
async function openCalendarPayload(file,k,commit){
  if(demoMode||privacyHidden||view!==k||listEditorOpen)return;
  try{
    if(!navigator.serviceWorker?.controller||typeof caches==='undefined'||!crypto.randomUUID)throw Error('Unavailable');
    await purgeCalendarExports();
    var url=new URL('./praxis-calendar-'+crypto.randomUUID()+'.ics',location.href);
    var cache=await caches.open(CALENDAR_CACHE);
    await cache.put(url.href,new Response(file,{headers:{
      'Content-Type':'text/calendar; charset=utf-8','Cache-Control':'no-store','X-Praxis-Expires':String(Date.now()+15*60000)
    }}));
    if(view!==k||listEditorOpen||privacyHidden||demoMode||!commit()){await cache.delete(url.href);return}
    location.href=url.href
  }catch(e){
    calendarStatusSection=k;calendarStatus='Calendar could not open. Your Praxis data is saved. Reopen Praxis online and retry the Calendar reminder.';
    if(view===k&&!listEditorOpen&&!privacyHidden)render()
  }
}
function calSection(k){return ['Habits','Medicine','Events'].includes(k)}
function calOptions(value){return CAL_ALERTS.map(function(row){return '<option value="'+esc(row[0])+'"'+(value===row[0]?' selected':'')+'>'+row[1]+'</option>'}).join('')}
function calTime(t){return typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/.test(t)}
function calValidAlarm(a){return a===''||Object.hasOwnProperty.call(CAL_TRIGGERS,a)}
function calDateRule(n){return n<=28?'BYMONTHDAY='+n:'BYMONTHDAY='+Array.from({length:n},function(_,i){return i+1}).join(',')+';BYSETPOS=-1'}
function calDayRule(days){return 'BYDAY='+Array.from(new Set(days)).sort().map(function(d){return CAL_DAY[d]}).join(',')}
function calFirst(start,end,match){
  var day=pd(start);
  // A selected fixed weekday/date can be at most a few months away. Interval
  // schedules begin at the stored anchor and are bounded by the wizard.
  for(var i=0;i<37000;i++,day=addD(day,1)){
    var key=dk(day);if(end&&key>end)return null;
    if(match(day,key))return key;
  }
  return null
}
function calSpec(id,name,date,time,rule,until,alarm){
  return {id:id,name:name,date:date,time:time||'',rule:rule||'',until:until||'',alarm:alarm||'',end:'',location:'',body:''}
}
function calHabitSlots(h){
  var slots=h.slots||[];
  if(h.type==='daily'&&slots.length>1)return slots.map(function(s){return {key:s,label:SLN[s],time:h.calendarTimes?.[s]||''}});
  var key=slots[0]||'custom';
  return [{key:key,label:slots[0]?SLN[slots[0]]:'Reminder time',time:h.time||h.calendarTimes?.[key]||''}]
}
function calHabitSchedule(h){
  if(!h.reminder||!calValidAlarm(h.reminder)||h.status!=='active')return [];
  var start=h.start||dk(today),end=h.end||'',rule='',select=h.calendarDays||[],monthWeek=h.calendarWeekday;
  var match=function(d){return sched(h,d)};
  if(h.type==='daily')rule='FREQ=DAILY';
  else if(h.type==='weekdays')rule='FREQ=WEEKLY;'+calDayRule(h.days)+';WKST=MO';
  else if(h.type==='weekly'){
    var days=h.restrict?h.days:select;
    if(!days.length)throw Error('Choose fixed weekdays for Calendar reminders.');
    rule='FREQ=WEEKLY;'+calDayRule(days)+';WKST=MO';
    match=function(d){return sched(h,d)&&days.includes(d.getDay())}
  }else if(h.type==='monthly'){
    rule='FREQ=MONTHLY;';
    if(h.mMode==='date')rule+=calDateRule(h.mDate);
    else{
      var weekday=h.mWd===null?monthWeek:h.mWd;
      if(!Number.isInteger(weekday)||weekday<0||weekday>6)throw Error('Choose a fixed reminder weekday.');
      rule+='BYDAY='+(h.mWeek===5?-1:h.mWeek)+CAL_DAY[weekday];
      match=function(d){return sched(h,d)&&d.getDay()===weekday}
    }
  }else if(h.type==='interval'){
    if(h.every>99)throw Error('Calendar reminders support intervals up to 99.');
    rule='FREQ='+({days:'DAILY',weeks:'WEEKLY',months:'MONTHLY'}[h.unit])+';INTERVAL='+h.every;
    if(h.unit==='weeks')rule+=';'+calDayRule(h.iDays.length?h.iDays:[pd(start).getDay()])+';WKST=MO';
    if(h.unit==='months')rule+=';'+calDateRule(pd(h.iDate||start).getDate())
  }
  var slots=calHabitSlots(h);
  if(slots.some(function(s){return !calTime(s.time)}))throw Error('Set an exact reminder time for each selected time of day.');
  if(new Set(slots.map(function(s){return s.time})).size!==slots.length)throw Error('Choose different reminder times.');
  var first=calFirst(start,end,match);
  if(!first)return [];
  return slots.map(function(s,i){return calSpec('habit-'+h.id+'-'+i,h.name,first,s.time,rule,end,h.reminder)})
}
function calMedicineSchedule(x){
  if(!x.calendarReminder||!calValidAlarm(x.calendarReminder)||!visibleMedicine(x))return [];
  var p=x.medPlans?.[x.medPlans.length-1];
  if(!p)throw Error('Choose a medication schedule before adding Calendar reminders.');
  if(p.kind==='prn')return [];
  var start=p.start>p.effective?p.start:p.effective,end=p.end,rule;var resumed=x.medInactive?.[x.medInactive.length-1]?.end;if(resumed&&resumed>start)start=resumed;
  if(p.kind==='interval'&&p.unit==='hours'){
    // An interval that fits evenly into a day can use Calendar's ordinary
    // daily series instead of asking iOS to interpret hourly recurrence.
    if(p.every>=2&&24%p.every===0){
      var step=p.every*60,phase=medMinutes(p.anchor)%step,times=[];
      for(var m=phase;m<1440;m+=step)times.push(medClock(m));
      return times.map(function(t,i){
        var first=calFirst(start,end,function(d,key){return medSlotsForDate(p,key).some(function(slot){return slot.time===t})});
        return first?calSpec('medicine-'+x.id+'-'+i,'Praxis · Medicine reminder',first,t,'FREQ=DAILY',end,x.calendarReminder):null
      }).filter(Boolean)
    }
    var firstHour=calFirst(start,end,function(d,key){return medDue(p,key)&&key>=start});
    if(!firstHour)return [];
    return [calSpec('medicine-'+x.id+'-0','Praxis · Medicine reminder',firstHour,medSlotsForDate(p,firstHour)[0].time,'FREQ=HOURLY;INTERVAL='+p.every,end,x.calendarReminder)]
  }
  if(p.kind==='daily')rule='FREQ=DAILY';
  else if(p.kind==='weekdays')rule='FREQ=WEEKLY;'+calDayRule(p.days.map(function(d){return (d+1)%7}))+';WKST=MO';
  else if(p.kind==='interval')rule='FREQ='+(p.unit==='days'?'DAILY':'WEEKLY')+';INTERVAL='+p.every;
  else rule='FREQ=MONTHLY;BYMONTHDAY='+p.monthDay;
  var times=p.slots.map(function(s,i){return s.when==='exact'?s.time:x.calendarTimes?.[i]||''});
  if(times.some(function(t){return !calTime(t)}))throw Error('Set an exact reminder time for each dose.');
  if(new Set(times).size!==times.length)throw Error('Choose different reminder times for each dose.');
  var first=calFirst(start,end,function(d,key){return medDue(p,key)});
  if(!first)return [];
  return times.map(function(t,i){return calSpec('medicine-'+x.id+'-'+i,'Praxis · Medicine reminder',first,t,rule,end,x.calendarReminder)})
}
function calEventSchedule(x){
  if(!x||!validDay(x.date)||/^cancell?ed$/i.test(x.status||''))return [];
  var o=x.eventOptions||{},first=calFirst(x.date,o.until,function(d,key){return eventStartsOn(x,key)}),out=[];
  function spec(id,event,date,rule,until){
    var options=event.eventOptions||{},s=calSpec(id,event.name,date,event.time,rule,until,options.reminder||'');
    s.end=options.end||'';s.location=options.location||'';s.body=event.body||'';
    if(options.endDate)s.endDate=eventShift(date,eventDuration(event));
    return s
  }
  if(first){
    var s=spec(x.id,x,first,eventCalendarRule(x),o.until);
    var exdates=Object.keys(o.exceptions||{}).filter(function(date){return eventStartsOn(x,date)}).sort();
    if(exdates.length)s.exdates=exdates;
    out.push(s)
  }
  Object.entries(o.exceptions||{}).forEach(function(e){
    if(!e[1].cancelled)out.push(spec(x.id+'-occ-'+e[0],e[1],e[1].date,'',''))
  });
  if(out.length>12)throw Error('Calendar export supports up to 11 individually edited occurrences per repeating event. Keep the other changes in Praxis or split the series.');
  return out
}
function calSpecs(k,x){
  if(!x)return [];
  return k==='Habits'?calHabitSchedule(x):k==='Medicine'?calMedicineSchedule(x):calEventSchedule(x)
}
function calFile(spec){
  var day=icsDate(spec.date),timed=!!spec.time;
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Praxis//Calendar//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:praxis-'+spec.id+'@praxis.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),'SUMMARY:'+icsText(spec.name)];
  if(timed){lines.push('DTSTART:'+day+'T'+icsTime(spec.time));if(spec.end)lines.push('DTEND:'+icsDate(spec.endDate||spec.date)+'T'+icsTime(spec.end))}
  else lines.push('DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+icsDate(dk(addD(pd(spec.endDate||spec.date),1))));
  if(timed&&/^(habit|medicine)-/.test(spec.id)){lines.push('DURATION:PT1M','TRANSP:TRANSPARENT')}
  if(spec.rule)lines.push('RRULE:'+spec.rule+(spec.until?';UNTIL='+icsDate(spec.until)+(timed?'T235959':''):''));
  if(spec.exdates?.length)lines.push((timed?'EXDATE:':'EXDATE;VALUE=DATE:')+spec.exdates.map(function(d){return icsDate(d)+(timed?'T'+icsTime(spec.time):'')}).join(','));
  if(spec.location)lines.push('LOCATION:'+icsText(spec.location));
  if(spec.body)lines.push('DESCRIPTION:'+icsText(spec.body));
  if(spec.alarm)lines.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:'+CAL_TRIGGERS[spec.alarm],'DESCRIPTION:'+icsText(spec.name),'END:VALARM');
  lines.push('END:VEVENT','END:VCALENDAR');return lines.map(icsFold).join('\r\n')+'\r\n'
}
function validCalendarLinks(links){
  if(links===undefined)return true;
  if(!Array.isArray(links))return false;
  var keys=new Set();
  function spec(s){
    return validObject(s)&&typeof s.id==='string'&&/^[A-Za-z0-9_-]{1,170}$/.test(s.id)&&typeof s.name==='string'&&validDay(s.date)&&
      (s.time===''||calTime(s.time))&&(s.end===''||calTime(s.end))&&(s.until===''||validDay(s.until))&&calValidAlarm(s.alarm)&&
      (s.endDate===undefined||(validDay(s.endDate)&&s.endDate>=s.date))&&(s.exdates===undefined||(Array.isArray(s.exdates)&&s.exdates.length<=500&&s.exdates.every(validDay)))&&
      typeof s.body==='string'&&typeof s.location==='string'&&typeof s.rule==='string'&&/^(?:|FREQ=(?:HOURLY|DAILY|WEEKLY|MONTHLY|YEARLY)(?:;[A-Z]+=[A-Z0-9,-]+)*)$/.test(s.rule)
  }
  return links.every(function(l){
    if(!validObject(l)||!calSection(l.section)||!safeId(l.id)||typeof l.name!=='string'||typeof l.removing!=='boolean'||typeof l.opened!=='boolean'||keys.has(l.section+'|'+l.id))return false;
    keys.add(l.section+'|'+l.id);
    return ['copies','pending','target'].every(function(k){return Array.isArray(l[k])&&l[k].length<=12&&l[k].every(spec)&&new Set(l[k].map(function(s){return s.id})).size===l[k].length})&&(!l.removing||l.copies.length>0)&&(!l.opened||l.removing)
  })
}
var calendarStatus='',calendarStatusSection='',calendarBusy=false;
function calFind(k,id){return (HS.calendarLinks||[]).find(function(l){return l.section===k&&l.id===id})}
function calSame(a,b){
  // No needless updates for a medicine whose metadata changed without affecting
  // its future schedule. Date is significant for actual event and recurrence anchors.
  return JSON.stringify(a)===JSON.stringify(b)
}
// Called as part of the same local transaction as the record edit/deletion.
function calStage(k,old,item,want){
  if(!calSection(k)||demoMode)return null;
  var id=(item||old).id,l=calFind(k,id);
  var legacy=k==='Events'&&old&&!old.calendarKnown&&!l&&(want||!item);
  if(item&&k==='Events'&&(!old||old.calendarKnown||want))item.calendarKnown=true;
  if(!l&&!want&&!legacy)return null;
  var target=item?calSpecs(k,item):[];
  if(!l){
    l={section:k,id:id,name:(item||old).name,copies:legacy?calEventSchedule(old):[],pending:[],target:[],removing:false,opened:false};
    HS.calendarLinks=(HS.calendarLinks||[]).concat(l)
  }
  l.name=(item||old).name;
  if(!calSame(l.target,target)||!item||legacy){
    l.target=target;l.pending=target.slice();
    if(l.copies.length){l.removing=true;l.opened=false}else{l.removing=false;l.opened=false}
  }
  if(!l.copies.length&&!l.pending.length){HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==l});return null}
  return l.removing||l.pending.length?{section:k,id:id}:null
}
// A final removal needs no follow-up in the section. Retain the exact old
// Calendar copy in Settings in case the user cancelled the Apple popup.
function calQuiet(l){return l.removing&&l.opened&&l.copies.length===1&&!l.pending.length}
function calCleanupSettings(){
  if(demoMode||privacyHidden||hbad)return '';
  var links=(HS.calendarLinks||[]).filter(calQuiet);
  if(!links.length)return '';
  return '<details id="calendar-cleanup" class="wc calendar-reminder-panel"><summary>Calendar cleanup</summary><p class="hp">Only needed if you cancelled a removal in Apple Calendar. Remove the old entry there, or mark it cleared here if it is already gone.</p><p class="hp" data-calendar-cleanup-status role="status" hidden></p>'+links.map(function(l){
    var attrs=' data-cal-section="'+esc(l.section)+'" data-cal-id="'+esc(l.id)+'"';
    return '<div class="calendar-transfer"><b>'+esc(l.name)+'</b><p class="hp">'+esc(l.section)+(l.copies[0].time?' · '+esc(f12(l.copies[0].time)):'')+'</p><button type="button" class="bk" data-cal-action="retry-cleanup"'+attrs+'>Reopen Apple Calendar</button><button type="button" class="bk" data-cal-action="clear-cleanup"'+attrs+'>Already removed</button></div>'
  }).join('')+'</details>'
}
function calPanel(k){
  if(demoMode||privacyHidden||hbad)return '';
  var links=(HS.calendarLinks||[]).filter(function(l){return l.section===k&&(l.removing||l.pending.length)&&!calQuiet(l)});
  var result=calendarStatus&&calendarStatusSection===k?'<p class="hp" role="status">'+esc(calendarStatus)+'</p>':'';
  if(!links.length)return result;
  return result+'<div class="wc calendar-reminder-panel">'+links.map(function(l){
    var id=esc(l.id),s=l.removing?l.copies[0]:l.pending[0],remaining=l.removing?l.copies.length:l.pending.length,
      time=s&&s.time?' · '+esc(f12(s.time)):'',replacing=l.target.length>0;
    if(l.removing){
      var heading=replacing?'Update Calendar reminder':'Remove Calendar reminder';
      var hint='Remove the '+(remaining>1?'selected':'old')+' entry in Apple Calendar. If it offers Add instead, cancel.';
      if(l.opened){
        var next=remaining>1?'Remove next reminder':'Add updated reminder';
        return '<div class="calendar-transfer"><h3>'+heading+'</h3><b>'+esc(l.name)+time+'</b><p class="hp">'+hint+' Then tap below.</p>'+
          '<button type="button" class="bk calendar-primary" data-cal-action="removed" data-cal-id="'+id+'">'+next+'</button>'+
          '<button type="button" class="ib calendar-retry" data-cal-action="open" data-cal-id="'+id+'">Reopen Apple Calendar</button></div>'
      }
      return '<div class="calendar-transfer"><h3>'+heading+'</h3><b>'+esc(l.name)+time+'</b><p class="hp">'+hint+'</p><button type="button" class="bk calendar-primary" data-cal-action="open" data-cal-id="'+id+'">Open Apple Calendar</button></div>'
    }
    return '<div class="calendar-transfer"><h3>Add Calendar reminder</h3><b>'+esc(l.name)+time+'</b><p class="hp">'+(remaining>1?remaining+' reminders left. ':'')+'Confirm Add and check the alert in Apple Calendar.</p><button type="button" class="bk calendar-primary" data-cal-action="open" data-cal-id="'+id+'">'+(l.copies.length?'Add next reminder':'Add to Calendar')+'</button></div>'
  }).join('')+'</div>'
}
function calItemControl(k,id){
  if(demoMode||hbad||privacyHidden)return '';
  var l=calFind(k,id);if(!l||l.removing||l.pending.length||!l.copies.length)return '';
  return '<button type="button" class="hv calendar-reopen" data-cal-action="reopen" data-cal-id="'+esc(id)+'" aria-label="Open Calendar copy" title="Open Calendar copy">◷</button>'
}
async function calAdvance(job){
  if(!job||demoMode||privacyHidden||view!==job.section||listEditorOpen)return;
  var l=calFind(job.section,job.id);if(!l||calendarBusy)return;
  var removing=l.removing,s=removing?l.copies[0]:l.pending[0];if(!s)return;
  calendarBusy=true;
  // After leaving Praxis we cannot verify what was added, removed or cancelled.
  // Keep an exact copy of the UID for later reopening, and require an explicit
  // user confirmation before dropping an old UID from the removal queue.
  try{await openCalendarPayload(calFile(s),job.section,function(){
    var live=calFind(job.section,job.id);if(live!==l||l.removing!==removing||(removing?l.copies[0]:l.pending[0])!==s)return false;
    if(l.removing)l.opened=true;
    else{l.copies.push(l.pending.shift());l.opened=false}
    if(!hsave())return false;
    calendarStatusSection=job.section;calendarStatus='';
    render();return true
  })}finally{calendarBusy=false}
}
function calAction(action,id,section,button){
  if(demoMode||privacyHidden||hbad||calendarBusy||listEditorOpen)return;
  if(view==='Settings'&&calSection(section)){
    var cleanup=calFind(section,id);if(!cleanup||!calQuiet(cleanup))return;
    if(action==='clear-cleanup'){
      // Keep the existing details element and all other Settings controls intact.
      // Re-rendering the page would collapse the panel and reset mobile scroll.
      var panel=button?.closest('#calendar-cleanup'),row=button?.closest('.calendar-transfer'),y=window.scrollY||0;
      HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==cleanup});
      if(hsave()){
        if(panel&&row){
          var next=row.nextElementSibling||row.previousElementSibling;
          var focused=document.activeElement===button;
          row.remove();
          if(!(HS.calendarLinks||[]).some(calQuiet)){if(undoWideLayout)render();else panel.remove()}
          else if(focused){next?.querySelector?.('[data-cal-action="clear-cleanup"]')?.focus({preventScroll:true})}
          window.scrollTo(0,y);
        }else render()
      }else if(panel){
        var status=panel.querySelector('[data-calendar-cleanup-status]');
        if(status){status.textContent=storageIssue;status.hidden=false}
      }
      return
    }
    if(action==='retry-cleanup'){
      view=section;medScreen='today';medLogDraft=null;renderAtTop();calAdvance({section:section,id:id});return
    }
    return
  }
  if(!calSection(view))return;
  var l=calFind(view,id);if(!l)return;
  if(action==='open'){calAdvance({section:view,id:id});return}
  if(action==='reopen'&&!l.removing&&!l.pending.length&&l.copies.length){
    // For several slots choose an individual copy, not a bulk import that
    // could behave differently in iOS.
    var index=l.copies.length===1?0:Number(prompt('Which Calendar copy? '+l.copies.map(function(s,i){return (i+1)+': '+f12(s.time)}).join(' · '),'1'))-1;
    if(index>=0&&index<l.copies.length)openCalendarPayload(calFile(l.copies[index]),view,()=>true);return
  }
  if(action==='removed'&&l.removing&&l.opened){
    l.copies.shift();l.opened=false;
    if(!l.copies.length)l.removing=false;
    if(!l.copies.length&&!l.pending.length)HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==l});
    if(hsave()){calendarStatusSection=view;calendarStatus='';render();if(l.removing||l.pending.length)calAdvance({section:view,id:id})}
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-cal-action]');if(b?.dataset.calAction){e.preventDefault();calAction(b.dataset.calAction,b.dataset.calId,b.dataset.calSection,b)}
});
function calHabitFields(h){
  if(!h.reminder)return '';
  var slotFields=calHabitSlots(h).map(function(s){
    if(h.time&&calHabitSlots(h).length===1)return '';
    return '<label for="hcal-'+s.key+'">'+esc(s.label)+' · Calendar time</label><input type="time" id="hcal-'+s.key+'" data-hcal-time="'+s.key+'" value="'+esc(s.time)+'">'
  }).join('');
  var days=h.type==='weekly'&&!h.restrict?'<h3>Reminder weekdays</h3><div class="ch">'+WO.map(function(d){
    return chb('calday',d,WDS[d],(h.calendarDays||[]).includes(d))
  }).join('')+'</div>':'';
  var month=h.type==='monthly'&&h.mMode==='week'&&h.mWd===null?'<label for="hcal-weekday">Reminder weekday</label><select id="hcal-weekday"><option value="">Choose weekday</option>'+WO.map(function(d){
    return '<option value="'+d+'"'+(h.calendarWeekday===d?' selected':'')+'>'+WDS[d]+'</option>'
  }).join('')+'</select>':'';
  return slotFields+days+month+'<p class="hp">Calendar alerts repeat on fixed days even if you complete the habit early. Save the reminder, then confirm it in Apple Calendar.</p>'
}
function calMedFields(x){
  if(x.kind==='prn')return '<p class="hp">As-needed doses are logged when taken, not scheduled or exported to Calendar.</p>';
  if(x.kind==='interval'&&x.unit==='hours')return '<label for="med-cal-alert">Reminder</label><select id="med-cal-alert">'+calOptions(x.calendarReminder||'')+'</select><p class="hp">Calendar uses your fixed interval and may need more than one repeating entry. Check that Apple Calendar repeats it correctly before relying on the alert.</p>';
  return '<label for="med-cal-alert">Reminder</label><select id="med-cal-alert">'+calOptions(x.calendarReminder||'')+'</select>'+
    (x.calendarReminder?((['weekly','monthly'].includes(x.kind)?x.slots.slice(0,1):x.slots).map(function(s,i){
      return s.when==='exact'?'':'<label for="med-cal-time-'+i+'">Dose '+(i+1)+' · Calendar time</label><input type="time" id="med-cal-time-'+i+'" value="'+esc(x.calendarTimes?.[i]||'')+'">'
    }).join('')+'<p class="hp">Calendar alerts use a private title (“Praxis · Medicine reminder”), without a medicine name or dose. Choose the times prescribed for you, then confirm each Calendar copy.</p>'):'')
}


function listEditor(k){
  if(k==='To-do')return todoEditor();
  if(k==='Medicine')return medEditor();
  var editing=editListId?HS.lists[k].find(function(x){return x.id===editListId}):null;
  var x=editing||{},title=k==='Events'&&x.eventOptions?.repeat?'Edit event series':listEditorTitle(k),nameLabel=k==='Notes'?'Title':'Name';
  if(k==='Events'&&eventEditOrigin&&editing){x=eventOccurrence(editing,eventEditOrigin);title='Edit occurrence'}
  return listSectionStart(k,'list-editor')+
    '<header class="wt"><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>'+esc(sectionTitle(k))+'</p></header>'+
    '<form id="list-editor-form" aria-labelledby="list-editor-title"><div class="wc">'+
    '<label for="gn">'+nameLabel+'</label><input id="gn" maxlength="80" required placeholder="'+nameLabel+'" value="'+esc(x.name||'')+'">'+
    (k==='Events'?eventEditorFields(x,editing,x.body):isDT(k)?'<label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(editing?x.date||'':dk(sel))+'">':'')+
    (k==='To-do'?'<label for="gt">Time</label><input id="gt" type="time" value="'+esc(x.time||'')+'">':'')+
    (k==='Groceries'?purchaseTypeFields(x,editing)+'<label for="gq">Quantity</label><input id="gq" placeholder="e.g. 2 packs" value="'+esc(x.quantity||'')+'"><label for="purchase-store">Store / Shop</label><input id="purchase-store" maxlength="120" value="'+esc(x.purchaseStore||'')+'"><label for="gb">Notes</label><textarea id="gb" rows="3" maxlength="1000" placeholder="Brand, size or instructions">'+esc(x.body||'')+'</textarea>':'')+
    (k==='Notes'||k==='To-do'?'<label for="gb">Details</label><textarea id="gb" rows="3">'+esc(x.body||'')+'</textarea>':'')+
    '</div><p id="list-editor-error" role="alert" class="ms" hidden></p><div class="list-editor-actions">'+
    '<button type="button" class="bk" data-a="gx">‹ Back</button><button type="submit" class="add" data-a="ga" data-i="'+esc(k)+'">'+(editing?'Save changes':'Save '+LIST_ITEM_KIND[k])+'</button></div>'+
    (k==='Events'&&!demoMode&&x.status!=='cancelled'?'<button type="submit" class="add calendar-add" data-calendar-add>'+(editing&&(calFind(k,x.id)||!x.calendarKnown)?'Save &amp; Update Calendar':'Save &amp; Add to Calendar')+'</button><p class="event-hint calendar-copy-hint">When editing, remove the old entry in Apple Calendar, then add its replacement. For a repeating event this replaces the Calendar series and any individually changed dates; Praxis cannot verify Apple Calendar changes.</p>':'')+'</form></div>'
}
function focusListScreen(id){
  var target=document.getElementById(id);
  if(target&&typeof target.focus==='function')target.focus({preventScroll:true})
}
function listEditorError(message){
  var err=document.getElementById('list-editor-error');
  if(err){err.hidden=false;err.textContent=message}
}
document.addEventListener('submit',function(e){
  if(e.target.id!=='list-editor-form')return;
  e.preventDefault();
  if(listEditorOpen)gact('ga',view,!!e.submitter?.hasAttribute('data-calendar-add'))
});
function eventSave(addToCalendar){
  if(!listEditorOpen||view!=='Events')return;
  var L=HS.lists.Events,old=editListId?L.find(function(x){return x.id===editListId}):null;
  function field(id){return document.getElementById(id)}
  function val(id){return field(id).value}
  function fail(message,id){listEditorError(message);if(id)field(id).focus()}
  var n=val('gn').trim(),date=val('gdte'),allDay=field('event-all-day').checked,time=allDay?'':val('gt'),end=allDay?'':val('event-end'),endDate=val('event-end-date'),repeat=eventEditOrigin?'':val('event-repeat'),until=repeat?val('event-until'):'';
  if(!n)return fail('Enter a name.','gn');
  if(!validDay(date))return fail('Choose a date for this event.','gdte');
  if(!allDay&&!time)return fail('Choose a start time or switch on All day.','gt');
  if(endDate&&(!validDay(endDate)||endDate<date||eventDayGap(date,endDate)>3660))return fail('Choose an end date on or after the start date (up to 10 years).','event-end-date');
  if(time&&endDate>date&&!end)return fail('Choose an end time for a multi-day event.','event-end');
  if(end&&new Date((endDate||date)+'T'+end)<=new Date(date+'T'+time))return fail('Choose an end time after the start time, or choose a later end date.','event-end');
  if(until&&(!validDay(until)||until<date))return fail('Choose a repeat end date on or after the event date.','event-until');
  var o={location:val('event-location').trim(),repeat:repeat,until:until,end:end};
  if(endDate&&endDate!==date)o.endDate=endDate;
  var reminder=val('event-reminder');if(reminder)o.reminder=reminder;
  var category=val('event-category');if(category)o.category=category;
  if(['weekly','weekdays'].includes(repeat)){
    var interval=Number(val('event-interval'));if(!Number.isInteger(interval)||interval<1||interval>99)return fail('Choose a weekly interval from 1 to 99.','event-interval');
    if(interval!==1)o.interval=interval;
  }
  if(repeat==='weekdays'){o.weekdays=Array.from(document.querySelectorAll('[data-event-weekday]:checked')).map(function(c){return +c.value});if(!o.weekdays.length)return fail('Choose at least one weekday.')}
  if(repeat==='ordinal'){o.ordinal=+val('event-ordinal');o.weekday=+val('event-ordinal-day')}
  var changed={name:n,date:date,time:time,body:val('gb').trim(),eventOptions:o};
  var item=Object.assign({},old||{id:uid(),done:false},changed);
  if(eventEditOrigin&&old){
    item=JSON.parse(JSON.stringify(old));item.eventOptions.exceptions=Object.assign({},item.eventOptions.exceptions,{[eventEditOrigin]:changed});
  }else if(old?.eventOptions?.exceptions&&repeat)o.exceptions=old.eventOptions.exceptions;
  else if(old?.eventOptions?.exceptions&&!repeat&&!confirm('Changing to a non-repeating event removes individual recurrence changes. Continue?'))return;
  if(!validEventOptions(item))return fail('Check the event dates, recurrence and individual occurrence changes.');
  if(repeat&&!calFirst(date,until,function(d,key){return eventStartsOn(item,key)}))return fail('No matching date in this recurrence. Change the repeat or repeat end date.');
  var job;
  try{job=calStage('Events',old,item,!!addToCalendar||!!reminder)}catch(e){return fail(e.message)}
  HS.lists.Events=old?L.map(function(x){return x.id===old.id?item:x}):L.concat(item);
  if(!hsave())return fail(storageIssue);
  editListId=null;eventEditOrigin=null;listEditorOpen=false;eventCalendarMessage='';renderAtTop();focusSectionAdd();if(job)calAdvance(job)
}
function gact(a,i,addToCalendar){
 var p=(i||'').split('|'),k=p[0]||view;
 if(LK.indexOf(k)<0)return;
 if(k==='Events'&&['gnew','ge','gx'].includes(a))eventEditOrigin=null;
 if(k==='Events'&&a==='ga'){eventSave(addToCalendar);return}
 var L=HS.lists[k],calJob=null;
 if(k==='Groceries'&&a==='gt'){purchaseToggle(p[1]);return}
 if(a==='mday'||a==='mback'||a==='mkind'||a==='mgoto'){
  if(view!=='Medicine'||!listEditorOpen||!medDraft)return;
  syncMedDraft();
  if(a==='mback'){openMedStep(Math.max(1,medStep-1));return}
  if(a==='mgoto'){if(medStep===3&&['1','2'].includes(p[1]))openMedStep(Number(p[1]));return}
  if(a==='mkind'){selectMedKind(p[1]);return}
  var d=Number(p[1]);if(!Number.isInteger(d)||d<0||d>6||medStep!==2)return;
  if(medDraft.kind==='weekly')medDraft.weeklyDay=d;
  else medDraft.days=medDraft.days.includes(d)?medDraft.days.filter(function(x){return x!==d}):medDraft.days.concat(d);
  render();document.querySelector('[data-a="mday"][data-i="Medicine|'+d+'"]')?.focus({preventScroll:true});return
 }
 if(a==='gt'){
  var record=L.find(function(x){return x.id===p[1]});
  if(k==='To-do'){todoToggle(record,p[2]||'');return}
  if(k==='Medicine'&&record&&record.medPlans){medToggle(record,p[2]);return}
  if(record)record.done=!record.done
 }
 else if(a==='gd'){if(dar===p[1]){var deleted=L.find(function(x){return x.id===p[1]});if(k==='Medicine'&&deleted&&(medLatestLog(deleted)||deleted.done)){dar=null;medChangeLife(deleted,'archive');return}if(calSection(k)&&deleted)calJob=calStage(k,deleted,null,false);HS.lists[k]=L.filter(function(x){return x.id!==p[1]});dar=null}else{dar=p[1];render();return}}
 else if(a==='gnew'||a==='ge'){
  if(view!==k||listEditorOpen||(a==='ge'&&!L.some(function(x){return x.id===p[1]})))return;
  editListId=a==='ge'?p[1]:null;if(k==='Medicine')beginMedDraft(L.find(function(x){return x.id===editListId}));listEditorOpen=true;dar=null;renderAtTop();focusListScreen('list-editor-title');return
 }
 else if(a==='gx'){
  editListId=null;listEditorOpen=false;renderAtTop();focusSectionAdd();return
 }
 else if(a==='ga'){
  if(!listEditorOpen||view!==k)return;
  if(k==='To-do'){todoSave();return}
  if(k==='Medicine'){medSubmit();return}
  var input=document.getElementById('gn'),n=input.value.trim();
  if(!n){listEditorError('Enter a '+(k==='Notes'?'title':'name')+'.');input.focus();return}
  var t=document.getElementById('gt'),b=document.getElementById('gb'),dt=document.getElementById('gdte'),q=document.getElementById('gq'),old=editListId?L.find(function(x){return x.id===editListId}):null;
  var item={id:old?old.id:uid(),name:n,time:t?t.value:(old?old.time||'':''),body:b?b.value.trim():(old?old.body||'':''),date:dt?dt.value:(old?old.date||'':''),done:old?old.done:false};
  if(old)item=Object.assign({},old,item);
  if(k==='Events'){
    if(!validDay(item.date)){listEditorError('Choose a date for this event.');dt.focus();return}
    var allDay=document.getElementById('event-all-day').checked,end=document.getElementById('event-end'),
      repeat=document.getElementById('event-repeat').value,until=document.getElementById('event-until');
    if(allDay)item.time='';
    else if(!item.time){listEditorError('Choose a start time or switch on All day.');t.focus();return}
    item.eventOptions={location:document.getElementById('event-location').value.trim(),repeat:repeat,
      until:repeat?until.value:'',end:allDay?'':end.value};
     var reminder=document.getElementById('event-reminder').value;if(reminder)item.eventOptions.reminder=reminder;
    if(item.eventOptions.end&&!(new Date(item.date+'T'+item.eventOptions.end)>new Date(item.date+'T'+item.time))){
      listEditorError('Choose an end time after the start time on the same day.');end.focus();return
    }
    if(item.eventOptions.until&&item.eventOptions.until<item.date){
      listEditorError('Choose a repeat end date on or after the event date.');until.focus();return
    }
  }
  if(k==='To-do'&&item.time&&!validDay(item.date)){
    listEditorError('Choose a date if you set a time for this task.');dt.focus();return
  }
  if(q&&k==='Groceries'){
     item.quantity=q.value.trim();
     item.purchaseType=purchaseType({purchaseType:document.getElementById('purchase-type').value});
     item.purchaseStore=document.getElementById('purchase-store').value.trim();
     if(!item.done&&purchaseDuplicate(item.name,item.id)&&!confirm('This item is already on your shopping list. Add another entry anyway?')){listEditorError('Item already on your shopping list.');return}
   }
  if(k==='Events'){try{calJob=calStage(k,old,item,!!addToCalendar||!!item.eventOptions.reminder)}catch(e){listEditorError(e.message);return}}
   HS.lists[k]=old?L.map(function(x){return x.id===old.id?item:x}):L.concat(item);
  if(!hsave()){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;
   if(k==='Events')eventCalendarMessage='';
   renderAtTop();focusSectionAdd();
   if(calJob)calAdvance(calJob);
   return
 }else return;
 var saved=hsave();render();if(saved&&calJob)calAdvance(calJob)
}
function focusSectionAdd(){
  var button=document.querySelector?.('#app [data-a="gnew"]');
  if(button)button.focus({preventScroll:true})
}
/* --- Medication schedule foundation (local; no reminder delivery) --- */
var medDraft=null,medStep=1,medLogMessage='';
/* Medicine records preserve the old medTaken format while storing richer logs
   separately. Old check marks have no invented intake time. */
var medScreen='today',medHistoryTab='medicines',medHistoryDays=30,medHistoryFilter='',medLogDraft=null;
function medDayNumber(day){return Math.round(Date.parse(day+'T00:00:00Z')/86400000)}
function medMinutes(t){return Number(t.slice(0,2))*60+Number(t.slice(3,5))}
function medClock(min){return String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0')}
function medSlotsForDate(p,day){
  if(!p||!validDay(day)||day<p.start||day<p.effective||(p.end&&day>p.end)||p.kind==='prn')return [];
  var gap=medDayNumber(day)-medDayNumber(p.start);
  if(p.kind==='interval'){
    if(p.unit==='hours'){
      var period=p.every*60,anchor=medMinutes(p.anchor),elapsed=gap*1440-anchor;
      var first=(((-elapsed)%period)+period)%period;
      if(!gap&&first<anchor)first=anchor;
      var slots=[];for(var m=first;m<1440;m+=period)slots.push({when:'exact',time:medClock(m),amount:p.slots[0]?.amount||''});
      return slots
    }
    return gap%(p.every*(p.unit==='weeks'?7:1))===0?p.slots:[]
  }
  return p.kind==='daily'||(p.kind==='monthly'?Number(day.slice(-2))===p.monthDay:p.days.includes((pd(day).getDay()+6)%7))?p.slots:[]
}
function medPausedOn(x,day){
  return (x.medInactive||[]).some(function(r){return day>=r.start&&(!r.end||day<r.end)})
}
function medLogValue(x,day,i){
  var detail=x.medLogs?.[day]?.[String(i)];
  if(detail)return detail;
  return (x.medTaken?.[day]||[]).includes(i)?{status:'taken',time:'',amount:'',note:''}:null
}
function validMedRecord(x){
  if(x.medNotes!==undefined&&(typeof x.medNotes!=='string'||x.medNotes.length>2000))return false;
  if(x.medInactive!==undefined&&(!Array.isArray(x.medInactive)||!x.medInactive.every(function(r,i,a){
    return validObject(r)&&validDay(r.start)&&(r.end===''||(validDay(r.end)&&r.end>=r.start))&&(!i||(a[i-1].end&&a[i-1].end<=r.start))
  })))return false;
  if(x.medPlans===undefined)return x.medTaken===undefined&&x.medLogs===undefined&&x.medPRN===undefined;
  var plans=x.medPlans;
  if(!Array.isArray(plans)||!plans.length||!plans.every(function(p,i){
    return validObject(p)&&validDay(p.effective)&&(!i||p.effective>plans[i-1].effective)&&validDay(p.start)&&
      (p.end===''||(validDay(p.end)&&p.end>=p.start))&&typeof p.dose==='string'&&p.dose.length<=160&&
      ['daily','weekdays','monthly','interval','prn'].includes(p.kind)&&Array.isArray(p.days)&&p.days.every(function(d){return Number.isInteger(d)&&d>=0&&d<7})&&
      new Set(p.days).size===p.days.length&&(p.kind==='weekdays'?p.days.length>0:p.days.length===0)&&
      (p.kind!=='monthly'||(Number.isInteger(p.monthDay)&&p.monthDay>=1&&p.monthDay<=31))&&
      (p.kind!=='interval'||(['hours','days','weeks'].includes(p.unit)&&Number.isInteger(p.every)&&p.every>=1&&p.every<=(p.unit==='hours'?24:99)&&(p.unit!=='hours'||calTime(p.anchor))))&&
      Array.isArray(p.slots)&&p.slots.length>=1&&p.slots.length<=12&&(!(['monthly','prn'].includes(p.kind)||(p.kind==='interval'&&p.unit==='hours'))||p.slots.length===1)&&p.slots.every(function(slot){
        return validObject(slot)&&Object.hasOwnProperty.call(MED_TIMES,slot.when)&&(slot.amount===undefined||(typeof slot.amount==='string'&&slot.amount.length<=160))&&
          (slot.when==='exact'?/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(slot.time):slot.time==='')
      })
  }))return false;
  if(x.medTaken!==undefined&&(!validObject(x.medTaken)||!Object.keys(x.medTaken).every(function(day){
    var ids=x.medTaken[day],slots=medSlotsForDate(medicinePlan(x,day),day);
    return validDay(day)&&Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(function(i){return Number.isInteger(i)&&i>=0&&i<slots.length})
  })))return false;
  function log(r){return validObject(r)&&['taken','skipped','missed'].includes(r.status)&&(r.time===''||calTime(r.time))&&typeof r.amount==='string'&&r.amount.length<=160&&typeof r.note==='string'&&r.note.length<=1000}
  if(x.medLogs!==undefined&&(!validObject(x.medLogs)||!Object.keys(x.medLogs).every(function(day){
    var rows=x.medLogs[day],slots=medSlotsForDate(medicinePlan(x,day),day);
    return validDay(day)&&validObject(rows)&&Object.keys(rows).every(function(i){
      var row=rows[i];return /^\d+$/.test(i)&&String(+i)===i&&Number(i)<slots.length&&log(row)&&
        ((row.status==='taken')===(x.medTaken?.[day]||[]).includes(Number(i)))
    })
  })))return false;
  if(x.medPRN!==undefined&&(!Array.isArray(x.medPRN)||new Set(x.medPRN.map(function(r){return r.id})).size!==x.medPRN.length||!x.medPRN.every(function(r){
    return safeId(r.id)&&validDay(r.day)&&log(r)&&r.status==='taken'&&medicinePlan(x,r.day)?.kind==='prn'&&r.day>=medicinePlan(x,r.day).start&&(!medicinePlan(x,r.day).end||r.day<=medicinePlan(x,r.day).end)
  })))return false;
  return true
}
function medicinePlan(x,day){
  var plans=x.medPlans||[];
  for(var i=plans.length-1;i>=0;i--)if(plans[i].effective<=day)return plans[i];
  return null
}
function medDue(plan,day){return medSlotsForDate(plan,day).length>0}
function medDayText(day){return pd(day).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function medSlotText(slot){return slot.when==='exact'?f12(slot.time):MED_TIMES[slot.when]}
function medEntries(ds){
  var entries=[];
  HS.lists.Medicine.filter(visibleMedicine).forEach(function(x){
    if(!x.medPlans){entries.push({id:x.id,name:x.name,done:!!x.done,dose:x.dose,frequency:x.frequency,time:x.time});return}
    var p=medicinePlan(x,ds),slots=medSlotsForDate(p,ds);
    if(medPausedOn(x,ds))return;
    slots.forEach(function(slot,i){
      var label=medSlotText(slot),r=medLogValue(x,ds,i),status=r?.status||'';
      entries.push({id:x.id,name:x.name,done:status==='taken',medStatus:status,medActual:r?.time||'',dose:r?.amount||slot.amount||p.dose,
        medSlot:i,medHomeTime:slot.when==='any'?'':label,medLabel:slots.length>1?'Dose '+(i+1)+' · '+label:label,medEditable:i===0})
    })
  });
  return entries
}
function medNextDay(x,after){
  var plans=x.medPlans||[],next=dk(addD(pd(after),1));
  for(var i=0;i<plans.length;i++){
    var p=plans[i];if(p.kind==='prn')continue;
    var start=[next,p.start,p.effective].sort().pop(),end=p.end||'9999-12-31';
    if(plans[i+1]&&plans[i+1].effective<=end)end=dk(addD(pd(plans[i+1].effective),-1));
    if(start>end)continue;
    // The longest supported interval is 99 weeks. Start at the first eligible
    // date even when a prescription begins several years from today.
    for(var j=0,d=pd(start);j<=700&&dk(d)<=end;j++,d=addD(d,1)){
      var day=dk(d),slots=medSlotsForDate(p,day);
      if(slots.length&&!medPausedOn(x,day))return {day:day,plan:p,slots:slots}
    }
  }
  return null
}
function medOther(ds){
  return HS.lists.Medicine.filter(visibleMedicine).map(function(x){
    var n=medNextDay(x,ds);if(!n)return null;
    var date=medDayText(n.day)+(n.day.slice(0,4)!==ds.slice(0,4)?' '+n.day.slice(0,4):'');
    var timing=n.slots[0].when==='any'?'':medSlotText(n.slots[0]);
    return {id:x.id,name:x.name,dose:n.slots[0].amount||n.plan.dose,medLabel:'Next: '+date+(timing?' · '+timing:'')+(n.slots.length>1?' +'+(n.slots.length-1):''),nextDay:n.day}
  }).filter(Boolean).sort(function(a,b){return a.nextDay.localeCompare(b.nextDay)||a.name.localeCompare(b.name)})
}
function medLocalNow(){var d=new Date();return medClock(d.getHours()*60+d.getMinutes())}
function medSetLog(x,day,i,status,time,amount,note){
  var slots=medSlotsForDate(medicinePlan(x,day),day);
  if(!validDay(day)||day>dk(new Date())||!Number.isInteger(i)||i<0||i>=slots.length||!['','taken','skipped','missed'].includes(status)||(time&&!calTime(time)))return false;
  var days=Object.assign({},x.medTaken),ids=(days[day]||[]).filter(function(n){return n!==i});
  if(status==='taken')ids.push(i);
  if(ids.length)days[day]=ids;else delete days[day];
  var logs=Object.assign({},x.medLogs),row=Object.assign({},logs[day]);
  if(status)row[String(i)]={status:status,time:time||'',amount:amount||'',note:note||''};else delete row[String(i)];
  if(Object.keys(row).length)logs[day]=row;else delete logs[day];
  x.medTaken=days;x.medLogs=logs;
  return hsave()
}
function medToggle(x,slot){
  var ds=dk(sel),i=Number(slot),slots=medSlotsForDate(medicinePlan(x,ds),ds);
  if(privacyHidden||!visibleMedicine(x)||medPausedOn(x,ds)||ds>dk(new Date())||!/^\d+$/.test(slot||'')||i>=slots.length)return;
  medOpenLog(x,ds,i,false,'')
}
function medActionButton(action,label,x,extra){
  return '<button type="button" class="bk med-action" data-med-action="'+action+'"'+(x?' data-med-id="'+esc(x.id)+'"':'')+(extra||'')+'>'+esc(label)+'</button>'
}
function medCurrentPlan(x,day){return medicinePlan(x,day)||x.medPlans?.[0]}
function medLabelPlan(p){
  if(!p)return 'No schedule';
  if(p.kind==='prn')return 'As needed';
  if(p.kind==='interval')return 'Every '+p.every+' '+p.unit+(p.unit==='hours'?' · first '+f12(p.anchor):'');
  if(p.kind==='monthly')return 'Monthly · day '+p.monthDay;
  if(p.kind==='weekdays')return p.days.map(function(d){return MED_DAYS[d].slice(0,3)}).join(', ');
  return 'Every day'
}
function medLifeStatus(x){
  var p=medCurrentPlan(x,dk(new Date()));
  if(x.status==='archived')return 'Discontinued';
  if(x.status==='inactive'||x.status==='paused')return 'Paused';
  if(p?.end&&p.end<dk(new Date()))return 'Course ended';
  return 'Active'
}
function medPRNSection(ds){
  var rows=HS.lists.Medicine.filter(function(x){
    var p=medicinePlan(x,ds);return visibleMedicine(x)&&!medPausedOn(x,ds)&&p?.kind==='prn'&&ds>=p.start&&(!p.end||ds<=p.end)
  });
  if(!rows.length)return '';
  return '<section class="list-group" aria-label="As needed"><h2 class="hs">As needed</h2>'+rows.map(function(x){
    var p=medicinePlan(x,ds),logs=(x.medPRN||[]).filter(function(r){return r.day===ds});
    return '<div class="gr med-prn" data-state="open"><div class="hm"><b>'+esc(x.name)+'</b><span>'+esc(p.dose||'As prescribed')+' · '+logs.length+' logged</span>'+
      logs.map(function(r){return '<button type="button" class="med-log-link" data-med-action="prnlog" data-med-id="'+esc(x.id)+'" data-med-day="'+ds+'" data-med-log="'+esc(r.id)+'">'+esc(r.time?f12(r.time):'Time not recorded')+(r.amount?' · '+esc(r.amount):'')+' · Edit</button>'}).join('')+'</div>'+
      (ds<=dk(new Date())?medActionButton('prnlog','Log dose',x,' data-med-day="'+ds+'"'):'')+'</div>'
  }).join('')+'</section>'
}
function medHistoryRows(days,id){
  var end=dk(new Date()),start=dk(addD(pd(end),1-days)),rows=[];
  HS.lists.Medicine.filter(function(x){return !id||x.id===id}).forEach(function(x){
    for(var d=pd(start);dk(d)<=end;d=addD(d,1)){
      var day=dk(d),p=medicinePlan(x,day),slots=medSlotsForDate(p,day),paused=medPausedOn(x,day);
      slots.forEach(function(slot,i){
        var r=medLogValue(x,day,i);
        // Do not assume unlogged doses during a paused/discontinued course were due.
        if(!r&&(paused||(!visibleMedicine(x)&&!x.medInactive?.length)))return;
        rows.push({x:x,day:day,slot:i,scheduled:medSlotText(slot),sortTime:r?.time||(slot.when==='exact'?slot.time:({morning:'07:00',noon:'12:00',afternoon:'15:00',evening:'18:00',night:'21:00',any:'99:99'})[slot.when]),status:r?.status||'',time:r?.time||'',amount:r?.amount||slot.amount||p.dose,note:r?.note||'',prn:false})
      });
      (x.medPRN||[]).filter(function(r){return r.day===day}).forEach(function(r){rows.push({x:x,day:day,logId:r.id,scheduled:'As needed',sortTime:r.time||'99:99',status:'taken',time:r.time,amount:r.amount||p?.dose||'',note:r.note,prn:true})})
    }
  });
  return rows.sort(function(a,b){return b.day.localeCompare(a.day)||a.sortTime.localeCompare(b.sortTime)||a.x.name.localeCompare(b.x.name)})
}
function medReportStats(rows){
  var scheduled=rows.filter(function(r){return !r.prn}),count=function(status){return scheduled.filter(function(r){return r.status===status}).length};
  return {total:scheduled.length,taken:count('taken'),skipped:count('skipped'),missed:count('missed'),unlogged:count(''),prn:rows.length-scheduled.length}
}
function medStatusText(status){return ({taken:'Taken',skipped:'Skipped',missed:'Missed','':'Not logged'})[status]||'Not logged'}
function medHistoryScreen(){
  var records=HS.lists.Medicine,tab=medHistoryTab,rows=tab==='history'?medHistoryRows(medHistoryDays,medHistoryFilter):[],st=medReportStats(rows);
  var controls='<div class="med-tabs"><button type="button" class="bk" data-med-action="medicines" aria-pressed="'+(tab==='medicines')+'">My medicines</button><button type="button" class="bk" data-med-action="history" aria-pressed="'+(tab==='history')+'">History & reports</button></div>';
  var groups='';
  if(tab==='medicines'){
    ['Active','Paused','Discontinued','Course ended'].forEach(function(status){
      var list=records.filter(function(x){return medLifeStatus(x)===status});
      if(!list.length)return;
      groups+='<h2 class="hs">'+status+'</h2>'+list.map(function(x){
        var p=x.medPlans?.[x.medPlans.length-1],dose=p?.dose||x.dose||'',action=status==='Active'?medActionButton('pause','Pause',x):status==='Paused'?medActionButton('resume','Resume',x):status==='Discontinued'?medActionButton('resume','Resume',x):'';
        return '<section class="gr med-record"><div class="hm med-record-info"><h3>'+esc(x.name)+'</h3><span>'+esc([dose,medLabelPlan(p)].filter(Boolean).join(' · '))+'</span>'+
          (p?'<span>'+esc(medDayText(p.start))+(p.end?' – '+esc(medDayText(p.end)):' · Ongoing')+'</span>':'')+
          (x.medNotes?'<span class="med-note">'+esc(x.medNotes)+'</span>':'')+'</div>'+
          '<div class="med-record-actions"><button type="button" class="bk med-action" data-a="ge" data-i="Medicine|'+esc(x.id)+'">Edit</button>'+medActionButton('show-history','History',x)+action+
          (status==='Discontinued'?'':medActionButton('archive','Discontinue',x))+'</div></section>'
      }).join('')
    });
    if(!groups)groups='<p class="empty">No medicines yet.</p>';
    groups+='<button class="add" data-a="gnew" data-i="Medicine">+ Add medicine</button>'
  }else{
    groups='<div class="wc med-report-controls"><label for="med-history-range">Period</label><select id="med-history-range">'+medOptions({'7':'Last 7 days','30':'Last 30 days','90':'Last 90 days'},String(medHistoryDays))+'</select>'+
    '<label for="med-history-filter">Medicine</label><select id="med-history-filter"><option value="">All medicines</option>'+records.map(function(x){return '<option value="'+esc(x.id)+'"'+(medHistoryFilter===x.id?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></div>'+
    '<div class="wc med-report-summary"><h3>Scheduled doses</h3><b class="med-adherence">'+(st.total?Math.round(100*st.taken/st.total)+'%':'–')+'</b><p class="hp">'+st.taken+' taken of '+st.total+' scheduled · '+st.prn+' as-needed doses</p><div class="bar"><i style="width:'+(st.total?100*st.taken/st.total:0)+'%"></i></div><div class="med-stat-grid">'+[['Taken',st.taken],['Skipped',st.skipped],['Missed',st.missed],['Not logged',st.unlogged]].map(function(x){return '<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>'}).join('')+'</div><p class="hp">Includes today’s scheduled doses. Unlogged doses are not automatically missed.</p></div>';
    groups+='<h2 class="hs">Dose history</h2>'+(rows.length?rows.map(function(r){return '<div class="gr med-history-row" data-state="'+(r.status==='taken'?'completed':'open')+'"><div class="hm"><b>'+esc(r.x.name)+'</b><span>'+esc(medDayText(r.day)+' · '+r.scheduled)+'</span><span>'+esc(medStatusText(r.status)+(r.time?' · '+f12(r.time):'')+(r.amount?' · '+(r.status==='taken'?'':'Planned ')+r.amount:''))+'</span>'+(r.note?'<span>'+esc(r.note)+'</span>':'')+'</div>'+medActionButton(r.prn?'prnlog':'log','Edit log',r.x,' data-med-day="'+r.day+'"'+(r.prn?' data-med-log="'+esc(r.logId)+'"':' data-med-index="'+r.slot+'"'))+'</div>'}).join(''):'<p class="empty">No doses in this period.</p>')
  }
  return listSectionStart('Medicine','med-history-page')+sectionHeader('Medicines & History','Your private medical records')+'<button type="button" class="bk med-back" data-med-action="today">‹ Back</button>'+controls+
    '<div class="med-report-buttons">'+medActionButton('pdf','Medication list (PDF)')+(tab==='history'?medActionButton('history-pdf','History report (PDF)'):'')+'</div>'+groups+'</div>'
}
function medLogScreen(){
  var d=medLogDraft,x=HS.lists.Medicine.find(function(r){return r.id===d.id}),p=medicinePlan(x,d.day),slot=medSlotsForDate(p,d.day)[d.index];
  return listSectionStart('Medicine','list-editor med-log-page')+sectionHeader(d.prn?'Log as-needed dose':'Dose log',x.name)+
    '<form id="med-log-form"><div class="wc"><h3>'+esc(medDayText(d.day))+(slot?' · '+esc(medSlotText(slot)):'')+'</h3>'+
    (!d.prn?'<label for="med-log-status">Status</label><select id="med-log-status">'+medOptions({'':'Not logged',taken:'Taken',skipped:'Skipped',missed:'Missed'},d.status)+'</select>':'')+
    '<div id="med-intake-fields"'+(!d.prn&&d.status!=='taken'?' hidden':'')+'><label for="med-log-time">Actual time taken</label><input id="med-log-time" type="time" value="'+esc(d.time)+'"><label for="med-log-amount">Amount taken</label><input id="med-log-amount" maxlength="160" value="'+esc(d.amount)+'"></div><div id="med-log-note-field"'+(!d.prn&&!d.status?' hidden':'')+'><label for="med-log-note">Notes</label><textarea id="med-log-note" rows="3" maxlength="1000">'+esc(d.note)+'</textarea></div><p class="hp">Only record what actually happened. This does not alter your prescribed schedule or Calendar alerts.</p><p role="alert" id="med-log-error" class="ms" hidden></p></div><div class="list-editor-actions"><button type="button" class="bk" data-med-action="cancel-log">‹ Back</button><button type="submit" class="add">Save log</button></div>'+(d.prn&&d.logId?medActionButton('remove-prn','Remove this log',x):'')+'</form></div>'
}
function medOpenLog(x,day,i,prn,logId){
  if(!x||!validDay(day)||day>dk(new Date()))return;
  var p=medicinePlan(x,day),slots=medSlotsForDate(p,day);
  if(prn?(!p||p.kind!=='prn'||day<p.start||(p.end&&day>p.end)):(!Number.isInteger(i)||i<0||i>=slots.length))return;
  var r=prn?(x.medPRN||[]).find(function(r){return r.id===logId&&r.day===day}):medLogValue(x,day,i);
  if(logId&&!r)return;
  medLogDraft={id:x.id,day:day,index:i,prn:prn,logId:logId||'',back:view==='home'?'home':medScreen,status:r?.status||'taken',time:r?r.time:day===dk(new Date())?medLocalNow():'',amount:r?.amount||(!prn?slots[i].amount:'')||p.dose,note:r?.note||''};
  view='Medicine';medScreen='log';renderAtTop()
}
function medFinishLog(){
  var back=medLogDraft?.back||'today';medLogDraft=null;if(back==='home'){view='home';medScreen='today'}else medScreen=back;renderAtTop()
}
function medLogError(msg){var el=document.getElementById('med-log-error');if(el){el.hidden=false;el.textContent=msg}}
function medSubmitLog(){
  if(view!=='Medicine'||medScreen!=='log'||!medLogDraft||demoMode&&privacyHidden)return;
  var d=medLogDraft,x=HS.lists.Medicine.find(function(r){return r.id===d.id});if(!x)return;
  var status=d.prn?'taken':document.getElementById('med-log-status').value,time=document.getElementById('med-log-time').value,amount=document.getElementById('med-log-amount').value.trim(),note=document.getElementById('med-log-note').value.trim();
  if(d.day>dk(new Date())||(time&&!calTime(time))){medLogError('Check the date and time.');return}
  if(status==='taken'&&d.day===dk(new Date())&&time&&time>medLocalNow()){medLogError('Actual intake time cannot be in the future.');return}
  if(status!=='taken'){time='';amount=''}
  var ok;
  if(d.prn){
    var rows=(x.medPRN||[]).filter(function(r){return r.id!==d.logId});
    rows.push({id:d.logId||uid(),day:d.day,status:'taken',time:time,amount:amount,note:note});x.medPRN=rows;ok=hsave()
  }else ok=medSetLog(x,d.day,d.index,status,time,amount,note);
  if(ok)medFinishLog();else medLogError(storageIssue||'Nothing was saved.')
}
function medChangeLife(x,action){
  var now=dk(new Date()),periods=(x.medInactive||[]).map(function(p){return Object.assign({},p)}),last=periods[periods.length-1],updated=Object.assign({},x);
  if(action==='resume'){
    if(!confirm('Resume this medication only if it matches your current instructions. Continue?'))return;
    if(last&&!last.end)last.end=now;
    updated.status='active';
  }else{
    if(!confirm((action==='archive'?'Discontinue':'Pause')+' this medication in Praxis? Its existing history will be kept.'))return;
    if(!last||last.end)periods.push({start:now,end:''});
    updated.status=action==='archive'?'archived':'inactive'
  }
  updated.medInactive=periods;
  var job;try{job=calStage('Medicine',x,updated,action==='resume'&&!!updated.calendarReminder)}catch(e){alert(e.message);return}
  var lists=Object.assign({},HS.lists,{Medicine:HS.lists.Medicine.map(function(r){return r.id===x.id?updated:r})});
  if(writeState(Object.assign({},HS,{lists:lists}),false)){medScreen='today';renderAtTop();if(job)calAdvance(job)}else{medLogMessage=storageIssue;render()}
}
function medUIAction(b){
  if(view!=='Medicine'||privacyHidden||hbad||listEditorOpen)return;
  var a=b.dataset.medAction,x=HS.lists.Medicine.find(function(r){return r.id===b.dataset.medId}),day=b.dataset.medDay||dk(sel);
  if(a==='today'){medScreen='today';medLogDraft=null;renderAtTop()}
  else if(a==='medicines'||a==='history'){medScreen='history';medHistoryTab=a;renderAtTop()}
  else if(a==='view-day'&&validDay(day)){sel=pd(day);renderAtTop()}
  else if(a==='show-history'&&x){medHistoryFilter=x.id;medScreen='history';medHistoryTab='history';renderAtTop()}
  else if(a==='log'||a==='prnlog')medOpenLog(x,day,Number(b.dataset.medIndex),a==='prnlog',b.dataset.medLog);
  else if(a==='cancel-log')medFinishLog();
  else if(a==='remove-prn'&&x&&medLogDraft?.logId&&confirm('Remove this recorded dose?')){x.medPRN=(x.medPRN||[]).filter(function(r){return r.id!==medLogDraft.logId});if(hsave())medFinishLog();else medLogError(storageIssue)}
  else if(['pause','resume','archive'].includes(a)&&x)medChangeLife(x,a);
  else if(a==='pdf'||a==='history-pdf')medExportPDF(a==='history-pdf')
}
document.addEventListener('click',function(e){var b=e.target.closest('button[data-med-action]');if(b&&b.dataset.medAction){e.preventDefault();medUIAction(b)}});
document.addEventListener('submit',function(e){if(e.target.id==='med-log-form'){e.preventDefault();medSubmitLog()}});
document.addEventListener('change',function(e){
  if(view!=='Medicine')return;
  if(medScreen==='log'&&e.target.id==='med-log-status'){document.getElementById('med-intake-fields').hidden=e.target.value!=='taken';document.getElementById('med-log-note-field').hidden=!e.target.value;return}
  if(medScreen!=='history')return;
  if(e.target.id==='med-history-range'){medHistoryDays=Number(e.target.value);render()}
  else if(e.target.id==='med-history-filter'){medHistoryFilter=e.target.value;render()}
});
/* Local PDF generation: a small page renderer, using device fonts so medicine
   names and notes are not uploaded or limited to ASCII. */
function medPDF(title,lines,subtitle,accent){
  var W=1000,H=1414,margin=65,bottom=H-90,pages=[],canvas,ctx,y,page=0;
  function begin(){
    canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
    ctx.fillStyle=accent||'#9f4265';ctx.fillRect(margin,54,W-margin*2,5);
    ctx.font='bold 37px system-ui, sans-serif';ctx.fillStyle='#18243e';ctx.fillText('Praxis · '+title,margin,110);
    ctx.font='21px system-ui, sans-serif';ctx.fillStyle='#53627a';ctx.fillText((subtitle||'Private medication records')+' · '+new Date().toLocaleDateString('en-GB'),margin,148);
    y=195;page++
  }
  function finish(){
    ctx.font='18px system-ui, sans-serif';ctx.fillStyle='#53627a';ctx.fillText('Praxis  |  '+page,margin,H-45);
    var raw=atob(canvas.toDataURL('image/jpeg',.88).split(',')[1]);pages.push(Uint8Array.from(raw,function(c){return c.charCodeAt(0)}))
  }
  function wrap(text,max){
    var out=[],line='';String(text).split(/\r?\n/).forEach(function(part,j){
      if(j&&line){out.push(line);line=''}
      part.split(/\s+/).forEach(function(word){
        if(!word)return;
        var test=line?line+' '+word:word;
        if(ctx.measureText(test).width<=max){line=test;return}
        if(line){out.push(line);line=''}
        for(var ch of word){if(ctx.measureText(line+ch).width>max&&line){out.push(line);line=''}line+=ch}
      })
    });if(line)out.push(line);return out.length?out:['']
  }
  begin();
  lines.forEach(function(item){
    var strong=!!item.bold,font=(strong?'bold 28px':'23px')+' system-ui, sans-serif';
    ctx.font=font;var wrapped=wrap(item.text,W-2*margin);
    wrapped.forEach(function(line){
      if(y+35>bottom){finish();begin();ctx.font=font}
      ctx.fillStyle=strong?'#24344e':'#34445a';ctx.fillText(line,margin,y);y+=strong?40:34
    });y+=item.gap||5
  });finish();
  var enc=new TextEncoder(),chunks=[],offsets=[0],size=0;
  function push(v){var bytes=typeof v==='string'?enc.encode(v):v;chunks.push(bytes);size+=bytes.length}
  function obj(n,v){offsets[n]=size;push(n+' 0 obj\n');push(v);push('\nendobj\n')}
  push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  var kids=pages.map(function(_,i){return (3+i*3)+' 0 R'}).join(' ');
  obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+kids+'] >>');
  pages.forEach(function(jpeg,i){
    var n=3+i*3,stream='q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';
    obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
    offsets[n+1]=size;push((n+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');push(jpeg);push('\nendstream\nendobj\n');
    obj(n+2,'<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'endstream')
  });
  var xref=size;push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(var n=1;n<offsets.length;n++)push(String(offsets[n]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'})
}
function medReportLines(history){
  var lines=[],add=function(t,b,g){lines.push({text:t,bold:b,gap:g})};
  if(history){
    var rows=medHistoryRows(medHistoryDays,medHistoryFilter),st=medReportStats(rows);
    add('Last '+medHistoryDays+' days'+(medHistoryFilter?' · '+(HS.lists.Medicine.find(function(x){return x.id===medHistoryFilter})?.name||''):'') ,true);
    add(st.taken+' taken of '+st.total+' scheduled · '+st.skipped+' skipped · '+st.missed+' missed · '+st.unlogged+' not logged · '+st.prn+' as needed',false,20);
    rows.forEach(function(r){add(r.x.name+' · '+medDayText(r.day),true);add(r.scheduled+' · '+medStatusText(r.status)+(r.time?' · '+f12(r.time):'')+(r.amount?' · '+(r.status==='taken'?'':'Planned ')+r.amount:''));if(r.note)add('Notes: '+r.note);add('',false,7)});
    if(!rows.length)add('No log entries or scheduled doses in this period.')
  }else{
    add('Current and past medications',true,10);
    HS.lists.Medicine.forEach(function(x){
      var p=x.medPlans?.[x.medPlans.length-1];add(x.name+' · '+medLifeStatus(x),true);
      add([p?.dose||x.dose||'',medLabelPlan(p)].filter(Boolean).join(' · '));
      if(p){add('Start: '+p.start+'   End: '+(p.end||'Ongoing'));if(p.kind!=='prn'&&!(p.kind==='interval'&&p.unit==='hours'))p.slots.forEach(function(slot){add(medSlotText(slot)+(slot.amount?' · '+slot.amount:''))})}
      if(x.medNotes)add('Notes: '+x.medNotes);add('',false,12)
    });
    if(!HS.lists.Medicine.length)add('No medicines recorded.')
  }
  add('Self-reported records, not a prescription. Verify treatment instructions with your healthcare professional.',false,8);
  return lines
}
function medExportPDF(history){
  if(privacyHidden||hbad)return;
  try{
    var blob=medPDF(history?'Dose history':'Medication list',medReportLines(history)),name='Praxis-'+(history?'Dose-History':'Medication-List')+'-'+dk(new Date())+'.pdf';
    var file=typeof File==='function'?new File([blob],name,{type:'application/pdf'}):null;
    function download(){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
    if(file&&navigator.canShare?.({files:[file]})){navigator.share({files:[file],title:name}).catch(function(e){if(e.name!=='AbortError')download()})}else download()
  }catch(e){alert('The PDF could not be generated. Your saved records have not changed.')}
}
function medLatestLog(x){return x?Object.keys(x.medTaken||{}).concat(Object.keys(x.medLogs||{}),(x.medPRN||[]).map(function(r){return r.day})).sort().pop():null}
function beginMedDraft(x){
  var p=x&&x.medPlans&&x.medPlans[x.medPlans.length-1];
  medStep=1;
  medDraft={name:x?x.name:'',dose:p?p.dose:(x?[x.dose,x.frequency].filter(Boolean).join(' · '):''),
    kind:p?(p.kind==='weekdays'&&p.days.length===1&&p.slots.length===1?'weekly':p.kind):(x?'legacy':''),
    days:p?p.days.slice():[],weeklyDay:p&&p.days.length===1?p.days[0]:null,monthDay:p&&p.monthDay||null,start:p?p.start:dk(new Date()),end:p?p.end:'',
    slots:p?p.slots.map(function(s){return Object.assign({},s)}):[{when:x&&x.time?'exact':'any',time:x&&x.time||''}],calendarReminder:x?.calendarReminder||'',calendarTimes:(x?.calendarTimes||[]).slice(),notes:x?.medNotes??x?.body??'',unit:p?.unit||'days',every:p?.every||2,anchor:p?.anchor||''}
}
function medOptions(values,chosen){
  return Object.keys(values).map(function(v){return '<option value="'+esc(v)+'"'+(v===chosen?' selected':'')+'>'+esc(values[v])+'</option>'}).join('')
}
var MED_CHOICES={
  daily:['Every day','One or more doses each day.'],
  weekly:['Once a week','One dose on a fixed weekday.'],
  weekdays:['Specific weekdays','Select the days and set the doses for each of those days.'],
  monthly:['Once a month','One dose on the same calendar date each month.'],
  interval:['Custom interval','Every X hours, days or weeks.'],
  prn:['As needed','Log when taken, without scheduled reminders.'],
  legacy:['Keep without a schedule','Keep the existing entry and check as they are.']
};
function medEditor(){
  var x=medDraft,first=medStep===1,review=medStep===3,legacy=x.kind==='legacy',hourly=x.kind==='interval'&&x.unit==='hours',prn=x.kind==='prn',single=x.kind==='weekly'||x.kind==='monthly'||hourly||prn;
  var old=HS.lists.Medicine.find(function(r){return r.id===editListId}),last=medLatestLog(old);
  var editNote=last&&last>=dk(new Date())?' Schedule changes apply from '+medDayText(dk(addD(pd(last),1)))+' to keep logged doses intact.':'';
  var kinds=['daily','weekly','weekdays','monthly','interval','prn'];
  if(old&&!old.medPlans)kinds.push('legacy');
  var choices=kinds.map(function(k,i){
    var entry=MED_CHOICES[k];
    return '<button type="button" id="med-choice-'+k+'" class="med-choice" data-a="mkind" data-i="Medicine|'+k+'" aria-label="'+entry[0]+'" aria-pressed="'+(x.kind===k)+'"><span class="med-choice-num" aria-hidden="true">'+(i+1)+'</span><span><b>'+entry[0]+'</b><small>'+entry[1]+'</small></span><span class="med-choice-mark" aria-hidden="true">'+(x.kind===k?'✓':'')+'</span></button>'
  }).join('');
  var weekdays=(x.kind==='weekly'||x.kind==='weekdays')?'<h3 class="med-field-caption">'+(single?'Choose the weekday':'Choose the weekdays')+'</h3><div class="med-weekdays" role="group" aria-label="Scheduled weekdays">'+MED_DAYS.map(function(d,i){
    return '<button type="button" data-a="mday" data-i="Medicine|'+i+'" aria-label="'+d+'" aria-pressed="'+(single?x.weeklyDay===i:x.days.includes(i))+'">'+d.slice(0,2)+'</button>'
  }).join('')+'</div>':'';
  var monthly=x.kind==='monthly'?'<label for="med-month-day">Day of the month</label><select id="med-month-day" required><option value="">Choose the calendar date</option>'+
    Array.from({length:31},function(_,i){var day=i+1;return '<option value="'+day+'"'+(day===x.monthDay?' selected':'')+'>'+day+'</option>'}).join('')+'</select>'+
    '<p class="hp">If a month doesn’t have that date, Praxis won’t move or schedule a dose for that month.</p>':'';
  var count=!single?'<label for="med-count">Doses per scheduled day</label><select id="med-count">'+Array.from({length:12},function(_,i){return '<option'+(i+1===x.slots.length?' selected':'')+'>'+(i+1)+'</option>'}).join('')+'</select>':'';
  var selection=first?'<label for="gn">Medication name</label><input id="gn" maxlength="80" required value="'+esc(x.name)+'">'+
    '<label for="gq">'+(legacy?'Existing dose / frequency':'Amount per dose')+'</label><input id="gq" maxlength="160" placeholder="'+(legacy?'':'As prescribed')+'" value="'+esc(x.dose)+'">'+
    '<label for="med-notes">Notes</label><textarea id="med-notes" rows="2" maxlength="2000">'+esc(x.notes)+'</textarea><h3 class="med-field-caption">How often?</h3><p class="hp med-choice-help">Choose the schedule you were given.</p><div class="med-choices" role="group" aria-label="How often?">'+choices+'</div>':'';
  var settings=medStep!==2?'':legacy?'<p class="hp">This entry has no scheduled doses. Its existing check will be kept.</p>':'<p class="hp med-summary">'+esc(medDraftSummary(x))+'</p>'+weekdays+monthly+(x.kind==='interval'?'<label for="med-every">Every</label><input id="med-every" type="number" min="1" max="'+(hourly?24:99)+'" value="'+esc(x.every)+'"><label for="med-unit">Interval unit</label><select id="med-unit">'+medOptions({hours:'Hours',days:'Days',weeks:'Weeks'},x.unit)+'</select>':'')+(hourly?'<label for="med-anchor">First dose time</label><input type="time" id="med-anchor" value="'+esc(x.anchor)+'"><p class="hp">Fixed local-clock intervals continue through midnight. They do not change based on when you log a dose.</p>':prn?'':count)+
    (hourly||prn?[]:single?x.slots.slice(0,1):x.slots).map(function(slot,i){return '<div class="med-slot"><label for="med-when-'+i+'">Dose '+(i+1)+' timing</label><select id="med-when-'+i+'" data-med-slot="'+i+'">'+medOptions(MED_TIMES,slot.when)+'</select>'+
      (slot.when==='exact'?'<label for="med-time-'+i+'">Time for dose '+(i+1)+'</label><input type="time" id="med-time-'+i+'" value="'+esc(slot.time)+'" required>':'')+
      (!single&&x.slots.length>1?'<label for="med-amount-'+i+'">Amount for dose '+(i+1)+'</label><input id="med-amount-'+i+'" maxlength="160" placeholder="'+esc(x.dose||'Use amount per dose')+'" value="'+esc(slot.amount||'')+'">':'')+'</div>'}).join('')+
    '<div class="med-dates"><div><label for="med-start">Start date</label><input type="date" id="med-start" value="'+esc(x.start)+'" required></div><div><label for="med-end">End date</label><input type="date" id="med-end" value="'+esc(x.end)+'"></div></div>'+
    calMedFields(x)+'<p class="hp">'+esc(editNote)+'</p>';
  var title=editListId?'Edit medicine':'New medicine',subtitle=first?'Choose a schedule':review?'Review your medicine':'Schedule details';
  var steps='<div class="sg" aria-hidden="true">'+[1,2,3].map(function(n){return '<i'+(n<=medStep?' class="on"':'')+'></i>'}).join('')+'</div>';
  return listSectionStart('Medicine','list-editor med-editor')+'<header class="wt"><div><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>'+subtitle+'</p></div><span class="bd" aria-label="Step '+medStep+' of 3">'+medStep+' of 3</span></header>'+steps+
    '<form id="list-editor-form" aria-labelledby="list-editor-title">'+(review?medReview(x,old,editNote):'<div class="wc">'+selection+settings+'</div>')+'<p id="list-editor-error" role="alert" class="ms" hidden></p>'+
    '<div class="list-editor-actions"><button type="button" class="bk" data-a="'+(first?'gx':'mback')+'" data-i="Medicine">‹ Back</button>'+
    '<button type="submit" class="add" data-a="ga" data-i="Medicine">'+(review?(editListId?'Save changes':'Save medicine'):'Continue →')+'</button></div></form></div>'
}
function medReview(x,old,editNote){
  var legacy=x.kind==='legacy',hourly=x.kind==='interval'&&x.unit==='hours',prn=x.kind==='prn',single=x.kind==='weekly'||x.kind==='monthly'||hourly||prn;
  var details=rvr('Name',x.name.trim())+rvr(legacy?'Dose / frequency':'Amount per dose',x.dose.trim()||'Not entered')+(x.notes.trim()?rvr('Notes',x.notes.trim()):'');
  var schedule=rvr('Frequency',legacy?'No schedule':medDraftSummary(x));
  if(legacy)schedule+=rvr('Existing time',old&&old.time?f12(old.time):'Not set');
  else{
    var fmt=function(d){return pd(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
    schedule+=(hourly?rvr('First dose time',f12(x.anchor)):prn?rvr('Dose timing','As needed'):(single?x.slots.slice(0,1):x.slots).map(function(slot,i){return rvr('Dose '+(i+1)+' timing',medSlotText(slot)+(slot.amount?' · '+slot.amount:''))}).join(''))+
      rvr('Start date',fmt(x.start))+rvr('End date',x.end?fmt(x.end):'No end date');
    if(x.kind==='monthly'&&x.monthDay>28)schedule+='<p class="hp">Months without day '+x.monthDay+' won’t have a scheduled dose.</p>';
    schedule+=rvr('Reminder',x.calendarReminder||'No reminder set');
    if(x.calendarReminder&&!hourly&&!prn)schedule+=(single?x.slots.slice(0,1):x.slots).map(function(s,i){return rvr('Calendar alert '+(i+1),f12(s.when==='exact'?s.time:x.calendarTimes[i]))}).join('');
    if(editNote)schedule+='<p class="hp">'+esc(editNote.trim())+'</p>';
  }
  return '<div class="med-review">'+medReviewCard('Medicine details',1,details)+medReviewCard('Schedule',2,schedule)+'</div>'
}
function medReviewCard(title,step,rows){
  return '<section class="wc" aria-label="'+title+'"><div class="rh"><h2>'+title+'</h2><button type="button" data-a="mgoto" data-i="Medicine|'+step+'" aria-label="Edit '+title.toLowerCase()+'">Edit</button></div>'+rows+'</section>'
}
function openMedStep(step){medStep=step;renderAtTop();focusListScreen('list-editor-title')}
function medDraftSummary(x){
  if(x.kind==='prn')return 'As needed';
  if(x.kind==='interval')return 'Every '+x.every+' '+x.unit+(x.unit==='hours'?' · '+(x.anchor?f12(x.anchor):'Choose first time'):' · '+x.slots.length+' dose(s) per scheduled day');
  if(x.kind==='monthly')return x.monthDay?'Once a month · Day '+x.monthDay:'Once a month';
  if(x.kind==='weekly')return x.weeklyDay===null?'Once a week':'Once a week · '+MED_DAYS[x.weeklyDay];
  if(x.kind==='weekdays'&&!x.days.length)return 'Specific weekdays';
  var days=x.kind==='daily'?7:x.days.length;
  return (x.kind==='daily'?'Every day':x.days.map(function(d){return MED_DAYS[d]}).join(', '))+
    ' · '+x.slots.length+(x.slots.length===1?' dose':' doses')+' per scheduled day · '+days*x.slots.length+' per week'
}
function selectMedKind(kind){
  if(medStep!==1||!Object.hasOwnProperty.call(MED_CHOICES,kind))return;
  var old=HS.lists.Medicine.find(function(x){return x.id===editListId&&!x.medPlans});
  if(kind==='legacy'&&!old)return;
  if(old){
    var combined=[old.dose,old.frequency].filter(Boolean).join(' · ');
    if(medDraft.kind==='legacy'&&kind!=='legacy'&&medDraft.dose===combined)medDraft.dose=old.dose||'';
    else if(kind==='legacy'&&medDraft.dose===(old.dose||''))medDraft.dose=combined
  }
  medDraft.kind=kind;if(kind==='prn')medDraft.calendarReminder='';redrawMed('med-choice-'+kind)
}
function syncMedDraft(){
  var get=function(id){return document.getElementById(id)};
  if(medStep===1){medDraft.name=get('gn').value;medDraft.dose=get('gq').value;medDraft.notes=get('med-notes').value}
  else if(medStep===2&&medDraft.kind!=='legacy'){
    var month=get('med-month-day');if(month)medDraft.monthDay=Number(month.value)||null;
    var every=get('med-every'),unit=get('med-unit'),anchor=get('med-anchor');if(every)medDraft.every=Number(every.value);if(unit)medDraft.unit=unit.value;if(anchor)medDraft.anchor=anchor.value;
    medDraft.start=get('med-start').value;medDraft.end=get('med-end').value;
    medDraft.slots.forEach(function(s,i){var t=get('med-time-'+i),a=get('med-amount-'+i);if(t)s.time=t.value;if(a)s.amount=a.value});
    var al=get('med-cal-alert');if(al)medDraft.calendarReminder=al.value;
    medDraft.calendarTimes=medDraft.slots.map(function(s,i){var t=get('med-cal-time-'+i);return t?t.value:medDraft.calendarTimes[i]||''})
  }
}
function redrawMed(id){
  render();var target=document.getElementById(id);if(target?.tagName!=='SELECT')focusListScreen(id)
}
function medSubmit(){
  syncMedDraft();
  var x=medDraft,L=HS.lists.Medicine,old=L.find(function(r){return r.id===editListId});
  if(!x.name.trim()){listEditorError('Enter a medication name.');focusListScreen('gn');return}
  if(!x.kind){listEditorError('Choose a schedule.');focusListScreen('med-choice-daily');return}
  if(medStep===1){openMedStep(2);return}
  if(medStep===2&&x.kind==='legacy'){openMedStep(3);return}
  var item=Object.assign({id:uid(),done:false},old,{name:x.name.trim()});
  if(x.notes.trim()!==(old?.medNotes??old?.body??'')||old?.medNotes!==undefined)item.medNotes=x.notes.trim();
  if(x.kind==='legacy'){
    if(x.dose.trim()!==[item.dose,item.frequency].filter(Boolean).join(' · ')){
      item.dose=x.dose.trim();delete item.frequency
    }
  }else{
    if(x.kind==='weekdays'&&!x.days.length){listEditorError('Choose at least one weekday.');return}
    if(x.kind==='weekly'&&x.weeklyDay===null){listEditorError('Choose the weekday.');return}
    if(x.kind==='monthly'&&!x.monthDay){listEditorError('Choose the day of the month.');focusListScreen('med-month-day');return}
    var hourly=x.kind==='interval'&&x.unit==='hours',prn=x.kind==='prn',single=['weekly','monthly'].includes(x.kind)||hourly||prn;
    var slots=hourly||prn?[{when:'any',time:''}]:single?x.slots.slice(0,1):x.slots;
    if(x.kind==='interval'&&(!Number.isInteger(x.every)||x.every<1||x.every>(hourly?24:99))){listEditorError('Enter a valid interval.');return}
    if(hourly&&!calTime(x.anchor)){listEditorError('Choose the first dose time.');return}
    if(!validDay(x.start)||(x.end&&(!validDay(x.end)||x.end<x.start))){listEditorError('End date cannot be before the start date.');return}
    if(slots.some(function(s){return s.when==='exact'&&!s.time})){listEditorError('Enter a time for every dose set to Specific time.');return}
    if(x.calendarReminder&&!demoMode&&!hourly&&!prn){
      var rt=slots.map(function(s,i){return s.when==='exact'?s.time:x.calendarTimes[i]||''});
      if(rt.some(function(t){return !calTime(t)})){listEditorError('Set an exact reminder time for each dose.');return}
      if(new Set(rt).size!==rt.length){listEditorError('Choose different reminder times for each dose.');return}
    }
    if(medStep===2){openMedStep(3);return}
    var now=dk(new Date()),plans=item.medPlans||[],prev=plans[plans.length-1];
    var plan={effective:now,start:x.start,end:x.end,kind:x.kind==='weekly'?'weekdays':x.kind,
      days:x.kind==='weekly'?[x.weeklyDay]:x.kind==='weekdays'?x.days.slice().sort():[],
      dose:x.dose.trim(),slots:slots.map(function(s){var out={when:s.when,time:s.when==='exact'?s.time:''};if(s.amount&&s.amount.trim())out.amount=s.amount.trim();return out})};
    if(x.kind==='interval'){plan.every=x.every;plan.unit=x.unit;if(hourly)plan.anchor=x.anchor}
    if(x.kind==='monthly')plan.monthDay=x.monthDay;
    if(!prev)plan.effective=x.start<now?x.start:now;
    var latestLog=medLatestLog(item);
    if(prev&&latestLog&&latestLog>=now)plan.effective=dk(addD(pd(latestLog),1));
    if(!prev||JSON.stringify(Object.assign({},plan,{effective:prev.effective}))!==JSON.stringify(prev)){
      item.medPlans=plans.filter(function(p){return p.effective<plan.effective}).concat(plan)
    }
  }
  if(x.kind!=='legacy'&&x.kind!=='prn'&&x.calendarReminder){item.calendarReminder=x.calendarReminder;item.calendarTimes=x.calendarTimes.slice(0,['weekly','monthly'].includes(x.kind)||(x.kind==='interval'&&x.unit==='hours')?1:x.slots.length)}else{delete item.calendarReminder;delete item.calendarTimes}
  var job;
  try{job=calStage('Medicine',old,item,!!item.calendarReminder)}catch(e){listEditorError(e.message);return}
  var lists=Object.assign({},HS.lists,{Medicine:old?L.map(function(r){return r.id===item.id?item:r}):L.concat(item)});
  if(!writeState(Object.assign({},HS,{lists:lists}),false)){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;medDraft=null;medLogMessage='';if(job)medScreen='today';renderAtTop();focusSectionAdd();if(job)calAdvance(job)
}
document.addEventListener('change',function(e){
  if(view!=='Medicine'||!listEditorOpen||!medDraft)return;
  var t=e.target,id=t.id;
  if(id==='med-cal-alert'||id==='med-unit'){syncMedDraft();redrawMed(id)}
  else if(id==='med-month-day'){syncMedDraft();document.querySelector('.med-summary').textContent=medDraftSummary(medDraft)}
  else if(id==='med-count'){
    syncMedDraft();
    while(medDraft.slots.length<Number(t.value))medDraft.slots.push({when:'any',time:''});
    medDraft.slots.length=Number(t.value);medDraft.calendarTimes.length=medDraft.slots.length;redrawMed(id)
  }else if(t.dataset.medSlot!==undefined){
    syncMedDraft();var i=Number(t.dataset.medSlot),slot=medDraft.slots[i];
    if(slot&&slot.when!==t.value){slot.when=t.value;slot.time='';medDraft.calendarTimes[i]=''}
    redrawMed(id)
  }
});

/* --- Becoming: local weekly review --- */
var reviewOffset=0,reviewMessage='';
function validReviews(rs){
  return validObject(rs)&&Object.keys(rs).every(function(day){
    var r=rs[day];
    return validDay(day)&&pd(day).getDay()===1&&validObject(r)&&REVIEW_FIELDS.every(function(k){
      return typeof r[k]==='string'&&r[k].length<=(k==='action'?80:1200)
    })&&['','Body','Mind','Growth'].includes(r.focus)&&
    (r.taskId===undefined||safeId(r.taskId));
  })
}
function reviewWeek(){return addD(mw(today),reviewOffset*7)}
function reviewStats(start,end){
  var first=dk(start),last=dk(end),now=dk(today),habitDays=0,loggedDays=new Set();
  HS.habits.forEach(function(h){
    var log=HS.log[h.id]||{};
    Object.keys(log).forEach(function(day){
      if(day<first||day>last||day>now||!log[day].some(function(x){return x==='done'||x==='x'||SLK.includes(x)}))return;
      habitDays++;loggedDays.add(day);
    });
  });
  var tasks=0,done=0;
  HS.lists['To-do'].forEach(function(t){
    if(!t.taskRepeat){if(t.date&&t.date>=first&&t.date<=last){tasks++;if(t.done)done++}return}
    for(var day=first;day<=last;day=dk(addD(pd(day),1))){if(todoIsOccurrence(t,day)){tasks++;if(todoLogged(t,day))done++}}
  });
  return {habitDays:habitDays,days:loggedDays.size,tasks:tasks,done:done};
}
function reviewField(id,label,val){
  return '<label for="rv-'+id+'">'+label+'</label><textarea id="rv-'+id+'" rows="2" maxlength="1200">'+esc(val||'')+'</textarea>';
}
function reviewScreen(){
  var week=reviewWeek(),end=addD(week,6),key=dk(week),r=(HS.reviews||{})[key]||{},s=reviewStats(week,end);
  var dformat={day:'numeric',month:'short'},ef={day:'numeric',month:'short',year:'numeric'};
  var here=reviewOffset===0?'This week':reviewOffset===-1?'Last week':'Week of '+week.toLocaleDateString('en-GB',dformat);
  var next=addD(mw(today),7).toLocaleDateString('en-GB',dformat);
  var taskExists=!!r.taskId&&HS.lists['To-do'].some(function(t){return t.id===r.taskId});
  return '<div class="sv becoming">'+sectionHeader('Becoming','Look back. Choose what comes next.')+(typeof bPage!=='undefined'&&bPage==='reflection'?'<button class="bk b-back" type="button" data-baction="b-back">‹ Back</button>':'')+
    '<section class="wc rv-card" aria-labelledby="rv-week"><div class="rv-nav"><button type="button" data-a="rv-prev" aria-label="Previous week">‹</button><div><h2 id="rv-week">'+here+'</h2><p>'+week.toLocaleDateString('en-GB',dformat)+' – '+end.toLocaleDateString('en-GB',ef)+'</p></div><button type="button" data-a="rv-next" aria-label="Next week"'+(reviewOffset===0?' disabled':'')+'>›</button></div>'+
    '<div class="rv-stats"><div><strong>'+s.habitDays+'</strong><span>Habit check-ins</span><small>Across '+s.days+' '+(s.days===1?'day':'days')+'; max one per habit per day</small></div><div><strong>'+s.done+'/'+s.tasks+'</strong><span>Tasks due that week</span><small>Currently marked done</small></div></div></section>'+
    '<section class="wc rv-card"><h2>Weekly reflection</h2><p>Two minutes. Start wherever you like.</p>'+
    reviewField('worked','What worked?',r.worked)+reviewField('blocked','What got in the way?',r.blocked)+reviewField('change',"What's one change worth trying next week?",r.change)+
    '<label for="rv-focus">Focus</label><select id="rv-focus"><option value="">No focus</option>'+['Body','Mind','Growth'].map(function(f){return '<option'+(r.focus===f?' selected':'')+'>'+f+'</option>'}).join('')+'</select>'+
    '<label for="rv-action">One action</label><input id="rv-action" maxlength="80" value="'+esc(r.action||'')+'" placeholder="e.g. Try two shorter workouts">'+
    '<p class="rv-action-note">New actions start the week of '+next+'.</p><div class="rv-actions"><button class="pr" type="button" data-a="rv-save">Save review</button><button type="button" class="bk" data-a="rv-task"'+(taskExists?' disabled':'')+'>'+(taskExists?'Added to To-do':'Add to To-do')+'</button><button type="button" class="bk" data-a="rv-habit">Set up a habit</button></div>'+
    '<p class="rv-message" role="status">'+esc(reviewMessage||(HS.reviews&&HS.reviews[key]?'Saved on this device.':'Reviews stay on this device and are included in JSON backups.'))+'</p></section></div>';
}
function reviewDraft(){
  var out={};
  REVIEW_FIELDS.forEach(function(k){out[k]=document.getElementById('rv-'+k).value.trim()});
  return out;
}
function leaveReview(){
  if(!document.getElementById('rv-worked'))return true;
  var saved=(HS.reviews||{})[dk(reviewWeek())]||{},draft=reviewDraft();
  return REVIEW_FIELDS.every(function(k){return draft[k]===(saved[k]||'')})||confirm('Leave this review without saving your changes?');
}
function reviewAct(a){
  if(a==='rv-prev'||a==='rv-next'){
    if(!leaveReview())return;
    reviewOffset=Math.min(0,reviewOffset+(a==='rv-prev'?-1:1));reviewMessage='';renderAtTop();return
  }
  if(!['rv-save','rv-task','rv-habit'].includes(a))return;
  var key=dk(reviewWeek()),r=reviewDraft(),old=(HS.reviews||{})[key];
  var message=document.querySelector('.rv-message');
  if(a!=='rv-save'&&!r.action){message.textContent='Enter one action first.';document.getElementById('rv-action').focus();return}
  if(!old&&!REVIEW_FIELDS.some(function(k){return r[k]})){message.textContent='Write something before saving your review.';return}
  var start=dk(addD(mw(today),7)),task;
  if(old&&old.taskId)r.taskId=old.taskId;
  if(a==='rv-task'){
    if(r.taskId&&HS.lists['To-do'].some(function(t){return t.id===r.taskId}))return;
    task={id:uid(),name:r.action,time:'',body:'',date:start,done:false};
    r.taskId=task.id;
  }
  var candidate=Object.assign({},HS,{reviews:Object.assign({},HS.reviews,{[key]:r})});
  if(task)candidate.lists=Object.assign({},HS.lists,{'To-do':HS.lists['To-do'].concat(task)});
  if(!writeState(candidate,false)){message.textContent=storageIssue;return}
  reviewMessage=task?'Review saved and action added to To-do for '+pd(start).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'.':'Review saved on this device.';
  if(a==='rv-habit'){
    dr=newDraft();dr.name=r.action;dr.start=start;editId=null;wst=1;wmsg='';view='wiz';renderAtTop();return;
  }
  message.textContent=reviewMessage;
  if(task){var button=document.querySelector('[data-a="rv-task"]');button.disabled=true;button.textContent='Added to To-do'}
}
/* Guided tour: local preference only, independent of personal record storage. */
var praxisTourKey='praxis_tour_seen_v1',praxisTourIndex=-1,praxisTourReturn='home',praxisTourLayer=null,praxisTourSessionSeen=false;
var PRAXIS_TOUR=[
 {title:'Welcome to Praxis',text:'Your life, in every tense. Use Home to see what matters on any day, switch dates and check your daily progress.',target:'.home-brand',tone:'#638dc7'},
 {title:'Habits',text:'Build routines on your own schedule. Track each check-off, see today’s progress, and plan your next habit day.',target:'.grid > .card:nth-child(1)',tone:'var(--home-habits-accent,#6297df)'},
 {title:'To-do',text:'Keep tasks and deadlines in one place. Organize priorities, recurring commitments, and the steps needed to finish them.',target:'.grid > .card:nth-child(2)',tone:'var(--home-todo-accent,#9272dc)'},
 {title:'Events',text:'Plan appointments, occasions and repeating events. See what’s coming, and add reminders to Apple Calendar when you choose.',target:'.grid > .card:nth-child(3)',tone:'var(--home-events-accent,#dea17e)'},
 {title:'Medicine',text:'Track your prescribed schedules, log doses and revisit your history. Medicine starts hidden on Home for privacy. Tap Show when you need it.',target:'.grid > .card:nth-child(4)',tone:'var(--home-medicine-accent,#df6792)'},
 {title:'Shopping',text:'Organize shopping by purchase type, add quantities and details, and quickly reuse items you buy regularly.',target:'.groceries-card',tone:'var(--home-groceries-accent,#54ad8c)'},
 {title:'Notes',text:'Keep formatted notes, reusable checklists and custom record templates. Search, pin and archive notes; export records when needed.',target:'.notes-card',tone:'var(--home-notes-accent,#cfb35a)'},
 {title:'Becoming',text:'Tap the Becoming button on Home. Explore eight personal-growth pillars, connected goals, insights and your weekly reflection.',target:'.becoming-launch',tone:'#7fa6bb'},
 {title:'Privacy & backups',text:'Your records stay on this device. Use the eye to hide personal details, Demo to show sample data, and Settings to export a backup or revisit this tour.',target:'.rt',tone:'#7393bc'}
];
function praxisTourSettings(){
 return '<div class="wc tour-settings"><h3>Getting started</h3><p class="hp">Explore the sections and features of Praxis again.</p><button type="button" class="settings-action" data-praxis-tour="start">App tour</button></div>'
}
function praxisTourPosition(scroll){
  if(!praxisTourLayer||praxisTourIndex<0)return;
  var step=PRAXIS_TOUR[praxisTourIndex],target=document.querySelector('#app '+step.target),spot=praxisTourLayer.querySelector('.tour-spotlight'),card=praxisTourLayer.querySelector('.tour-card');
  if(scroll&&target&&typeof target.scrollIntoView==='function'){
    var rect=target.getBoundingClientRect();
    if(rect.top<80||rect.bottom>innerHeight-50)target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'})
  }
  var width=window.innerWidth,height=window.innerHeight,r=target?.getBoundingClientRect(),padding=6;
  var visible=r&&r.width>0&&r.height>0&&r.bottom>0&&r.top<height;
  if(visible){
    var x=Math.max(4,r.left-padding),y=Math.max(4,r.top-padding),right=Math.min(width-4,r.right+padding),bottom=Math.min(height-4,r.bottom+padding);
    Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.max(0,right-x)+'px',height:Math.max(0,bottom-y)+'px',borderColor:step.tone,display:'block'});
    praxisTourLayer.classList.remove('tour-no-target')
  }else{spot.style.display='none';praxisTourLayer.classList.add('tour-no-target')}
  var h=card.getBoundingClientRect().height,top=Math.max(24,(height-h)/2),safeTop=32,safeBottom=28;
  if(visible&&h<height-safeTop-safeBottom){
    var below=r.bottom+20,above=r.top-h-20;
    if(below+h<=height-safeBottom)top=Math.max(safeTop,below);
    else if(above>=safeTop)top=above;
    else{
      // On small screens where the card and spotlight cannot both fit
      // separately, minimize overlap rather than covering the target centrally.
      var bottomTop=height-h-safeBottom;
      var overlap=function(t){return Math.max(0,Math.min(t+h,r.bottom)-Math.max(t,r.top))};
      top=overlap(safeTop)<overlap(bottomTop)?safeTop:bottomTop
    }
  }
  card.style.top=Math.min(Math.max(safeTop,top),Math.max(safeTop,height-h-safeBottom))+'px'
}
function praxisTourDraw(){
  var step=PRAXIS_TOUR[praxisTourIndex],last=praxisTourIndex===PRAXIS_TOUR.length-1,first=praxisTourIndex===0;
  praxisTourLayer.style.setProperty('--tour-accent',step.tone);
  praxisTourLayer.innerHTML='<div class="tour-spotlight" aria-hidden="true"></div><div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="praxis-tour-title" aria-describedby="praxis-tour-description"><p class="tour-kicker">PRAXIS · '+(praxisTourIndex+1)+' OF '+PRAXIS_TOUR.length+'</p><h2 id="praxis-tour-title" tabindex="-1">'+esc(step.title)+'</h2><p id="praxis-tour-description">'+esc(step.text)+'</p><div class="tour-dots" aria-label="Step '+(praxisTourIndex+1)+' of '+PRAXIS_TOUR.length+'">'+PRAXIS_TOUR.map(function(_,i){return '<span'+(i===praxisTourIndex?' class="active" aria-current="step"':'')+'></span>'}).join('')+'</div><div class="tour-actions">'+(first?'':'<button type="button" class="tour-back" data-praxis-tour="prev">‹ Back</button>')+'<button type="button" class="tour-next" data-praxis-tour="next">'+(last?'Get started':'Next')+'</button></div><button type="button" class="tour-skip" data-praxis-tour="skip">'+(last?'Close tour':'Skip tour')+'</button></div>';
  praxisTourPosition(true);
  window.requestAnimationFrame?.(function(){praxisTourPosition(false);praxisTourLayer?.querySelector('#praxis-tour-title')?.focus({preventScroll:true})})
}
function praxisTourStart(revisit){
  if(praxisTourLayer||!document.body||typeof document.createElement!=='function'||typeof document.getElementById('app')?.setAttribute!=='function')return;
  praxisTourReturn=revisit?'Settings':'home';
  // Never reveal medication or personal data simply to demonstrate a feature.
  medHidden=true;view='home';medScreen='today';medLogDraft=null;listEditorOpen=false;editListId=null;renderAtTop();
  praxisTourLayer=document.createElement('div');praxisTourLayer.className='praxis-tour';
  document.body.appendChild(praxisTourLayer);
  var app=document.getElementById('app');if(app){app.inert=true;app.setAttribute('aria-hidden','true')}
  praxisTourIndex=0;praxisTourDraw()
}
function praxisTourEnd(){
  if(!praxisTourLayer)return;
  praxisTourSessionSeen=true;
  // Demo never writes any personal or preference data.
  if(!demoMode)try{localStorage.setItem(praxisTourKey,'1')}catch(ignore){}
  praxisTourLayer.remove();praxisTourLayer=null;praxisTourIndex=-1;
  var app=document.getElementById('app');if(app){app.inert=false;app.removeAttribute('aria-hidden')}
  view=praxisTourReturn;updateLiveDate();renderAtTop();
  if(view==='Settings')document.querySelector('[data-praxis-tour="start"]')?.focus({preventScroll:true})
}
function maybePraxisTour(){
  if(demoMode||praxisTourSessionSeen||!document.body||typeof document.createElement!=='function')return;
  try{if(localStorage.getItem(praxisTourKey)==='1')return}catch(ignore){}
  praxisTourStart(false)
}
document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-praxis-tour]');if(!b||!b.dataset.praxisTour)return;
  e.preventDefault();
  var a=b.dataset.praxisTour;
  if(a==='start'&&view==='Settings')praxisTourStart(true);
  else if(praxisTourLayer&&a==='skip')praxisTourEnd();
  else if(praxisTourLayer&&a==='prev'&&praxisTourIndex>0){praxisTourIndex--;praxisTourDraw()}
  else if(praxisTourLayer&&a==='next'){if(++praxisTourIndex>=PRAXIS_TOUR.length)praxisTourEnd();else praxisTourDraw()}
});
document.addEventListener('keydown',function(e){
  if(!praxisTourLayer)return;
  if(e.key==='Escape'){e.preventDefault();praxisTourEnd()}
  if(e.key==='Tab'){
    var buttons=Array.from(praxisTourLayer.querySelectorAll('button')),first=buttons[0],last=buttons[buttons.length-1],active=document.activeElement;
    if(e.shiftKey&&(active===first||!buttons.includes(active))){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&active===last){e.preventDefault();first.focus()}
  }
});
if(typeof window.addEventListener==='function')window.addEventListener('resize',function(){if(praxisTourLayer)praxisTourPosition(false)});

/* --- wiring --- */
document.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!t.dataset.a)return;var a=t.dataset.a,i=t.dataset.i;
  if(a!=='hdel'&&a!=='gd'&&dar)dar=null;
  if(view==='wiz')wact(a,i);else if(view==='Habits')act(a,i,t.dataset.s);else if(LK.indexOf(view)>-1){if(a!=='ga')gact(a,i)}else if(view==='Settings')settingsAct(a);else if(view==='Becoming')reviewAct(a);else if(view==='home'){if(a==='ht')act('homeTick',i);else gact(a,i)}});
document.addEventListener('change',function(e){if(e.target.id==='restore'&&e.target.files&&e.target.files[0]){var file=e.target.files[0];e.target.value='';restoreBackup(file)}});
document.addEventListener('change',function(e){
  if(view==='wiz'&&dr&&e.target.id==='wr'){dr.reminder=e.target.value;render()}else if(view==='wiz'&&dr&&e.target.id==='wt'&&dr.reminder){dr.time=e.target.value;render()}
});
document.addEventListener('input',function(e){var x=e.target,id=x.id,h=dr;
  if(id==='hsq'){hq=x.value;document.getElementById('hl').innerHTML=hlist();return}
  if(id==='fc'||id==='ft'||id==='fs'){hf[id==='fc'?'c':id==='ft'?'t':'s']=x.value;render();return}
  if(!h)return;
  if(id==='wn')h.name=x.value;else if(id==='wcat')h.cat=x.value;else if(id==='wt')h.time=x.value;else if(id==='ws')h.start=x.value;else if(id==='we')h.end=x.value;else if(id==='wr')h.reminder=x.value;else if(x.dataset.hcalTime!==undefined){h.calendarTimes=h.calendarTimes||{};h.calendarTimes[x.dataset.hcalTime]=x.value}else if(id==='hcal-weekday')h.calendarWeekday=x.value===''?null:+x.value;else if(id==='wd')h.iDate=x.value;
  else if(id==='wev')h.every=parseInt(x.value,10)||0;else if(id==='wmd')h.mDate=+x.value;else if(id==='wu'){h.unit=x.value;render()}});

/* Notes — local notes, reusable checklists and user-defined data collections. */
var noteScreen='list',noteSelected='',noteDraft=null,noteRecordDraft=null,noteQuery='',noteTypeFilter='',noteCategoryFilter='',noteArchiveFilter='active',noteMessage='',noteRowQuery='',noteRowFilter='',noteSort='',noteSortDirection='desc';
function noteDefaultCategories(){return ['Personal','Work','Home','Health','Pets','Finance','Travel','Ideas','Reference','Other']}
function noteKinds(){return {text:'Free-form note',checklist:'Checklist',records:'Structured records'}}
function noteFieldTypes(){return {text:'Text',long:'Long text',number:'Number / decimal',date:'Date',time:'Time',datetime:'Date & time',yesno:'Yes / No',select:'Dropdown',multi:'Multi-select',currency:'Currency / amount',url:'Web link'}}
function noteKind(x){return x.noteKind||'text'}
function noteArchived(x){return x.noteArchived===undefined?!!x.done:x.noteArchived}
function noteFields(x){return (x.noteFields||[]).filter(function(f){return !f.archived})}
function noteOptionsValid(xs,presets){
  if(xs===undefined)return true;
  if(!Array.isArray(xs))return false;
  var seen=new Set((presets||[]).map(lookupKey));
  return xs.every(function(v){if(typeof v!=='string'||!v||v.length>80||lookupName(v)!==v||/[\x00-\x1f\x7f]/.test(v)||seen.has(lookupKey(v)))return false;seen.add(lookupKey(v));return true})
}
function validNoteValue(v,f){
  if(f.type==='multi')return Array.isArray(v)&&new Set(v).size===v.length&&v.every(function(x){return (f.options||[]).includes(x)});
  if(typeof v!=='string')return false;
  if(!v)return true;
  if(f.type==='date')return validDay(v);
  if(f.type==='time')return calTime(v);
  if(f.type==='datetime')return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)&&validDay(v.slice(0,10))&&calTime(v.slice(11));
  if(f.type==='number'||f.type==='currency')return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)&&Number.isFinite(Number(v));
  if(f.type==='yesno')return ['yes','no'].includes(v);
  if(f.type==='select')return (f.options||[]).includes(v);
  if(f.type==='url')return /^https?:\/\//i.test(v)&&v.length<=3000;
  return true
}
function validNoteRecord(x){
  if(x.noteKind!==undefined&&!Object.hasOwnProperty.call(noteKinds(),x.noteKind))return false;
  if(x.noteCategory!==undefined&&typeof x.noteCategory!=='string')return false;
  if(['notePinned','noteArchived','noteFormatted'].some(function(k){return x[k]!==undefined&&typeof x[k]!=='boolean'}))return false;
  if(['noteCreated','noteUpdated'].some(function(k){return x[k]!==undefined&&(typeof x[k]!=='string'||!Number.isFinite(Date.parse(x[k])))}))return false;
  if(x.noteItems!==undefined&&(!Array.isArray(x.noteItems)||new Set(x.noteItems.map(function(v){return v?.id})).size!==x.noteItems.length||!x.noteItems.every(function(v){return validObject(v)&&safeId(v.id)&&typeof v.text==='string'&&typeof v.done==='boolean'})))return false;
  if(x.noteFields!==undefined){
    var names=new Set(),ids=new Set();
    if(!Array.isArray(x.noteFields)||!x.noteFields.every(function(f){
      if(!validObject(f)||!safeId(f.id)||ids.has(f.id)||typeof f.name!=='string'||!lookupName(f.name)||names.has(lookupKey(f.name))||!Object.hasOwnProperty.call(noteFieldTypes(),f.type)||(f.archived!==undefined&&typeof f.archived!=='boolean')||(['select','multi'].includes(f.type)&&(!Array.isArray(f.options)||!noteOptionsValid(f.options))))return false;
      names.add(lookupKey(f.name));ids.add(f.id);return true
    }))return false
  }
  if(x.noteRows!==undefined){
    if(!Array.isArray(x.noteRows)||new Set(x.noteRows.map(function(v){return v?.id})).size!==x.noteRows.length)return false;
    var byId=new Map((x.noteFields||[]).map(function(f){return [f.id,f]}));
    if(!x.noteRows.every(function(r){return validObject(r)&&safeId(r.id)&&validObject(r.values)&&
      (r.created===undefined||typeof r.created==='string'&&Number.isFinite(Date.parse(r.created)))&&Object.entries(r.values).every(function(e){return byId.has(e[0])&&validNoteValue(e[1],byId.get(e[0]))})}))return false
  }
  return true
}
function noteLookupKinds(){
  return HS.lists.Notes.flatMap(function(x){return (x.noteFields||[]).filter(function(f){return ['select','multi'].includes(f.type)}).map(function(f){return 'noteField:'+x.id+':'+f.id})})
}
function noteLookupConfig(kind){
  if(kind==='Notes')return {presets:noteDefaultCategories(),values:HS.noteCategories||[],refs:HS.lists.Notes.map(function(x){return [x,'noteCategory']}),key:'noteCategories',label:'categories',max:80,includeRefs:true};
  if(!kind.startsWith('noteField:'))return null;
  var parts=kind.split(':'),x=HS.lists.Notes.find(function(n){return n.id===parts[1]}),f=x?.noteFields?.find(function(field){return field.id===parts[2]});
  if(!f||!['select','multi'].includes(f.type))return null;
  return {presets:[],values:f.options||[],refs:(x.noteRows||[]).map(function(r){return [r.values,f.id]}),label:'choices',title:'Notes · '+x.name+' · '+f.name+(f.archived?' (hidden field)':''),max:80,write:function(v){f.options=v},validate:function(v){return noteOptionsValid(v)},array:f.type==='multi'}
}
function noteFind(){return HS.lists.Notes.find(function(x){return x.id===noteSelected})}
function noteSorted(rows){return rows.slice().sort(function(a,b){return Number(!!b.notePinned)-Number(!!a.notePinned)||(b.noteUpdated||b.noteCreated||'').localeCompare(a.noteUpdated||a.noteCreated||'')||a.name.localeCompare(b.name)})}
function noteHomeNames(){return noteSorted(HS.lists.Notes.filter(function(x){return !noteArchived(x)})).map(function(x){return x.name})}
function noteCategoryOptions(value,all){
  return '<option value="">'+(all?'All categories':'No category')+'</option>'+lookupChoices('Notes').map(function(c){return '<option value="'+esc(c)+'"'+(lookupKey(c)===lookupKey(value)&&value?' selected':'')+'>'+esc(c)+'</option>'}).join('')
}
function noteFormat(x){
  if(!x.noteFormatted)return '<div class="note-body">'+esc(x.body||'').replace(/\n/g,'<br>')+'</div>';
  function line(s){
    s=esc(s);s=s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/gi,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
    if(/^#{1,3}\s/.test(s))return '<h3>'+s.replace(/^#{1,3}\s+/,'')+'</h3>';
    if(/^[-•]\s/.test(s))return '<div class="note-bullet">• '+s.slice(2)+'</div>';
    return '<div>'+ (s||'<br>')+'</div>'
  }
  return '<div class="note-body">'+String(x.body||'').split(/\r?\n/).map(line).join('')+'</div>'
}
function noteDescription(x){
  var kind=noteKind(x);
  if(kind==='checklist'){var rows=x.noteItems||[];return rows.filter(function(r){return r.done}).length+'/'+rows.length+' checked'}
  if(kind==='records')return (x.noteRows||[]).length+' records · '+noteFields(x).length+' fields';
  return String(x.body||'').replace(/\s+/g,' ').trim().slice(0,100)
}
function noteSearchText(x){return [x.name,x.body,x.noteCategory,(x.noteItems||[]).map(function(i){return i.text}).join(' '),(x.noteFields||[]).map(function(f){return f.name}).join(' '),(x.noteRows||[]).map(function(r){return Object.values(r.values).flat().join(' ')}).join(' ')].join(' ').toLowerCase()}
function noteButton(action,label,extra,cls){return '<button type="button" class="'+(cls||'bk')+'" data-note-action="'+action+'"'+(extra||'')+'>'+esc(label)+'</button>'}
function noteInfo(x){return [noteKinds()[noteKind(x)],x.noteCategory||'',x.notePinned?'Pinned':''].filter(Boolean).join(' · ')}
function noteListRows(){
  var rows=noteSorted(HS.lists.Notes.filter(function(x){
    return (noteArchiveFilter==='all'||(noteArchiveFilter==='archive')===noteArchived(x))&&(!noteTypeFilter||noteKind(x)===noteTypeFilter)&&(!noteCategoryFilter||lookupKey(x.noteCategory)===lookupKey(noteCategoryFilter))&&(!noteQuery||noteSearchText(x).includes(noteQuery.trim().toLowerCase()))
  }));
  function group(title,items){return items.length?'<section class="list-group"><h2 class="hs">'+title+'</h2>'+items.map(function(x){
    return '<div class="gr note-row"><button type="button" class="hm note-open" data-note-action="open" data-note-id="'+esc(x.id)+'"><b>'+esc(x.name)+'</b><span>'+esc(noteInfo(x))+'</span>'+(noteDescription(x)?'<span>'+esc(noteDescription(x))+'</span>':'')+'</button><button type="button" class="hv" data-note-action="open" data-note-id="'+esc(x.id)+'" aria-label="Open '+esc(x.name)+'">›</button></div>'
  }).join('')+'</section>':''}
  return group('Pinned',rows.filter(function(x){return x.notePinned}))+
    ['text','checklist','records'].map(function(k){return group({text:'Free-form notes',checklist:'Checklists',records:'Structured records'}[k],rows.filter(function(x){return noteKind(x)===k&&!x.notePinned}))}).join('')||
    '<p class="empty">No matching notes.</p>'
}
function noteMain(){
  var active=HS.lists.Notes.filter(function(x){return !noteArchived(x)});
  if(noteCategoryFilter&&!lookupCanonical('Notes',noteCategoryFilter))noteCategoryFilter='';
  return listSectionStart('Notes','notes-page')+sectionHeader('Notes','Capture, organise and revisit.',listSectionProgress('Notes',active,new Date()))+
    '<div class="note-filters"><input id="note-search" type="search" aria-label="Search notes" placeholder="Search notes and records" value="'+esc(noteQuery)+'">'+
    '<select id="note-type-filter" aria-label="Note type filter">'+medOptions({'':'All types',text:'Free-form notes',checklist:'Checklists',records:'Structured records'},noteTypeFilter)+'</select>'+
    '<select id="note-category-filter" aria-label="Note category filter">'+noteCategoryOptions(noteCategoryFilter,true)+'</select>'+
    '<select id="note-archive-filter" aria-label="Note status filter">'+medOptions({active:'Active notes',archive:'Archived notes',all:'All notes'},noteArchiveFilter)+'</select></div>'+
    '<div class="list-groups" id="note-groups">'+noteListRows()+'</div>'+noteButton('new','+ Add note','','add')+'</div>'
}
function notePageHeader(title,subtitle,back){
  return listSectionStart('Notes','notes-page')+sectionHeader(title,subtitle)+(back?noteButton(back,'‹ Back','','bk note-back'):'')
}
function noteChoose(){return notePageHeader('New note','Choose what you want to keep.','list')+[
  ['text','Free-form note','Ideas, information, formatted text and links.'],['checklist','Checklist','A reusable list with individual checkboxes.'],['records','Structured records','Build your own fields and enter multiple records.']
].map(function(k){return '<button type="button" class="wc note-choice" data-note-action="kind" data-kind="'+k[0]+'"><b>'+k[1]+'</b><span>'+k[2]+'</span></button>'}).join('')+'</div>'}
function noteBegin(kind,old){
  noteDraft=old?JSON.parse(JSON.stringify(old)):{id:uid(),name:'',body:'',noteKind:kind,noteCategory:'',notePinned:false,noteArchived:false,noteFormatted:true};
  noteDraft.noteKind=kind;noteDraft.noteArchived=old?noteArchived(old):false;
  if(kind==='checklist')noteDraft.noteItems=noteDraft.noteItems||[];
  if(kind==='records'){noteDraft.noteFields=noteDraft.noteFields||[];noteDraft.noteRows=noteDraft.noteRows||[]}
  noteSelected=old?.id||'';noteMessage='';noteScreen='edit';renderAtTop()
}
function noteFieldEditor(f,i,old){
  var locked=!!old?.noteFields?.some(function(v){return v.id===f.id}),id=esc(f.id),attr=' data-field="'+id+'"';
  if(f.archived)return '<div class="note-field"><span>'+esc(f.name)+' (hidden)</span>'+noteButton('field-restore','Restore',attr)+'</div>';
  return '<div class="note-field"><label for="note-field-name-'+id+'">Field '+(i+1)+' name</label><input id="note-field-name-'+id+'" value="'+esc(f.name)+'" placeholder="Field name" maxlength="80">'+
    '<label for="note-field-type-'+id+'">Field type</label><select id="note-field-type-'+id+'" data-note-field-type="'+id+'"'+(locked?' disabled':'')+'>'+medOptions(noteFieldTypes(),f.type)+'</select>'+
    (['select','multi'].includes(f.type)?(locked?'<p class="hp">Manage choices in Settings → Edit custom lists.</p>':'<label for="note-field-options-'+id+'">Choices, one per line</label><textarea id="note-field-options-'+id+'" rows="3">'+esc((f.options||[]).join('\n'))+'</textarea>'):'')+
    '<div class="note-small-actions">'+noteButton('field-up','↑',attr)+noteButton('field-down','↓',attr)+noteButton('field-hide',locked?'Hide field':'Remove field',attr)+'</div></div>'
}
function noteEditor(){
  var x=noteDraft,kind=noteKind(x),old=noteFind();
  return notePageHeader(old?'Edit '+(kind==='records'?'template':'note'):'New '+({text:'note',checklist:'checklist',records:'record template'}[kind]),noteKinds()[kind],null)+
    '<form id="note-editor-form"><div class="wc"><label for="note-title">Title</label><input id="note-title" required maxlength="120" value="'+esc(x.name)+'"><label for="note-category">Category</label><select id="note-category">'+noteCategoryOptions(x.noteCategory,false)+'</select>'+
    '<label for="note-text">'+(kind==='text'?'Note':'Description / notes')+'</label>'+
    (kind==='text'?'<div class="note-small-actions note-toolbar">'+noteButton('format-bold','Bold')+noteButton('format-italic','Italic')+noteButton('format-heading','Heading')+noteButton('format-bullet','List')+noteButton('format-link','Link')+'</div>':'')+
    '<textarea id="note-text" rows="'+(kind==='text'?9:3)+'" placeholder="Write here…">'+esc(x.body||'')+'</textarea>'+
    (kind==='checklist'?'<label for="note-checklist">Items · one per line</label><textarea id="note-checklist" rows="6" placeholder="One item per line">'+esc((x.noteItems||[]).map(function(i){return i.text}).join('\n'))+'</textarea><p class="hp">Reorder lines here or move individual items in the checklist.</p>':'')+
    (kind==='records'?'<h3>Custom fields</h3><p class="hp">Add as many fields as needed. Existing field types remain fixed to protect stored data. Hidden fields retain their values.</p>'+x.noteFields.map(function(f,i){return noteFieldEditor(f,i,old)}).join('')+noteButton('field-add','+ Add field','','add'):'')+
    '</div><p class="ms" role="alert">'+esc(noteMessage)+'</p><div class="list-editor-actions">'+noteButton('editor-back','‹ Back')+'<button type="submit" class="add">Save '+(kind==='records'?'template':'note')+'</button></div></form></div>'
}
function noteSyncDraft(){
  var x=noteDraft;if(!x||noteScreen!=='edit')return;
  var get=function(id){return document.getElementById(id)};
  x.name=get('note-title').value;x.noteCategory=get('note-category').value;x.body=get('note-text').value;
  if(x.noteKind==='checklist'){
    var previous=(x.noteItems||[]).slice();x.noteItems=get('note-checklist').value.split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean).map(function(text){var i=previous.findIndex(function(r){return r.text===text});return i<0?{id:uid(),text:text,done:false}:previous.splice(i,1)[0]})
  }
  if(x.noteKind==='records')x.noteFields.forEach(function(f){
    if(f.archived)return;
    f.name=get('note-field-name-'+f.id).value.trim();
    var sel=get('note-field-type-'+f.id),options=get('note-field-options-'+f.id);
    if(sel&&!sel.disabled)f.type=sel.value;
    if(options)f.options=options.value.split(/\r?\n/).map(lookupName).filter(Boolean).filter(function(v,i,all){return all.findIndex(function(a){return lookupKey(a)===lookupKey(v)})===i});
    if(['select','multi'].includes(f.type))f.options=f.options||[]
  })
}
function noteError(message){noteMessage=message;render()}
function notePersist(x){
  var list=HS.lists.Notes,old=list.find(function(n){return n.id===x.id});
  x.noteCreated=x.noteCreated||new Date().toISOString();x.noteUpdated=new Date().toISOString();
  if(!validNoteRecord(x))return 'Check the note or field values.';
  var next=Object.assign({},HS,{lists:Object.assign({},HS.lists,{Notes:old?list.map(function(n){return n.id===x.id?x:n}):list.concat(x)})});
  return writeState(next,false)?'':storageIssue
}
function noteSave(){
  noteSyncDraft();var x=noteDraft;x.name=x.name.trim();
  if(!x.name)return noteError('Enter a title.');
  if(x.noteKind==='records'&&!noteFields(x).length)return noteError('Add at least one field.');
  if(x.noteKind==='records'&&x.noteFields.some(function(f){return !f.name||!f.archived&&['select','multi'].includes(f.type)&&!f.options.length&&!noteFind()?.noteFields?.some(function(v){return v.id===f.id})}))return noteError('Enter field names and at least one choice for each new choice field.');
  if(x.noteKind==='records'&&new Set(x.noteFields.map(function(f){return lookupKey(f.name)})).size!==x.noteFields.length)return noteError('Use a unique name for each field.');
  var err=notePersist(x);if(err)return noteError(err);
  noteSelected=x.id;noteDraft=null;noteMessage='';noteScreen='detail';renderAtTop()
}
function noteFieldValueText(v,f){if(Array.isArray(v))return v.join(', ');if(f.type==='yesno')return v==='yes'?'Yes':v==='no'?'No':'';return v||''}
function noteRowItems(x){
  var fields=noteFields(x),query=noteRowQuery.trim().toLowerCase(),filter=fields.find(function(f){return f.id===noteRowFilter}),sort=fields.find(function(f){return f.id===noteSort});
  var rows=(x.noteRows||[]).filter(function(r){return !query||(filter?[filter]:fields).some(function(f){return noteFieldValueText(r.values[f.id],f).toLowerCase().includes(query)})});
  return rows.slice().sort(function(a,b){
    var av=sort?noteFieldValueText(a.values[sort.id],sort):a.created||'',bv=sort?noteFieldValueText(b.values[sort.id],sort):b.created||'';
    var n=sort&&['number','currency'].includes(sort.type)&&av!==''&&bv!==''?Number(av)-Number(bv):av.localeCompare(bv,undefined,{numeric:true});
    return noteSortDirection==='asc'?n:-n
  })
}
function noteTable(x){
  var fields=noteFields(x),rows=noteRowItems(x);
  if(!rows.length)return '<p class="empty">No matching records.</p>';
  return '<div class="note-table-scroll"><table class="note-table"><thead><tr>'+fields.map(function(f){return '<th>'+esc(f.name)+'</th>'}).join('')+'<th>Record</th></tr></thead><tbody>'+rows.map(function(r){
    return '<tr>'+fields.map(function(f){return '<td>'+esc(noteFieldValueText(r.values[f.id],f)||'—')+'</td>'}).join('')+'<td>'+noteButton('row-edit','Open',' data-row="'+esc(r.id)+'"')+'</td></tr>'
  }).join('')+'</tbody></table></div>'
}
function noteRecordFilters(x){
  var fields=noteFields(x);function fopts(value){return fields.map(function(f){return '<option value="'+esc(f.id)+'"'+(value===f.id?' selected':'')+'>'+esc(f.name)+'</option>'}).join('')}
  return '<div class="note-filters note-record-filters"><input id="note-row-search" type="search" aria-label="Search records" placeholder="Search records" value="'+esc(noteRowQuery)+'">'+
    '<select id="note-row-filter" aria-label="Search field"><option value="">All fields</option>'+fopts(noteRowFilter)+'</select><select id="note-row-sort" aria-label="Sort records"><option value="">Date added</option>'+fopts(noteSort)+'</select>'+
    '<select id="note-row-direction" aria-label="Sort direction">'+medOptions({desc:'Descending',asc:'Ascending'},noteSortDirection)+'</select></div>'
}
function noteDetail(){
  var x=noteFind();if(!x){noteScreen='list';return noteMain()}
  var kind=noteKind(x),rows=x.noteItems||[],body=x.body?noteFormat(x):'';
  var actions='<div class="note-detail-actions">'+noteButton('edit',kind==='records'?'Edit template':'Edit')+noteButton('pin',x.notePinned?'Unpin':'Pin')+noteButton('archive',noteArchived(x)?'Restore':'Archive')+noteButton('pdf','PDF')+noteButton('delete','Delete')+'</div>';
  if(kind==='text')return notePageHeader(x.name,noteInfo(x),'list')+actions+'<div class="wc">'+(body||'<p class="empty">Empty note.</p>')+'</div></div>';
  if(kind==='checklist')return notePageHeader(x.name,noteInfo(x),'list')+actions+'<div class="wc">'+body+'<h3>'+rows.filter(function(r){return r.done}).length+'/'+rows.length+' checked</h3>'+
    (rows.length?rows.map(function(r,i){var attr=' data-item="'+esc(r.id)+'"';return '<div class="gr note-check-row"><button class="gk'+(r.done?' on':'')+'" type="button" data-note-action="check"'+attr+' aria-label="Toggle '+esc(r.text)+'" aria-pressed="'+r.done+'">'+(r.done?checkedCircle():'')+'</button><span>'+esc(r.text)+'</span>'+noteButton('check-up','↑',attr)+noteButton('check-down','↓',attr)+'</div>'}).join(''):'<p class="empty">No checklist items.</p>')+
    '<div class="note-small-actions">'+noteButton('reset','Reset checklist')+'</div></div></div>';
  return notePageHeader(x.name,noteInfo(x),'list')+actions+(body?'<div class="wc">'+body+'</div>':'')+
    noteRecordFilters(x)+'<div class="wc note-record-panel"><div class="note-record-header"><b>'+((x.noteRows||[]).length)+' records</b>'+noteButton('csv','CSV')+'</div><div id="note-record-table">'+noteTable(x)+'</div></div>'+noteButton('row-add','+ Add record','','add')+'</div>'
}
function noteRecordField(f,v){
  var id='note-value-'+f.id,tag='<label for="'+id+'">'+esc(f.name)+'</label>';
  if(f.type==='long')return tag+'<textarea id="'+id+'" rows="3">'+esc(v||'')+'</textarea>';
  if(f.type==='yesno')return tag+'<select id="'+id+'">'+medOptions({'':'Not recorded',yes:'Yes',no:'No'},v||'')+'</select>';
  if(f.type==='select')return tag+'<select id="'+id+'"><option value="">No selection</option>'+(f.options||[]).map(function(o){return '<option value="'+esc(o)+'"'+(v===o?' selected':'')+'>'+esc(o)+'</option>'}).join('')+'</select>';
  if(f.type==='multi')return '<fieldset class="note-multi"><legend>'+esc(f.name)+'</legend>'+(f.options||[]).map(function(o,i){return '<label><input type="checkbox" data-note-multi="'+esc(f.id)+'" value="'+esc(o)+'"'+(Array.isArray(v)&&v.includes(o)?' checked':'')+'>'+esc(o)+'</label>'}).join('')+'</fieldset>';
  var type=({number:'number',currency:'number',date:'date',time:'time',datetime:'datetime-local',url:'url',text:'text'})[f.type]||'text';
  return tag+'<input type="'+type+'" id="'+id+'" value="'+esc(v||'')+'"'+(['number','currency'].includes(f.type)?' step="any"':'')+'>'
}
function noteRowScreen(){
  var x=noteFind(),r=noteRecordDraft;if(!x||!r)return noteMain();
  return notePageHeader(r.edit?'Edit record':'New record',x.name,null)+'<form id="note-row-form"><div class="wc">'+noteFields(x).map(function(f){return noteRecordField(f,r.values[f.id])}).join('')+
    '</div><p class="ms" role="alert">'+esc(noteMessage)+'</p><div class="list-editor-actions">'+noteButton('detail','‹ Back')+'<button class="add" type="submit">Save record</button></div></form>'+(r.edit?noteButton('row-delete','Delete record',' data-row="'+esc(r.id)+'"'):'')+'</div>'
}
function noteReadRow(){
  var x=noteFind(),r=noteRecordDraft,v=Object.assign({},r.values);
  noteFields(x).forEach(function(f){v[f.id]=f.type==='multi'?Array.from(document.querySelectorAll('[data-note-multi="'+f.id+'"]:checked')).map(function(i){return i.value}):document.getElementById('note-value-'+f.id).value});
  r.values=v;return r
}
function noteSaveRow(){
  var r=noteReadRow(),x=JSON.parse(JSON.stringify(noteFind()));
  if(!noteFields(x).some(function(f){var v=r.values[f.id];return Array.isArray(v)?v.length:!!v}))return noteError('Enter at least one field.');
  if(noteFields(x).some(function(f){return !validNoteValue(r.values[f.id],f)}))return noteError('Check the entered field values.');
  var newRow={id:r.id,created:r.created||new Date().toISOString(),values:r.values},rows=x.noteRows||[];x.noteRows=r.edit?rows.map(function(v){return v.id===r.id?newRow:v}):rows.concat(newRow);
  var err=notePersist(x);if(err)return noteError(err);noteRecordDraft=null;noteScreen='detail';noteMessage='';renderAtTop()
}
function noteDownload(blob,name){
  var file=typeof File==='function'?new File([blob],name,{type:blob.type}):null;
  function download(){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
  if(file&&navigator.canShare?.({files:[file]}))navigator.share({files:[file],title:name}).catch(function(e){if(e.name!=='AbortError')download()});else download()
}
function noteCsvCell(v,numeric){
  v=String(v||'');if(!numeric&&/^\s*[=+\-@\t\r]/.test(v))v="'"+v;
  return '"'+v.replace(/"/g,'""')+'"'
}
function noteExport(x,csv){
  if(privacyHidden||hbad)return;
  var name='Praxis-'+x.name.replace(/[^a-z0-9]+/gi,'-').slice(0,60)+'-'+dk(new Date());
  try{
    if(csv){var fields=noteFields(x),lines=[fields.map(function(f){return noteCsvCell(f.name,false)}).join(',')].concat(noteRowItems(x).map(function(r){return fields.map(function(f){return noteCsvCell(noteFieldValueText(r.values[f.id],f),['number','currency'].includes(f.type))}).join(',')}));
      noteDownload(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),name+'.csv');return}
    var lines=[],add=function(text,bold){lines.push({text:text,bold:!!bold})};add(noteInfo(x),true);if(x.body)add(x.body);
    if(noteKind(x)==='checklist')(x.noteItems||[]).forEach(function(i){add((i.done?'[x] ':'[ ] ')+i.text)});
    if(noteKind(x)==='records')noteRowItems(x).forEach(function(r,i){add('Record '+(i+1),true);noteFields(x).forEach(function(f){add(f.name+': '+(noteFieldValueText(r.values[f.id],f)||'—'))})});
    noteDownload(medPDF(x.name,lines,'Private notes and records','#b49a45'),name+'.pdf')
  }catch(e){alert('Unable to export. Your saved records have not changed.')}
}
function noteResetView(){noteScreen='list';noteSelected='';noteDraft=null;noteRecordDraft=null;noteMessage='';noteRowQuery='';noteRowFilter='';noteSort='';noteSortDirection='desc'}
function noteView(){return noteScreen==='choose'?noteChoose():noteScreen==='edit'&&noteDraft?noteEditor():noteScreen==='detail'?noteDetail():noteScreen==='row'&&noteRecordDraft?noteRowScreen():noteMain()}
function noteAction(b){
  if(view!=='Notes'||privacyHidden||hbad)return;
  var a=b.dataset.noteAction,x=noteFind(),i,old;
  if(a==='new'){noteScreen='choose';renderAtTop();return}
  if(a==='kind'){if(Object.hasOwnProperty.call(noteKinds(),b.dataset.kind))noteBegin(b.dataset.kind,null);return}
  if(a==='list'){noteResetView();renderAtTop();return}
  if(a==='open'){noteSelected=b.dataset.noteId;noteScreen='detail';noteRowQuery='';noteRowFilter='';noteSort='';noteSortDirection='desc';renderAtTop();return}
  if(a==='edit'&&x){noteBegin(noteKind(x),x);return}
  if(a==='editor-back'){noteDraft=null;noteScreen=noteSelected?'detail':'choose';noteMessage='';renderAtTop();return}
  if(a==='detail'){noteRecordDraft=null;noteScreen='detail';noteMessage='';renderAtTop();return}
  if(a.startsWith('format-')&&noteDraft){
    var t=document.getElementById('note-text'),start=t.selectionStart,end=t.selectionEnd,selected=t.value.slice(start,end),parts={bold:['**','**'],italic:['*','*'],heading:['# ',''],bullet:['- ',''],link:['[','](https://example.com)']}[a.slice(7)];
    if(parts){t.setRangeText(parts[0]+(selected||'Text')+parts[1],start,end,'end');noteDraft.noteFormatted=true;t.focus()}return
  }
  if(a.startsWith('field-')&&noteDraft){
    noteSyncDraft();var fs=noteDraft.noteFields,i=fs.findIndex(function(f){return f.id===b.dataset.field});
    if(a==='field-add')fs.push({id:uid(),name:'',type:'text'});
    else if(i>=0){if(a==='field-hide'){if(x?.noteFields?.some(function(f){return f.id===fs[i].id})){if(!confirm('Hide this field? Its existing values will be kept.'))return;fs[i].archived=true}else fs.splice(i,1)}
      else if(a==='field-restore')delete fs[i].archived;
      else {var j=i+(a==='field-up'?-1:1);if(j>=0&&j<fs.length){var tmp=fs[i];fs[i]=fs[j];fs[j]=tmp}}
    }
    noteMessage='';render();return
  }
  if(!x)return;
  if(a==='pdf'||a==='csv'){noteExport(x,a==='csv');return}
  if(a==='delete'){
    if(!confirm('Delete "'+x.name+'"? This also removes its checklist or records.'))return;
    var list=HS.lists.Notes.filter(function(n){return n.id!==x.id});if(writeState(Object.assign({},HS,{lists:Object.assign({},HS.lists,{Notes:list})}),false)){noteResetView();renderAtTop()}else alert(storageIssue);return
  }
  if(a==='row-add'||a==='row-edit'){
    old=(x.noteRows||[]).find(function(r){return r.id===b.dataset.row});if(a==='row-edit'&&!old)return;
    noteRecordDraft=old?Object.assign(JSON.parse(JSON.stringify(old)),{edit:true}):{id:uid(),values:{},edit:false};noteMessage='';noteScreen='row';renderAtTop();return
  }
  x=JSON.parse(JSON.stringify(x));
  if(a==='pin')x.notePinned=!x.notePinned;
  else if(a==='archive'){x.noteArchived=!noteArchived(x)}
  else if(a==='reset'){if(!confirm('Uncheck all items so you can reuse this checklist?'))return;(x.noteItems||[]).forEach(function(r){r.done=false})}
  else if(a==='check'||a==='check-up'||a==='check-down'){
    var items=x.noteItems||[];i=items.findIndex(function(r){return r.id===b.dataset.item});if(i<0)return;
    if(a==='check')items[i].done=!items[i].done;else{var j=i+(a==='check-up'?-1:1);if(j<0||j>=items.length)return;var tmp=items[i];items[i]=items[j];items[j]=tmp}
  }else if(a==='row-delete'){if(!confirm('Delete this record?'))return;x.noteRows=(x.noteRows||[]).filter(function(r){return r.id!==b.dataset.row});noteRecordDraft=null;noteScreen='detail'}
  else return;
  var err=notePersist(x);if(err){alert(err);return}render()
}
document.addEventListener('click',function(e){var b=e.target.closest?.('[data-note-action]');if(view==='Notes'&&b?.dataset?.noteAction){e.preventDefault();noteAction(b)}});
document.addEventListener('submit',function(e){if(view!=='Notes')return;if(e.target.id==='note-editor-form'){e.preventDefault();noteSave()}else if(e.target.id==='note-row-form'){e.preventDefault();noteSaveRow()}});
function noteRefreshFilter(){var target=document.getElementById('note-groups');if(target)target.innerHTML=noteListRows();var table=document.getElementById('note-record-table');if(table&&noteFind())table.innerHTML=noteTable(noteFind())}
document.addEventListener('input',function(e){if(view!=='Notes')return;if(e.target.id==='note-search'){noteQuery=e.target.value;noteRefreshFilter()}else if(e.target.id==='note-row-search'){noteRowQuery=e.target.value;noteRefreshFilter()}});
document.addEventListener('change',function(e){
  if(view!=='Notes')return;var t=e.target,id=t.id;
  if(t.dataset.noteFieldType!==undefined&&noteDraft){noteSyncDraft();render();return}
  if(id==='note-type-filter')noteTypeFilter=t.value;else if(id==='note-category-filter')noteCategoryFilter=t.value;else if(id==='note-archive-filter')noteArchiveFilter=t.value;else if(id==='note-row-filter')noteRowFilter=t.value;else if(id==='note-row-sort')noteSort=t.value;else if(id==='note-row-direction')noteSortDirection=t.value;else return;
  noteRefreshFilter()
});

function progress(isT){var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){if(!(isT||real(k)))return;D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
if(demoMode)addSampleItems();else render();
window.__praxisStarted=true;
maybePraxisTour();
if(typeof window.setTimeout==='function'){
  (function scheduleEventClock(){
    window.setTimeout(function(){refreshEventClock();scheduleEventClock()},60000-Date.now()%60000+50)
  })();
  document.addEventListener('visibilitychange',refreshEventClock);
  window.addEventListener('pageshow',refreshEventClock)
}
if(!demoMode){checkStorageProtection();purgeCalendarExports()}

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(function(){})})}
