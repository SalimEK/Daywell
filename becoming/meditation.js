/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
/* Becoming · Meditation & Mindfulness
 * Original offline practices, foreground timer, and a locally stored session journal.
 * Original spoken guidance embedded in the offline release; foreground only.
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
    if(!s.config)s.config={practice:'quiet',minutes:10,bell:true,voice:true,interval:0,notes:''};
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
      '<div aria-label="Minutes practised each of the past seven days" style="display:grid;gap:7px;margin-top:12px">'+byDay.map(d=>'<div style="display:grid;grid-template-columns:34px minmax(0,1fr) 70px;gap:8px;align-items:center;font-size:13px"><span>'+B.escape(d.label)+'</span><div style="height:9px;border-radius:8px;background:#edf1f5;overflow:hidden"><div style="width:'+Math.min(100,d.minutes/max*100)+'%;height:100%;background:var(--bc);border-radius:8px"></div></div><span style="text-align:right">'+B.escape(fmtMinutes(d.minutes))+'</span></div>').join('')+'</div>')
  }
  function practiceOptions(B,selected){
    return practices.map(p=>'<option value="'+p.id+'"'+(p.id===selected?' selected':'')+'>'+B.escape(p.title)+' · '+B.escape(p.group)+'</option>').join('')
  }
  function tabs(B,s){
    return '<div class="b-actions" role="group" aria-label="Meditation pages">'+[['practice','Today'],['course','Foundations'],['explore','Practices'],['theory','Understand'],['moments','Everyday life'],['history','History'],['log','Log a session']].map(([v,label])=>B.button(label,'med-tab-'+v,' aria-pressed="'+(s.screen===v)+'"')).join('')+'</div>'
  }
  let ticker=null,audioContext=null,activeTimer=null,voiceSource=null,voiceGeneration=0,wakeLock=null;
  // Pre-recorded voice cues are generated from the original practice scripts and
  // embedded by the release bundler. Audio never leaves the device.
  function voicePlan(t){
    const p=getPractice(t.practice),pack=typeof PRAXIS_MEDITATION_VOICE==='object'?PRAXIS_MEDITATION_VOICE[p.id]:null;
    if(!pack?.length)return [];
    const total=t.duration*60,start=t.bell?2:0;
    const selected=pack.slice();
    while(selected.length>2&&selected.reduce((sum,c)=>sum+c.duration+3,0)>total-start-3)selected.splice(selected.length-2,1);
    const cues=[],last=selected.length-1;
    selected.forEach((c,i)=>{
      const previous=cues[i-1], earliest=previous?previous.at+previous.duration+Math.min(8,Math.max(2,(total-selected.reduce((sum,x)=>sum+x.duration,0))/(selected.length+1))):start;
      let at=i===0?start:i===1&&last>1?earliest:i===last?Math.max(earliest,total-c.duration-3):Math.max(earliest,(total-c.duration-3)*(i-1)/(last-1));
      if(at+c.duration<=total-1)cues.push({...c,at});
    });
    return cues;
  }
  function stopVoice(){voiceGeneration++;if(voiceSource){try{voiceSource.stop()}catch(_){}voiceSource=null}}
  function requestWake(){try{if(navigator.wakeLock?.request&&!wakeLock)navigator.wakeLock.request('screen').then(lock=>{if(activeTimer?.t.running){wakeLock=lock;lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null})}else lock.release().catch(()=>{})}).catch(()=>{})}catch(_){}}
  function releaseWake(){if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}}
  function speakCue(t,e){
    if(!t.voice||!t.running||!audioContext||audioContext.state!=='running')return;
    const idx=t.plan.findIndex(c=>e>=c.at&&e<c.at+c.duration);
    if(idx<0||t.playedCue===idx)return;
    t.playedCue=idx;const cue=t.plan[idx];stopVoice();const generation=voiceGeneration;
    try{
      const bytes=Uint8Array.from(atob(cue.audio),c=>c.charCodeAt(0));
      audioContext.decodeAudioData(bytes.buffer).then(buffer=>{
        if(generation!==voiceGeneration||!t.running||document.visibilityState==='hidden')return;
        const offset=Math.max(0,elapsed(t)-cue.at);
        if(offset>=buffer.duration)return;
        const source=audioContext.createBufferSource();source.buffer=buffer;source.connect(audioContext.destination);voiceSource=source;source.start(0,offset);
        source.onended=()=>{if(voiceSource===source)voiceSource=null};
      }).catch(()=>{});
    }catch(_){}
  }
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
      const intro=t.plan?.[0];
      return {text:intro&&e<intro.at+intro.duration?intro.text:part,sub:'Follow the pace only as comfortably as you can.',scale:phase<4?.7+phase*.075:1-(phase-4)*.075}
    }
    const cue=t.plan?.slice().reverse().find(c=>e>=c.at)||t.plan?.[0];
    const n=Math.min(p.prompts.length-1,Math.floor(e/(t.duration*60)*p.prompts.length));
    return {text:cue?.text||p.prompts[n],sub:p.group,scale:null}
  }
  function pause(t){t.elapsed=elapsed(t);t.running=false;stopVoice();releaseWake();stopTicker()}
  function updateDisplay(B,t){
    const timer=document.querySelector('[data-bmed-timer]');
    if(!timer||document.visibilityState==='hidden'){
      if(t.running)pause(t);
      return
    }
    const e=elapsed(t),left=Math.max(0,t.duration*60-e);
    speakCue(t,e);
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
    stopTicker();activeTimer={B,t};requestWake();ticker=setInterval(()=>updateDisplay(B,t),100)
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
    return {practice:B.value('bmed-practice')||s.config.practice,minutes:duration,bell:B.value('bmed-bell')!=='off',voice:B.value('bmed-voice')!=='off',interval:interval,notes:B.value('bmed-pre-note')||''}
  }
  function timerConfig(B,s){
    const c=s.config,p=getPractice(c.practice);
    return B.card('Start a session',
      '<label for="bmed-practice">Practice</label><select id="bmed-practice">'+practiceOptions(B,c.practice)+'</select>'+
      '<p class="b-muted">'+B.escape(p.summary)+'</p>'+
      '<label>Quick durations</label><div class="b-actions" role="group" aria-label="Duration presets">'+[3,5,10,15,20,30].map(n=>B.button(n+' min','med-preset-'+n,' aria-pressed="'+(Number(c.minutes)===n)+'"')).join('')+'</div>'+
      B.field('Duration (minutes)','bmed-minutes','number',Number.isFinite(c.minutes)?c.minutes:10,'min="1" max="180" step="1" inputmode="numeric" required')+
      '<label for="bmed-voice">Spoken guidance</label><select id="bmed-voice"><option value="on"'+(c.voice!==false?' selected':'')+'>On</option><option value="off"'+(c.voice===false?' selected':'')+'>Off (text only)</option></select>'+
      '<label for="bmed-bell">Bell sounds</label><select id="bmed-bell"><option value="on"'+(c.bell?' selected':'')+'>On</option><option value="off"'+(!c.bell?' selected':'')+'>Off</option></select>'+
      B.field('Interval bell (minutes, 0 = none)','bmed-interval','number',Number.isFinite(c.interval)?c.interval:0,'min="0" max="60" step="1" inputmode="numeric"')+
      '<label for="bmed-pre-note">Intention or notes</label><textarea id="bmed-pre-note" rows="2" maxlength="1200" placeholder="What would you like to practise?">'+B.escape(c.notes||'')+'</textarea>'+
      '<div class="b-actions">'+B.button('Start session','med-start',' class="b-primary"')+'</div>'+
      '<p class="b-muted">Keep Praxis open while using the timer. Spoken guidance, bells and breathing cues work in the foreground only.</p>')
  }
  function timerCard(B,s){
    const t=s.timer,e=elapsed(t),p=getPractice(t.practice),g=guide(t);
    const left=Math.max(0,t.duration*60-e);
    return B.card(p.title,
      '<div data-bmed-timer style="text-align:center">'+
        '<p data-bmed-status class="b-muted">'+(t.running?'In progress':t.complete?'Session complete':'Paused')+'</p>'+
        '<div data-bmed-time role="timer" style="font-size:clamp(42px,13vw,70px);line-height:1.1;font-weight:650;font-variant-numeric:tabular-nums;color:var(--bd)">'+timeText(left)+'</div>'+
        '<div style="height:7px;border-radius:7px;background:var(--bsoft);overflow:hidden;margin:16px 0"><div data-bmed-progress style="height:100%;width:'+e/(t.duration*60)*100+'%;background:var(--bc)"></div></div>'+
        (p.id==='breath'&&!t.complete?'<div aria-hidden="true" data-bmed-orb style="height:66px;width:66px;border-radius:50%;margin:16px auto;background:var(--bline);transition:transform .2s linear;transform:scale('+g.scale+')"></div>':'')+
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
      '<p class="b-muted">Choose a practice. Each includes spoken and written guidance during your timer. No streaming audio or internet needed after the app update.</p>'+
      practices.filter(p=>!course.includes(p)&&!moments.includes(p)).map(p=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid var(--bline)"><div style="flex:1;min-width:0"><strong>'+B.escape(p.title)+'</strong><p class="b-muted">'+B.escape(p.group)+' · '+p.minutes+' min</p><p style="font-size:14px">'+B.escape(p.summary)+'</p>'+B.button('Use practice','med-use-'+p.id)+'</div></div>').join(''))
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
      list.slice(0,limit).map(r=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid var(--bline)"><div style="flex:1;min-width:0;overflow-wrap:anywhere"><strong>'+B.escape(r.title||'Meditation')+'</strong><p class="b-muted">'+B.escape(r.date)+' · '+B.escape(fmtMinutes(Number(r.minutes)))+' · '+B.escape(r.kind||'Meditation')+'</p>'+(r.notes?'<p style="white-space:pre-wrap">'+B.escape(r.notes)+'</p>':'')+'<div class="b-actions">'+B.button('Edit','med-edit',' data-record="'+B.escape(r.id)+'"')+B.button('Delete','med-delete',' data-record="'+B.escape(r.id)+'"')+'</div></div></div>').join('')+
      (list.length>limit?B.button('Show more sessions','med-more'):''))
  }
  function completedCourse(B){return new Set(rows(B).filter(r=>course.some(p=>p.id===r.practice)).map(r=>r.practice))}
  function dailyCard(B){
    const day=B.today(),practical=[getPractice('quiet'),getPractice('awareness'),getPractice('body'),getPractice('kindness'),getPractice('control'),getPractice('morning'),getPractice('breath'),getPractice('foundation-6')];
    const ordinal=Math.floor(Date.parse(day+'T12:00:00Z')/86400000);
    const p=practical[ordinal%practical.length];
    const done=completedCourse(B),next=course.find(x=>!done.has(x.id));
    return B.card('Today’s practice','<p class="b-muted">'+B.escape(day)+'</p><strong>'+B.escape(p.title)+' · '+p.minutes+' min</strong><p>'+B.escape(p.summary)+'</p><div class="b-actions">'+B.button('Start daily practice','med-use-'+p.id,' class="b-primary"')+'</div>')+
      B.card('Foundations','<p>'+done.size+' of '+course.length+' practices logged</p><div style="height:7px;border-radius:7px;background:var(--bsoft);overflow:hidden;margin:8px 0"><div style="height:100%;width:'+100*done.size/course.length+'%;background:var(--bc)"></div></div>'+(next?'<p class="b-muted">Next: '+B.escape(next.title)+'</p>':'<p class="b-muted">All foundations explored. Revisit any lesson at your own pace.</p>')+B.button(next?'Continue foundations':'Revisit foundations',next?'med-lesson-'+next.id:'med-tab-course'));
  }
  function curriculum(B){
    const done=completedCourse(B);
    return B.card('Foundations of mindful attention','<p>Ten original lessons with guided practice. Follow the sequence or revisit any lesson. A lesson is marked practised only after you save its session.</p><p class="b-muted">'+done.size+' / '+course.length+' practised</p>'+course.map((p,i)=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid var(--bline)"><div style="flex:1;min-width:0"><strong>'+String(i+1)+'. '+B.escape(p.title)+'</strong><p class="b-muted">'+p.minutes+' min · '+(done.has(p.id)?'Practised':'Not yet practised')+'</p><p>'+B.escape(p.summary)+'</p>'+B.button(done.has(p.id)?'Revisit lesson':'Open lesson','med-lesson-'+p.id)+'</div></div>').join(''));
  }
  function lessons(B,s){
    const p=course.find(x=>x.id===s.lesson),t=theory.find(x=>x.id===s.lesson);
    if(p)return B.card(p.title,'<p class="b-muted">Foundations · '+p.minutes+' min practice</p><p>'+B.escape(p.lesson)+'</p><div class="b-actions">'+B.button('‹ Back','med-tab-course')+B.button('Practise this lesson','med-use-'+p.id,' class="b-primary"')+'</div>');
    if(t)return B.card(t.title,'<p>'+B.escape(t.text)+'</p><p><strong>Reflect</strong></p><p>'+B.escape(t.question)+'</p><div class="b-actions">'+B.button('‹ Back','med-tab-theory')+B.button('Try the related practice','med-use-'+t.practice,' class="b-primary"')+'</div>');
    return curriculum(B);
  }
  function theoryPage(B){
    return B.card('Understanding meditation','<p>Explore the ideas behind attention, awareness and character. Each short reading includes a question and a related practice.</p>'+theory.map(t=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid var(--bline)"><div style="flex:1;min-width:0"><strong>'+B.escape(t.title)+'</strong><p class="b-muted">Reading · reflection · practice</p>'+B.button('Read & reflect','med-lesson-'+t.id)+'</div></div>').join(''));
  }
  function momentsPage(B){
    return B.card('Everyday mindfulness','<p>Short original practices for ordinary moments. Choose one when you have a minute or two; there is no obligation to log it.</p>'+moments.map(p=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid var(--bline)"><div style="flex:1;min-width:0"><strong>'+B.escape(p.title)+'</strong><p class="b-muted">'+p.minutes+' min</p><p>'+B.escape(p.summary)+'</p>'+B.button('Practise now','med-use-'+p.id)+'</div></div>').join(''));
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
    return s.timer?timerCard(B,s):nav+dailyCard(B)+timerConfig(B,s);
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
      s.timer={practice:c.practice,duration:c.minutes,elapsed:0,startedAt:Date.now(),running:true,bell:c.bell,voice:c.voice,interval:c.interval,nextBell:c.interval*60,date:B.today(),notes:c.notes};
      const t=s.timer;t.plan=voicePlan(t);t.playedCue=-1;
      if(c.bell||c.voice)enableSound().then(()=>{if(t.running&&document.visibilityState!=='hidden'&&c.bell)ring()});
      B.refresh();window.scrollTo(0,0);return
    }
    if(a==='med-pause'&&s.timer){pause(s.timer);B.refresh();return}
    if(a==='med-resume'&&s.timer&&!s.timer.complete){
      const t=s.timer;if(t.bell||t.voice)enableSound();t.playedCue=-1;t.startedAt=Date.now();t.running=true;B.refresh();return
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
    voicePlan,summary(B){const s=period(B,7);return fmtMinutes(s.minutes)+' · '+s.sessions+' '+(s.sessions===1?'session':'sessions')+' this week'},
    // Core can call this when switching pages to immediately stop the sound/timer.
    leave(B){const t=B.state.timer;if(t?.running)pause(t)}
  };
})();
