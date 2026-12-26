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
// Compact daily charts: pies represent parts of a whole, bars represent measured scales or targets.
function bdDonut(value, label, parts=[], description=''){
 const palette=['#821735','#b18039','#725342','#c56d88','#47705d','#e6d6bd'],total=parts.reduce((n,x)=>n+(biNumber(x)&&x>0?x:0),0);
 let offset=0;
 return '<svg class="bd-chart" viewBox="0 0 64 64" role="img" aria-label="'+esc(description||label+': '+value)+'"><circle cx="32" cy="32" r="25" fill="none" stroke="#e6d6bd" stroke-width="7"/>'+
 (total>0?parts.map((part,i)=>{if(!biNumber(part)||part<=0)return '';const pct=100*part/total,start=-offset;offset+=pct;return '<circle cx="32" cy="32" r="25" pathLength="100" fill="none" stroke="'+palette[i%palette.length]+'" stroke-width="7" stroke-dasharray="'+pct+' '+(100-pct)+'" stroke-dashoffset="'+start+'" transform="rotate(-90 32 32)"/>'}).join(''):'')+
 '<text x="32" y="32" text-anchor="middle" font-size="'+(String(value).length>4?11:16)+'" font-weight="600" fill="#390613">'+esc(value)+'</text><text x="32" y="43" text-anchor="middle" font-size="8.5" fill="#725342">'+esc(label)+'</text></svg>'
}
function bdRatio(value,target,label,description){
 const valid=biNumber(value)&&biNumber(target)&&target>0,ratio=valid?Math.max(0,Math.min(1,value/target)):null;
 return bdDonut(biNumber(value)?biFmt(value,'',0):'—',label,valid?[ratio,0,0,0,0,1-ratio]:[],description);
}
function bdLine(label,value,target,display){
 const known=biNumber(value)&&biNumber(target)&&target>0;
 return '<span class="bd-line"><small>'+esc(label)+'</small><span class="bd-scale" role="img" aria-label="'+esc(label+' '+display)+'"><i style="width:'+(known?Math.max(0,Math.min(100,value/target*100)):0)+'%"></i></span><b>'+esc(display)+'</b></span>'
}
function bdTitle(k,short,html){
 const action=k==='goals'?'journeys':'open-'+k;
 return '<button type="button" class="b-tile bd-daily-tile b-tone-'+k+'" data-baction="'+action+'"><span class="bd-tile-head"><span class="b-icon">'+bIcon(k)+'</span><strong>'+esc(short)+'</strong><span class="bd-chevron" aria-hidden="true">›</span></span><span class="bd-tile-data">'+html+'</span></button>'
}
function bdPair(chart,body){return '<span class="bd-ring-row">'+chart+'<span class="bd-chart-details">'+body+'</span></span>'}
function bdSmall(s){return '<small title="'+esc(s)+'">'+esc(s)+'</small>'}
function bdTodayTile(k,s){
 if(k==='meditation'){
  const total=biTime(s.med);return bdTitle(k,'Meditation',bdPair(bdDonut(biFmt(total??0,'',0),'min',s.medGroups.map(x=>x.minutes),'Meditation minutes by practice type: '+s.medGroups.map(g=>g.name+' '+g.minutes+' min').join(', ')), '<strong>'+s.med.length+' '+(s.med.length===1?'session':'sessions')+'</strong>'+bdSmall(s.med.length?(s.med[0].title||s.med[0].kind):'No practice yet')))
 }
 if(k==='fitness'){
  const active=s.work.length>0,trained=biTime(s.work),sets=s.work.reduce((n,r)=>n+(r.sets?.length||0),0),names=[...new Set(s.work.map(r=>r.title).filter(Boolean))],due=s.plans.map(x=>x.title);
  const done=due.length?s.completedPlans.length:0,chart=due.length?bdDonut(done+'/'+due.length,'plans',[done,0,0,0,0,due.length-done],'Completed scheduled workouts '+done+' of '+due.length):bdDonut(active?'✓':s.rest.length?'✓':'—',active?'logged':s.rest.length?'rest':'workout',active||s.rest.length?[1]:[],'Workout status');
  return bdTitle(k,'Exercise',bdPair(chart,'<strong>'+esc(active?biFmt(trained,' min',0):s.rest.length?'Recovery':due.length?'Planned':'Not logged')+'</strong>'+bdSmall(sets+' '+(sets===1?'set':'sets'))+bdSmall(due.length?'Plan: '+due.join(' · '):'No plan')+(names.length?bdSmall('Done: '+names.join(' · ')):'')))
 }
 if(k==='nutrition'){
  const n=s.nutrients,water=biSum(s.water,r=>r.ml),partial=Object.values(n).some(x=>x.partial);
  const display=k=>biFmt(n[k].value,'',0)+(n[k].partial?'*':'');
  const kcal=biNumber(n.kcal.value)?biFmt(n.kcal.value,'',0)+(n.kcal.partial?'*':''):'—',target=biNumber(n.kcal.target)&&n.kcal.target>0;
  return bdTitle(k,'Nutrition',bdPair(bdRatio(n.kcal.value,n.kcal.target,n.kcal.partial?'kcal*':'kcal','Calories '+kcal+(target?' of '+n.kcal.target:'')),
   bdLine('P',n.protein.value,n.protein.target,display('protein')+(biNumber(n.protein.value)?'g':''))+bdLine('C',n.carbs.value,n.carbs.target,display('carbs')+(biNumber(n.carbs.value)?'g':''))+bdLine('F',n.fat.value,n.fat.target,display('fat')+(biNumber(n.fat.value)?'g':''))+bdSmall('Water '+biFmt(water,'ml',0)+(partial?' · *partial':''))))
 }
 if(k==='wellbeing'){
  const w=s.wellbeing,scale=['V.low','Low','Mid','High','V.high'],mood=['V.low','Low','Neutral','Good','V.good'];
  return bdTitle(k,'Wellbeing','<span class="bd-well-lines">'+bdLine('Sleep',w.sleep,24,biFmt(w.sleep,' h'))+bdLine('Mood',w.mood,5,mood[w.mood-1]||'—')+bdLine('Energy',w.energy,5,scale[w.energy-1]||'—')+bdLine('Stress',w.stress,5,scale[w.stress-1]||'—')+'</span>')
 }
 if(k==='development'){
  const classic=s.learning.filter(r=>r.kind==='classic-day').length,insights=s.learning.filter(r=>r.kind==='insight').length,review=s.learning.filter(r=>r.kind==='insight-review').length,notes=s.learning.length-s.study.length-classic-insights-review;
  return bdTitle(k,'Self-Development',bdPair(bdDonut(s.learning.length,'entries',[s.study.length,classic,insights,review,notes],'Learning entries by type: study '+s.study.length+', classics '+classic+', insights '+insights+', reviews '+review+', notes '+notes),'<strong>'+esc(biFmt(biTime(s.study),' min',0))+'</strong>'+bdSmall(biFmt(biSum(s.study,r=>r.pages),' pages',0))+bdSmall(classic+' '+(classic===1?'classic':'classics')+' · '+insights+' '+(insights===1?'idea':'ideas'))+bdSmall(review+' '+(review===1?'review':'reviews')+' · '+notes+' '+(notes===1?'note':'notes'))))
 }
 if(k==='cognition'){
  const accuracy=biAccuracy(s.cog);
  return bdTitle(k,'Cognitive Fitness',bdPair(bdDonut(biFmt(accuracy,'%',0),'accuracy',biNumber(accuracy)?[accuracy,0,0,0,0,100-accuracy]:[],'Practice accuracy '+biFmt(accuracy,'%',0)),'<strong>'+esc(biFmt(biTime(s.cog),' min',0))+'</strong>'+bdSmall(s.cog.length+' '+(s.cog.length===1?'session':'sessions'))+bdSmall(s.cog.length?s.cog[0].title||'Practice logged':'No practice yet')))
 }
 if(k==='relationships'){
  const a=s.rel.filter(r=>r.kind==='session'),g=s.rel.filter(r=>r.kind==='gratitude'),r=s.rel.filter(r=>r.kind==='reflection');
  return bdTitle(k,'Relationships',bdPair(bdDonut(s.rel.length,'entries',[a.length,g.length,r.length,s.rel.length-a.length-g.length-r.length],'Moments '+a.length+', gratitude '+g.length+', reflections '+r.length),'<strong>'+a.length+' '+(a.length===1?'moment':'moments')+'</strong>'+bdSmall(biFmt(biTime(a),' min',0))+bdSmall(g.length+' gratitude')+bdSmall(r.length+' '+(r.length===1?'reflection':'reflections'))))
 }
 if(k==='goals'){
  return bdTitle(k,'Goals & Journeys',bdPair(biRing(s.goal.ratio,'Current target progress','gold'),'<strong>'+s.goals.length+' active</strong>'+bdSmall(s.goal.reached+'/'+s.goal.measured+' reached')))
 }
 return ''
}
function bdDashboard(){
 const s=bdToday(),written=!!bjData().daily[s.day],total=s.visible.length;
 return '<div class="b-intro bd-hero"><div class="bd-hero-line"><h2>Today in Becoming</h2><p>'+esc(pd(s.day).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}))+'</p></div><div class="bd-overview"><span><strong>'+s.active+'/'+total+'</strong><small>pillars</small></span><span><strong>'+s.entries+'</strong><small>activities</small></span><span><strong>'+(written?'✓':'—')+'</strong><small>journal</small></span></div></div>'+
 '<nav class="bd-actions" aria-label="Daily actions">'+bButton('Today’s journal','journal','class="b-primary"')+bButton('Progress Dashboard','insights')+'</nav>'+
 '<div class="b-grid b-growth-grid">'+s.visible.map(k=>bdTodayTile(k,s)).join('')+bdTodayTile('goals',s)+'</div>'+
 '<nav class="b-dashboard-tools bd-bottom" aria-label="Becoming tools">'+bButton('Personalise','personalise')+'</nav>';
}
