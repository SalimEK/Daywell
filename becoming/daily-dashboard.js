/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights prevail. */
function bdToday(day=bNow()){
 const cfg=bData(),logs=Object.fromEntries(B_KEYS.map(k=>[k,bRecords(k).filter(r=>biSelect(k,r)&&r.date===day)])),
  med=logs.meditation,work=logs.fitness.filter(r=>r.kind==='session'&&r.activity!=='recovery'),rest=logs.fitness.filter(r=>r.kind==='recovery'||r.activity==='recovery'),
  weekday=pd(day).getDay(),plans=bRecords('fitness').filter(r=>r.kind==='plan'&&r.weekdays?.includes(weekday)),completedPlans=plans.filter(p=>work.some(r=>r.planId===p.id)),
  foods=logs.nutrition.filter(r=>r.kind==='intake'),water=logs.nutrition.filter(r=>r.kind==='water'),target=bRecords('nutrition').find(r=>r.kind==='target')||{},
  nutrients=Object.fromEntries(['kcal','protein','carbs','fat'].map(k=>{const known=foods.filter(r=>biNumber(r.nutrients?.[k]));return [k,{value:biSum(known,r=>r.nutrients[k]),target:target.nutrients?.[k],partial:known.length>0&&known.length<foods.length}]})),
  wellbeing=logs.wellbeing[0]||{},learning=logs.development,study=learning.filter(r=>r.kind==='session'),cog=logs.cognition.filter(r=>r.kind==='session'),rel=logs.relationships,
  goals=cfg.journeys.filter(j=>!j.archived&&j.start<=day&&j.end>=day),goal=biGoalSummary(goals.flatMap(j=>j.objectives.map(o=>({o,p:bObjective(j,o)})))),
  visible=B_KEYS.filter(k=>!cfg.disabled.includes(k));
 const medGroups=[...new Set(med.map(r=>r.kind))].map(k=>({name:k,minutes:biTime(med.filter(r=>r.kind===k))||0}));
 return {day,logs,visible,active:visible.filter(k=>logs[k].length).length,entries:visible.reduce((n,k)=>n+logs[k].length,0),med,medGroups,work,rest,plans,completedPlans,foods,water,waterTarget:target.water,nutrients,wellbeing,learning,study,cog,rel,goals,goal};
}
function bdMetric(label,value,extra=''){
 return '<span class="bd-metric"><span class="bd-label">'+esc(label)+'</span><strong>'+esc(value)+'</strong>'+(extra||'')+'</span>'
}
function bdBar(value,target,label){
 if(!biNumber(value)||!biNumber(target)||target<=0)return '';
 const pct=Math.min(100,Math.max(0,value/target*100));return '<span class="bd-mini-track" role="img" aria-label="'+esc(label+' '+biFmt(value)+' of '+biFmt(target))+'"><i style="width:'+pct+'%"></i></span>'
}
// The ring is a distribution of actual practice minutes, not a fabricated daily target.
function bdMeditationRing(groups,total){
 let position=0;const palette=['#821735','#b48339','#725342','#c4a260','#aa6b7d'];
 return '<svg class="bd-mini-ring" viewBox="0 0 68 68" role="img" aria-label="'+esc('Logged practice minutes: '+(total??0))+'"><circle cx="34" cy="34" r="27" stroke="#e6d6bd" stroke-width="7" fill="none"/>'+
 (total>0?groups.filter(g=>g.minutes>0).map((g,i)=>{const part=100*g.minutes/total,off=-position;position+=part;return '<circle cx="34" cy="34" r="27" pathLength="100" fill="none" stroke="'+palette[i%palette.length]+'" stroke-width="7" stroke-dasharray="'+part+' '+(100-part)+'" stroke-dashoffset="'+off+'" transform="rotate(-90 34 34)"/>'}).join(''):'')+
 '<text x="34" y="32" text-anchor="middle" font-size="18" font-weight="600" fill="#390613">'+esc(biFmt(total??0,'',1))+'</text><text x="34" y="45" text-anchor="middle" font-size="9" fill="#725342">min logged</text></svg>'
}
function bdTitle(k,short,html){
 const action=k==='goals'?'journeys':'open-'+k;
 return '<button type="button" class="b-tile bd-daily-tile b-tone-'+k+'" data-baction="'+action+'"><span class="bd-tile-head"><span class="b-icon">'+bIcon(k)+'</span><strong>'+esc(short)+'</strong><span class="bd-chevron" aria-hidden="true">›</span></span><span class="bd-tile-data">'+html+'</span></button>'
}
function bdTodayTile(k,s){
 if(k==='meditation'){
  const total=biTime(s.med);return bdTitle(k,'Meditation','<span class="bd-ring-row">'+bdMeditationRing(s.medGroups,total)+'<span><strong>'+s.med.length+' '+(s.med.length===1?'session':'sessions')+'</strong><small>'+esc(s.med.length?(s.med[0].title||s.med[0].kind):'No practice yet')+'</small></span></span>')
 }
 if(k==='fitness'){
  const active=s.work.length>0,trained=biTime(s.work),sets=s.work.reduce((n,r)=>n+(r.sets?.length||0),0),names=[...new Set(s.work.map(r=>r.title).filter(Boolean))],due=s.plans.map(x=>x.title);
  const mark=active?'✓ Logged':s.rest.length?'Recovery logged':due.length?'Planned today':'Not yet logged';
  return bdTitle(k,'Exercise','<span class="bd-status '+(active?'bd-done':'')+'">'+esc(mark)+'</span><span class="bd-metrics">'+bdMetric('Minutes',biFmt(trained,'',0))+bdMetric('Sets',sets)+'</span>'+
   (names.length?'<small class="bd-name"><b>Done:</b> '+esc(names.join(' · '))+'</small>':'')+(due.length?'<small class="bd-name"><b>Plan:</b> '+esc(due.join(' · '))+'</small>'+bdBar(s.completedPlans.length,due.length,'Scheduled plans with logged workouts'):'<small>No scheduled plan</small>'))
 }
 if(k==='nutrition'){
  const n=s.nutrients,unit=(u,x)=>biNumber(x.value)?biFmt(x.value,'',0)+(x.partial?'*':'')+(biNumber(x.target)&&x.target>0?' / '+biFmt(x.target,'',0):'')+u:'—';
  const metric=(label,k,u)=>bdMetric(label,unit(u,n[k]),bdBar(n[k].value,n[k].target,label));
  const water=biSum(s.water,r=>r.ml),partial=Object.values(n).some(x=>x.partial);
  return bdTitle(k,'Nutrition','<span class="bd-metrics">'+metric('Calories','kcal','')+metric('Protein (g)','protein','')+metric('Carbs (g)','carbs','')+metric('Fat (g)','fat','')+'</span><small>Water: '+esc(biFmt(water,' ml',0))+(biNumber(s.waterTarget)&&s.waterTarget>0?' / '+esc(biFmt(s.waterTarget,' ml',0)):'')+'</small>'+bdBar(water,s.waterTarget,'Water')+(partial?'<small>* Partial food data</small>':''))
 }
 if(k==='wellbeing'){
  const w=s.wellbeing,scale=['Very low','Low','Moderate','High','Very high'],mood=['Very low','Low','Neutral','Good','Very good'];
  return bdTitle(k,'Wellbeing','<span class="bd-metrics">'+bdMetric('Sleep',biFmt(w.sleep,' h'))+bdMetric('Mood',mood[w.mood-1]||'—')+bdMetric('Energy',scale[w.energy-1]||'—')+bdMetric('Stress',scale[w.stress-1]||'—')+'</span><small>'+ (s.logs.wellbeing.length?'✓ Check-in recorded':'No check-in yet')+'</small>')
 }
 if(k==='development'){
  const classic=s.learning.filter(r=>r.kind==='classic-day').length,insights=s.learning.filter(r=>r.kind==='insight').length,review=s.learning.filter(r=>r.kind==='insight-review').length;
  return bdTitle(k,'Self-Development','<span class="bd-metrics">'+bdMetric('Learning min',biFmt(biTime(s.study),'',0))+bdMetric('Pages logged',biFmt(biSum(s.study,r=>r.pages),'',0))+bdMetric('Classics',classic)+bdMetric('Insights',insights)+'</span><small>'+review+' '+(review===1?'review':'reviews')+' · '+s.learning.filter(r=>r.kind==='reflection'||r.kind==='wisdom').length+' notes</small>')
 }
 if(k==='cognition'){
  const accuracy=biAccuracy(s.cog);
  return bdTitle(k,'Cognitive Fitness','<span class="bd-metrics">'+bdMetric('Practice min',biFmt(biTime(s.cog),'',0))+bdMetric('Sessions',s.cog.length)+bdMetric('Practice accuracy',biFmt(accuracy,'%',0),biNumber(accuracy)?bdBar(accuracy,100,'Answered practice accuracy'):'')+'</span><small>'+ (s.cog.length?s.cog[0].title||'Practice logged':'No practice yet')+'</small>')
 }
 if(k==='relationships'){
  const a=s.rel.filter(r=>r.kind==='session'),g=s.rel.filter(r=>r.kind==='gratitude'),r=s.rel.filter(r=>r.kind==='reflection');
  return bdTitle(k,'Relationships','<span class="bd-metrics">'+bdMetric('Moments',a.length)+bdMetric('Time (min)',biFmt(biTime(a),'',0))+bdMetric('Gratitude',g.length)+bdMetric('Reflections',r.length)+'</span><small>'+esc(g.length?'Gratitude recorded':a.length?'Connection recorded':'No moments logged')+'</small>')
 }
 if(k==='goals'){
  return bdTitle(k,'Goals & Journeys','<span class="bd-ring-row">'+biRing(s.goal.ratio,'Current target progress','gold')+'<span><strong>'+s.goals.length+' active</strong><small>'+s.goal.reached+' / '+s.goal.measured+' targets reached</small></span></span><small>Current goal progress</small>')
 }
 return ''
}
function bdDashboard(){
 const s=bdToday(),written=!!bjData().daily[s.day],total=s.visible.length;
 return '<div class="b-intro bd-hero"><span class="b-eyebrow">LIVE DELIBERATELY</span><h2>Today in Becoming</h2><p>'+esc(pd(s.day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}))+'</p><div class="bd-overview"><span><strong>'+s.active+' / '+total+'</strong><small>pillars recorded</small></span><span><strong>'+s.entries+'</strong><small>activities logged</small></span><span><strong>'+(written?'✓':'—')+'</strong><small>daily journal</small></span></div></div>'+
 '<nav class="bd-actions" aria-label="Daily actions">'+bButton('Today’s journal','journal','class="b-primary"')+bButton('Progress Dashboard','insights')+'</nav>'+
 '<h2 class="b-section-title">Today’s progress</h2><div class="b-grid b-growth-grid">'+s.visible.map(k=>bdTodayTile(k,s)).join('')+bdTodayTile('goals',s)+'</div>'+
 '<nav class="b-dashboard-tools bd-bottom" aria-label="Becoming tools">'+bButton('Personalise','personalise')+'</nav>';
}
