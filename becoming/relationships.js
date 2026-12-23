/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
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
