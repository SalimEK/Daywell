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
  var todayContent='<p>'+todayCount+' growth '+(todayCount===1?'activity':'activities')+' logged today.</p><div class="b-actions">'+(!cfg.disabled.includes('wellbeing')?bButton(check?'Review daily check-in':'Daily check-in','open-wellbeing'):'')+(!cfg.disabled.includes('meditation')?bButton('Take a quiet moment','open-meditation'):'')+'</div>';
  var brief={meditation:'Calm & awareness',fitness:'Strength & movement',nutrition:'Food & hydration',wellbeing:'Sleep, energy & health',development:'Learning & wisdom',relationships:'Connection & purpose',cognition:'Reasoning, memory & focus'};
  var tiles=B_KEYS.filter(k=>!cfg.disabled.includes(k)&&BECOMING_MODULES[k]).map(k=>{var m=BECOMING_MODULES[k],n=bSessions(k).filter(x=>x.date>=bRange(7)&&x.date<=bNow()).length;return '<button type="button" class="b-tile b-tone-'+k+'" data-baction="open-'+k+'"><span class="b-icon">'+bIcon(k)+'</span><strong>'+esc(m.title)+'</strong><span>'+brief[k]+'</span><small>'+n+' '+(n===1?'activity':'activities')+' · 7 days</small></button>'}).join('')+'<button type="button" class="b-tile b-tone-goals" data-baction="journeys"><span class="b-icon">'+bIcon('goals')+'</span><strong>Goals & Journeys</strong><span>Direction & progress</span><small>'+active.length+' active</small></button>';
  return prompts+bCard('Today',todayContent)+'<h2 class="b-section-title">My Growth</h2><div class="b-grid">'+tiles+'</div>'+
    bCard('My Journeys',active.slice(0,3).map(j=>bJourneyCard(j,true)).join('')+(active.length?'':'<p class="b-muted">Choose a direction, then connect the actions that move you towards it.</p>')+bButton('View goals & journeys','journeys'))+
    bCard('Insights','<p class="b-muted">See how your practices and wellbeing evolve over time.</p>'+bButton('View trends','insights'))+
    bCard('Reflection','<p class="b-muted">Look back. Choose what comes next.</p>'+bButton('Weekly reflection','reflection'))+
    bButton('Personalise Becoming','personalise');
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
  return '<div class="sv becoming b-page'+(m?' b-tone-'+bPage:'')+'">'+sectionHeader(title,subtitle||'')+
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
