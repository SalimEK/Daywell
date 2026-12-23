/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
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
