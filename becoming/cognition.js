/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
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
