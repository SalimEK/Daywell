/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
/* Becoming: Self-Development. All records are stored through the core's local state API.
   No external services, accounts, or copied commercial course content. */
(function () {
  'use strict';
  const kinds = { book: 'Book', skill: 'Skill', session: 'Practice session', milestone: 'Milestone', wisdom: 'Wisdom note', reflection: 'Reflection', insight:'Insight completed', 'insight-review':'Insight review', 'classic-day':'Classic reading day' };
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
    const active = B.state.tab==='classics'?'books':B.state.tab || 'dashboard';
    return '<div class="b-actions">' + [['dashboard','Overview'],['books','Reading & Reflection'],['skills','Skills'],['wisdom','Wisdom & Learning'],['history','History']].map(([key,label]) =>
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
        btn(B,'Add book','new-book') + btn(B,'Add skill','new-skill') + btn(B,'Reflect','new-reflection') + B.button('Wisdom & Learning','tab',' data-btab="wisdom"') + B.button('Reading & Reflection','tab',' data-btab="books"') + '</div>') +
      B.card('Recently learned', list(B, rs.filter(r=>['session','wisdom','reflection','insight','insight-review','classic-day'].includes(r.kind)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5),'Your activity will appear here.',r=>formatEntry(B,r,rs)));
  }
  function books(B, rs) {
    const sessions = rs.filter(r=>r.kind==='session');
    return B.card('Reflections in Words','<p class="b-muted">Read the complete Meditations and Moral Letters to Lucilius in daily portions, with private reflections and independent reading progress.</p>'+B.button('Open Reflections in Words','tab',' data-btab="classics" class="b-primary"'))+B.card('My Books', '<div class="b-actions">' + btn(B,'Add book','new-book',null,'b-primary') + btn(B,'Log reading','new-reading') + '</div>' +
      list(B,rs.filter(r=>r.kind==='book'),'Add a book to begin your reading journey.',r =>
      row(B,r.title,[r.author,r.status,bookProgress(B,r,sessions)].filter(Boolean).join(' · '),
      actions(B,r,btn(B,'Log reading','link-reading',r.id)+(r.status==='Finished'?'':btn(B,'Mark finished','finish-book',r.id))))+(r.notes?'<p class="b-muted">'+B.escape(r.notes)+'</p>':'')));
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
    if(B.state.insight)return insightDetail(B,rs);
    return insightPicker(B,rs) + '<details class="b-card"><summary>Stoic guide & personal wisdom notes</summary>'+B.card('The four Stoic virtues','<p class="b-muted">Reflection is a practice, not a score. Choose a virtue and consider how to apply it.</p>'+
      virtues.map(v=>'<div class="b-row"><div><strong>'+v+'</strong><p class="b-muted">'+B.escape(prompts[v])+'</p></div>'+B.button('Reflect','virtue',' data-bvirtue="'+v+'"')+'</div>').join('')+
      '<p class="b-muted">'+month.length+' reflections in the last 30 days.</p>') +
      B.card('Wisdom library','<div class="b-actions">'+btn(B,'Add idea or quotation','new-wisdom',null,'b-primary')+btn(B,'Personal reflection','new-reflection')+'</div>'+
      list(B,rs.filter(r=>r.kind==='wisdom'||r.kind==='reflection'),'Keep the ideas you want to live by.',r=>formatEntry(B,r,rs)))+'</details>';
  }
  function formatEntry(B,r,rs){
    const linked = rs.find(x=>x.id===r.parentId);
    let details=[r.date,kinds[r.kind],r.activity,r.minutes!=null?r.minutes+' min':'',r.pages!=null?r.pages+' pages':'',linked?.title||r.parentTitle,r.virtue,r.recall==='again'?'Recall again':r.recall==='known'?'Recalled well':''].filter(Boolean).join(' · ');
    let more='';
    for (const [label, value] of [['Source',r.source],['Idea',r.idea],['Reflection',r.notes],['Next action',r.next],['Reason',r.reason]]) {
      if(value)more += '<p><strong>'+label+':</strong> '+B.escape(value)+'</p>';
    }
    return '<div class="b-row"><div><strong>'+B.escape(r.title)+'</strong><div class="b-muted">'+B.escape(details)+'</div>'+more+'</div>'+(['insight','insight-review','classic-day'].includes(r.kind)?'<div class="b-actions">'+(r.kind==='classic-day'?btn(B,'Open reading','classic-history',r.id):btn(B,'Open insight','insight-open',r.lessonId))+btn(B,'Delete','delete',r.id)+'</div>':actions(B,r))+'</div>';
  }
  function history(B,rs){
    const filter = B.state.filter || 'all';
    const entries = rs.filter(r=>filter === 'all' ? ['session','wisdom','reflection','milestone','insight','insight-review','classic-day'].includes(r.kind) : r.kind===filter);
    return B.card('Activity history','<div class="b-actions">'+[['all','All'],['session','Sessions'],['wisdom','Ideas'],['reflection','Reflections'],['milestone','Milestones'],['insight','Insights'],['insight-review','Reviews'],['classic-day','Classic readings']].map(([k,t])=>B.button(t,'filter',' data-bfilter="'+k+'" aria-pressed="'+(k===filter)+'"')).join('')+'</div>'+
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
  // Original short lessons; no commercial summaries or copyrighted course text.
  const insights = [
    ['control','Stoicism','What is yours to choose?','You cannot guarantee the outcome of your effort. You can decide how carefully and honestly you act. Let your attention follow your choices, not the uncontrollable result.','Which concern today lies outside my direct control?','Write two columns: what is mine to do, and what is not. Do one item from the first.'],
    ['impressions','Stoicism','Examine the first impression','The first explanation that comes to mind may be incomplete. Distinguish an event from your immediate interpretation of it before deciding how to respond.','What am I assuming about another person’s intentions?','Describe one frustrating event in neutral, observable language.'],
    ['time','Stoicism','Spend time intentionally','Time is a resource that cannot be recovered. A busy day is not necessarily a well-spent day. Choose one action worth your attention.','What would make today meaningful even if nothing else got done?','Protect fifteen minutes for that action.'],
    ['virtue','Stoicism','Character before applause','Approval is pleasant but unreliable. When you choose an action because it is right even when nobody sees it, you practise integrity.','Would I make the same choice if nobody knew?','Do one quiet act of fairness or generosity.'],
    ['obstacle','Stoicism','Work with the obstacle','A setback reveals a constraint, sometimes a skill worth developing. Acceptance is not surrender: it means responding to reality rather than wishing it away.','What can this constraint teach me?','Name one next step possible under the actual conditions.'],
    ['mortality','Stoicism','Value the finite','Remembering that opportunities and relationships are finite can clarify priorities without making life grim. What matters deserves attention now.','What am I postponing without good reason?','Reach out to someone or finish a small meaningful task.'],
    ['restraint','Stoicism','Leave room for restraint','A desire can be acknowledged without obeying it. Practising moderation is not a rejection of pleasure; it protects your freedom to choose.','Which desire is making my choices for me?','Delay one unnecessary purchase or indulgence and observe the urge.'],
    ['courage','Stoicism','Act before fear disappears','Courage does not require certainty or comfort. It means taking a worthwhile action while recognizing what you fear.','What good action am I avoiding because it is uncomfortable?','Take a small reversible step toward it.'],
    ['justice','Stoicism','Give each person their due','Fairness requires looking beyond your own convenience. Treat the interests of others as real even when they conflict with yours.','Whose perspective is missing from my decision?','Ask for or consider that perspective before deciding.'],
    ['patience','Stoicism','Do not borrow trouble','Planning for a difficulty is useful; repeatedly living through it in imagination may not be. Make a plan and return to the present.','Am I preparing or merely rehearsing worry?','Write one practical contingency and then return to your task.'],
    ['reputation','Stoicism','Choose what deserves respect','Reputation belongs partly to other people’s judgment. Focus on being reliable rather than managing every impression.','Have I confused appearing competent with acting competently?','Correct something quietly even if no one will notice.'],
    ['proportion','Stoicism','Change your scale','A small incident can occupy the whole mind when viewed too closely. Widen the frame without dismissing real concerns.','How much will this matter in a month?','Describe the incident in the context of your larger priorities.'],
    ['speech','Stoicism','Let speech serve a purpose','Words can clarify or inflame. Before speaking, decide whether your contribution is useful, truthful and considerate.','What am I hoping to achieve by saying this?','Pause before replying to a message that irritates you.'],
    ['fortune','Stoicism','Enjoy without clinging','External goods may be welcome but not guaranteed. Appreciate what you have without demanding that it remain unchanged.','What gift am I treating as an entitlement?','Notice something pleasant and appreciate it without planning to possess more.'],
    ['mistake','Stoicism','Correct rather than conceal','A mistake is an occasion to improve your judgment. Concealing it to protect pride can make the original problem larger.','What error could I acknowledge more readily?','Make one correction without excuses.'],
    ['service','Stoicism','Work for more than yourself','A person’s actions affect the people around them. Consider how your daily responsibilities contribute to a shared life.','Who benefits when I do my work carefully?','Do one ordinary duty with deliberate care.'],
    ['practice-virtue','Stoicism','Practise philosophy in ordinary life','Knowing a principle is easier than applying it under pressure. Test your values in small everyday decisions.','Where will I meet a chance to practise today?','Choose one virtue and one concrete situation.'],
    ['attention-stoic','Stoicism','Return to the task at hand','Many things compete for your attention. Give the present responsibility a fair share before imagining the next one.','What is the most appropriate action right now?','Complete one task without switching to another.'],
    ['anger','Stoicism','Leave a gap before reaction','Anger may signal a concern, but the first impulse need not dictate the response. Consider the facts and the consequence of your action.','What would be a constructive response to this concern?','Wait a moment, then write the response you actually want to make.'],
    ['comparison','Stoicism','Compare conduct, not possessions','Another person’s fortune is not a measure of your character. Judge your decisions by the standards you choose for yourself.','Am I comparing outcomes that depend on different circumstances?','Notice one improvement in your own conduct.'],
    ['enough','Stoicism','Know what is enough','More can be useful, but endless accumulation can obscure what it is for. Define the point at which a resource serves its purpose.','What would be sufficient in this situation?','Write a modest criterion for enough.'],
    ['learning-humility','Stoicism','Keep the mind teachable','A fixed view of your own wisdom makes correction difficult. Treat disagreement as an opportunity to examine your reasons.','Where might my confidence exceed my understanding?','Ask one question you genuinely do not know the answer to.'],
    ['consent','Stoicism','Choose assent carefully','A thought can be present without being true. You can suspend judgment while gathering enough information to decide.','Which claim have I accepted too quickly?','Separate what you observed from what you inferred.'],
    ['evening','Stoicism','Review without condemnation','The evening is a chance to see choices clearly, not to punish yourself for imperfection. Keep what worked and learn from what did not.','What did I do well, and what will I change tomorrow?','Write one of each, then let the day end.'],
    ['uncertainty','Reasoning','Confidence is not evidence','Feeling certain is different from having good evidence. A useful conclusion includes a sense of what could prove it wrong.','What evidence would change my mind?','Identify one plausible alternative and one observation that could distinguish it.'],
    ['steelman','Reasoning','Understand before disagreeing','A disagreement is easier to evaluate when you can explain the strongest version of the other side. This does not require accepting it.','Could I describe their position in terms they would accept?','Summarize a competing view without sarcasm.'],
    ['base','Reasoning','Start with the usual case','An unusual detail attracts attention, but context matters. Ask how common the possible explanations are before treating the most dramatic as most likely.','Am I ignoring the ordinary explanation?','List three explanations from ordinary to unusual.'],
    ['tradeoff','Reasoning','Every choice has a cost','Choosing one option uses time, attention or resources that cannot be used elsewhere. Comparison matters more than asking whether an option is simply good.','What am I giving up by choosing this?','Compare two options using the same three criteria.'],
    ['models','Reasoning','The map is not the territory','A model is a simplification, helpful because it leaves things out. Remember which assumptions it makes and where it might fail.','What is my current explanation leaving out?','Name one boundary condition of a model you use.'],
    ['reverse','Reasoning','Look for ways to fail','Thinking about plausible failure can reveal overlooked requirements. The purpose is preparation, not pessimism.','If this plan failed, what would be a likely reason?','Add one small safeguard against that reason.'],
    ['recall','Learning','Recall before rereading','Recognizing an idea when you see it is not the same as being able to explain it. Try retrieving it first, then compare with the source.','Can I explain yesterday’s idea without looking?','Close the text and summarize it in one sentence.'],
    ['spacing','Learning','Return after a pause','Reviewing a concept later gives you a chance to notice what you actually retained. Revisit important ideas at increasing intervals.','Which idea is worth returning to?','Review one idea from several days ago.'],
    ['teach','Learning','Teach the simple version','Explaining an idea in plain words exposes gaps that sophisticated vocabulary may hide. Simplify without distorting.','Which part is still unclear to me?','Explain one concept as if to a curious beginner.'],
    ['practice','Learning','Practise the difficult part','Repeating a familiar routine may be comforting. Focus some practice on the specific step where your performance breaks down.','Where exactly do I struggle?','Isolate and practise that step for five minutes.'],
    ['feedback','Learning','Use feedback as information','Separate the quality of a decision from your identity. Specific feedback gives you something to improve rather than something to defend.','What useful information can I extract from criticism?','Ask one focused question about how to improve.'],
    ['transfer','Learning','Connect knowledge to another context','An idea is more useful when you can recognize situations in which it applies. Look for similarities and important differences.','Where else might this idea be useful?','Write down a new example from your work or home.'],
    ['attention','Mindfulness','Notice the urge','An urge can appear before you have decided to act on it. Noticing it gives you room to choose rather than respond automatically.','Which impulse tends to take over my attention?','Pause for three comfortable breaths before acting on one impulse.'],
    ['begin','Mindfulness','Begin again','Distraction is not failure. When you notice attention wandering, you have an opportunity to gently return to what you intended.','How do I react when I lose focus?','Practise returning to your chosen task without self-criticism.'],
    ['change','Mindfulness','Notice change','Feelings and experiences fluctuate. Observing a change rather than treating a feeling as permanent can make room for perspective.','What has shifted since this morning?','Observe a sensation for a short time without trying to alter it.'],
    ['kindness','Mindfulness','Kindness starts in the response','A difficult moment need not become a harsh judgment of yourself or someone else. Acknowledge the difficulty and choose a considerate response.','What would a kind but honest response sound like?','Offer yourself or someone else one respectful sentence.'],
    ['small','Habits','Make the first step easy','An ambitious intention can be hard to begin. A small, clearly defined first step reduces the effort of starting.','What is the smallest meaningful version of this habit?','Set up the first two minutes of a task.'],
    ['cue','Habits','Attach a cue to a practice','A routine can be easier to remember when it follows a stable event in your day. Use a cue that actually occurs regularly.','Which existing routine could anchor a new one?','Choose a cue and a tiny action that follows it.'],
    ['environment','Habits','Shape your surroundings','The layout of a space influences what is convenient. Rather than relying only on willpower, make helpful actions easier and distractions less convenient.','What object makes an unhelpful choice easy?','Move one helpful item into view and one distraction out of reach.'],
    ['identity','Habits','Keep promises proportionate','Consistency is built on promises you can realistically fulfil. Adjust a plan to match your circumstances without abandoning its purpose.','What promise could I keep even on a busy day?','Choose a minimum practice for difficult days.'],
    ['repair','Relationships','Repair rather than win','In a disagreement, being right about a detail does not necessarily repair a relationship. Acknowledge your part, clarify the issue, and listen.','What matters more than winning this argument?','Ask a sincere question and listen without interrupting.'],
    ['gratitude','Relationships','Make gratitude specific','Noticing a concrete act of care is more meaningful than a generic compliment. Express what someone did and why it mattered.','Who made my day a little better?','Thank that person specifically.'],
    ['boundaries','Relationships','A clear boundary can be kind','Agreeing to everything may lead to resentment. A respectful limit can preserve both honesty and trust.','Where am I saying yes when I mean no?','Practise a clear, courteous response.'],
    ['presence','Relationships','Give someone your full attention','Being together and being attentive are different. A few minutes of genuine attention can matter more than a long distracted conversation.','Who could use my undivided attention today?','Put your phone away for one conversation.']
  ].map(([id,topic,title,idea,prompt,practice])=>({id,topic,title,idea,prompt,practice}));
  const insightById=id=>insights.find(x=>x.id===id);
  const lessonRecord=(rs,id)=>rs.find(r=>r.kind==='insight'&&r.lessonId===id);
  const reviewRecords=(rs,id)=>sorted(rs.filter(r=>r.kind==='insight-review'&&r.lessonId===id));
  function reviewDue(rs,id) {
    const r=lessonRecord(rs,id);if(!r)return null;
    const last=reviewRecords(rs,id)[0];
    return dayBefore(last?.date||r.date,-(last?.interval||1));
  }
  function insightPicker(B,rs) {
    const topic=B.state.topic||'All', topics=['All',...new Set(insights.map(x=>x.topic))];
    const learned=rs.filter(r=>r.kind==='insight').length;
    const due=insights.filter(x=>reviewDue(rs,x.id)&&reviewDue(rs,x.id)<=B.today());
    const index=Math.floor(Date.parse(B.today()+'T00:00:00Z')/86400000)%insights.length;
    const daily=insights[index], stoics=insights.filter(x=>x.topic==='Stoicism');
    const stoic=stoics[Math.floor(Date.parse(B.today()+'T00:00:00Z')/86400000)%stoics.length];
    return B.card('Daily insight','<p class="b-muted">'+B.escape(daily.topic)+' · 3–5 min · Original Praxis lesson</p><h3>'+B.escape(daily.title)+'</h3><p>'+B.escape(daily.idea)+'</p><div class="b-actions">'+btn(B,lessonRecord(rs,daily.id)?'Revisit insight':'Explore & practise','insight-open',daily.id,'b-primary')+'</div>')+
      B.card('Daily Stoic practice','<p class="b-muted">An original reflection, not the commercial Daily Stoic book.</p><h3>'+B.escape(stoic.title)+'</h3><p>'+B.escape(stoic.prompt)+'</p>'+btn(B,'Reflect & practise','insight-open',stoic.id))+
      B.card('Keep what you learn','<div class="b-grid"><div><strong>'+learned+' / '+insights.length+'</strong><br><small>Insights completed</small></div><div><strong>'+due.length+'</strong><br><small>Reviews due</small></div></div><p class="b-muted">Recall an idea before revealing it. Reviews are scheduled after 1, 3, 7, 14 and 30 days based on your own recall.</p>'+ (due.length?btn(B,'Review next','insight-review',due[0].id,'b-primary'):'<p class="b-muted">No reviews due today.</p>')+
      '<details><summary>Completed insights & review history</summary>'+list(B,rs.filter(r=>['insight','insight-review'].includes(r.kind)),'Nothing completed yet.',r=>formatEntry(B,r,rs))+'</details>')+
      B.card('Explore the library','<details'+(B.state.topic?' open':'')+'><summary>Browse all '+insights.length+' insights</summary><div class="b-actions">'+topics.map(t=>B.button(t,'insight-topic',' data-topic="'+B.escape(t)+'" aria-pressed="'+(topic===t)+'"')).join('')+'</div>'+insights.filter(x=>topic==='All'||x.topic===topic).map(x=>row(B,x.title,x.topic+' · '+(lessonRecord(rs,x.id)?'Completed':'Not yet completed'),btn(B,'Open','insight-open',x.id))).join('')+'</details>');
  }
  function insightDetail(B,rs) {
    const x=insightById(B.state.insight);if(!x){B.state.insight=null;return insightPicker(B,rs)}
    const r=lessonRecord(rs,x.id), reviewing=B.state.review, reveal=B.state.reveal;
    if(reviewing) return B.card('Recall · '+x.title,'<p>Explain the main idea in your own words before revealing it.</p>'+(!reveal?btn(B,'Reveal idea','insight-reveal',null,'b-primary'):'<p>'+B.escape(x.idea)+'</p><p class="b-muted">How well did you recall it?</p><div class="b-actions">'+btn(B,'Again tomorrow','insight-again',x.id)+btn(B,'Recalled well','insight-known',x.id,'b-primary')+'</div>')+btn(B,'‹ Back','insight-back'));
    return B.card(x.title,'<p class="b-muted">'+B.escape(x.topic)+' · Original Praxis lesson</p><p>'+B.escape(x.idea)+'</p><h3>Reflect</h3><p>'+B.escape(x.prompt)+'</p><h3>Put it into practice</h3><p>'+B.escape(x.practice)+'</p>'+area(B,'Your reflection (optional)','bd-insight-notes',r?.notes)+area(B,'Your next action (optional)','bd-insight-next',r?.next,500)+'<div class="b-actions">'+btn(B,'‹ Back','insight-back')+btn(B,r?'Save reflection':'Mark completed','insight-complete',x.id,'b-primary')+(r?btn(B,'Review now','insight-review',x.id):'')+'</div>'+(r?'<p class="b-muted">Completed '+B.escape(r.date)+' · Next review '+B.escape(reviewDue(rs,x.id))+'</p>':''));
  }
  function classics(B,rs) {
    if(typeof PRAXIS_CLASSICS==='undefined')return B.card('Reflections in Words','<p>The reading library could not load. Reopen Praxis online to finish the update.</p>');
    const books=PRAXIS_CLASSICS, key=books[B.state.classicBook]?B.state.classicBook:'marcus', book=books[key];
    function done(k,i){return rs.find(r=>r.kind==='classic-day'&&r.bookId===k&&r.day===i+1)}
    const first=book.days.findIndex((_,i)=>!done(key,i));
    const pos=Math.max(0,Math.min(book.days.length-1,B.state.classicDay??(first<0?book.days.length-1:first)));
    const day=book.days[pos],saved=done(key,pos);
    let label='';
    const body=day.blocks.map(([heading,p])=>{let h=label===heading?'':'<h3>'+B.escape(heading)+'</h3>';label=heading;return h+'<p>'+B.escape(p)+'</p>'}).join('');
    const selector='<div class="b-actions">'+Object.entries(books).map(([k,v])=>B.button(v.title,'classic-book',' data-book="'+k+'" aria-pressed="'+(k===key)+'"')).join('')+'</div>';
    const summary=Object.entries(books).map(([k,v])=>{const n=v.days.filter((_,i)=>done(k,i)).length;return '<div><strong>'+B.escape(v.title)+'</strong><p class="b-muted">'+n+' / '+v.days.length+' days · '+Math.round(100*n/v.days.length)+'%</p><progress max="'+v.days.length+'" value="'+n+'" style="width:100%" aria-label="'+B.escape(v.title)+' progress"></progress></div>'}).join('');
    const nav='<div class="b-actions">'+(pos>0?btn(B,'‹ Previous day','classic-prev'):'')+(pos<book.days.length-1?btn(B,'Next day ›','classic-next',null,'b-primary'):'')+btn(B,'Resume unfinished','classic-resume')+'</div>';
    return B.card('Reflections in Words',B.button('‹ My Books','tab',' data-btab="books"')+'<p class="b-muted">Two complete English classics, one reading at a time. Read ahead or revisit any day at your own pace. Each book has its own completion record.</p><div class="b-grid">'+summary+'</div>'+selector)+
      B.card(book.title,'<p class="b-muted">'+B.escape(book.author)+' · '+B.escape(book.edition)+'</p><p class="b-muted">Day '+(pos+1)+' of '+book.days.length+' · '+day.words+' words · '+(saved?'✓ completed '+B.escape(saved.date):'Not completed')+'</p>'+nav+B.field('Jump to day','bd-classic-day','number',pos+1,'min="1" max="'+book.days.length+'" inputmode="numeric"')+btn(B,'Go to day','classic-jump')+'<div class="b-classic-text">'+body+'</div>'+
      (day.notes.length?'<details><summary>Translator’s notes</summary>'+day.notes.map(([n,text])=>'<p><strong>['+B.escape(n)+']</strong> '+B.escape(text)+'</p>').join('')+'</details>':'')+
      '<h3>Personal reflection</h3>'+area(B,'What stands out? (optional)','bd-classic-notes',saved?.notes)+area(B,'What will I put into practice? (optional)','bd-classic-next',saved?.next,500)+'<div class="b-actions">'+btn(B,saved?'Save reflection':'Mark day completed','classic-complete',null,'b-primary')+(saved?btn(B,'Undo completion','classic-undo',saved.id):'')+'</div>'+nav+
      '<details><summary>Edition and source</summary><p>Complete author text in English; not a summary or a modern translation. Reading day boundaries are added by Praxis. Original editorial notes are available above when present. Introductory essays and publisher front matter are not part of the daily readings.</p><p>Text: <a href="'+B.escape(book.url)+'" target="_blank" rel="noopener noreferrer">Standard Ebooks</a>. Historical translation; transcription contributions dedicated under CC0 1.0. No ownership claim over these texts.</p></details>');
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
    if(r.kind==='insight'||r.kind==='insight-review'){
      if(!insightById(r.lessonId))return false;
      if(r.kind==='insight')return r.id==='bd-insight-'+r.lessonId;
      return r.id==='bd-review-'+r.lessonId+'-'+r.date&&[1,3,7,14,30].includes(r.interval)&&['again','known'].includes(r.recall);
    }
    if(r.kind==='classic-day')return ['marcus','seneca'].includes(r.bookId)&&Number.isInteger(r.day)&&r.day>=1&&r.day<=({marcus:77,seneca:355}[r.bookId])&&r.id==='bd-classic-'+r.bookId+'-'+r.day;
    if(r.kind==='book')return readStatuses.includes(r.status)&&(!r.totalPages||!r.startPage||r.startPage<=r.totalPages);
    if(r.kind==='skill')return statuses.includes(r.status);
    if(r.kind==='session')return typeof r.minutes==='number'&&r.minutes>0&&learningTypes.includes(r.activity);
    if(r.kind==='milestone')return typeof r.parentId==='string'&&!!r.parentId&&typeof r.done==='boolean';
    if(r.kind==='wisdom')return typeof r.idea==='string'&&!!r.idea.trim();
    return !!(r.notes?.trim()||r.next?.trim());
  }
  BECOMING_MODULES.development={
    validateRecord,
    openDaily(B,day,stoic){const list=stoic?insights.filter(x=>x.topic==='Stoicism'):insights;const i=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)%list.length;B.state.tab='wisdom';B.state.form=null;B.state.insight=list[i].id;B.state.review=false;B.state.reveal=false;B.top();},
    title:'Self-Development',icon:'✦',description:'Learn continuously and practise what you learn.',
    render(B){
      const rs=B.records();
      if(B.state.form)return form(B,rs);
      const tab=B.state.tab||'dashboard';
      return tabs(B)+({dashboard:overview,books,skills,wisdom,classics,history}[tab]||overview)(B,rs);
    },
    action(B,a,button){
      const rs=B.records(),id=button.dataset.bid,r=rs.find(x=>x.id===id);
      try{
        if(a==='tab'){B.state.form=null;B.state.insight=null;B.state.tab=button.dataset.btab;B.top();return;}
        if(a==='insight-topic'){B.state.topic=button.dataset.topic;B.refresh();return;}
        if(a==='insight-open'||a==='insight-review'){
          if(!insightById(id))return;
          B.state.tab='wisdom';B.state.insight=id;B.state.review=a==='insight-review'&&!!lessonRecord(rs,id);B.state.reveal=false;B.refresh();return;
        }
        if(a==='insight-back'){B.state.insight=null;B.state.review=false;B.refresh();return;}
        if(a==='insight-reveal'){B.state.reveal=true;B.refresh();return;}
        if(a==='insight-complete'){
          const x=insightById(id);if(!x)return;const old=lessonRecord(rs,id);
          B.save({id:'bd-insight-'+id,kind:'insight',lessonId:id,title:x.title,date:old?.date||B.today(),notes:text(B,'bd-insight-notes',2000),next:text(B,'bd-insight-next',500)});return;
        }
        if(a==='insight-known'||a==='insight-again'){
          if(!B.state.reveal||!lessonRecord(rs,id))return;
          const x=insightById(id), old=reviewRecords(rs,id).filter(r=>r.date<B.today())[0];
          const intervals=[1,3,7,14,30],interval=a==='insight-again'?1:intervals[Math.min(intervals.indexOf(old?.interval||1)+1,4)];
          if(B.save({id:'bd-review-'+id+'-'+B.today(),kind:'insight-review',lessonId:id,title:x.title,date:B.today(),interval,recall:a==='insight-again'?'again':'known'})){B.state.insight=null;B.state.review=false;B.refresh();}return;
        }
        if(a.startsWith('classic-')&&typeof PRAXIS_CLASSICS!=='undefined'){
          const books=PRAXIS_CLASSICS,key=books[B.state.classicBook]?B.state.classicBook:'marcus',book=books[key];
          const first=book.days.findIndex((_,i)=>!rs.some(r=>r.kind==='classic-day'&&r.bookId===key&&r.day===i+1));
          const pos=B.state.classicDay??(first<0?book.days.length-1:first);
          if(a==='classic-book'&&books[button.dataset.book]){B.state.classicBook=button.dataset.book;delete B.state.classicDay;}
          else if(a==='classic-history'&&r?.kind==='classic-day'){B.state.tab='classics';B.state.classicBook=r.bookId;B.state.classicDay=r.day-1;}
          else if(a==='classic-prev')B.state.classicDay=Math.max(0,pos-1);
          else if(a==='classic-next')B.state.classicDay=Math.min(book.days.length-1,pos+1);
          else if(a==='classic-resume')delete B.state.classicDay;
          else if(a==='classic-jump'){const n=Number(B.value('bd-classic-day'));if(!Number.isInteger(n)||n<1||n>book.days.length)throw new Error('Choose a day from 1 to '+book.days.length+'.');B.state.classicDay=n-1;}
          else if(a==='classic-complete'){
            const rid='bd-classic-'+key+'-'+(pos+1),old=rs.find(x=>x.id===rid);B.state.classicDay=pos;
            B.save({id:rid,kind:'classic-day',bookId:key,day:pos+1,title:book.title+' · Day '+(pos+1),date:old?.date||B.today(),notes:text(B,'bd-classic-notes',2000),next:text(B,'bd-classic-next',500)});return;
          }else if(a==='classic-undo'&&r?.kind==='classic-day'){B.state.classicDay=pos;B.remove(r.id);return;}
          B.top();return;
        }
        if(a==='filter'){B.state.filter=button.dataset.bfilter;B.refresh();return;}
        if(a==='cancel'){B.state.form=null;B.refresh();return;}
        if(a==='edit'&&r){edit(B,r);return;}
        if(a==='delete'&&r){B.remove(id);return;}
        if(a==='finish-book'&&r?.kind==='book'){B.save(Object.assign({},r,{status:'Finished'}));return;}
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
