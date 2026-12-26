/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
/* Becoming: module registry and integrated personal-growth dashboard.
   Loaded before app.js; all persisted records live in the existing Praxis store. */
var BECOMING_MODULES=Object.create(null);
var B_KEYS=['meditation','fitness','nutrition','wellbeing','development','relationships','cognition'];
var bPage='dashboard',bStates=Object.create(null),bMessage='',bJourneyId='',bInsightPeriod=7,bInsightReturn=false;
function bEmpty(){return {version:1,disabled:[],records:{},journeys:[],habitLinks:{},credits:{},suppressed:{}}}
function bData(){return HS.becoming||bEmpty()}
function bCopy(){return JSON.parse(JSON.stringify(bData()))}
function bNow(){return dk(new Date())}
function bModuleName(k){return BECOMING_MODULES[k]?.title||k}
function bRecords(k){return bData().records[k]||[]}
function bSessions(k){return bRecords(k).filter(bIsActivity)}
function bIsActivity(r){return ['session','checkin','intake','meal','water','practice','entry','reflection','gratitude','kindness','experience','reading','learning','activity','workout','cardio','Meditation','Breathing','Stoic reflection','Buddhist-inspired','insight','insight-review','classic-day'].includes(r.kind)}
function bButton(label,action,extra=''){var cls='b-btn';extra=extra.replace(/class="([^"]*)"/g,(_,v)=>{cls+=' '+v;return ''});return '<button type="button" class="'+esc(cls)+'" data-baction="'+esc(action)+'" '+extra+'>'+esc(label)+'</button>'}
function bCard(title,html){return '<section class="b-card"><h2>'+esc(title)+'</h2>'+html+'</section>'}
function bField(label,id,type,value,attrs=''){return '<label for="'+esc(id)+'">'+esc(label)+'</label><input id="'+esc(id)+'" type="'+esc(type)+'" value="'+esc(value??'')+'" '+attrs+'>'}
function bValue(id){return document.getElementById(id)?.value||''}
function bNotice(text){bMessage=String(text);var el=document.querySelector('.b-status');if(el)el.textContent=bMessage}
function bRefresh(){render()}
function bLeave(){if(bPage==='journal'&&!bjPersistCurrent())return false;if(bPage==='reflection'&&typeof leaveReview==='function'&&!leaveReview())return false;var m=BECOMING_MODULES[bPage];if(m?.leave)m.leave(bAPI(bPage));return true}
function bGo(page){if(!bLeave())return;bPage=page;bMessage='';renderAtTop()}
function bReset(){updateLiveDate();bPage='dashboard';bMessage='';bJourneyId='';bInsightReturn=false;bjReturn='';bjFrom='';bjInsightRange=null;bjMode='day';bjDay=bNow();bjExpanded={}}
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
  return {records:()=>bRecords(k),save:r=>bSave(k,r),remove:id=>bRemove(k,id),refresh:bRefresh,top:renderAtTop,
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
  var objs=j.objectives||[],results=objs.map(o=>({o,p:bObjective(j,o)})),goal=biGoalSummary(results),reached=goal.reached;
  return '<article class="b-journey"><div class="b-row"><div><h3>'+esc(j.title)+'</h3><p class="b-muted">'+esc(j.start)+' – '+esc(j.end)+(j.archived?' · Archived':'')+'</p></div><span class="b-pill">'+reached+'/'+goal.measured+' targets</span></div>'+ '<div class="bi-journey-progress">'+biRing(goal.ratio,'Journey progress','gold')+'<div><strong>'+ (goal.measured?'Target progress':'No measurable targets')+'</strong><p class="b-muted">'+goal.reached+' reached · '+goal.measured+' measurable'+(goal.unlinked?' · '+goal.unlinked+' unlinked':'')+'</p></div></div>'+
    (compact?'':(j.why?'<p>'+esc(j.why)+'</p>':'')+objs.map(o=>{var p=bObjective(j,o);return '<div class="b-objective"><div class="b-row"><strong>'+esc(o.title)+'</strong><span>'+p.value+'/'+o.target+'</span></div><div class="b-track"><i style="width:'+Math.min(100,100*p.value/o.target)+'%"></i></div><p class="b-muted">'+esc(p.detail)+' · '+(o.period==='weekly'?'this week':'whole journey')+'</p>'+(o.source==='manual'?bButton(o.done?'Undo milestone':'Complete milestone','goal-toggle','data-j="'+esc(j.id)+'" data-o="'+esc(o.id)+'"'):'')+bButton('Edit target','goal-objective','data-j="'+esc(j.id)+'" data-o="'+esc(o.id)+'"')+'</div>'}).join(''))+
    (compact?bButton('Open journey','goal-open','data-j="'+esc(j.id)+'"'):'')+'</article>'
}
function bIcon(k){
  var paths={meditation:'<circle cx="12" cy="7" r="2.2"/><path d="M7 13c2-4 8-4 10 0M5 16c3-1 5 0 7 3 2-3 4-4 7-3M7 19h10"/>',fitness:'<path d="M2 9v6M5 6v12M8 12h8M16 6v12M19 9v6"/>',nutrition:'<path d="M12 8c-5-4-10-1-9 4 1 7 6 10 9 7 3 3 8 0 9-7 1-5-4-8-9-4zM12 8c0-3 2-5 5-5M12 7c-2-2-3-3-5-3"/>',wellbeing:'<path d="M3 12h4l2-4 3 9 2-5h7M12 21C4 17 1 11 4 7c2-3 6-3 8 0 2-3 6-3 8 0 3 4 0 10-8 14z"/>',development:'<path d="M12 5v15M12 6C8 3 4 4 3 5v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-3-1-6-1-9 1z"/>',relationships:'<path d="M12 20 4 13C-1 7 7 2 12 8c5-6 13-1 8 5z"/><path d="M7 12h2m6 0h2"/>',cognition:'<path d="M12 4c-5-4-9 1-7 5-4 4-1 9 3 9 0 4 4 4 4 1V4zm0 0c5-4 9 1 7 5 4 4 1 9-3 9 0 4-4 4-4 1M5 9c3-1 5 1 5 3m9-3c-3-1-5 1-5 3"/>',goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 21 3m-4 0h4v4"/>'};
  return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>'
}
function bDashboard(){return bdDashboard()}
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
// All dashboard values are descriptive summaries of actual local logs.
// Catalog definitions, plans, saved targets and favourites are not log entries.
function biNumber(value){return typeof value==='number'&&Number.isFinite(value)}
function biSum(rows,get){var values=rows.map(get).filter(biNumber);return values.length?values.reduce((a,b)=>a+b,0):null}
function biMean(rows,get){var values=rows.map(get).filter(biNumber);return values.length?values.reduce((a,b)=>a+b,0)/values.length:null}
function biFmt(n,unit='',digits=1){return biNumber(n)?Number(n.toFixed(digits)).toLocaleString('en-GB')+unit:'—'}
function biTime(rows){return biSum(rows,r=>r.minutes)}
function biDays(rows){return new Set(rows.map(r=>r.date)).size}
function biSelect(k,r){
  if(k==='meditation')return bIsActivity(r);
  if(k==='fitness')return ['session','recovery'].includes(r.kind);
  if(k==='nutrition')return ['intake','water'].includes(r.kind);
  if(k==='wellbeing')return r.kind==='checkin';
  if(k==='development')return ['session','wisdom','reflection','insight','insight-review','classic-day'].includes(r.kind);
  if(k==='relationships')return ['session','gratitude','reflection'].includes(r.kind);
  if(k==='cognition')return ['session','checkin'].includes(r.kind);
  return false
}
function biMetrics(values){
  return '<div class="b-grid" style="margin:8px 0 14px">'+values.map(([v,label])=>'<div style="min-width:0;background:var(--bsoft);border:1px solid var(--ln,var(--bc));border-radius:12px;padding:11px 10px;overflow-wrap:anywhere"><strong style="font-size:20px;color:var(--bd);font-variant-numeric:tabular-nums">'+esc(String(v))+'</strong><br><small>'+esc(label)+'</small></div>').join('')+'</div>';
}
function biBucketDays(start,period){
  var stride=Math.ceil(period/12),bins=[];
  for(var offset=0;offset<period;offset+=stride){
    var a=dk(addD(pd(start),offset)),b=dk(addD(pd(start),Math.min(period-1,offset+stride-1)));
    bins.push({start:a,end:b})
  }
  return bins
}
function biIn(rows,bin){return rows.filter(r=>r.date>=bin.start&&r.date<=bin.end)}
function biChart(label,rows,bins,aggregate,unit='',digits=1,limit){
  var points=bins.map(b=>({label:b.start===b.end?b.start.slice(5):b.start.slice(5)+' – '+b.end.slice(5),value:aggregate(biIn(rows,b))}));
  var present=points.filter(p=>biNumber(p.value));
  var max=biNumber(limit)?limit:Math.max(1,...present.map(p=>p.value));
  // All plotted metrics are nonnegative. No observations are dashed, not zero.
  var title=esc(label);
  var chart='<h3>'+title+'</h3>';
  if(!present.length)return chart+'<p class="b-muted">Not enough logged data for this chart.</p>';
  chart+='<div role="img" aria-label="'+title+': '+esc(points.map(p=>p.label+' '+(biNumber(p.value)?biFmt(p.value,unit,digits):'not recorded')).join('; '))+'" style="display:grid;grid-template-columns:repeat('+points.length+',minmax(0,1fr));gap:5px;align-items:end;min-height:86px;border-bottom:1px solid var(--ln,var(--bc));padding:4px 0 0;margin-top:8px">';
  chart+=points.map(p=>{var known=biNumber(p.value),height=known?Math.max(2,Math.min(100,100*p.value/max)):0;return '<div aria-hidden="true" title="'+esc(p.label+' · '+(known?biFmt(p.value,unit,digits):'Not recorded'))+'" style="height:86px;display:flex;align-items:end"><div style="width:100%;height:'+(known?height+'%':'3px')+';'+(known?'background:var(--bc);border-radius:5px 5px 0 0;':'border-top:2px dashed var(--ln,var(--bc));')+'"></div></div>'}).join('')+'</div>';
  chart+='<div class="b-row" style="padding-top:4px"><small>'+esc(points[0].label)+'</small><small>'+esc(points[points.length-1].label)+'</small></div><p class="b-muted" style="margin-top:3px">Chart scale: 0–'+esc(biFmt(max,unit,digits))+' · '+(bins[0].start===bins[0].end?'day':'date group')+'</p>';
  chart+='<details><summary>View exact values</summary>'+points.map(p=>'<div class="b-row"><span>'+esc(p.label)+'</span><strong>'+esc(biFmt(p.value,unit,digits))+'</strong></div>').join('')+'</details>';
  return chart
}
function biDailyAverage(rows,get,complete){
  var dates=[...new Set(rows.map(r=>r.date))],days=dates.map(d=>rows.filter(r=>r.date===d));
  var known=days.map(group=>complete&&group.some(r=>!biNumber(get(r)))?null:biSum(group,get)).filter(biNumber);
  return {value:known.length?known.reduce((a,b)=>a+b,0)/known.length:null,count:known.length,days:dates.length}
}
function biAccuracy(rows){
  var scored=rows.filter(r=>biNumber(r.score)&&biNumber(r.total)&&r.total>0);
  return scored.length?100*biSum(scored,r=>r.score)/biSum(scored,r=>r.total):null
}
function biFitnessWeight(rows){
  var sets=rows.flatMap(r=>Array.isArray(r.sets)?r.sets:[]).filter(r=>biNumber(r.weight)&&biNumber(r.reps));
  return biSum(sets,s=>s.weight*s.reps)
}
function biLatest(rows,k){return rows.filter(r=>biNumber(r[k])).slice().sort((a,b)=>b.date.localeCompare(a.date))[0]}
function biDrill(k){return '<div class="b-actions">'+bButton('Open '+bModuleName(k),'insight-open','data-k="'+esc(k)+'"')+'</div>'}
// Rings show a genuine proportion, never an invented wellness score.
function biPercent(ratio){return !biNumber(ratio)?'—':(ratio>=1?100:Math.min(99.9,Math.round(Math.max(0,ratio)*1000)/10))+'%'}
function biRing(ratio,label,theme='green'){
  var known=biNumber(ratio),n=known?Math.max(0,Math.min(100,ratio*100)):0,txt=biPercent(ratio);
  return '<svg class="bi-ring bi-ring-'+theme+'" viewBox="0 0 100 100" role="img" aria-label="'+esc(label+' · '+(known?txt:'No target or data'))+'"><circle class="bi-track" cx="50" cy="50" r="42" fill="none" stroke-width="10"/>'+(n>0?'<circle class="bi-fill" cx="50" cy="50" r="42" fill="none" stroke-width="10" pathLength="100" stroke-dasharray="'+n+' '+(100-n)+'" transform="rotate(-90 50 50)"/>':'')+'<text x="50" y="54" text-anchor="middle" class="bi-ring-text">'+esc(txt)+'</text></svg>'
}
function biGoalSummary(targets){
  var valid=targets.filter(t=>!t.p.disconnected&&biNumber(t.p.value)&&biNumber(t.o.target)&&t.o.target>0);
  return {ratio:valid.length?valid.reduce((sum,t)=>sum+Math.max(0,Math.min(1,t.p.value/t.o.target)),0)/valid.length:null,measured:valid.length,reached:valid.filter(t=>t.p.value>=t.o.target).length,unlinked:targets.length-valid.length}
}
function biRingTile(title,ratio,caption,key,theme='green',extra=''){
  return '<button type="button" class="bi-ring-tile" data-baction="insight-detail" data-k="'+esc(key)+'"><strong>'+esc(title)+'</strong>'+biRing(ratio,title+' '+caption,theme)+'<span>'+esc(caption)+'</span>'+(extra?'<small>'+esc(extra)+'</small>':'')+'<span class="bi-view">Details ›</span></button>'
}
function biDetails(k,title,content){return '<details class="b-card bi-detail" id="bi-detail-'+esc(k)+'"><summary>'+esc(title)+'</summary><div class="bi-detail-content">'+content+'</div></details>'}
function biCard(k,content){return biDetails(k,bModuleName(k),content+biDrill(k))}
function bInsights(){
  var rolling=[7,30,90,365].includes(bInsightPeriod)?bInsightPeriod:7,start=bjInsightRange?.start||bRange(rolling),end=bjInsightRange?.end||bNow(),period=bjSerial(end)-bjSerial(start)+1,bins=biBucketDays(start,period),cfg=bData();
  var all=Object.fromEntries(B_KEYS.map(k=>[k,bRecords(k)]));
  var logs=Object.fromEntries(B_KEYS.map(k=>[k,all[k].filter(r=>biSelect(k,r)&&r.date>=start&&r.date<=end)]));
  var combined=B_KEYS.flatMap(k=>logs[k]),timed=B_KEYS.flatMap(k=>logs[k].filter(r=>k==='meditation'||['session','recovery'].includes(r.kind)));
  var modules=B_KEYS.map(k=>({k,n:logs[k].length,days:biDays(logs[k])}));
  var now=bNow(),active=cfg.journeys.filter(j=>!j.archived&&j.start<=now&&j.end>=now),upcoming=cfg.journeys.filter(j=>!j.archived&&j.start>now),ended=cfg.journeys.filter(j=>!j.archived&&j.end<now),targets=active.flatMap(j=>(j.objectives||[]).map(o=>({j,o,p:bObjective(j,o)})));
  var goal=biGoalSummary(targets),days=biDays(combined),reviews=Object.keys(HS.reviews||{}).filter(d=>d>=start&&d<=end),weeks=0;
  for(var i=0;i<period;i++)if(pd(dk(addD(pd(start),i))).getDay()===1)weeks++;
  var output='<div class="b-intro"><span class="b-eyebrow">B E C O M I N G</span><h2>Your progress, in perspective.</h2><p>Small actions become lasting change.</p></div>';
  output+=bCard('Overall progress',(bjInsightRange?'<p class="b-muted">Journal period: '+esc(bjInsightRange.title)+'</p>':'')+'<div class="b-actions bi-period" role="group" aria-label="Dashboard period">'+[7,30,90,365].map(n=>bButton(n===365?'1 year':n+' days','insight-period','data-n="'+n+'" aria-pressed="'+(!bjInsightRange&&n===period)+'"')).join('')+'</div><p class="b-muted bi-date">'+esc(start)+' – '+esc(end)+'</p>'+
    '<div class="bi-overall-grid"><div class="bi-total"><strong>Active days</strong>'+biRing(days/period,days+' of '+period+' days with activity')+'<span>'+days+' of '+period+' days logged</span></div><div class="bi-total"><strong>Goal progress</strong>'+biRing(goal.ratio,'Average active target completion','gold')+'<span>'+ (goal.measured?goal.reached+' of '+goal.measured+' targets reached':'No measurable targets')+'</span></div></div>'+
    '<div class="bi-summary-strip"><span><strong>'+modules.filter(m=>m.n).length+'/7</strong> pillars active</span><span><strong>'+combined.length+'</strong> entries</span><span><strong>'+esc(biFmt(biTime(timed),' min'))+'</strong> session time</span></div>'+
    '<p class="b-muted bi-note">Active days count a date once if any pillar has an entry. Goal progress averages your active targets equally, capped at 100% each. Goals follow their own dates, not the selected chart period.</p>'+
    '<div class="b-actions">'+bButton('Manage goals','journeys','class="b-primary"')+'</div>');
  output+=bCard('My growth · progress by section','<div class="bi-ring-grid">'+modules.map(m=>{var g=biGoalSummary(targets.filter(t=>t.o.source===m.k));return biRingTile(bModuleName(m.k),g.measured?g.ratio:m.days/period,g.measured?'Goal progress · '+g.reached+' / '+g.measured+' reached':m.days+' / '+period+' days logged',m.k,g.measured?'gold':'green',(g.measured?m.days+' / '+period+' days logged':'No active targets')+(cfg.disabled.includes(m.k)?' · Hidden':''))}).join('')+
    biRingTile('Goals & Journeys',goal.ratio,goal.measured?goal.reached+' / '+goal.measured+' targets reached':'No measurable targets','goals','gold',goal.unlinked?goal.unlinked+' unlinked target(s)':'Current goal windows')+
    biRingTile('Weekly reflection',weeks?Math.min(1,reviews.length/weeks):null,reviews.length+' / '+weeks+' weeks reviewed','reflection','green','Week starts in this period')+'</div><p class="b-muted bi-note">Gold rings show progress toward your own active targets. Burgundy rings show the proportion of days with entries when no target is set. Neither is a rating of your health or ability. Hidden pillars retain their history.</p>');
  output+=biDetails('overall','Activity trends',biChart('Log entries over time',combined,bins,r=>r.length,'',0)+'<p class="b-muted">Logged time adds session durations; overlapping sessions may count separately.</p>'+modules.map(m=>'<div class="b-row"><strong>'+esc(bModuleName(m.k))+'</strong><span>'+m.n+' entries</span></div>').join(''));
  var med=logs.meditation;
  output+=biCard('meditation',biMetrics([[med.length,'Sessions'],[biDays(med),'Practice days'],[biFmt(biTime(med),' min'),'Practice time'],[biFmt(biMean(med,r=>r.minutes),' min'),'Average recorded session']])+
    biChart('Practice minutes',med,bins,biTime,' min')+(med.length?'':'<p class="b-muted">Log your first meditation to start seeing practice trends.</p>'));
  var fit=logs.fitness,strength=fit.filter(r=>r.activity==='strength'&&r.kind==='session'),cardio=fit.filter(r=>r.activity==='cardio'&&r.kind==='session'),training=fit.filter(r=>r.kind==='session'),recovery=fit.filter(r=>r.kind==='recovery');
  output+=biCard('fitness',biMetrics([[training.length,'Workouts and activities'],[biFmt(biTime(training),' min'),'Training duration'],[strength.length,'Strength workouts'],[cardio.length,'Cardio sessions'],[biFmt(biFitnessWeight(strength),' kg·reps'),'Logged weight × reps'],[biFmt(biSum(cardio,r=>r.distance),' km'),'Cardio distance']])+
    '<p class="b-muted">'+recovery.length+' recovery logs · Strength volume includes sets with a recorded weight; it does not estimate bodyweight.</p>'+
    biChart('Training minutes',training,bins,biTime,' min')+biChart('Strength volume',strength,bins,biFitnessWeight,' kg·reps'));
  var food=logs.nutrition.filter(r=>r.kind==='intake'),water=logs.nutrition.filter(r=>r.kind==='water'),nutri=['kcal','protein','carbs','fat'].map(k=>biDailyAverage(food,r=>r.nutrients?.[k],true)),hydration=biDailyAverage(water,r=>r.ml,true);
  output+=biCard('nutrition',biMetrics([[biDays(food)+' / '+period,'Food diary days'],[food.length,'Food entries'],[biFmt(nutri[0].value,' kcal',0),'Avg logged energy/day'],[biFmt(nutri[1].value,' g'),'Avg logged protein/day'],[biFmt(nutri[2].value,' g'),'Avg logged carbs/day'],[biFmt(nutri[3].value,' g'),'Avg logged fat/day'],[biFmt(hydration.value,' ml',0),'Avg logged water/day'],[biDays(water)+' / '+period,'Water diary days']])+
    '<p class="b-muted">Averages use days with records and a value on every entry for that nutrient (not necessarily a complete food diary). Energy: '+nutri[0].count+' day'+(nutri[0].count===1?'':'s')+' with complete energy fields. Water averages use days you logged water.</p>'+
    biChart('Average logged energy per recorded day',food,bins,r=>biDailyAverage(r,x=>x.nutrients?.kcal,true).value,' kcal',0)+biChart('Average logged water per recorded day',water,bins,r=>biDailyAverage(r,x=>x.ml,true).value,' ml',0));
  var well=logs.wellbeing,measures=[['weight','Weight',' kg'],['waist','Waist',' cm'],['hips','Hips',' cm']];
  output+=biCard('wellbeing',biMetrics([[well.length+' / '+period,'Daily check-ins'],[biFmt(biMean(well,r=>r.sleep),' h'),'Average reported sleep'],[biFmt(biMean(well,r=>r.sleepQuality),'/5'),'Average sleep quality'],[biFmt(biMean(well,r=>r.mood),'/5'),'Average reported mood'],[biFmt(biMean(well,r=>r.energy),'/5'),'Average reported energy'],[biFmt(biMean(well,r=>r.stress),'/5'),'Average reported stress']])+
    biChart('Average reported sleep',well,bins,r=>biMean(r,x=>x.sleep),' h')+biChart('Average reported energy',well,bins,r=>biMean(r,x=>x.energy),'/5',1,5)+
    (measures.some(([k])=>biLatest(well,k))?'<h3>Latest measurements in this period</h3>'+measures.map(([k,name,u])=>{var r=biLatest(well,k);return r?'<div class="b-row"><div>'+esc(name)+'<br><small>'+esc(r.date)+'</small></div><strong>'+esc(biFmt(r[k],u))+'</strong></div>':''}).join(''):'')+
    '<details><summary>More wellbeing charts</summary>'+biChart('Average reported mood',well,bins,r=>biMean(r,x=>x.mood),'/5',1,5)+biChart('Average reported stress',well,bins,r=>biMean(r,x=>x.stress),'/5',1,5)+biChart('Average sleep quality',well,bins,r=>biMean(r,x=>x.sleepQuality),'/5',1,5)+measures.filter(([k])=>biLatest(well,k)).map(([k,name,u])=>biChart('Average '+name.toLowerCase(),well,bins,r=>biMean(r,x=>x[k]),u)).join('')+'</details><p class="b-muted">Self-reported observations only; averages exclude unrecorded values.</p>');
  var dev=logs.development,learn=dev.filter(r=>r.kind==='session'),reading=learn.filter(r=>r.activity==='Reading'),books=all.development.filter(r=>r.kind==='book'),milestones=all.development.filter(r=>r.kind==='milestone'),skills=all.development.filter(r=>r.kind==='skill');
  output+=biCard('development',biMetrics([[learn.length,'Learning sessions'],[biFmt(biTime(learn),' min'),'Learning minutes'],[biFmt(biTime(reading),' min'),'Reading time'],[biFmt(biSum(reading,r=>r.pages),' pages',0),'Pages logged'],[dev.filter(r=>r.kind==='wisdom').length,'Wisdom notes'],[dev.filter(r=>r.kind==='reflection').length,'Reflections'],[dev.filter(r=>r.kind==='insight').length,'Insights completed'],[dev.filter(r=>r.kind==='insight-review').length,'Insight reviews'],[dev.filter(r=>r.kind==='classic-day').length,'Classic reading days']])+biChart('Time spent learning',learn,bins,biTime,' min')+biChart('Insights and classic readings',dev.filter(r=>['insight','insight-review','classic-day'].includes(r.kind)),bins,r=>r.length,'',0)+
    '<h3>My library · current status</h3><p class="b-muted">'+books.filter(r=>r.status==='Finished').length+' of '+books.length+' books marked finished · '+skills.length+' skills · '+milestones.filter(r=>r.done).length+' of '+milestones.length+' milestones marked complete.</p>');
  var rel=logs.relationships,moments=rel.filter(r=>r.kind==='session'),grat=rel.filter(r=>r.kind==='gratitude'),purposes=all.relationships.filter(r=>r.kind==='purpose'&&r.next);
  output+=biCard('relationships',biMetrics([[moments.length,'Meaningful activities'],[biDays(rel),'Days recorded'],[biFmt(biTime(moments),' min'),'Intentional time logged'],[grat.length,'Gratitude entries'],[rel.filter(r=>r.kind==='reflection').length,'Reflections'],[purposes.filter(r=>r.done).length+' / '+purposes.length,'Purpose actions complete now']])+biChart('Moments and reflections',rel,bins,r=>r.length,'',0)+'<p class="b-muted">These are records of your intentions, not ratings of relationships.</p>');
  var cog=logs.cognition,practice=cog.filter(r=>r.kind==='session'),ranked=practice.filter(r=>biNumber(r.score)&&biNumber(r.total)&&r.total>0),focus=practice.filter(r=>r.domain==='endurance'),cards=all.cognition.filter(r=>r.kind==='flashcard'),domainNames={reasoning:'Reasoning',memory:'Memory',attention:'Attention',speed:'Mental agility',endurance:'Focus / endurance'};
  output+=biCard('cognition',biMetrics([[practice.length,'Practice sessions'],[biDays(practice),'Practice days'],[biFmt(biTime(practice),' min'),'Practice time'],[biFmt(biAccuracy(ranked),'%',0),'Recorded answer accuracy'],[biFmt(biTime(focus),' min'),'Focus / endurance time'],[cog.filter(r=>r.kind==='checkin').length,'Recovery check-ins']])+
    biChart('Practice minutes',practice,bins,biTime,' min')+biChart('Recorded answer accuracy',ranked,bins,biAccuracy,'%',0,100)+
    '<h3>Practice by domain</h3>'+([...new Set(practice.map(r=>r.domain).filter(Boolean))].map(d=>{var subset=practice.filter(r=>r.domain===d);return '<div class="b-row"><div>'+esc(domainNames[d]||d)+'<br><small>'+subset.length+' session'+(subset.length===1?'':'s')+'</small></div><strong>'+esc(biFmt(biAccuracy(subset),'%',0))+'</strong></div>'}).join('')||'<p class="b-muted">No practice sessions in this period.</p>')+
    '<p class="b-muted">'+cards.length+' saved recall cards · '+cards.filter(r=>r.nextDate<=end).length+' due now. Accuracy reflects answered practice questions, not cognitive ability or diagnosis; sessions differ in difficulty.</p>');
  var paired=practice.filter(r=>well.some(w=>w.date===r.date)).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
  if(paired.length)output+=bCard('Mental energy & recovery','<p class="b-muted">Recent cognitive practices and wellbeing check-ins that share a date. These are observations, not evidence of cause.</p>'+paired.map(r=>{var w=well.find(w=>w.date===r.date);return '<div class="b-row"><div><strong>'+esc(r.title||'Cognitive practice')+'</strong><br><small>'+esc(r.date)+'</small></div><div><small>Sleep '+esc(biFmt(w.sleep,' h'))+'<br>Energy '+esc(biFmt(w.energy,'/5'))+'</small></div></div>'}).join(''));
  output+=biDetails('goals','Goals & Journeys · current progress',biRing(goal.ratio,'Average current goal completion','gold')+biMetrics([[active.length,'Active now'],[goal.reached+' / '+goal.measured,'Measurable targets reached'],[upcoming.length,'Upcoming journeys'],[ended.length,'Ended journeys']])+
    '<p class="b-muted">'+cfg.journeys.filter(j=>j.archived).length+' archived · '+goal.unlinked+' unlinked (excluded from progress) · Target windows follow each journey or calendar week, rather than the chart filter.</p>'+
    (active.length?active.map(j=>'<article class="b-journey"><h3>'+esc(j.title)+'</h3><small>'+esc(j.start)+' – '+esc(j.end)+'</small>'+targets.filter(t=>t.j.id===j.id).map(t=>'<div class="b-objective"><div class="b-row"><strong>'+esc(t.o.title)+'</strong><span>'+esc(t.p.disconnected?'Not linked':t.p.value+' / '+t.o.target)+'</span></div><div class="b-track"><i style="width:'+Math.max(0,Math.min(100,100*t.p.value/t.o.target))+'%"></i></div><small>'+esc(t.o.period==='weekly'?'This week':'Whole journey')+'</small></div>').join('')+bButton('Open journey','goal-open','data-j="'+esc(j.id)+'"')+'</article>').join(''):'<p class="b-muted">No current journeys. Set a target to track what matters to you.</p>')+
    '<div class="b-actions">'+bButton('Open Goals & Journeys','journeys')+'</div>');
  output+=biDetails('reflection','Becoming Journal',bjDashboardJournal(start,end,bins)+'<p class="b-muted">Period reviews are counted by their start date.</p><div class="b-actions">'+bButton('Open Journal','journal','data-from="dashboard"')+'</div>');
  return output
}
function becomingScreen(){
  if(privacyHidden)return '<div class="sv becoming">'+sectionHeader('Becoming','Reveal personal details on Home to continue.')+'</div>';
  if(bPage==='reflection')return reviewScreen();
  var m=BECOMING_MODULES[bPage],title=m?m.title:bPage==='insights'?'Progress Dashboard':bPage==='journal'?'Becoming Journal':'Becoming',subtitle=m?m.description:bPage==='insights'?'Your Becoming data at a glance.':bPage==='journal'?'One record of your days, one place to reflect.':'Your life, intentionally lived.';
  var inner=m?m.render(bAPI(bPage)):bPage==='dashboard'?bDashboard():bPage==='journal'?bjJournal():bPage==='personalise'?bPersonalise():bPage==='insights'?bInsights():bJourneyView();
  return '<div class="sv becoming b-page'+(m?' b-tone-'+bPage:bPage==='dashboard'?' b-dashboard':'')+'">'+sectionHeader(title,subtitle||'')+
    (bPage==='dashboard'?'':'<button class="bk b-back" type="button" data-baction="b-back">‹ Back</button>')+
    '<div class="b-content">'+inner+'</div><p class="b-status" role="status">'+esc(bMessage)+'</p><p class="b-footer">'+(demoMode?'Demo · sample data only · changes aren’t saved':'Private on this device · included in your Praxis backup')+'</p></div>';
}
function bAction(a,button){
  if(privacyHidden||view!=='Becoming')return;
  var data=bCopy(),j=data.journeys.find(x=>x.id===button.dataset.j),m=BECOMING_MODULES[bPage];
  if(a==='b-back'&&bInsightReturn&&((bInsightReturn==='module'&&m)||bInsightReturn===bPage||(bInsightReturn==='journey'&&bPage==='journeys'))){bGo('insights');if(bPage==='insights')bInsightReturn=false;return}
  if(a==='b-back'&&bjReturn===bPage){bjReturn='';bjInsightRange=null;bGo('journal');return}
  if(a==='b-back'&&bPage==='journal'){var parent=bjFrom||'dashboard';bjReturn='';bjFrom='';bjInsightRange=null;bGo(parent);return}
  if(bPage==='journal'&&a.startsWith('journal-')){bjAction(a,button);return}
  if(a==='b-back'){bGo(['editjourney','objective'].includes(bPage)?'journey':['journey','newjourney'].includes(bPage)?'journeys':'dashboard');return}
  if(m&&m.action){m.action(bAPI(bPage),a,button);return}
  if(a==='insight-open'&&bPage==='insights'&&BECOMING_MODULES[button.dataset.k]){bInsightReturn='module';bGo(button.dataset.k);return}
  if(a==='journal'||a==='reflection'){bjFrom=bPage==='insights'?'insights':'';bjReturn='';bjInsightRange=null;bInsightReturn=false;bjMode=a==='reflection'?'week':'day';bjDay=bNow();bjExpanded={};bGo('journal');return}
  if(a.startsWith('open-')&&BECOMING_MODULES[a.slice(5)]){bGo(a.slice(5));return}
  if(['dashboard','reflection','personalise','insights','journeys'].includes(a)){if(bPage==='insights'&&['reflection','journeys'].includes(a))bInsightReturn=a;else if(a==='dashboard'||a==='insights'||a==='personalise'){bInsightReturn=false;bjInsightRange=null;bjReturn='';}bGo(a);return}
  if(a==='pillar-toggle'){var k=button.dataset.k;if(!B_KEYS.includes(k))return;data.disabled=data.disabled.includes(k)?data.disabled.filter(x=>x!==k):data.disabled.concat(k);if(bWrite(data))render();return}
  if(a==='insight-detail'&&bPage==='insights'){var key=button.dataset.k;if(![...B_KEYS,'goals','reflection'].includes(key))return;var detail=document.getElementById('bi-detail-'+key);if(detail){detail.open=true;detail.scrollIntoView({block:'start',behavior:'instant'});detail.querySelector('summary')?.focus({preventScroll:true})}return}
  if(a==='insight-period'){bjInsightRange=null;if([7,30,90,365].includes(+button.dataset.n))bInsightPeriod=+button.dataset.n;render();return}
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
    if(a==='goal-open'){if(bPage==='insights')bInsightReturn='journey';bGo('journey');return}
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

// Enrich the isolated presentation mode only. Never seed samples into personal storage.
function bDemoPresentationData(day){
 const d=bDemoData(day),r=d.records,y=dk(addD(pd(day),-1)),stamp=new Date().toISOString(),weekday=pd(day).getDay();
 if(!r.fitness)return d;
 r.fitness.push(
  {id:'bdemo-plan',date:day,title:'Full body',kind:'plan',defaultMinutes:35,weekdays:[weekday],notes:'Sample plan',rows:[{exercise:'Goblet Squat',sets:2,reps:12,weight:12},{exercise:'Dumbbell Bench Press',sets:2,reps:10,weight:10},{exercise:'Dumbbell Row',sets:2,reps:12,weight:10}]},
  {id:'bdemo-strength-today',date:day,title:'Full body',kind:'session',activity:'strength',minutes:35,distance:'',planId:'bdemo-plan',sets:[{exercise:'Goblet Squat',reps:12,weight:12},{exercise:'Goblet Squat',reps:12,weight:12},{exercise:'Dumbbell Bench Press',reps:10,weight:10},{exercise:'Dumbbell Bench Press',reps:10,weight:10},{exercise:'Dumbbell Row',reps:12,weight:10},{exercise:'Dumbbell Row',reps:12,weight:10}],notes:'Sample workout completed',created:stamp});
 r.nutrition.push(
  {id:'bdemo-nutri-target',date:day,kind:'target',title:'Sample daily targets',nutrients:{kcal:2000,protein:120,carbs:225,fat:65},water:2000},
  {id:'bdemo-breakfast',date:day,kind:'intake',title:'Oats, yogurt and berries',quantity:1,unit:'servings',meal:'Breakfast',nutrients:{kcal:420,protein:25,carbs:55,fat:11}},
  {id:'bdemo-lunch',date:day,kind:'intake',title:'Chicken, rice and vegetables',quantity:1,unit:'servings',meal:'Lunch',nutrients:{kcal:620,protein:44,carbs:69,fat:19}},
  {id:'bdemo-snack',date:day,kind:'intake',title:'Apple and almonds',quantity:1,unit:'servings',meal:'Snack',nutrients:{kcal:200,protein:5,carbs:26,fat:10}},
  {id:'bdemo-water-more',date:day,kind:'water',title:'Water',ml:1000},
  {id:'bdemo-yesterday-food',date:y,kind:'intake',title:'Lentil soup and bread',quantity:1,unit:'servings',meal:'Lunch',nutrients:{kcal:480,protein:21,carbs:72,fat:12}});
 r.development.push(
  {id:'bdemo-book',date:y,kind:'book',title:'Meditations',author:'Marcus Aurelius',status:'Reading',totalPages:180,startPage:24,notes:'Sample paperback'},
  {id:'bdemo-reading-today',date:day,kind:'session',title:'Morning reading',activity:'Reading',minutes:18,pages:8,parentId:'bdemo-book',parentTitle:'Meditations',notes:'Sample reading session'},
  {id:'bd-classic-marcus-1',date:day,kind:'classic-day',bookId:'marcus',day:1,title:'Meditations · Day 1',notes:'Practice gratitude.',next:'Read the next passage tomorrow.'},
  {id:'bd-insight-control',date:y,kind:'insight',lessonId:'control',title:'What is yours to choose?',notes:'Focus on my choices.'},
  {id:'bd-insight-time',date:day,kind:'insight',lessonId:'time',title:'Spend time intentionally',notes:'Protect time for reading.'},
  {id:'bd-review-control-'+day,date:day,kind:'insight-review',lessonId:'control',title:'What is yours to choose?',interval:1,recall:'known'},
  {id:'bdemo-wisdom',date:day,kind:'wisdom',title:'Act deliberately',virtue:'Wisdom',idea:'Make time for one meaningful action.',notes:'Sample wisdom note'});
 r.relationships.push(
  {id:'bdemo-connection',date:day,kind:'session',title:'Walk with a friend',activity:'Quality time',minutes:30,notes:'An unhurried conversation.'},
  {id:'bdemo-reflection',date:day,kind:'reflection',title:'Being present',notes:'Listened without distractions.',next:'Make time again this week.'});
 r.meditation.push({id:'bdemo-breathing-yesterday',date:y,title:'Quiet meditation',practice:'quiet',kind:'Meditation',minutes:10,notes:'Sample practice.',loggedAt:stamp});
 d.journal={daily:{[day]:{morning:'Choose what matters over what is urgent.',intention:'Take an unhurried walk.',wentWell:'Completed a workout and made time to read.',gratitude:'A conversation with a friend.',wisdom:4,courage:3,justice:4,temperance:4},[y]:{observation:'A few minutes of quiet helped me reset.',wisdom:3,temperance:4}},monthly:{},yearly:{}};
 // A reached target plus a developing target demonstrate the goal ring.
 return validBecoming(d)?d:bDemoData(day)
}
