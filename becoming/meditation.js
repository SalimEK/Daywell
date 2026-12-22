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
  const getPractice=id=>practices.find(p=>p.id===id)||practices[0];
  function initial(B){
    const s=B.state;
    if(!['practice','history','log'].includes(s.screen))s.screen='practice';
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
      '<div aria-label="Minutes practised each of the past seven days" style="display:grid;gap:7px;margin-top:12px">'+byDay.map(d=>'<div style="display:grid;grid-template-columns:34px minmax(0,1fr) 70px;gap:8px;align-items:center;font-size:13px"><span>'+B.escape(d.label)+'</span><div style="height:9px;border-radius:8px;background:#edf1f5;overflow:hidden"><div style="width:'+Math.min(100,d.minutes/max*100)+'%;height:100%;background:#619a91;border-radius:8px"></div></div><span style="text-align:right">'+B.escape(fmtMinutes(d.minutes))+'</span></div>').join('')+'</div>')
  }
  function practiceOptions(B,selected){
    return practices.map(p=>'<option value="'+p.id+'"'+(p.id===selected?' selected':'')+'>'+B.escape(p.title)+' · '+B.escape(p.group)+'</option>').join('')
  }
  function tabs(B,s){
    return '<div class="b-actions" role="group" aria-label="Meditation pages">'+[['practice','Practice'],['history','History'],['log','Log a session']].map(([v,label])=>B.button(label,'med-tab-'+v,' aria-pressed="'+(s.screen===v)+'"')).join('')+'</div>'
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
        '<div data-bmed-time role="timer" style="font-size:clamp(42px,13vw,70px);line-height:1.1;font-weight:650;font-variant-numeric:tabular-nums;color:#376b62">'+timeText(left)+'</div>'+
        '<div style="height:7px;border-radius:7px;background:#e5eeed;overflow:hidden;margin:16px 0"><div data-bmed-progress style="height:100%;width:'+e/(t.duration*60)*100+'%;background:#519a8e"></div></div>'+
        (p.id==='breath'&&!t.complete?'<div aria-hidden="true" data-bmed-orb style="height:66px;width:66px;border-radius:50%;margin:16px auto;background:#b7ddd4;transition:transform .2s linear;transform:scale('+g.scale+')"></div>':'')+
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
      practices.slice(1).map(p=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #e2e9ed"><div style="flex:1;min-width:0"><strong>'+B.escape(p.title)+'</strong><p class="b-muted">'+B.escape(p.group)+' · '+p.minutes+' min</p><p style="font-size:14px">'+B.escape(p.summary)+'</p>'+B.button('Use practice','med-use-'+p.id)+'</div></div>').join(''))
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
      list.slice(0,limit).map(r=>'<div class="b-row" style="padding:12px 0;border-bottom:1px solid #e2e9ed"><div style="flex:1;min-width:0;overflow-wrap:anywhere"><strong>'+B.escape(r.title||'Meditation')+'</strong><p class="b-muted">'+B.escape(r.date)+' · '+B.escape(fmtMinutes(Number(r.minutes)))+' · '+B.escape(r.kind||'Meditation')+'</p>'+(r.notes?'<p style="white-space:pre-wrap">'+B.escape(r.notes)+'</p>':'')+'<div class="b-actions">'+B.button('Edit','med-edit',' data-record="'+B.escape(r.id)+'"')+B.button('Delete','med-delete',' data-record="'+B.escape(r.id)+'"')+'</div></div></div>').join('')+
      (list.length>limit?B.button('Show more sessions','med-more'):''))
  }
  function render(B){
    const s=initial(B);
    if(s.timer?.running)startTicker(B,s.timer);
    const nav=tabs(B,s);
    if(s.screen==='history')return nav+history(B,s);
    if(s.screen==='log')return nav+logScreen(B,s);
    return nav+(s.timer?timerCard(B,s):chart(B)+timerConfig(B,s)+library(B));
  }
  function action(B,a,button){
    const s=initial(B);
    if(a.startsWith('med-tab-')){
      if(s.screen==='practice'&&s.timer?.running)pause(s.timer);
      const tab=a.slice(8);if(!['practice','history','log'].includes(tab))return;
      if(tab==='log')s.logDraft=null;s.screen=tab;B.refresh();return
    }
    if(a.startsWith('med-preset-')){
      s.config=capture(B);s.config.minutes=+a.slice(11);B.refresh();return
    }
    if(a.startsWith('med-use-')){
      const p=getPractice(a.slice(8));s.config=capture(B);s.config.practice=p.id;s.config.minutes=p.minutes;B.refresh();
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
