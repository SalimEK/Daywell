/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights prevail. */
/* One dated journal, computed from existing records. No record copies, no network. */
var bjMode='day',bjDay='',bjReturn='',bjFrom='',bjInsightRange=null,bjExpanded={},bjDetailRecord=null;
var BJ_VIRTUES=[['wisdom','Wisdom','Did I think clearly and make good judgments?'],['courage','Courage','Did I face difficulties properly?'],['justice','Justice','Did I treat people fairly and with respect?'],['temperance','Temperance','Did I control my impulses and excesses?']];
var BJ_TEXT=[['morning','Main idea from today’s reading'],['intention','One intention or action for today'],['passage','Passage or idea that stood out'],['lesson','What does this teach me?'],['wentWell','What went well?'],['reacted','Where did I react poorly?'],['different','What could I do differently?'],['gratitude','What am I grateful for?'],['quote','Quote'],['observation','Observation'],['thought','Personal thought']];
var BJ_REVIEW=[['worked','Achievements and what worked'],['blocked','Challenges and what got in the way'],['lesson','What did I learn?'],['change','What do I want to change next?'],['action','One next action']];
var BJ_MOOD=['Very low','Low','Neutral','Good','Very good'];
function bjBlank(){return {daily:{},monthly:{},yearly:{}}}
function bjData(){return bData().journal||bjBlank()}
function bjHasRecords(d){return !!d&&['daily','monthly','yearly'].some(k=>Object.keys(d[k]||{}).length)}
function bjSerial(day){return Math.floor(Date.parse(day+'T00:00:00Z')/86400000)}
function bjPeriod(mode,day){
  const d=pd(day),y=d.getFullYear(),m=d.getMonth();let start,end;
  if(mode==='day')start=end=day;
  else if(mode==='week'){start=dk(mw(d));end=dk(addD(pd(start),6))}
  else if(mode==='month'){start=dk(new Date(y,m,1,12));end=dk(new Date(y,m+1,0,12))}
  else{start=dk(new Date(y,0,1,12));end=dk(new Date(y,11,31,12))}
  return {start,end,through:end>bNow()?bNow():end,key:start}
}
function bjTitle(p,mode){
 const fmt=(d,o)=>pd(d).toLocaleDateString('en-GB',o);
 if(mode==='day')return fmt(p.start,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 if(mode==='month')return fmt(p.start,{month:'long',year:'numeric'});
 if(mode==='year')return p.start.slice(0,4);
 return fmt(p.start,{day:'numeric',month:'short'})+' – '+fmt(p.end,{day:'numeric',month:'short',year:'numeric'})
}
function bjMap(mode){return mode==='day'?'daily':mode==='month'?'monthly':'yearly'}
function bjSafeRecord(r,fields,ratings){
 if(!r||typeof r!=='object'||Array.isArray(r))return false;
 const keys=fields.map(x=>x[0]);if(ratings)keys.push(...BJ_VIRTUES.map(x=>x[0]));
 return Object.keys(r).length>0&&Object.keys(r).every(k=>keys.includes(k)&&
   (ratings&&BJ_VIRTUES.some(x=>x[0]===k)?Number.isInteger(r[k])&&r[k]>=1&&r[k]<=5:typeof r[k]==='string'&&r[k].length<=2000&&!!r[k].trim()));
}
function bjValid(j){
 if(!j||typeof j!=='object'||Array.isArray(j)||Object.keys(j).sort().join(',')!=='daily,monthly,yearly')return false;
 return ['daily','monthly','yearly'].every(k=>j[k]&&typeof j[k]==='object'&&!Array.isArray(j[k])&&Object.keys(j[k]).length<=20000&&Object.entries(j[k]).every(([key,r])=>validDay(key)&&
   (k==='daily'||key.slice(8)==='01')&&(k!=='yearly'||key.slice(5)==='01-01')&&bjSafeRecord(r,k==='daily'?BJ_TEXT:BJ_REVIEW,k==='daily')));
}
function bjRecords(p){
 return Object.fromEntries(B_KEYS.map(k=>[k,bRecords(k).filter(r=>biSelect(k,r)&&r.date>=p.start&&r.date<=p.through).slice().sort((a,b)=>b.date.localeCompare(a.date))]));
}
function bjSummary(p){
 const logs=bjRecords(p),all=B_KEYS.flatMap(k=>logs[k]),daily=Object.entries(bjData().daily).filter(([d])=>d>=p.start&&d<=p.through),reviews=Object.keys(HS.reviews||{}).filter(d=>d>=p.start&&d<=p.through);
 const days=new Set(all.map(r=>r.date)),journalDays=new Set(daily.map(([d])=>d));
 const virtue=Object.fromEntries(BJ_VIRTUES.map(([k])=>[k,biMean(daily.map(x=>x[1]),r=>r[k])]));
 return {logs,all,days:days.size,journalDays:journalDays.size,virtue,daily,reviews};
}
function bjField(k,label,value){
 return '<label for="bj-'+k+'">'+esc(label)+'</label><textarea id="bj-'+k+'" data-jfield="'+k+'" rows="2" maxlength="2000" placeholder="Optional">'+esc(value||'')+'</textarea>';
}
function bjCurrent(){return bjPeriod(bjMode,bjDay||bNow())}
function bjPersistCurrent(root){
 if(bPage!=='journal')return true;
 root=root||document.querySelector('.bj-book');
 if(!root||!root.isConnected)return true;
 const p=bjCurrent(),mode=root.dataset.bjMode,key=root.dataset.bjKey;
 // A blur/change during DOM replacement must never save the old editor into a different day or period.
 if(mode!==bjMode||key!==p.key)return true;
 if(bjMode==='week'){
   if(!root.querySelector('#rv-worked'))return true;
   const old=(HS.reviews||{})[p.start],r=Object.fromEntries(REVIEW_FIELDS.map(k=>[k,root.querySelector('#rv-'+k).value.trim()]));
   if(!old&&!REVIEW_FIELDS.some(k=>r[k]))return true;
   if(old&&REVIEW_FIELDS.every(k=>r[k]===(old[k]||'')))return true;
   if(old?.taskId)r.taskId=old.taskId;
   if(!validReviews({[p.start]:r})||!writeState(Object.assign({},HS,{reviews:Object.assign({},HS.reviews,{[p.start]:r})}),false)){bNotice(storageIssue||'Could not save review.');return false}
   bNotice('Review saved on this device.');return true;
 }
 const fields=[...root.querySelectorAll('[data-jfield]')];if(!fields.length)return true;
 const map=bjMap(bjMode),old=bjData()[map][p.key]||{},next=Object.assign({},old);
 for(const el of fields){const k=el.dataset.jfield,v=el.value.trim();if(v.length>2000){bNotice('Please shorten your note.');return false}if(v)next[k]=v;else delete next[k]}
 if(JSON.stringify(next)===JSON.stringify(old))return true;
 const data=bCopy();data.journal=data.journal||bjBlank();if(Object.keys(next).length)data.journal[map][p.key]=next;else delete data.journal[map][p.key];
 if(!bjValid(data.journal)||!bWrite(data)){bNotice(storageIssue||'Could not save journal.');return false}
 bNotice('Saved on this device.');return true;
}
function bjNavigate(mode,day){
 if(!bjPersistCurrent())return;
 if(!['day','week','month','year'].includes(mode)||!validDay(day)||day>bNow())return;
 bjMode=mode;bjDay=day;bjDetailRecord=null;bjExpanded={};bMessage='';renderAtTop()
}
function bjShift(p,delta){
 const d=pd(p.start);
 if(bjMode==='day'||bjMode==='week')return dk(addD(d,delta*(bjMode==='day'?1:7)));
 if(bjMode==='month')return dk(new Date(d.getFullYear(),d.getMonth()+delta,1,12));
 return dk(new Date(d.getFullYear()+delta,0,1,12))
}
function bjRating(k,label,selected){
 return '<div class="bj-rating"><strong>'+esc(label)+'</strong><div role="group" aria-label="'+esc(label)+'" class="bj-rating-options">'+[1,2,3,4,5].map(n=>bButton(String(n),'journal-rate','data-v="'+esc(k)+'" data-n="'+n+'" aria-pressed="'+(selected===n)+'" aria-label="'+esc(label+' '+n+' of 5')+'"')).join('')+'</div></div>';
}
function bjMood(p,well){
 const w=well.find(x=>x.date===p.start)||{};
 return '<p class="b-muted">Mood updates Wellbeing automatically.</p><div class="bj-mood" role="group" aria-label="Mood">'+BJ_MOOD.map((m,i)=>bButton(m,'journal-mood','data-n="'+(i+1)+'" aria-pressed="'+(w.mood===i+1)+'"')).join('')+'</div>'+
   (w.id?bButton('Open check-in','journal-record','data-k="wellbeing" data-id="'+esc(w.id)+'"'):bButton('Full check-in','journal-checkin'));
}
function bjTextDetails(id,title,fields,r,open=false,extra=''){
 return '<details class="bj-part" data-jpart="'+id+'"'+(bjExpanded[id]??open?' open':'')+'><summary>'+esc(title)+'</summary>'+extra+fields.map(([k,l])=>bjField(k,l,r[k])).join('')+'</details>'
}
function bjRecordText(k,r){
 let bits=[];
 if(Number.isFinite(r.minutes))bits.push(biFmt(r.minutes,' min'));
 if(k==='nutrition'){if(r.kind==='water')bits.push(biFmt(r.ml,' ml',0));else{bits.push([r.quantity,r.unit,r.meal].filter(Boolean).join(' '));if(Number.isFinite(r.nutrients?.kcal))bits.push(biFmt(r.nutrients.kcal,' kcal',0))}}
 if(k==='wellbeing'){if(Number.isFinite(r.sleep))bits.push(biFmt(r.sleep,' h sleep'));if(r.mood)bits.push(BJ_MOOD[r.mood-1]);if(r.energy)bits.push('Energy '+r.energy+'/5');if(r.stress)bits.push('Stress '+r.stress+'/5')}
 if(k==='development'){if(Number.isFinite(r.pages))bits.push(r.pages+' pages');if(r.kind==='insight-review')bits.push(r.recall==='known'?'Recalled well':'Review again');if(r.kind==='classic-day')bits.push('Day '+r.day)}
 if(k==='fitness'&&r.sets?.length)bits.push(r.sets.length+' sets');
 if(k==='cognition'&&Number.isFinite(r.accuracy))bits.push(r.accuracy+'% practice accuracy');
 return bits.filter(Boolean).join(' · ')
}
function bjRecordTitle(k,r){return r.title||r.kind||bModuleName(k)}
function bjRecordRow(k,r,includeDate){
 return '<div class="b-row bj-record"><div><strong>'+esc(bjRecordTitle(k,r))+'</strong><div class="b-muted">'+esc([includeDate?r.date:'',bjRecordText(k,r)].filter(Boolean).join(' · '))+'</div>'+(r.gratitude?'<p>'+esc(r.gratitude)+'</p>':'')+(r.notes?'<p class="bj-note-preview">'+esc(r.notes)+'</p>':'')+'</div>'+bButton('Open','journal-record','data-k="'+k+'" data-id="'+esc(r.id)+'"')+'</div>';
}
function bjPillars(p,s){
 const logs=s.logs;
 const short={meditation:'Meditation',fitness:'Fitness',nutrition:'Nutrition',wellbeing:'Wellbeing',development:'Learning & reading',relationships:'Relationships',cognition:'Cognitive practice'};
 const counts=Object.fromEntries(B_KEYS.map(k=>[k,logs[k].length]));
 const metrics={
   meditation:biFmt(biTime(logs.meditation),' min'),fitness:biFmt(biTime(logs.fitness),' min'),
   nutrition:biFmt(biSum(logs.nutrition.filter(r=>r.kind==='water'),r=>r.ml),' ml water',0),
   wellbeing:biFmt(biMean(logs.wellbeing,r=>r.sleep),' h avg sleep'),
   development:logs.development.filter(r=>r.kind==='classic-day').length+' classic readings · '+logs.development.filter(r=>r.kind==='insight').length+' insights',
   relationships:logs.relationships.filter(r=>r.kind==='gratitude').length+' gratitude entries',
   cognition:biFmt(biTime(logs.cognition),' min')
 };
 let html=B_KEYS.filter(k=>counts[k]&&!bData().disabled.includes(k)).map(k=>'<details class="bj-part"><summary>'+esc(short[k])+' <span class="b-muted">'+counts[k]+' · '+esc(metrics[k])+'</span></summary>'+
  (bjMode==='day'?logs[k].map(r=>bjRecordRow(k,r,false)).join(''):logs[k].slice(0,5).map(r=>bjRecordRow(k,r,true)).join('')+(counts[k]>5?'<p class="b-muted">Most recent 5 of '+counts[k]+'; choose a day below to see each record.</p>':''))+'</details>').join('');
 if(!html)html='<p class="b-muted">Nothing logged in the visible pillars for this period. No need to fill everything.</p>';
 const hidden=B_KEYS.filter(k=>counts[k]&&bData().disabled.includes(k));
 if(hidden.length)html+='<details class="bj-part"><summary>Hidden pillars · '+hidden.reduce((n,k)=>n+counts[k],0)+' entries</summary>'+hidden.map(k=>'<h3>'+esc(bModuleName(k))+'</h3>'+logs[k].slice(0,5).map(r=>bjRecordRow(k,r,bjMode!=='day')).join('')).join('')+'</details>';
 return bCard(bjMode==='day'?'Recorded on this day':'Recorded in this period',html);
}
function bjGoalInfo(p){
 const goals=bData().journeys.filter(j=>j.start<=p.through&&j.end>=p.start);
 if(!goals.length)return '';
 return '<details class="bj-part"><summary>Goals & journeys · '+goals.length+'</summary><p class="b-muted">Journeys overlapping this period. Target status below is current; undated manual milestones cannot be reconstructed historically.</p>'+goals.map(j=>{const g=biGoalSummary((j.objectives||[]).map(o=>({o,p:bObjective(j,o)})));return '<div class="b-row"><div><strong>'+esc(j.title)+'</strong><div class="b-muted">'+esc(j.start+' – '+j.end)+' · '+(g.measured?g.reached+'/'+g.measured+' targets reached':'No measurable targets')+'</div></div>'+bButton('Open','journal-goal','data-j="'+esc(j.id)+'"')+'</div>'}).join('')+'</details>';
}
function bjCalendar(p,s){
 const today=bNow(),base=bjMode==='day'?bjPeriod('month',p.start):p;
 const start=base.start,end=base.through,logged=new Set();
 for(const k of B_KEYS)for(const r of bRecords(k))if(biSelect(k,r)&&r.date>=start&&r.date<=end)logged.add(r.date);
 const daily=bjData().daily;let html='';
 if(bjMode==='year'){
  for(let m=0;m<12;m++){
    const d=dk(new Date(pd(start).getFullYear(),m,1,12));if(d>today)break;
    const month=bjPeriod('month',d),n=Object.keys(daily).filter(k=>k>=d&&k<=month.through).length;
    html+=bButton(pd(d).toLocaleDateString('en-GB',{month:'short'})+' · '+n,'journal-month','data-day="'+d+'"');
  }return '<details class="bj-part"><summary>Browse months</summary><div class="bj-months">'+html+'</div></details>'
 }
 const offset=bjMode==='week'?0:(pd(start).getDay()+6)%7;
 html='<div class="bj-calendar">'+['M','T','W','T','F','S','S'].map(x=>'<span class="bj-weekday">'+x+'</span>').join('')+Array.from({length:offset},()=>'<span></span>').join('');
 for(let d=start;d<=base.end;d=dk(addD(pd(d),1))){
  if(d>today){html+='<span class="bj-future">'+Number(d.slice(8))+'</span>';continue}
  const label=String(Number(d.slice(8)))+(daily[d]?' •':logged.has(d)?' ·':'');
  html+=bButton(label,'journal-day','data-day="'+d+'" aria-label="'+esc(d+(daily[d]?', journal entry':logged.has(d)?', activity recorded':'') )+'" aria-pressed="'+(bjMode==='day'&&d===p.start)+'"');
 }
 return '<details class="bj-part"><summary>Browse '+(bjMode==='day'?'calendar':'days in this period')+'</summary>'+html+'</div><p class="b-muted">• Journal written · activity logged. Blank means no entry.</p></details>';
}
function bjWeekEditor(p){
 const r=(HS.reviews||{})[p.start]||{},taskExists=!!r.taskId&&HS.lists['To-do'].some(t=>t.id===r.taskId);
 reviewOffset=Math.round((bjSerial(p.start)-bjSerial(dk(mw(pd(bNow())))))/7);
 return '<section class="b-card rv-card"><h2>Weekly reflection</h2><p class="b-muted">Your existing weekly reviews are here. Everything is optional.</p>'+
 reviewField('worked','What worked?',r.worked)+reviewField('blocked','What got in the way?',r.blocked)+reviewField('change','What will I change next week?',r.change)+
 '<label for="rv-focus">Focus</label><select id="rv-focus">'+['','Body','Mind','Growth'].map(f=>bOpt(f,f||'No focus',r.focus||'')).join('')+'</select>'+
 '<label for="rv-action">One next action</label><input id="rv-action" maxlength="80" value="'+esc(r.action||'')+'"><div class="b-actions">'+bButton('Save review','journal-save','class="b-primary"')+
 '<button type="button" class="b-btn" data-a="rv-task"'+(taskExists?' disabled':'')+'>'+(taskExists?'Added to To-do':'Add to To-do')+'</button><button type="button" class="b-btn" data-a="rv-habit">Set up a habit</button></div><p class="rv-message b-muted" role="status"></p></section>'
}
function bjPeriodReview(p){
 const r=bjData()[bjMap(bjMode)][p.key]||{};
 return bCard(bjMode==='month'?'Monthly review':'Yearly review','<p class="b-muted">Write only what matters. Your statistics are calculated automatically.</p>'+BJ_REVIEW.map(([k,l])=>bjField(k,l,r[k])).join('')+bButton('Save review','journal-save','class="b-primary"'));
}
function bjVirtueSummary(s){
 return '<details class="bj-part"><summary>Virtue reflection trends</summary><p class="b-muted">Self-reflections, not a measure of character. Unrated days are excluded.</p>'+BJ_VIRTUES.map(([k,l])=>{
 const n=s.daily.filter(([,r])=>Number.isInteger(r[k])).length,v=s.virtue[k];return '<div class="b-row"><div><strong>'+esc(l)+'</strong><div class="b-muted">'+n+' rated days</div></div><strong>'+esc(biFmt(v,' / 5'))+'</strong></div>'
 }).join('')+'</details>';
}
function bjMoodSummary(s){
 const r=s.logs.wellbeing.filter(x=>Number.isInteger(x.mood));
 return '<details class="bj-part"><summary>Mood distribution · '+r.length+' check-ins</summary>'+BJ_MOOD.map((m,i)=>'<div class="b-row"><span>'+esc(m)+'</span><strong>'+r.filter(x=>x.mood===i+1).length+'</strong></div>').join('')+'<p class="b-muted">Only recorded moods are counted.</p></details>';
}
function bjDaily(p,s){
 const r=bjData().daily[p.start]||{},isCurrent=p.start===bNow(),saved=!!bjData().daily[p.start];
 const fieldBlock=bjTextDetails('morning','Morning · intention',BJ_TEXT.slice(0,2),r,false,isCurrent?'<div class="b-actions">'+bButton('Stoic practice','journal-reading','data-target="stoic"')+'</div>':'')+
 bjTextDetails('night','Evening · reading & reflection',BJ_TEXT.slice(2,8),r,false,'<div class="b-actions">'+bButton('Read classics','journal-reading','data-target="classics"')+bButton('My books','journal-reading','data-target="books"')+'</div>')+
 '<details class="bj-part" data-jpart="virtues"'+(bjExpanded.virtues?' open':'')+'><summary>Virtue check · '+BJ_VIRTUES.filter(([k])=>r[k]).length+' / 4</summary><p class="b-muted">Optional reflection, not a test. Tap a rating; tap again to clear.</p>'+BJ_VIRTUES.map(([k,l])=>bjRating(k,l,r[k])).join('')+'<details><summary>Virtue guide</summary>'+BJ_VIRTUES.map(([,l,q])=>'<p><strong>'+esc(l)+':</strong> '+esc(q)+'</p>').join('')+'</details></details>'+
 bjTextDetails('notes','Notes · quotes & observations',BJ_TEXT.slice(8),r,false);
 return bCard('Quick check-in',bjMood(p,s.logs.wellbeing)+(isCurrent?'<div class="b-actions">'+bButton('Today’s insight','journal-reading','data-target="insight" class="b-primary"')+bButton('Read classics','journal-reading','data-target="classics"')+'</div>':''))+
 bCard('Your daily journal','<p class="b-muted">'+(saved?'Saved entry.':'Start anywhere.')+' Optional notes save automatically. Ratings save with one tap.</p>'+fieldBlock+'<div class="b-actions">'+bButton('Save journal','journal-save','class="b-primary"')+'</div>')+
 bjPillars(p,s)+(isCurrent?bCard('Log an activity','<details class="bj-part"><summary>Choose a growth section</summary><div class="bj-log-grid">'+B_KEYS.filter(k=>!bData().disabled.includes(k)).map(k=>bButton(bModuleName(k),'journal-module','data-k="'+k+'"')).join('')+'</div></details>'):'')+(bjGoalInfo(p)?bCard('Direction',bjGoalInfo(p)):'');
}
function bjPeriodPage(p,s){
 const stats=reviewStats(pd(p.start),pd(p.through)),totalDays=bjSerial(p.through)-bjSerial(p.start)+1;
 const statsHtml=biMetrics([[s.days+' / '+totalDays,'Activity days'],[s.journalDays,'Daily journal entries'],[s.all.length,'Growth entries'],[stats.habitDays,'Habit check-ins'],[stats.done+' / '+stats.tasks,'Tasks due · currently done'],[s.reviews.length,'Weekly reviews']]);
 return bCard('At a glance',statsHtml+bjVirtueSummary(s)+bjMoodSummary(s)+bjGoalInfo(p)+'<div class="b-actions">'+bButton('View period charts','journal-charts','class="b-primary"')+'</div>')+(bjMode==='week'?bjWeekEditor(p):bjPeriodReview(p))+bjPillars(p,s);
}
function bjJournal(){
 if(!bjDay||bjDay>bNow())bjDay=bNow();
 const p=bjCurrent(),s=bjSummary(p),nav='<div role="group" aria-label="Journal period" class="bj-tabs">'+[['day','Day'],['week','Week'],['month','Month'],['year','Year']].map(([k,l])=>bButton(l,'journal-period','data-mode="'+k+'" aria-pressed="'+(bjMode===k)+'"')).join('')+'</div>';
 const next=bjShift(p,1),previous=bjShift(p,-1);
 return '<div class="bj-book" data-bj-mode="'+bjMode+'" data-bj-key="'+p.key+'">'+nav+bCard(bjTitle(p,bjMode),'<div class="bj-date-nav">'+bButton('‹','journal-shift','data-day="'+previous+'" aria-label="Previous '+bjMode+'"')+
  bField('','bj-date','date',bjDay,'max="'+bNow()+'" aria-label="Choose journal date"')+(next<=bNow()?bButton('›','journal-shift','data-day="'+next+'" aria-label="Next '+bjMode+'"'):'<span></span>')+'</div>'+(bjDay!==bNow()?'<div class="b-actions">'+bButton('Today','journal-today')+'</div>':'')+bjCalendar(p,s))+(bjMode==='day'?bjDaily(p,s):bjPeriodPage(p,s))+'</div>';
}
function bjOpen(page,setup){
 if(!bjPersistCurrent())return;
 bjReturn=page;bInsightReturn=false;bjInsightRange=null;
 if(setup)setup();
 bGo(page);
}
function bjOpenRecord(k,id){
 const r=bRecords(k).find(x=>x.id===id);if(!r||!B_KEYS.includes(k))return bNotice('That record is no longer available.');
 // Navigate to the original in its module via its existing editing/revisit function.
 const map={
  meditation:['med-edit',{record:id}],fitness:['fit-edit-session',{fid:id}],
  nutrition:[r.kind==='water'?'edit-water':'edit-intake',{id}],
  wellbeing:['wellbeing-edit',{id}],
  development:r.kind==='classic-day'?['classic-history',{bid:id}]:['insight','insight-review'].includes(r.kind)?['insight-open',{bid:r.lessonId}]:['edit',{bid:id}],
  relationships:['edit',{bid:id}],cognition:['history-edit',{id}]
 };
 bjOpen(k,()=>{
   // Preserve any running meditation or focus timer in its original module state.
   const s=bStates[k]||(bStates[k]={});if(k==='cognition')s.tab='history';
   if(k==='nutrition'){s.tab='diary';s.day=r.date}
   if(k==='development'&& !['classic-day','insight','insight-review'].includes(r.kind)){s.tab='history';s.form=null}
 });
 if(bPage===k){const [a,dataset]=map[k];BECOMING_MODULES[k].action(bAPI(k),a,{dataset})}
}
function bjAction(a,button){
 const p=bjCurrent(),d=button.dataset;
 if(a==='journal-period')return bjNavigate(d.mode,bjDay||bNow());
 if(a==='journal-shift'||a==='journal-day'||a==='journal-month')return bjNavigate(a==='journal-day'?'day':a==='journal-month'?'month':bjMode,d.day);
 if(a==='journal-today')return bjNavigate(bjMode,bNow());
 if(a==='journal-jump')return bjNavigate(bjMode,bValue('bj-date'));
 if(a==='journal-save'){if(bjPersistCurrent())bNotice('Saved on this device.');return}
 if(a==='journal-rate'){
  if(!bjPersistCurrent()||bjMode!=='day'||!BJ_VIRTUES.some(([k])=>k===d.v)||!Number.isInteger(+d.n)||+d.n<1||+d.n>5)return;
  const data=bCopy();data.journal=data.journal||bjBlank();const r=Object.assign({},data.journal.daily[p.start]||{});
  if(r[d.v]===+d.n)delete r[d.v];else r[d.v]=+d.n;
  if(Object.keys(r).length)data.journal.daily[p.start]=r;else delete data.journal.daily[p.start];
  if(bWrite(data)){bjExpanded.virtues=true;bMessage='Rating saved.';render()}return;
 }
 if(a==='journal-mood'){
  if(!bjPersistCurrent()||bjMode!=='day'||!Number.isInteger(+d.n)||+d.n<1||+d.n>5)return;
  const old=bRecords('wellbeing').find(x=>x.date===p.start);
  const r=Object.assign({date:p.start,kind:'checkin',title:'Daily check-in',custom:[]},old||{},{mood:+d.n});
  // The original wellbeing record is updated transactionally, not duplicated.
  if(bSave('wellbeing',r)){if(bStates.wellbeing)bStates.wellbeing.draft=null}return;
 }
 if(a==='journal-checkin'){
  bjOpen('wellbeing',()=>{const s=bStates.wellbeing||(bStates.wellbeing={});s.tab='checkin';s.draft={date:p.start,kind:'checkin',title:'Daily check-in',custom:[]}});return;
 }
 if(a==='journal-module'&&B_KEYS.includes(d.k)){
  bjOpen(d.k);return;
 }
 if(a==='journal-record')return bjOpenRecord(d.k,d.id);
 if(a==='journal-reading'){
  bjOpen('development',()=>{const s=bStates.development||(bStates.development={});s.form=null;s.insight=null;s.tab=d.target==='classics'?'classics':d.target==='books'?'books':'wisdom';if(d.target==='classics')delete s.classicDay;});
  if(bPage==='development'&&['insight','stoic'].includes(d.target)){
   const m=BECOMING_MODULES.development;m.openDaily?.(bAPI('development'),p.start,d.target==='stoic')
  }return;
 }
 if(a==='journal-goal'){if(!bData().journeys.some(j=>j.id===d.j))return;bjOpen('journey',()=>{bJourneyId=d.j});return;}
 if(a==='journal-charts'){
  if(!bjPersistCurrent())return;bjReturn='insights';bjInsightRange={start:p.start,end:p.through,title:bjTitle(p,bjMode)};bInsightReturn=false;bGo('insights');return;
 }
}
document.addEventListener('change',function(e){
 if(typeof view!=='undefined'&&view==='Becoming'&&bPage==='journal'&&!privacyHidden){if(e.target.id==='bj-date'){bjNavigate(bjMode,e.target.value);return}if(e.target.matches?.('[data-jfield]')||e.target.id?.startsWith('rv-'))bjPersistCurrent(e.target.closest('.bj-book'));}
});
document.addEventListener('toggle',function(e){if(typeof view!=='undefined'&&view==='Becoming'&&bPage==='journal'&&e.target.dataset?.jpart)bjExpanded[e.target.dataset.jpart]=e.target.open},true);
function bjDashboardJournal(start,end,bins){
 const s=bjSummary({start,through:end});
 const metrics=biMetrics([[s.journalDays,'Daily journal entries'],[s.reviews.length,'Weekly reviews'],[Object.keys(bjData().monthly).filter(d=>d>=start&&d<=end).length,'Monthly reviews'],[Object.keys(bjData().yearly).filter(d=>d>=start&&d<=end).length,'Yearly reviews']]);
 const rows=s.daily.map(([date,r])=>Object.assign({date},r));
 return metrics+bjVirtueSummary(s)+bjMoodSummary(s)+'<details><summary>Virtue trends</summary>'+BJ_VIRTUES.map(([k,l])=>biChart(l+' · self-reflection',rows,bins,r=>biMean(r,x=>x[k]),'/5',1,5)).join('')+'</details>';
}

var bjSaveTimer=0;
document.addEventListener('input',function(e){
 if(typeof view==='undefined'||view!=='Becoming'||bPage!=='journal'||privacyHidden)return;
 if(!e.target.matches?.('[data-jfield],#rv-worked,#rv-blocked,#rv-change,#rv-action'))return;
 const root=e.target.closest('.bj-book');if(!root)return;
 clearTimeout(bjSaveTimer);bjSaveTimer=setTimeout(()=>{if(root.isConnected)bjPersistCurrent(root)},450);
});
document.addEventListener('visibilitychange',function(){
 if(document.visibilityState==='hidden'&&typeof view!=='undefined'&&view==='Becoming'&&bPage==='journal'&&!privacyHidden)bjPersistCurrent();
});
