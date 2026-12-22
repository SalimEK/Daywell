var SEC={
 Habits:{c:'#DDF6EC',a:'#19B37A',d:'#0B7A52',h:'rgba(25,179,122,.2)',i:'<path d="M3 12h4l2-5 3 10 2-5h5"/><path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 12 19 16 12 21z"/>'},
 'To-do':{c:'#E3EDFE',a:'#3A7BF0',d:'#1F55C7',h:'rgba(58,123,240,.2)',i:'<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>'},
 Events:{c:'#FEF0DC',a:'#F59A23',d:'#9A5206',h:'rgba(245,154,35,.24)',i:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'},
 Medicine:{c:'#FCE3EE',a:'#EC4E86',d:'#B8235E',h:'rgba(236,78,134,.2)',i:'<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>'},
 Groceries:{c:'#D9F5F8',a:'#14B8C8',d:'#0A6F7B',h:'rgba(20,184,200,.2)',i:'<path d="M3 10h18l-2 9H5z"/><path d="M8 10l3-6M16 10l-3-6"/>'},
 Notes:{c:'#ECE6FD',a:'#8B67F0',d:'#5B3FC4',h:'rgba(139,103,240,.2)',i:'<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M9 9h4M9 13h3M15 18l5-5"/>'}
};
var PURCHASE_TYPES=['Supermarket','Pharmacy','Pet Stores','Household & Hardware','Personal Care & Beauty','Clothing & Accessories','Electronics','Books & Stationery','Other'];
function sectionTitle(k){return k==='Groceries'?'Shopping':k}
function purchaseTypes(){return PURCHASE_TYPES.slice(0,-1).concat(HS?.purchaseCustomTypes||[],['Other'])}
function purchaseType(x){return purchaseTypes().includes(x.purchaseType)?x.purchaseType:'Other'}
function purchaseTypeFields(x,editing){
  var value=editing?purchaseType(x):PURCHASE_TYPES[0];
  return '<label for="purchase-type">Type</label><select id="purchase-type">'+purchaseTypes().map(function(type){
    return '<option value="'+esc(type)+'"'+(type===value?' selected':'')+'>'+esc(type)+'</option>'
  }).join('')+'</select>'
}
var D={Habits:[], 'To-do':[], Events:[], Medicine:[], Groceries:[], Notes:[]};
var today=mid(new Date()),sel=today,view='home',medHidden=true;
// Only the launch preference is persisted. Demo has its own in-memory store.
var privacyKey='praxis_launch_view',privateLaunch=false,privacyMessage='';
var pageQuery=typeof location==='undefined'?null:new URLSearchParams(location.search);
var demoMode=!!pageQuery&&pageQuery.get('demo')==='1';
if(!demoMode)try{privateLaunch=localStorage.getItem(privacyKey)==='private'}catch(ignore){}
var privacyHidden=!demoMode&&(privateLaunch||(!!pageQuery&&pageQuery.get('conceal')==='1'));
if(pageQuery&&pageQuery.has('conceal'))try{
  var cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('conceal');history.replaceState(null,'',cleanUrl.href)
}catch(ignore){}
function switchDemo(start){
  var url=new URL(location.href);
  url.searchParams.delete('demo');url.searchParams.delete('conceal');
  // Exiting a presentation must not immediately display real records.
  url.searchParams.set(start?'demo':'conceal','1');
  location.replace(url.href)
}
function privacyEye(){
  return '<button type="button" class="ib privacy-eye" data-privacy-eye aria-label="'+(privacyHidden?'Reveal personal details':'Hide personal details')+'" title="'+(privacyHidden?'Reveal personal details':'Hide personal details')+'"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.4 10-6.4 10 6.4 10 6.4-3.6 6.4-10 6.4S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>'+(privacyHidden?'<path d="M3 3l18 18" stroke-width="2.1"/>':'')+'</svg></button>'
}
function togglePrivacy(){
  privacyHidden=!privacyHidden;
  // The eye must never reveal Medicine or carry over a previous Show.
  medHidden=true;
  render();document.querySelector('[data-privacy-eye]')?.focus({preventScroll:true})
}
function privacySettings(){
  return '<div class="wc privacy-settings"><h3>Privacy</h3><h4>Launch view</h4><div class="privacy-choices" role="group" aria-label="Launch view">'+
    '<button type="button" class="settings-action" data-a="privacy-standard" aria-pressed="'+!privateLaunch+'">Standard</button>'+
    '<button type="button" class="settings-action" data-a="privacy-private" aria-pressed="'+privateLaunch+'">Private</button></div>'+
    '<p class="hp">Private hides personal details until you tap the eye on Home. Medicine always has its own Show button.</p>'+
    '<div class="privacy-demo"><h4>Show someone Praxis</h4><p class="hp">Explore with sample data only. Demo changes aren’t saved.</p>'+
    '<button type="button" class="settings-action" data-a="privacy-demo">Start demo</button></div>'+
    (privacyMessage?'<p class="hp" role="alert">'+esc(privacyMessage)+'</p>':'')+'</div>'
}
function mid(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function addD(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function same(a,b){return a.getTime()===b.getTime()}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function svg(k,s){return '<svg width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+SEC[k].i+'</svg>'}
function tm(h){var H=Math.floor(h),m=Math.round((h-H)*60),ap=H>=12?'PM':'AM',h12=H%12||12;return h12+':'+(m<10?'0':'')+m+' '+ap}
function checkedCircle(){
  return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4f8a5e" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>'
}
function homeTimeSummary(label,more){
  return (label||(more?'Any time':''))+(more?' +'+more:'')
}
function habitHomeTime(h,state){
  if(h.type==='daily'&&h.slots.length>1){
    var left=state.sk?[]:h.slots.filter(function(k){return !state.l.includes(k)});
    return left.length?homeTimeSummary(SLN[left[0]],left.length-1):''
  }
  return f12(h.time)||SLN[h.slots[0]]||''
}
function homeMedicineEntries(ds){
  var groups=new Map();
  medEntries(ds).forEach(function(dose){
    if(!groups.has(dose.id))groups.set(dose.id,[]);
    groups.get(dose.id).push(dose)
  });
  return Array.from(groups.values(),function(doses){
    if(doses.length===1){
      var x=doses[0];
      return {dose:x,done:x.done,detail:x.medStatus==='skipped'?'Skipped':x.medStatus==='missed'?'Missed':x.medSlot===undefined?f12(x.time):x.medHomeTime}
    }
    var left=doses.filter(function(dose){return !dose.done&&!['skipped','missed'].includes(dose.medStatus)});
    var target=left[0]||doses.find(function(d){return !d.done})||doses[doses.length-1];
    return {dose:target,done:doses.every(function(dose){return dose.done}),detail:left.length?homeTimeSummary(target.medHomeTime||'Any time',left.length-1):target.medStatus==='skipped'?'Skipped':target.medStatus==='missed'?'Missed':''}
  })
}
function rows(k,isT){
  if(!isT)return '';
  if(k==='Habits')return HS.habits.filter(function(h){return due(h,sel)}).map(function(h){
    var state=st(h,sel),checked=homeHabitChecked(h,state),canTap=h.type!=='weekly'||weekEligible(h,sel),detail=habitHomeTime(h,state);
    return '<button type="button" class="row home-habit-row" data-a="ht" data-i="'+esc(h.id)+'" aria-label="Toggle '+esc(h.name)+'" aria-pressed="'+checked+'"'+(canTap?'':' disabled')+'><span class="ck'+(checked?' on':'')+'" aria-hidden="true"></span><span>'+esc(h.name)+'</span>'+(detail?'<em class="home-habit-time">'+esc(detail)+'</em>':'')+'</button>'
  }).join('');
  if(k==='To-do')return todoHomeRows(dk(sel));
  if(k==='Medicine')return homeMedicineEntries(dk(sel)).map(function(row){
    var x=row.dose,key=esc('Medicine|'+x.id+(x.medSlot===undefined?'':'|'+x.medSlot));
    var detail=row.detail;
    var locked=x.medSlot!==undefined&&dk(sel)>dk(new Date());
    return '<div class="row"><button class="ck'+(row.done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="'+(x.medSlot===undefined?'Toggle ':'Log ')+esc(x.name+(x.medSlot===undefined?'':' '+x.medLabel))+'" aria-pressed="'+row.done+'"'+(locked?' disabled':'')+'></button><span>'+esc(x.name)+'</span>'+(detail?'<em class="med-dose">'+esc(detail)+'</em>':'')+'</div>'
  }).join('');
  return D[k].map(function(x){if(k==='Events')return '<div class="row"><svg class="event-clock" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>'+esc(x[0])+'</span>'+(x[1]===null?'':'<em>'+tm(x[1])+'</em>')+'</div>';return '<div class="row"><span>'+esc(x[0])+'</span></div>'}).join('')
}
function count(k,isT){
  if(!isT)return '0/0';var L=D[k];
  return L.filter(function(x){return k==='Events'?x[2]==='completed':x[1]}).length+'/'+L.length}
function card(k,isT){
  var s=SEC[k],body;
  var ft='<div class="ft"><span></span><button class="ar" data-sc="'+k+'" aria-label="Scroll '+esc(sectionTitle(k))+' list">⌄</button></div>';
  if(privacyHidden)body='<div class="list"><div class="empty">Hidden</div></div>'+(k==='Medicine'?'<div class="ft" aria-hidden="true"></div>':ft);
  else if(k==='Medicine'){
    if(medHidden)body='<div class="show"><button data-med="show">Show</button></div>';
    else body='<div class="list" id="l-'+k+'">'+(isT&&D[k].length?rows(k,isT):'<div class="empty">Nothing scheduled.</div>')+'</div><div class="ft"><span></span><button data-med="hide">Hide</button><button class="ar" data-sc="'+k+'" aria-label="Scroll Medicine list">⌄</button></div>';
  }else body='<div class="list" id="l-'+k+'">'+(isT?rows(k,isT):'<div class="empty">Nothing scheduled.</div>')+'</div>'+ft;
  return '<section class="card" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd"'+(privacyHidden?' disabled':' data-go="'+k+'"')+'>'+svg(k)+'<h2>'+k+'</h2>'+(privacyHidden?'':'<b>'+count(k,isT)+'</b>')+'</button>'+body+'</section>'}
function wide(k,isT){
  var s=SEC[k],n=D[k].length,inner;
  if(privacyHidden)inner='<div class="home-tail '+(k==='Groceries'?'chips':'nl')+'"><div class="empty">Hidden</div></div>';
  else if(k==='Groceries'){var items=HS.lists[k].filter(function(x){return !x.done});n=items.length;inner='<div class="chips home-tail" id="l-Groceries">'+items.map(function(x){return '<button class="chip" data-a="gt" data-i="Groceries|'+esc(x.id)+'">'+esc(x.name)+'</button>'}).join('')+'</div>'}
  else inner='<div class="nl home-tail" id="l-Notes">'+D[k].map(function(x){return '<div class="row"><span>'+esc(x)+'</span></div>'}).join('')+'</div>';
  return '<section class="card wide-card '+(k==='Groceries'?'groceries-card':'notes-card')+'" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd"'+(privacyHidden?' disabled':' data-go="'+k+'"')+'>'+svg(k)+'<h2>'+esc(sectionTitle(k))+'</h2>'+(privacyHidden?'':'<b>'+n+'</b>')+'</button>'+inner+'<div class="ft wide-ft"><button class="ar" data-sc="'+k+'" aria-label="Scroll '+esc(sectionTitle(k))+' list">⌄</button></div></section>'
}
document.addEventListener('click',function(e){
  var b=e.target.closest?.('button[data-time-clear]');if(!b)return;
  var t=document.getElementById(b.dataset.timeClear);if(!t||t.disabled||t.type!=='time')return;
  t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));updateTimeClear(t)
});
document.addEventListener('input',function(e){updateTimeClear(e.target)});
document.addEventListener('change',function(e){
  var t=e.target;if(t.tagName==='SELECT'&&!t.multiple){
    t.blur();
    // The editor may have replaced the element during its own change handler.
    var replacement=t.id&&document.getElementById(t.id);
    if(replacement?.tagName==='SELECT'&&document.activeElement===replacement)replacement.blur()
  }
  if(t.id==='event-all-day'){updateTimeClear(document.getElementById('gt'));updateTimeClear(document.getElementById('event-end'))}
  updateTimeClear(t)
});
function progress(isT){
  if(!isT)return [0,0];var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
function home(){
  var isT=same(sel,today),p=[0,0];
  if(!privacyHidden){
    D.Habits=HS.habits.filter(function(h){return due(h,sel)}).map(function(h){var s=st(h,sel);return [h.name,s.done||s.sk?1:0]});
    LK.forEach(function(k){D[k]=lsD(k)});p=progress(isT);
  }
  var progressControl=privacyHidden?'<span class="cap home-private-progress" aria-label="Progress hidden"><b>···</b><span class="bar"></span></span>':
    '<button type="button" class="cap becoming-entry" data-go="Becoming" title="Open Becoming" aria-label="Open Becoming, daily progress '+p[0]+' of '+p[1]+'"><b>'+sectionChart+p[0]+'/'+p[1]+'</b><span class="bar"><i style="width:'+(p[1]?p[0]/p[1]*100:0)+'%"></i></span></button>';
  return '<div class="hdr"><div class="home-brand"><img class="home-brand-mark" src="./assets/praxis-circle-mark.svg" width="42" height="42" alt=""><div><h1 class="home-wordmark">Praxis</h1><p class="tag home-tagline">Your life, in every tense.</p></div></div><div class="rt">'+(demoMode?'<button class="privacy-exit" type="button" data-demo-exit title="Exit demo">Exit demo</button>':'')+progressControl+(demoMode?'':privacyEye())+'<button class="ib" data-go="Settings" aria-label="Settings"><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="praxis-cog-face" x1="0%" y1="0%" x2="36%" y2="100%"><stop offset="0%" stop-color="#fff"/><stop offset="34%" stop-color="#f7fbff"/><stop offset="54%" stop-color="#ccd9e7"/><stop offset="73%" stop-color="#9cb0c7"/><stop offset="100%" stop-color="#eef5ff"/></linearGradient><linearGradient id="praxis-cog-rim" x1="8%" y1="0%" x2="30%" y2="100%"><stop offset="0%" stop-color="#8295ad"/><stop offset="33%" stop-color="#b9c7d7"/><stop offset="100%" stop-color="#415875"/></linearGradient></defs><path d="M9.5 2.5h5l.5 2.7 1.5.9 2.6-.9 2.5 4.3-2.1 1.8v1.4l2.1 1.8-2.5 4.3-2.6-.9-1.5.9-.5 2.7h-5L9 18.8l-1.5-.9-2.6.9-2.5-4.3 2.1-1.8v-1.4L2.4 9.5l2.5-4.3 2.6.9L9 5.2z M15.4 12a3.4 3.4 0 1 0-6.8 0 3.4 3.4 0 1 0 6.8 0z" fill="#5b708b" stroke="#526984" stroke-width=".55" stroke-linejoin="round" fill-rule="evenodd" transform="translate(0 .75)"/><path d="M9.5 2.5h5l.5 2.7 1.5.9 2.6-.9 2.5 4.3-2.1 1.8v1.4l2.1 1.8-2.5 4.3-2.6-.9-1.5.9-.5 2.7h-5L9 18.8l-1.5-.9-2.6.9-2.5-4.3 2.1-1.8v-1.4L2.4 9.5l2.5-4.3 2.6.9L9 5.2z M15.4 12a3.4 3.4 0 1 0-6.8 0 3.4 3.4 0 1 0 6.8 0z" fill="url(#praxis-cog-face)" stroke="url(#praxis-cog-rim)" stroke-width=".72" stroke-linejoin="round" fill-rule="evenodd"/><path d="M9.9 3.1H14m-8.6 3 2.1.7m9.2 0 2.1-.7" stroke="#fff" stroke-width=".55" stroke-linecap="round" fill="none"/></svg></button></div></div>'+
  dpanel()+
  '<div class="grid'+(privacyHidden?' grid-private':'')+'">'+['Habits','To-do','Events','Medicine'].map(function(k){return card(k,!privacyHidden&&(real(k)||isT))}).join('')+'</div>'+
  '<div class="home-card-spacer" aria-hidden="true"></div>'+wide('Groceries')+wide('Notes')}
var sectionChart='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 20v-6M12 20V8M18 20v-9"/></svg>';
function sectionHeader(title,subtitle,bubble){
  return '<div class="hh section-header"><h1>'+esc(title)+'</h1>'+
    '<button type="button" class="section-home" data-go="Home" aria-label="Home" title="Home"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.3 12 3.5l8.5 6.8M5.5 9.1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-10M10 20.1v-5.2h4v5.2"/></svg></button>'+
    '<p class="tag section-subtitle">'+esc(subtitle)+'</p>'+(bubble||'')+'</div>';
}
function sectionProgress(label,done,total){
  return '<div class="hcap section-progress" role="group" aria-label="'+esc(label+': '+done+' of '+total)+'">'+
    '<span>'+sectionChart+esc(label)+' · '+done+'/'+total+'</span><div class="bar" aria-hidden="true"><i style="width:'+(total?100*done/total:0)+'%"></i></div></div>';
}
function listSectionProgress(k,records,now){
  if(k==='Notes'){
    return '<div class="hcap section-progress section-count"><span>'+svg('Notes',13)+records.length+(records.length===1?' note':' notes')+'</span></div>';
  }
  if(k==='Events')return sectionProgress('Passed',records.filter(function(r){return eventState(r,now)==='completed'}).length,records.length);
  var visible=k==='Medicine'?records.filter(visibleMedicine):records;
  var label=k==='Groceries'?'Bought':k==='Medicine'?'Taken':'Done';
  return sectionProgress(label,visible.filter(function(r){return r.done}).length,visible.length);
}
function placeholder(k){
 if(k==='Custom lists')return lookupPage();
 if(k!=='Settings')return '<div class="ph"><h1>'+esc(k)+'</h1><button data-go="Home">Back to Home</button></div>';
 if(demoMode)return '<div class="sv settings-page">'+sectionHeader('Settings','Demo mode · Sample data only.')+
   '<div class="wc"><h3>Demo mode</h3><p class="hp">Personal data and backups aren’t available here.</p><button type="button" class="settings-action" data-demo-exit>Exit demo</button></div>'+praxisTourSettings()+'</div>';
 return '<div class="sv settings-page">'+sectionHeader('Settings','Your Praxis data and preferences.')+privacySettings()+praxisTourSettings()+
   (privacyHidden?'<div class="wc"><p class="hp">Reveal on Home to access personal settings and backups.</p></div></div>':'<div class="wc">'+backupSettings()+'</div><div class="wc"><h3>Storage</h3>'+storageSettings()+'</div>'+lookupSettings()+calCleanupSettings()+'</div>')
}
function downloadFile(data,name){
  var b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},30000)
}
function hasBackupRecords(){return HS.habits.length||LK.some(function(k){return HS.lists[k].length})}
function noteBackupSince(){
  if(hbad||!hasBackupRecords())return;
  try{if(localStorage.getItem(BK+'-since')===null)localStorage.setItem(BK+'-since',new Date().toISOString())}catch(ignore){}
}
function backupStatus(){
  var stamp='',since='';
  try{stamp=localStorage.getItem(BK)||'';since=localStorage.getItem(BK+'-since')||''}catch(ignore){}
  var confirmed=Date.parse(stamp),when=Number.isFinite(confirmed)?confirmed:Date.parse(since),age=(Date.now()-when)/864e5;
  var label=Number.isFinite(confirmed)?'Last copy confirmed: '+new Date(confirmed).toLocaleDateString():'No safe copy confirmed yet.';
  return {label:label,warning:age>=14?'Backup overdue (14 days or more). Save a fresh copy in Files.':age>=7?'Praxis hasn’t seen a confirmed backup in at least 7 days.':''}
}
function backupNotice(){
  if(privacyHidden||demoMode)return '';
  if(storageIssue)return '<p class="ms" role="alert">'+esc(storageIssue)+'</p>';
  if(view!=='home')return '';
  if(Array.isArray(HS.migrationReview)&&HS.habits.some(function(h){return h.status==='paused'&&HS.migrationReview.includes(h.id)}))
    return '<p class="hp" role="status">Some early-version schedules were paused because their details were not recorded. Review them under Habits → Filter → Paused.</p>';
  var status=backupStatus();
  if(!hasBackupRecords()||!status.warning)return '';
  return '<p class="hp" role="status">'+esc(status.warning)+' <button class="ib" data-go="Settings">Backup settings</button></p>'
}
function exportBackup(){
  if(hbad){alert('Praxis data is in recovery mode. Save the unreadable data instead.');return}
  var now=new Date().toISOString(),p={app:BACKUP_APP,schemaVersion:4,createdAt:now,data:HS};
  try{
    validState(HS);downloadFile(p,'praxis-backup-'+now.slice(0,10)+'.json');pendingBackup=now;try{localStorage.setItem(BK+'-pending',now)}catch(ignore){}render()
  }catch(e){alert('Could not prepare the backup file.')}
}
function confirmBackupCopy(){
  if(!pendingBackup)return;
  if(!confirm('Have you opened Files and checked that your Praxis JSON copy is present in a private folder, such as iCloud Drive?'))return;
  try{localStorage.setItem(BK,pendingBackup);pendingBackup='';localStorage.removeItem(BK+'-pending');render()}catch(e){alert('The copy may be safe, but Praxis could not save the confirmation on this device.')}
}
function recoveryDownload(previous){
  try{
    var raw=previous?JSON.parse(localStorage.getItem(PK)||'null')?.raw:(recoveryRaw??committedRaw);
    if(typeof raw!=='string')throw Error('No recovery snapshot is available.');
    var data;
    try{data=validState(JSON.parse(raw))}catch(ignore){}
    var date=new Date().toISOString().slice(0,10),name=previous?'praxis-pre-restore-':'praxis-recovery-';
    if(data)downloadFile({app:BACKUP_APP,schemaVersion:4,createdAt:new Date().toISOString(),data:data},name+date+'.json');
    else downloadFile({app:BACKUP_APP+' recovery snapshot',storageKey:previous?SK:recoveryKey,raw:raw},name+date+'.json')
  }catch(e){alert(e.message)}
}
function restoreBackup(file){
  if(file.size>20*1024*1024){alert('The backup file is too large to import on this device.');return}
  var r=new FileReader();
  r.onerror=function(){alert('Could not read the selected backup file.')};
  r.onload=function(){
    var incoming,version;
    try{
      var p=JSON.parse(r.result);incoming=prepareBackup(p);version=p.schemaVersion
    }catch(e){alert('Restore cancelled: '+e.message);return}
    var count=incoming.habits.length+LK.reduce(function(n,k){return n+incoming.lists[k].length},0);
    var details=(HS.calendarLinks?.length||incoming.calendarLinks?.length)?' Apple Calendar copies are separate and are not added or removed by a restore. Review them in Calendar afterward.':'';
     details+=version===2?' Undated habit history stays in the archive. Schedules with missing details are paused for review.':'';
    if(incoming.reviews===undefined&&HS.reviews&&Object.keys(HS.reviews).length){
      incoming=Object.assign({},incoming,{reviews:HS.reviews});
      details+=' This backup has no weekly review section. Your existing reviews will stay on this device.';
    }else if(incoming.reviews!==undefined){
      var nReviews=Object.keys(incoming.reviews).length;
      details+=' Weekly reviews will also be replaced with the '+nReviews+' in this backup.';
    }
    if(!confirm('Replace the records on this device with '+count+' records from the backup? Praxis will keep a local copy of the prior data when available.'+details))return;
    if(!writeState(incoming,true)){alert(storageIssue);render();return}
    try{localStorage.removeItem(BK);localStorage.removeItem(BK+'-since');localStorage.removeItem(BK+'-pending')}catch(ignore){}
    noteBackupSince();pendingBackup='';view='home';render();alert('Backup restored. Export a fresh copy and verify it in Files.')
  };
  r.readAsText(file)
}
function backupSettings(){
  var s=backupStatus(),snapshot=false;
  try{snapshot=localStorage.getItem(PK)!==null}catch(ignore){}
  return '<h3>Backup &amp; restore</h3><p class="hp settings-backup-status" role="status">'+esc(s.label)+'</p>'+(s.warning?'<p class="hp">'+esc(s.warning)+'</p>':'')+
    '<p class="hp">Export a JSON backup, then open it in Files to verify it was saved. Keep it in a private folder, such as iCloud Drive. Praxis cannot save or verify that copy for you. The file is not encrypted.</p>'+
    '<div class="settings-actions">'+
    (hbad?'<button type="button" class="settings-action settings-action-primary" data-a="raw-recovery">Save unreadable data</button>':'<button type="button" class="settings-action settings-action-primary" data-a="export">Export JSON backup</button>')+
    (pendingBackup?'<button type="button" class="settings-action" data-a="confirm-copy">I verified my copy in Files</button>':'')+
    (snapshot?'<button type="button" class="settings-action" data-a="prior-backup">Download copy from before last restore</button>':'')+
    '<label class="settings-action settings-restore"><span>Restore backup</span><input id="restore" type="file" accept="application/json,.json" aria-describedby="settings-restore-help"></label></div>'+
    '<p class="hp settings-restore-help" id="settings-restore-help">Restoring replaces records on this device only after you confirm.</p>'
}
// This flag is independent of records and backups.
var storageAutoKey='praxis_persistence_auto_requested_v1',storageMode='Checking…';
function storageSettings(){
  return '<p class="hp" id="settings-storage-status" role="status">Storage Protection Status: '+storageMode+'</p>';
}
function setStorageMode(mode){
  storageMode=mode;
  var p=document.getElementById('settings-storage-status');
  if(p)p.textContent='Storage Protection Status: '+mode;
}
function inInstalledApp(){
  return typeof navigator!=='undefined' && (navigator.standalone===true ||
    (typeof window.matchMedia==='function' && window.matchMedia('(display-mode: standalone)').matches));
}
async function checkStorageProtection(){
  var manager=typeof navigator==='undefined'?null:navigator.storage;
  if(!manager||typeof manager.persisted!=='function'){setStorageMode('Unavailable');return}
  try{
    if(await manager.persisted()){setStorageMode('On');return}
    if(!inInstalledApp()||typeof manager.persist!=='function'){setStorageMode('Off');return}
    // If the flag cannot be written, do not risk asking on every launch.
    try{
      if(localStorage.getItem(storageAutoKey)!==null){setStorageMode('Off');return}
      localStorage.setItem(storageAutoKey,'1');
    }catch(e){setStorageMode('Off');return}
    setStorageMode(await manager.persist()?'On':'Off');
  }catch(e){setStorageMode('Could not check')}
}
// Sample records exist exclusively in the isolated demo store.
function addSampleItems(){
  if(!demoMode)return;
  var candidate=JSON.parse(JSON.stringify(HS)), day=dk(new Date()), added=0;
  function add(records,item){
    var name=item.name.trim().toLowerCase();
    if(records.some(function(r){return r.id===item.id||r.name.trim().toLowerCase()===name}))return false;
    records.push(item);added++;return true;
  }
  ['Read','Stretch','Walk','Meditate','Journal'].forEach(function(name,i){
    var id='praxis-sample-habit-'+i;
    if(add(candidate.habits,Object.assign(newDraft(),{id:id,name:name,type:'daily',start:day}))&&(i===0||i===2)&&!candidate.log[id]){
      candidate.log[id]={};candidate.log[id][day]=['done'];
    }
  });
  var groups=[
    ['To-do','todo',['Send invoice','Call tailor','Book service','Water plants','File receipt']],
    ['Events','event',['Coffee','Team call','Book club','Dinner','Planning']],
    ['Medicine','medicine',['Demo reminder']],
    ['Groceries','grocery',['Apples','Oats','Yogurt','Coffee','Berries']],
    ['Notes','note',['Weekend ideas','Books to read','Travel costs']]
  ];
  groups.forEach(function(group){
    var k=group[0];
    group[2].forEach(function(name,i){
      var item={id:'praxis-sample-'+group[1]+'-'+i,name:name,done:k==='To-do'&&i===3};
      if(k==='Events'){item.date=day;item.time=['09:00','11:15','14:30','18:00','20:00'][i]}
      if(k==='Medicine')item.body='Sample item only. Not a medication.';
      if(k==='Groceries')item.purchaseType='Supermarket';
      if(k==='Notes'){
        item.noteArchived=false;item.noteKind=['text','checklist','records'][i];item.noteCategory=i===2?'Travel':'Personal';
        if(i===0){item.noteFormatted=true;item.body='**Weekend ideas**\n- Read a chapter\n- Plan a walk'}
        if(i===1)item.noteItems=[{id:'sample-book-1',text:'Pick a book',done:true},{id:'sample-book-2',text:'Read the first chapter',done:false}];
        if(i===2){item.body='Example of a reusable record template.';item.noteFields=[{id:'sample-date',name:'Date',type:'date'},{id:'sample-item',name:'Item',type:'text'},{id:'sample-amount',name:'Amount',type:'currency'},{id:'sample-kind',name:'Type',type:'select',options:['Transport','Food','Other']}];item.noteRows=[{id:'sample-expense-1',created:new Date().toISOString(),values:{'sample-date':day,'sample-item':'Taxi','sample-amount':'12','sample-kind':'Transport'}},{id:'sample-expense-2',created:new Date().toISOString(),values:{'sample-date':day,'sample-item':'Lunch','sample-amount':'18.5','sample-kind':'Food'}}]}
      }
      add(candidate.lists[k],item);
    });
  });
  if(added&&writeState(candidate,false)){today=mid(new Date());sel=today}
  render();
}
/* User-maintained dropdown lists. Presets are protected; record history stays intact. */
var lookupFeedback={},lookupOpen='',lookupMerge=null;
function lookupKinds(){return ['Habits','To-do','Events','Groceries','Notes'].concat(noteLookupKinds())}
function lookupConfig(kind){
  if(kind==='Habits')return {presets:['Health','Fitness','Home','Personal','Pets','Work'],values:HS.cats,refs:HS.habits.map(function(h){return [h,'cat']}),key:'cats',label:'categories',max:80};
  if(kind==='To-do')return {presets:todoDefaultCategories(),values:HS.taskCategories||[],refs:HS.lists['To-do'].map(function(x){return [x,'taskCategory']}),key:'taskCategories',label:'categories',max:80};
  if(kind==='Events'){
    var refs=[];
    HS.lists.Events.forEach(function(x){
      if(!x.eventOptions)return;refs.push([x.eventOptions,'category']);
      Object.values(x.eventOptions.exceptions||{}).forEach(function(v){if(v.eventOptions)refs.push([v.eventOptions,'category'])})
    });
    return {presets:EVENT_CATEGORIES,values:HS.eventCustomCategories||[],refs:refs,key:'eventCustomCategories',label:'categories',max:80,omit:true};
  }
  if(kind==='Groceries')return {presets:PURCHASE_TYPES,values:HS.purchaseCustomTypes||[],refs:HS.lists.Groceries.map(function(x){return [x,'purchaseType']}),key:'purchaseCustomTypes',label:'types',max:60};
  return noteLookupConfig(kind)
}
function lookupName(c){return todoCleanCategory(c)}
function lookupKey(c){return todoCategoryKey(c)}
function lookupChoices(kind){
  var cfg=lookupConfig(kind);if(!cfg)return [];
  var seen=new Set(),choices=[];
  cfg.presets.concat(cfg.values,kind==='Habits'||kind==='To-do'||cfg.includeRefs?cfg.refs.map(function(r){return r[0][r[1]]||''}):[]).forEach(function(c){
    c=lookupName(c);var key=lookupKey(c);
    if(c&&!seen.has(key)){seen.add(key);choices.push(c)}
  });
  return choices
}
function lookupCustom(kind){
  var cfg=lookupConfig(kind),presetKeys=new Set(cfg.presets.map(lookupKey));
  return lookupChoices(kind).filter(function(c){return !presetKeys.has(lookupKey(c))})
}
function lookupCanonical(kind,c){var key=lookupKey(c);return lookupChoices(kind).find(function(x){return lookupKey(x)===key})||''}
function lookupRefMatches(r,key){var v=r[0][r[1]];return Array.isArray(v)?v.some(function(x){return lookupKey(x)===key}):lookupKey(v)===key}
function lookupWrite(kind,action,old,value){
  var cfg=lookupConfig(kind);if(!cfg||hbad)return 'Changes are unavailable in recovery mode.';
  var existing=lookupChoices(kind),presetKeys=new Set(cfg.presets.map(lookupKey)),key=lookupKey(old),custom=lookupCustom(kind);
  if(action!=='add'&&(!key||presetKeys.has(key)||!custom.some(function(x){return lookupKey(x)===key})))return 'Built-in choices cannot be changed.';
  value=lookupName(value);
  if(action!=='remove'&&(!value||value.length>cfg.max||/[\x00-\x1f\x7f]/.test(value)||(kind==='Events'&&lookupKey(value)==='uncategorised')))return 'Enter a valid name, up to '+cfg.max+' characters.';
  var duplicate=action==='remove'?null:existing.find(function(c){return lookupKey(c)===lookupKey(value)&&(action==='add'||lookupKey(c)!==key)});
  if(action==='add'&&duplicate)return 'That choice already exists. Choose it from the list.';
  if(action==='merge'){if(!duplicate)return 'Choose another existing choice to merge into.';action='rename'}
  if(action==='rename'&&duplicate)value=duplicate;
  if(!['add','rename','remove'].includes(action))return 'Unknown change.';
  // Only write the actual list, preserving unrelated legacy choices and all records.
  var next=cfg.values.filter(function(c){return action==='add'||lookupKey(c)!==key});
  if(action!=='remove'&&!duplicate)next.push(value);
  if(kind==='To-do'&&!validTodoCategories(next))return 'The category list is full or contains invalid names.';
  if(kind==='Events'&&!validEventCategories(next))return 'The category list is full or contains invalid names.';
  if(kind==='Groceries'&&!validPurchaseTypes(next))return 'The purchase type list is full or contains invalid names.';
  if(kind==='Notes'&&!noteOptionsValid(next,noteDefaultCategories()))return 'Choose a unique category name.';
  if(cfg.validate&&!cfg.validate(next))return 'Choose a unique valid choice name.';
  if(action!=='add'){
    cfg.refs.forEach(function(r){
      if(!lookupRefMatches(r,key))return;
      if(Array.isArray(r[0][r[1]])){
        r[0][r[1]]=Array.from(new Set(r[0][r[1]].map(function(v){return lookupKey(v)===key?(action==='remove'?'':value):v}).filter(Boolean)));
      }else if(action==='remove'&&cfg.omit)delete r[0][r[1]];else r[0][r[1]]=action==='remove'?'':value
    });
  }
  if(cfg.write)cfg.write(next);else HS[cfg.key]=next;
  if(!hsave())return storageIssue;
  if(kind==='Habits'&&lookupKey(hf.c)===key&&action!=='add')hf.c=action==='remove'?'':value;
  if(kind==='To-do'&&todoFilter===todoCategoryChoice(old)&&action!=='add')todoFilter=action==='remove'?'':todoCategoryChoice(value);
  if(kind==='Events'&&lookupKey(eventCategory)===key&&action!=='add')eventCategory=action==='remove'?'':value;
  if(kind==='Groceries'&&lookupKey(purchaseFilter)===key&&action!=='add')purchaseFilter=action==='remove'?'':value;
  return ''
}
function lookupManager(kind){
  var cfg=lookupConfig(kind);if(!cfg)return '';
  var custom=lookupCustom(kind),attr=' data-lookup-kind="'+esc(kind)+'"';
  function button(action,c,label,aria){
    return '<button type="button" data-lookup-action="'+action+'"'+attr+' data-choice="'+esc(c)+'" aria-label="'+esc(aria||label+' '+c)+'">'+label+'</button>'
  }
  return '<details class="lookup-manager"'+(lookupOpen===kind?' open':'')+'><summary>'+esc(cfg.title||sectionTitle(kind)+' · '+cfg.label)+' <span class="lookup-count">'+custom.length+' custom</span></summary>'+
    '<p class="hp">'+(cfg.presets.length?'Built-in choices (fixed): '+cfg.presets.map(esc).join(' · '):'All choices in this list are custom.')+'</p>'+
    '<div class="lookup-add"><input aria-label="New '+(cfg.label==='types'?'type':cfg.label==='choices'?'choice':'category')+'" placeholder="New '+(cfg.label==='types'?'type':cfg.label==='choices'?'choice':'category')+'" maxlength="'+cfg.max+'"><button type="button" data-lookup-action="add"'+attr+'>Add</button></div>'+
    (custom.length?custom.map(function(c){
      var panel=lookupMerge&&lookupMerge.kind===kind&&lookupMerge.choice===c?
        '<div class="lookup-merge"><label>Merge into<select aria-label="Merge '+esc(c)+' into"><option value="">Choose existing entry</option>'+lookupChoices(kind).filter(function(x){return lookupKey(x)!==lookupKey(c)}).map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join('')+'</select></label><div class="lookup-actions">'+button('merge-cancel',c,'Cancel','Cancel merge')+button('merge-confirm',c,'Merge entries','Confirm merge '+c)+'</div></div>':'';
      return '<div class="lookup-row"><span>'+esc(c)+'</span><div class="lookup-actions">'+button('rename',c,'Rename')+button('merge',c,'Merge')+button('remove',c,'Delete')+'</div>'+panel+'</div>'
    }).join(''):'<p class="hp">No custom choices yet.</p>')+
    '<p class="hp" role="status">'+esc(lookupFeedback[kind]||'')+'</p></details>'
}
function lookupSettings(){
  return '<div class="wc lookup-settings"><button class="settings-action" type="button" data-go="Custom lists">Edit custom lists ›</button></div>'
}
function lookupPage(){
  if(privacyHidden)return '<div class="sv settings-page">'+sectionHeader('Custom lists','Reveal on Home to manage personal choices.')+'<button class="bk" data-go="Settings">‹ Back</button></div>';
  return '<div class="sv settings-page lookup-page">'+sectionHeader('Custom lists','Manage dropdown choices throughout Praxis.')+
    '<button class="bk lookup-back" type="button" data-go="Settings">‹ Back</button><div class="wc lookup-settings"><p class="hp">Built-in choices are protected. Rename, merge or delete your own choices without deleting any records.</p>'+lookupKinds().map(lookupManager).join('')+'</div></div>'
}
document.addEventListener?.('click',function(e){
  var b=e.target.closest?.('[data-lookup-action]');if(!b||privacyHidden||listEditorOpen||view!=='Custom lists')return;
  var kind=b.dataset.lookupKind,action=b.dataset.lookupAction,old=b.dataset.choice||'',cfg=lookupConfig(kind),value='';
  if(!cfg)return;
  lookupOpen=kind;
  if(action==='merge'){
    if(!lookupCustom(kind).includes(old))return;
    lookupFeedback[kind]='';lookupMerge={kind:kind,choice:old};render();return
  }else if(action==='merge-cancel'){lookupMerge=null;render();return}
  else if(action==='merge-confirm'){
    var field=b.closest('.lookup-merge').querySelector('select');value=field.value;
    if(!value||lookupKey(value)===lookupKey(old)||!lookupCanonical(kind,value)){lookupFeedback[kind]='Choose another existing entry.';render();return}
    if(!confirm('Merge "'+old+'" into "'+value+'"? All linked fields will change to the selected entry. No records will be deleted.'))return;
    action='merge'
  }else if(action==='add')value=b.closest('.lookup-manager').querySelector('.lookup-add input').value;
  else if(action==='rename'){value=prompt('Rename '+old,old);if(value===null)return;var merge=lookupCanonical(kind,value);if(merge&&lookupKey(merge)!==lookupKey(old)&&!confirm('Merge '+old+' into '+merge+'? All linked values will change to '+merge+'.'))return}
  else if(action==='remove'){
    var used=cfg.refs.filter(function(r){return lookupRefMatches(r,lookupKey(old))}).length;
    if(!confirm('Delete "'+old+'"? '+(used?'This clears the value in '+used+' linked '+(used===1?'entry':'entries')+'. ':'')+'No records will be deleted.'))return;
  }else return;
  lookupFeedback[kind]=lookupWrite(kind,action,old,value)||({add:'Choice added.',rename:'Choice renamed.',remove:'Choice deleted.',merge:'Choices merged.'})[action];
  lookupMerge=null;render()
});
function validEventCategories(xs){
  if(xs===undefined)return true;
  if(!Array.isArray(xs)||xs.length>200)return false;
  var seen=new Set(EVENT_CATEGORIES.map(lookupKey).concat('uncategorised'));
  return xs.every(function(c){
    if(typeof c!=='string'||!c||c.length>80||lookupName(c)!==c||seen.has(lookupKey(c)))return false;
    seen.add(lookupKey(c));return true
  })
}
function eventCategories(){return EVENT_CATEGORIES.concat(HS.eventCustomCategories||[])}
function settingsAct(a){
  if(demoMode)return;
  if(a==='privacy-demo'){switchDemo(true);return}
  if(a==='privacy-standard'||a==='privacy-private'){
    var next=a==='privacy-private';
    try{localStorage.setItem(privacyKey,next?'private':'standard');privateLaunch=next;privacyHidden=next;medHidden=true;privacyMessage=''}
    catch(ignore){privacyMessage='Couldn’t save the launch view on this device.'}
    render();document.querySelector('[data-a="'+a+'"]')?.focus({preventScroll:true});return
  }
  if(privacyHidden)return;
  if(a==='export')exportBackup();else if(a==='confirm-copy')confirmBackupCopy();else if(a==='prior-backup')recoveryDownload(true);else if(a==='raw-recovery')recoveryDownload(false);}

var homeListWasScrollable=new WeakMap();
function refreshHomeOverflow(){
  document.querySelectorAll('.fit .list, .fit .home-tail').forEach(function(l){
    var over=l.scrollHeight>l.clientHeight+2;
    // WebKit may snap to a lower row when a previously unscrollable list becomes scrollable.
    if(over&&homeListWasScrollable.get(l)===false)l.scrollTop=0;
    homeListWasScrollable.set(l,over);
    upd(l);
  });
}
// The wide view rearranges existing controls; it never replaces drafts or touches saved data.
var wideScreen=typeof window.matchMedia==='function'?window.matchMedia('(min-width: 1000px)'):null;
var touchTablet=typeof navigator!=='undefined'&&(/iPad/.test(navigator.userAgent||'')||
  (/Mac/.test(navigator.platform||navigator.userAgent||'')&&navigator.maxTouchPoints>1));
var undoWideLayout=null;
function fitWideScreen(){
  var app=document.getElementById('app');
  if(!wideScreen||!app||typeof document.createComment!=='function')return;
  if(touchTablet||!wideScreen.matches){
    if(undoWideLayout){undoWideLayout();undoWideLayout=null}
    return;
  }
  if(undoWideLayout||view==='Custom lists'||view==='Notes')return;
  var saved=[],made=[],focus=document.activeElement;
  function node(tag,cls,label){
    var el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;made.push(el);return el;
  }
  function move(el,dest){
    if(!el)return;
    var spot=document.createComment('compact layout position');
    el.before(spot);saved.push([el,spot]);dest.append(el);
  }
  function split(parent,first,second,anchor){
    var el=node('div','desktop-split');
    if(anchor)parent.insertBefore(el,anchor);else parent.append(el);
    el.append(first,second);
  }
  if(view==='home'){
    var hdr=app.querySelector('.hdr');
    var title=node('h2','desktop-overview','Daily overview');
    var rail=node('aside','desktop-sidebar'),dashboard=node('div','desktop-dashboard');
    var calendar=node('div','desktop-rail-card'),progressPanel=node('div','desktop-rail-card');
    var line=node('div','desktop-progress-line'),tails=node('div','desktop-tails');
    var cols=node('div','desktop-columns');app.append(title,cols);
    cols.append(rail,dashboard);rail.append(calendar,progressPanel);
    move(app.querySelector('.dp'),calendar);
    progressPanel.append(node('p','desktop-eyebrow','Daily progress'),line,node('p','desktop-quiet','Look back. Choose what comes next.'));
    line.append(node('strong','','Becoming'));move(hdr.querySelector('.cap'),line);
    move(app.querySelector('.grid'),dashboard);
    dashboard.append(tails);move(app.querySelector('.groceries-card'),tails);move(app.querySelector('.notes-card'),tails);
  }else if(view==='wiz'){
    // The first step is a CSS grid; split the existing inputs or summary of the other steps.
    if(wst>1){
      var wiz=app.querySelector('.wp'),cards=Array.from(wiz.querySelectorAll(':scope > .wc'));
      var first=node('div','desktop-editor'),second=node('div','desktop-editor');
      split(wiz,first,second,cards[0]);
      if(wst===2){
        var timing=node('div','wc');second.append(timing);
        var fields=Array.from(cards[0].children),duration=fields.findIndex(function(el){return el.matches('h3')&&el.nextElementSibling&&el.nextElementSibling.classList.contains('duration-fields')});
        if(duration>=0)fields.slice(duration).forEach(function(el){move(el,timing)});
      }else move(cards[1],second);
      move(cards[0],first);
    }
  }else if(!listEditorOpen){
    var root=app.querySelector(':scope > .sv')||app,head=root.querySelector(':scope > .section-header');
    if(!head)return;
    var list=node('div',view==='Habits'||LK.indexOf(view)>=0?'desktop-list':'desktop-editor');
    var edit=node('div','desktop-editor');
    var date=root.querySelector(':scope > .dp');
    split(root,list,edit);
    if(date)move(date,edit);
    if(view==='Habits'){
      move(root.querySelector('#hl'),list);
      ['.sr','.fp','[data-a="new"]'].forEach(function(sel){move(root.querySelector(':scope > '+sel),edit)});
    }else if(view==='Settings'||view==='Becoming'){
      var panels=Array.from(root.querySelectorAll(':scope > .wc'));
      panels.forEach(function(el,i){move(el,i===0?list:edit)});
    }else{
      var labels={'To-do':'Tasks',Events:'Schedule',Medicine:'Medicine list',Groceries:'Shopping list',Notes:'Saved notes'};
      list.append(node('h2','desktop-list-title',labels[view]||view));
      root.querySelectorAll(':scope > .list-groups').forEach(function(el){move(el,list)});
      move(root.querySelector(':scope > [data-a="gnew"]'),date?edit:list);
      if(!date)edit.parentElement.classList.add('desktop-list-only');
    }
  }
  app.classList.add('wide-view');
  if(focus&&app.contains(focus)&&document.activeElement!==focus)focus.focus({preventScroll:true});
  undoWideLayout=function(){
    var active=document.activeElement;
    saved.forEach(function(pair){pair[1].replaceWith(pair[0])});
    made.forEach(function(el){el.remove()});
    app.classList.remove('wide-view');
    if(active&&app.contains(active)&&document.activeElement!==active)active.focus({preventScroll:true});
  };
}
if(wideScreen){
  function onWideChange(){fitWideScreen();if(view==='home')refreshHomeOverflow()}
  if(typeof wideScreen.addEventListener==='function')wideScreen.addEventListener('change',onWideChange);
  else if(typeof wideScreen.addListener==='function')wideScreen.addListener(onWideChange);
}
/* Single-choice controls dismiss on selection; time values can be cleared explicitly on iOS. */
function updateTimeClear(t){
  if(!t||t.tagName!=='INPUT'||t.type!=='time'||!t.id)return;
  var b=t.nextElementSibling;if(b?.dataset.timeClear!==t.id)return;
  b.hidden=t.disabled||!t.value;b.disabled=t.disabled||!t.value
}
function installTimeClearControls(root){
  if(typeof document.createElement!=='function'||typeof root.querySelectorAll!=='function')return;
  root.querySelectorAll('input[type="time"][id]').forEach(function(t){
    if(t.nextElementSibling?.dataset.timeClear!==t.id){
      var b=document.createElement('button');b.type='button';b.className='time-clear';b.dataset.timeClear=t.id;b.textContent='Clear time';
      var label=t.getAttribute('aria-label')||t.labels?.[0]?.textContent||'time';b.setAttribute('aria-label','Clear '+label);
      t.insertAdjacentElement('afterend',b)
    }
    updateTimeClear(t)
  })
}
function render(){
  undoWideLayout=null;
  if(!privacyHidden&&(view==='Events'||view==='home')&&!listEditorOpen)eventViewStamp=eventClockStamp();
  var a=document.getElementById('app'),stepOneScroll=a.querySelector?.('.w1-content')?.scrollTop||0;a.className=view==='home'?'fit':'';a.innerHTML=view==='home'?home():view==='Habits'?hv():view==='Becoming'?reviewScreen():view==='wiz'?wz():LK.indexOf(view)>-1?(listEditorOpen?listEditor(view):view==='Medicine'&&medScreen==='history'?medHistoryScreen():view==='Medicine'&&medScreen==='log'&&medLogDraft?medLogScreen():gv(view)):placeholder(view);
  if(stepOneScroll){var stepOne=a.querySelector?.('.w1-content');if(stepOne)stepOne.scrollTop=stepOneScroll}
  var notice=backupNotice();if(notice)a.insertAdjacentHTML('afterbegin',notice);
  installTimeClearControls(a);
  fitWideScreen();
  if(view==='home')refreshHomeOverflow();
  else document.querySelectorAll('.list, .home-tail').forEach(upd);
  document.title=view==='home'?'Praxis':'Praxis · '+(listEditorOpen?listEditorTitle(view):sectionTitle(view))}
function renderAtTop(){
  var currentView=view,currentStep=wst,active=document.activeElement;
  if(active&&typeof active.blur==='function')active.blur();
  render();window.scrollTo(0,0);
  if(typeof window.requestAnimationFrame==='function')window.requestAnimationFrame(function(){
    if(view===currentView&&wst===currentStep&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement&&document.activeElement.tagName||''))window.scrollTo(0,0)
  });
}
function upd(l){var b=l.parentNode.querySelector('.ar');if(!b)return;var over=l.scrollHeight>l.clientHeight+2;b.style.visibility=over?'visible':'hidden';b.classList.toggle('up',l.scrollTop+l.clientHeight>=l.scrollHeight-2)}
// Recheck overflow after responsive layout changes, without re-rendering or losing list position.
var homeResizeFrame=0;
if(typeof window.addEventListener==='function')window.addEventListener('resize',function(){
  if(view!=='home'||homeResizeFrame)return;
  homeResizeFrame=window.requestAnimationFrame(function(){
    homeResizeFrame=0;
    if(view==='home')refreshHomeOverflow();
  });
});
document.addEventListener('scroll',function(e){if(e.target.classList&&(e.target.classList.contains('list')||e.target.classList.contains('home-tail')))upd(e.target)},true);
document.addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t){var c=e.target.closest('.card');if(c){var h=c.querySelector('[data-go]');if(h){editListId=null;listEditorOpen=false;view=h.dataset.go;medScreen='today';medLogDraft=null;render();window.scrollTo(0,0)}}return}
  var d=t.dataset;
  if(d.demoExit!==undefined&&demoMode){switchDemo(false);return}
  if(d.privacyEye!==undefined&&view==='home'&&!demoMode){togglePrivacy();return}
  if(privacyHidden&&d.go&&d.go!=='Home'&&d.go!=='Settings')return;
  if(d.go){if(view==='Notes'||d.go==='Notes')noteResetView();if(view==='Custom lists'||d.go==='Custom lists'){lookupMerge=null;lookupOpen=''}if(view==='Becoming'&&!leaveReview())return;if(d.go==='Becoming'){reviewMessage='';reviewOffset=0}editListId=null;listEditorOpen=false;view=d.go==='Home'?'home':d.go;medScreen='today';medLogDraft=null;render();window.scrollTo(0,0)}
  else if(d.step){sel=addD(sel,+d.step);render()}
  else if(d.day!==undefined){sel=addD(addD(sel,-((sel.getDay()+6)%7)),+d.day);render()}
  else if(d.today){today=mid(new Date());sel=today;render()}
  else if(d.pick){var p=document.getElementById('dpick');try{p.showPicker()}catch(x){p.focus();p.click()}}
  else if(d.med&&!privacyHidden){medHidden=d.med==='hide';render()}
  else if(d.sc){var l=document.getElementById('l-'+d.sc);if(l){var end=l.scrollTop+l.clientHeight>=l.scrollHeight-2;l.scrollTo({top:end?0:l.scrollTop+(l.closest(".fit .grid")?l.clientHeight:112),behavior:'smooth'})}}
});
document.addEventListener('change',function(e){if(e.target.id==='dpick'&&e.target.value){var p=e.target.value.split('-');sel=new Date(+p[0],+p[1]-1,+p[2]);render()}});
/* ===== Habits + basic sections ===== */
// Compatibility identifiers: keep existing device records and backup files readable.
var BACKUP_APP='Daywell';
var SK='daywell_v4',PK=SK+'_pre_restore',BK=SK+'_backup_copy',LK=['To-do','Events','Medicine','Groceries','Notes'],editListId=null,listEditorOpen=false;
var HS=freshStore(),hbad=false,hq='',hf={c:'',t:'',s:'active'},hfo=false,dr=null,wst=1,editId=null,hdet=null,wmsg='',dar=null;
var committedRaw=null,committedState=JSON.stringify(HS),storageIssue='',pendingBackup='',recoveryRaw=null,recoveryKey=SK;
function failWrite(message){
  HS=JSON.parse(committedState);storageIssue=message;wmsg=message;return false
}
function writeState(candidate,allowRecovery){
  if(demoMode){if(allowRecovery)return false;validState(candidate);HS=candidate;return true}
  if(hbad&&!allowRecovery)return failWrite('Praxis is in recovery mode. Restore a valid backup before making edits.');
  try{
    validState(candidate);
    var next=JSON.stringify(candidate),before=localStorage.getItem(SK);
    if(before!==committedRaw)return failWrite('Praxis data changed in another window. Reopen the app before editing.');
    if(allowRecovery&&before!==null){
      // If the snapshot cannot fit, do not replace the primary record.
      var previous=localStorage.getItem(PK),snapshot=JSON.stringify({raw:before,createdAt:new Date().toISOString()});
      localStorage.setItem(PK,snapshot);
      try{localStorage.setItem(SK,next)}catch(e){
        try{if(previous===null)localStorage.removeItem(PK);else localStorage.setItem(PK,previous)}catch(ignore){}
        throw e
      }
    }else localStorage.setItem(SK,next);
    committedRaw=next;committedState=next;HS=candidate;hbad=false;storageIssue='';wmsg='';recoveryRaw=null;recoveryKey=SK;noteBackupSince();return true
  }catch(e){return failWrite('Nothing was saved. Check available browser storage or export a backup first.')}
}
function hsave(){return writeState(HS,false)}
function loadPraxis(){
  try{
    committedRaw=localStorage.getItem(SK);
    if(committedRaw!==null){
      recoveryRaw=committedRaw;HS=validState(JSON.parse(committedRaw));committedState=committedRaw;recoveryRaw=null;return
    }
    // Prefer the newest existing schema. Do not silently downgrade or overwrite legacy keys.
    var legacy=localStorage.getItem('daywell_v3'),version=3;
    if(legacy===null){legacy=localStorage.getItem('daywell_v2');version=2}
    if(legacy!==null){
      recoveryRaw=legacy;recoveryKey='daywell_v'+version;
      var converted=validState(migrateLegacy(JSON.parse(legacy),version));
      if(!writeState(converted,false))hbad=true;else recoveryRaw=null
    }
  }catch(e){hbad=true;storageIssue='Existing Praxis data could not be read. Preserve it in Settings before restoring a backup.'}
}
var REVIEW_FIELDS=['worked','blocked','change','focus','action'];
/* Calendar reminders: export separate recurring copies, never claim a native sync.
   Track the exact handoffs locally so an edit or deletion can reopen old UIDs. */
var CAL_ALERTS=[['','No reminder set'],['At the time','At the time'],['10 minutes before','10 minutes before'],['1 hour before','1 hour before'],['The day before','The day before']];
var CAL_TRIGGERS={'At the time':'PT0S','10 minutes before':'-PT10M','1 hour before':'-PT1H','The day before':'-P1D'};
var CAL_DAY=['SU','MO','TU','WE','TH','FR','SA'];
var EVENT_CATEGORIES=['Personal','Work','Medical','Family','Social','Other'];
var EVENT_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var EVENT_ORDINALS=[[1,'First'],[2,'Second'],[3,'Third'],[4,'Fourth'],[-1,'Last']];
var MED_DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
var MED_TIMES={any:'No fixed time',morning:'Morning',noon:'Noon',afternoon:'Afternoon',evening:'Evening',night:'Night',exact:'Specific time'};
if(!demoMode){
  loadPraxis();
  try{var previousExport=localStorage.getItem(BK+'-pending');if(previousExport&&Number.isFinite(Date.parse(previousExport)))pendingBackup=previousExport}catch(ignore){}
  noteBackupSince();
}
function validObject(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function safeId(x){
  return typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x)&&!(x in Object.prototype)
}
function validDay(x){
  if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;
  var d=new Date(x+'T12:00:00Z');
  return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===x
}
function validReminderFields(x,habit){
  if(x.calendarReminder!==undefined&&!calValidAlarm(x.calendarReminder))return false;
  if(x.calendarTimes!==undefined){
    if(habit){
      if(!validObject(x.calendarTimes)||!Object.keys(x.calendarTimes).every(function(k){return ['custom','morning','afternoon','evening','night'].includes(k)&&(x.calendarTimes[k]===''||calTime(x.calendarTimes[k]))}))return false
    }else if(!Array.isArray(x.calendarTimes)||x.calendarTimes.length>12||!x.calendarTimes.every(function(t){return t===''||calTime(t)}))return false
  }
  if(habit&&x.calendarDays!==undefined&&(!Array.isArray(x.calendarDays)||!x.calendarDays.every(function(d){return Number.isInteger(d)&&d>=0&&d<7})))return false;
  if(habit&&x.calendarWeekday!==undefined&&x.calendarWeekday!==null&&(!Number.isInteger(x.calendarWeekday)||x.calendarWeekday<0||x.calendarWeekday>6))return false;
  return true
}
function validState(d) {
  var hb=['daily','weekdays','weekly','monthly','interval'],slots=['morning','afternoon','evening','night'];
  function optionalText(o,k){return o[k]===undefined||typeof o[k]==='string'}
  function optionalDay(o,k){return o[k]===undefined||o[k]===''||validDay(o[k])}
  function optionalTime(o,k){return o[k]===undefined||o[k]===''||(typeof o[k]==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/.test(o[k]))}
  function uniqueIds(records,valid){var ids=new Set();return records.every(function(x){
    if(!validObject(x)||!safeId(x.id)||ids.has(x.id)||typeof x.name!=='string'||!valid(x))return false;
    ids.add(x.id);return true
  })}
  function integer(x,a,b){return Number.isInteger(x)&&x>=a&&x<=b}
  function days(xs){return Array.isArray(xs)&&xs.every(function(x){return integer(x,0,6)})}
  if(!validObject(d)||d.v!==1||!Array.isArray(d.habits)||!Array.isArray(d.cats)||!d.cats.every(function(x){return typeof x==='string'})||!validObject(d.log)||!validObject(d.lists))throw Error('Backup does not contain a complete Praxis data structure.');
  if(!validEventCategories(d.eventCustomCategories))throw Error('Backup contains invalid event categories.');
  var allowedEventCategories=EVENT_CATEGORIES.concat(d.eventCustomCategories||[]);
  var ok=uniqueIds(d.habits,function(x){
    return validReminderFields(x,true)&&hb.includes(x.type)&&['active','paused','archived'].includes(x.status)&&optionalText(x,'cat')&&optionalText(x,'reminder')&&['start','end','iDate'].every(function(k){return optionalDay(x,k)})&&optionalTime(x,'time')&&days(x.days)&&days(x.iDays)&&Array.isArray(x.slots)&&x.slots.every(function(k){return slots.includes(k)})&&integer(x.target,1,7)&&integer(x.every,1,Number.MAX_SAFE_INTEGER)&&['days','weeks','months'].includes(x.unit)&&['','date','week'].includes(x.mMode)&&integer(x.mDate,0,31)&&integer(x.mWeek,0,5)&&(x.mWd===null||integer(x.mWd,0,6))&&typeof x.restrict==='boolean'
  })&&LK.every(function(k){
    return Object.prototype.hasOwnProperty.call(d.lists,k)&&Array.isArray(d.lists[k])&&uniqueIds(d.lists[k],function(x){
      return optionalDay(x,'date')&&optionalTime(x,'time')&&['body','quantity','dose','frequency','status'].every(function(f){return optionalText(x,f)})&&(x.done===undefined||typeof x.done==='boolean')&&(k!=='Medicine'||(validReminderFields(x,false)&&validMedRecord(x)))&&(k!=='Events'||(validEventOptions(x,allowedEventCategories)&&(x.calendarKnown===undefined||typeof x.calendarKnown==='boolean')))&&(k!=='Groceries'||validPurchaseRecord(x))&&(k!=='To-do'||validTodoRecord(x))&&(k!=='Notes'||validNoteRecord(x))
    })
  })&&Object.keys(d.log).every(function(id){
    return safeId(id)&&validObject(d.log[id])&&Object.keys(d.log[id]).every(function(day){
      var xs=d.log[id][day];
      return validDay(day)&&Array.isArray(xs)&&xs.every(function(x){return ['skip','x','done'].includes(x)||slots.includes(x)})
    })
  });
  if(!ok||!validPurchaseTypes(d.purchaseCustomTypes)||!validTodoCategories(d.taskCategories)||!noteOptionsValid(d.noteCategories,noteDefaultCategories())||!validCalendarLinks(d.calendarLinks)||(d.reviews!==undefined&&!validReviews(d.reviews)))throw Error('Backup contains invalid Praxis records. Existing data was not replaced.');
  return d
}
function prepareBackup(p){
  if(!validObject(p)||p.app!==BACKUP_APP||!validObject(p.data))throw Error('Not a Praxis backup.');
  if(p.schemaVersion===4)return validState(p.data);
  if(p.schemaVersion===3||p.schemaVersion===2)return validState(migrateLegacy(p.data,p.schemaVersion));
  throw Error('Unsupported Praxis backup version.')
}
function freshStore(){
  var lists={};
  LK.forEach(function(k){lists[k]=[]});
  return {v:1,cats:['Health','Fitness','Home','Personal','Pets','Work'],habits:[],log:{},lists:lists}
}
function migrateLegacy(old,version){
  var names={todos:'To-do',events:'Events',medicines:'Medicine',groceries:'Groceries',notes:'Notes'};
  if(!validObject(old)||!Array.isArray(old.habits)||!Object.keys(names).every(function(k){return Array.isArray(old[k])}))throw Error('Legacy backup is missing a record section.');
  if(old.categories!==undefined&&!Array.isArray(old.categories))throw Error('Legacy categories are invalid.');
  var out=freshStore(),ord={First:1,Second:2,Third:3,Fourth:4,Last:5};
  out.cats=(old.categories||[]).map(function(c){return typeof c==='string'?c:(c&&c.name)}).filter(function(c){return typeof c==='string'});
  // Retain fields with no faithful mapping, including v2 undated done flags and v3 history.
  out['legacyV'+version]=old;
  var review=[];
  var types={'Every day':'daily','Specific weekdays':'weekdays','Times per week':'weekly','Monthly':'monthly','Custom interval':'interval'};
  var slots=['Morning','Afternoon','Evening','Night'];
  old.habits.forEach(function(h){
    if(!validObject(h)||typeof h.name!=='string'||!Object.prototype.hasOwnProperty.call(types,h.schedule))throw Error('Unsupported legacy habit.');
    var t=h.time||'',type=types[h.schedule],slot=slots.includes(t)?t.toLowerCase():'';
    var interval=Number(h.interval),target=Number(h.target),n=Number(h.monthDate);
    var x={id:h.id||uid(),name:h.name,cat:h.category||'',type:type,days:(h.days||[]).map(Number),target:target||3,restrict:!!h.restrict,
      mMode:h.monthMode||'date',mDate:n||1,mWeek:ord[h.monthWeek]||Number(h.monthWeek)||1,mWd:h.monthDay==null||h.monthDay===''?null:Number(h.monthDay),
      every:interval||1,unit:String(h.unit||'Weeks').toLowerCase(),iDays:h.intervalDay==null||h.intervalDay===''?[]:[Number(h.intervalDay)],iDate:version===3&&type==='interval'&&String(h.unit).toLowerCase()==='months'&&Number.isInteger(n)&&n>=1&&n<=31?'2000-01-'+String(n).padStart(2,'0'):'',
      slots:slot?[slot]:[],time:h.specificTime||(!slot&&/^(\d{2}):(\d{2})(?::(\d{2}))?$/.test(t)?t:''),start:h.start||'',end:h.end||'',reminder:h.reminder||'',status:h.status||'active'};
    if(!safeId(x.id))throw Error('Unsupported legacy habit identifier.');
    // V2 did not record weekdays, weekly targets, or monthly/custom parameters.
    if(version===2&&type!=='daily'){x.status='paused';review.push(x.id)}
    // Only convert dated logs. V2's single Boolean cannot reliably identify a day.
    if(h.logs!==undefined&&!Array.isArray(h.logs))throw Error('Legacy habit logs are invalid.');
    var log=Object.create(null);
    (h.logs||[]).forEach(function(day){if(!validDay(day))throw Error('Legacy log date is invalid.');log[day]=['done']});
    out.log[x.id]=log;out.habits.push(x)
  });
  Object.keys(names).forEach(function(k){out.lists[names[k]]=old[k].map(function(x){
    if(!validObject(x))throw Error('Legacy list record is invalid.');
    return {...x,id:x.id||uid(),name:x.name||x.title||'',body:x.body||'',done:!!x.done}
  })});
  if(review.length)out.migrationReview=review;
  return out
}

function dk(d){var m=d.getMonth()+1,x=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(x<10?'0':'')+x}
function pd(k){return new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10))}
function mw(d){return addD(mid(d),-((d.getDay()+6)%7))}
function dim(d){return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
var WDS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WO=[1,2,3,4,5,6,0],ORD=['','First','Second','Third','Fourth','Last'],SLN={morning:'Morning',afternoon:'Afternoon',evening:'Evening',night:'Night'},SLK=['morning','afternoon','evening','night'];
var IC={morning:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v4M9 8l3-3 3 3"/>',afternoon:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',evening:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v4M9 8l3 3 3-3"/>',night:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'};
function sd(a){return WO.filter(function(x){return a.indexOf(x)>-1}).map(function(x){return WDS[x]})}
/* --- schedule engine --- */
function lg(h,d){return (HS.log[h.id]||{})[dk(d)]||[]}
function weekEligible(h,d){return d<=today&&sched(h,d)}
function wkc(h,d){var m=mw(d),n=0;for(var i=0;i<7;i++){var day=addD(m,i),l=lg(h,day);if(weekEligible(h,day)&&l.length&&l[0]!=='skip')n++}return n}
function win(h,d){var n=dim(d),w=h.mWeek,a=w===5?n-6:(w-1)*7+1;return [a,w===5?n:a+6]}
function sched(h,d){
  var s=h.start?pd(h.start):null,e=h.end?pd(h.end):null;if((s&&d<s)||(e&&d>e))return false;var t=h.type;
  if(t==='daily')return true;
  if(t==='weekdays')return h.days.indexOf(d.getDay())>-1;
  if(t==='weekly')return !h.restrict||h.days.indexOf(d.getDay())>-1;
  if(t==='monthly'){if(h.mMode==='date')return d.getDate()===Math.min(h.mDate||1,dim(d));var w=win(h,d),x=d.getDate();if(x<w[0]||x>w[1])return false;return h.mWd==null||d.getDay()===h.mWd}
  if(t==='interval'){var a=s||d,n=h.every||1;
    if(h.unit==='days')return d>=a&&Math.round((d-a)/864e5)%n===0;
    if(h.unit==='weeks'){var k=Math.round((mw(d)-mw(a))/864e5)/7;if(k<0||k%n)return false;return h.iDays&&h.iDays.length?h.iDays.indexOf(d.getDay())>-1:d.getDay()===a.getDay()}
    var mm=(d.getFullYear()-a.getFullYear())*12+d.getMonth()-a.getMonth();if(mm<0||mm%n)return false;var dd=h.iDate?pd(h.iDate).getDate():a.getDate();return d.getDate()===Math.min(dd,dim(d))}
  return false}
function due(h,d){
  if(h.status!=='active')return false;
  if(h.type==='weekly'){if(!sched(h,d))return false;return wkc(h,d)<h.target||lg(h,d).length>0}
  if(h.type==='monthly'&&h.mMode==='week'&&h.mWd==null){if(!sched(h,d))return false;var w=win(h,d),any=false;for(var x=w[0];x<=w[1];x++){if(lg(h,new Date(d.getFullYear(),d.getMonth(),x)).length)any=true}return !any||lg(h,d).length>0}
  return sched(h,d)}
function st(h,d){var l=lg(h,d),sk=l[0]==='skip',w=h.type==='weekly',tg=w?h.target:(h.type==='daily'&&h.slots&&h.slots.length>1?h.slots.length:1),c=w?wkc(h,d):(sk?0:l.length);return{l:l,sk:sk,tg:tg,c:Math.min(c,tg),done:!sk&&c>=tg}}
function nxt(h,d){
  if(h.status!=='active')return null;
  var first=addD(d,1),start=h.start?pd(h.start):null,end=h.end?pd(h.end):null;
  if(start&&first<start)first=start;
  if(end&&first>end)return null;
  // Jump to the next interval window; a valid interval may be years away.
  if(h.type==='interval'&&start){
    var n=Number(h.every)||1,candidate;
    if(!Number.isSafeInteger(n)||n<1)return null;
    if(h.unit==='days'){
      var elapsed=Math.round((first-start)/864e5);
      candidate=addD(first,(n-elapsed%n)%n);
    }else if(h.unit==='weeks'){
      var monday=mw(first),weeks=Math.round((monday-mw(start))/864e5)/7;
      var nextWeek=addD(monday,((n-weeks%n)%n)*7);
      var days=h.iDays&&h.iDays.length?h.iDays:[start.getDay()];
      for(var block=0;block<2;block++){
        for(var i=0;i<7;i++){var x=addD(nextWeek,i);if(x>=first&&days.indexOf(x.getDay())>=0){candidate=x;break}}
        if(candidate)break;
        nextWeek=addD(nextWeek,n*7);
      }
    }else{
      var month=(first.getFullYear()-start.getFullYear())*12+first.getMonth()-start.getMonth();
      var skip=(n-month%n)%n;
      var date=h.iDate?pd(h.iDate).getDate():start.getDate();
      function onMonth(offset){
        var anchor=new Date(first.getFullYear(),first.getMonth()+offset,1);
        return new Date(anchor.getFullYear(),anchor.getMonth(),Math.min(date,dim(anchor)));
      }
      candidate=onMonth(skip);
      if(candidate<first)candidate=onMonth(skip+n);
    }
    return candidate&&candidate>=first&&(!end||candidate<=end)&&due(h,candidate)?candidate:null;
  }
  for(var j=0;j<400;j++){var day=addD(first,j);if(end&&day>end)break;if(due(h,day))return day}return null}
function nxtTxt(h,x){if(!x)return '';if(h.type==='monthly'&&h.mMode==='week'&&h.mWd==null){var w=win(h,x);return 'Next: '+w[0]+'–'+w[1]+' '+x.toLocaleDateString('en-GB',{month:'short'})}return 'Next: '+x.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function ord(h){var t=h.type;
  if(t==='daily')return 'Daily'+(h.slots&&h.slots.length===1?' · '+SLN[h.slots[0]]:h.time?' · '+h.time:'');
  if(t==='weekdays')return sd(h.days).join(' · ');
  if(t==='weekly')return h.restrict?sd(h.days).join(' · '):'Any days';
  if(t==='monthly')return h.mMode==='date'?'Monthly · Day '+h.mDate:'Monthly · '+ORD[h.mWeek]+(h.mWd!=null?' '+WDS[h.mWd]:' week');
  return 'Every '+h.every+' '+h.unit}
/* --- landing --- */
function match(h){var q=hq.toLowerCase();return(!q||h.name.toLowerCase().indexOf(q)>-1)&&(!hf.c||lookupKey(h.cat)===lookupKey(hf.c))&&(!hf.t||h.type===hf.t)&&h.status===hf.s}
function exb(h){if(hdet!==h.id)return '';var a=h.status==='active';return '<div class="ex"><button data-a="edit" data-i="'+esc(h.id)+'">Edit</button>'+(a&&due(h,sel)&&!st(h,sel).done&&!st(h,sel).sk?'<button data-a="skip" data-i="'+esc(h.id)+'">Skip today</button>':'')+(a?'<button data-a="pause" data-i="'+esc(h.id)+'">Pause</button>':'<button data-a="resume" data-i="'+esc(h.id)+'">Resume</button>')+(h.status!=='archived'?'<button data-a="arch" data-i="'+esc(h.id)+'">Archive</button>':'')+calItemControl('Habits',h.id)+'<button class="dg" data-a="hdel" data-i="'+esc(h.id)+'">'+(dar===h.id?'Confirm delete':'Delete')+'</button></div>'}
function chev(h){return '<button class="hv" data-a="exp" data-i="'+esc(h.id)+'" aria-label="Details">'+(hdet===h.id?'⌃':'⌄')+'</button>'}
function wrow(h){var m=mw(sel),r='<div class="wr" role="group" aria-label="Days this week">';for(var i=0;i<7;i++){var d=addD(m,i),l=lg(h,d),on=l.length&&l[0]!=='skip',off=!weekEligible(h,d);r+='<button class="wd'+(on?' on':'')+(same(d,sel)?' cur':'')+'" data-a="wday" data-i="'+esc(h.id)+'" data-s="'+dk(d)+'"'+(off?' disabled':'')+' aria-pressed="'+(!!on)+'" aria-label="'+d.toDateString()+(on?', done. Tap to undo':'. Tap to mark done')+'"><span>'+'MTWTFSS'.charAt(i)+'</span><i></i></button>'}return r+'</div>'}
function hc(h){
  var s=st(h,sel),done=s.done||s.sk,w=h.type==='weekly',txt=s.sk?'Skipped':(w?s.c+'/'+s.tg+' this week · '+ord(h)+(s.l.length?' · Logged':''):(s.tg>1?s.c+'/'+s.tg+' today · Daily':ord(h)));
  if(done)return '<div class="hc g"><div class="hr">'+checkedCircle()+'<button class="hm" style="border:0;background:none;text-align:left;padding:0" data-a="exp" data-i="'+esc(h.id)+'"><b>'+esc(h.name)+'</b><span>'+esc(txt)+'</span></button><button class="un" data-a="undo" data-i="'+esc(h.id)+'">Undo</button></div>'+(w?wrow(h):'')+exb(h)+'</div>';
  var reps='';if(h.type==='daily'&&h.slots&&h.slots.length>1){reps='<div class="reps">'+h.slots.map(function(k){return '<button class="rp'+(s.l.indexOf(k)>-1?' on':'')+'" data-a="slot" data-i="'+esc(h.id)+'" data-s="'+k+'"><i></i>'+SLN[k]+'</button>'}).join('')+'</div>'}
  return '<div class="hc b"><div class="hr"><button class="hk'+(w&&s.l.length&&!s.sk?' on':'')+'" data-a="tick" data-i="'+esc(h.id)+'" aria-label="Complete '+esc(h.name)+'"></button><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(txt)+'</span>'+'</div>'+chev(h)+'</div>'+(w?wrow(h):reps)+exb(h)+'</div>'}
function hlist(){
  var L=HS.habits.filter(match),out='';
  if(hf.s!=='active'){return L.length?L.map(function(h){return '<div class="hc o"><div class="hr"><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(ord(h))+' · '+esc(h.status)+'</span></div>'+chev(h)+'</div>'+exb(h)+'</div>'}).join(''):'<p class="empty">No '+hf.s+' habits.</p>'}
  var dl=L.filter(function(h){return due(h,sel)}),inc=dl.filter(function(h){var s=st(h,sel);return !s.done&&!s.sk}),com=dl.filter(function(h){var s=st(h,sel);return s.done||s.sk}),oth=L.filter(function(h){return !due(h,sel)}).map(function(h){return{h:h,next:nxt(h,sel)}}).sort(function(a,b){return (a.next?a.next.getTime():Infinity)-(b.next?b.next.getTime():Infinity)||0});
  out+='<div class="hs">'+(same(sel,today)?'Today\'s habits':'Habits for this day')+'</div>'+(inc.length?inc.map(hc).join(''):'<p class="empty">'+(dl.length?'All done.':'Nothing due.')+'</p>');
  out+='<div class="hs s">Completed</div>'+(com.length?com.map(hc).join(''):'<p class="empty">Nothing completed yet.</p>');
  if(oth.length)out+='<div class="hs">Another day</div>'+oth.map(function(entry){var h=entry.h,next=nxtTxt(h,entry.next);return '<div class="hc o"><div class="hr"><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(ord(h))+(next?' · '+esc(next):'')+'</span></div>'+chev(h)+'</div>'+exb(h)+'</div>'}).join('');
  if(!L.length)out+='<p class="empty">No habits yet. Tap Add Habit to create one.</p>';
  return out}
function dpanel(){var mon=mw(sel),wk='';for(var i=0;i<7;i++){var d=addD(mon,i);wk+='<button data-day="'+i+'" class="'+(same(d,sel)?'on':'')+'" aria-label="'+d.toDateString()+'"><span>'+'MTWTFSS'.charAt(i)+'</span><b>'+d.getDate()+'</b></button>'}
  return '<div class="dp praxis-calendar"><div class="dn"><button data-step="-1" aria-label="Previous day">‹</button><b>'+sel.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</b><button data-step="1" aria-label="Next day">›</button></div><div class="wk">'+wk+'</div><div class="lk"><button data-today="1">Today</button><button data-pick="1">Choose date</button></div><input type="date" id="dpick" value="'+dk(sel)+'" style="position:absolute;opacity:0;pointer-events:none;width:1px;height:1px" aria-label="Choose date"></div>'}
function hv(){
  var dl=HS.habits.filter(function(h){return due(h,sel)}),dn=dl.filter(function(h){var s=st(h,sel);return s.done||s.sk}).length;
  var opt=function(a,v){return a.map(function(x){return '<option value="'+esc(x[0])+'"'+(v===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')};
  var fp=hfo?'<div class="fp"><select id="fc" aria-label="Category">'+opt([['','All categories']].concat(lookupChoices('Habits').map(function(c){return [c,esc(c)]})),hf.c)+'</select><select id="ft" aria-label="Schedule type">'+opt([['','All schedules'],['daily','Every day'],['weekdays','Specific weekdays'],['weekly','Times per week'],['monthly','Monthly'],['interval','Custom interval']],hf.t)+'</select><select id="fs" aria-label="Status">'+opt([['active','Active'],['paused','Paused'],['archived','Archived']],hf.s)+'</select></div>':'';
  var progressLabel=same(sel,today)?'Today':sel.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  return sectionHeader('Habits','Build consistency, one day at a time.',sectionProgress(progressLabel,dn,dl.length))+dpanel()+
  '<div class="sr"><input id="hsq" type="search" placeholder="Search habits" aria-label="Search habits" value="'+esc(hq)+'"><button data-a="filt">Filter</button></div>'+fp+(hbad?'<p class="ms">Stored data could not be read. Changes will not be saved.</p>':'')+calPanel('Habits')+'<div id="hl">'+hlist()+'</div><button class="add" data-a="new">+ Add Habit</button>'}
/* --- actions --- */
function fh(i){return HS.habits.filter(function(h){return h.id===i})[0]}
function homeHabitChecked(h,state){return state.sk||(h.type==='weekly'?state.l.length>0:state.done)}
function setLog(h,l){var L=HS.log[h.id]=HS.log[h.id]||{},k=dk(sel);if(l&&l.length)L[k]=l;else delete L[k]}
function act(a,i,s){
  var h=fh(i),calJob=null;
  if(a==='homeTick'&&h){
    if(!due(h,sel)||(h.type==='weekly'&&!weekEligible(h,sel)))return;
    var homeState=st(h,sel);
    if(homeHabitChecked(h,homeState))setLog(h,[]);
    else if(h.type==='daily'&&h.slots&&h.slots.length>1){
      var nextSlot=h.slots.find(function(k){return homeState.l.indexOf(k)<0});
      if(nextSlot)setLog(h,homeState.l.concat([nextSlot]));
    }else setLog(h,['x']);
  }
  else if(a==='tick'&&h){var status=st(h,sel),l=status.l;if(h.type==='weekly'&&!weekEligible(h,sel))return;if(l[0]==='skip')l=[];if(h.type==='daily'&&h.slots&&h.slots.length>1){var nx=h.slots.filter(function(k){return l.indexOf(k)<0})[0];if(nx)setLog(h,l.concat([nx]))}else if(h.type==='weekly'&&l.length)setLog(h,[]);else setLog(h,['x'])}
  else if(a==='slot'&&h){var l2=st(h,sel).l.filter(function(x){return x!=='skip'}),ix=l2.indexOf(s);if(ix>-1)l2.splice(ix,1);else l2.push(s);setLog(h,l2)}
  else if(a==='undo'&&h)setLog(h,[]);
  else if(a==='wday'&&h&&h.type==='weekly'&&typeof s==='string'&&weekEligible(h,pd(s))&&same(mw(pd(s)),mw(sel))){var L=HS.log[h.id]=HS.log[h.id]||{};if((L[s]||[]).length)delete L[s];else L[s]=['x']}
  else if(a==='skip'&&h)setLog(h,['skip']);
  else if(['pause','resume','arch'].includes(a)&&h){
    var updated=Object.assign({},h,{status:a==='pause'?'paused':a==='resume'?'active':'archived'});
    try{calJob=calStage('Habits',h,updated,a==='resume'&&!!updated.reminder)}catch(e){alert(e.message);return}
    h.status=updated.status
  }
  else if(a==='exp'){hdet=hdet===i?null:i;dar=null;render();return}
  else if(a==='hdel'&&h){if(dar===i){calJob=calStage('Habits',h,null,false);HS.habits=HS.habits.filter(function(x){return x.id!==i});delete HS.log[i];dar=null;hdet=null}else{dar=i;render();return}}
  else if(a==='filt'){hfo=!hfo;render();return}
  else if(a==='new'){dr=newDraft();editId=null;wst=1;wmsg='';view='wiz';renderAtTop();return}
  else if(a==='edit'&&h){dr=JSON.parse(JSON.stringify(h));editId=h.id;wst=1;wmsg='';view='wiz';renderAtTop();return}
  else return;
  wmsg='';var saved=hsave();render();if(saved&&calJob)calAdvance(calJob)}
/* --- wizard --- */
function newDraft(){return{name:'',cat:'',type:'',days:[],target:3,restrict:false,mMode:'',mDate:0,mWeek:0,mWd:null,every:2,unit:'weeks',iDays:[],iDate:'',slots:[],time:'',start:'',end:'',reminder:'',status:'active'}}
var TC={daily:['#4f8a5e','#E5F3E8'],weekdays:['#b8793f','#FBEBDD'],weekly:['#4a64a0','#DCEBFA'],monthly:['#b45f80','#F8E6ED'],interval:['#3f8387','#DDF0F0']},SC={morning:'#e0a030',afternoon:'#e07a3a',evening:'#c4607a',night:'#5a63b8'};
var TNUM={daily:1,weekdays:2,weekly:3,monthly:4,interval:5};
var TN={daily:'Every day',weekdays:'Specific weekdays',weekly:'Times per week',monthly:'Monthly',interval:'Custom interval'};
var PH={daily:'e.g. Meditate',weekdays:"e.g. Clean Cindy's litter",weekly:'e.g. Go to the gym',monthly:"e.g. Clean Cindy's water fountain",interval:'e.g. Replace water filter'};
function chb(a,i,txt,on,extra){return '<button class="'+(on?'on':'')+'" data-a="'+a+'" data-i="'+i+'" aria-pressed="'+(on?'true':'false')+'">'+(extra||'')+txt+'</button>'}
function w1(){var h=dr,o=[['daily','1. Every day','Daily · Time: Morning, Afternoon, Evening, Night or specific time'],['weekdays','2. Specific weekdays','Select days · Preferred time'],['weekly','3. Times per week','Target 1–7 times · Any days or selected weekdays · Time'],['monthly','4. Monthly','Specific date, or First / Second / Third / Fourth / Last week · Weekday and time'],['interval','5. Custom interval','Every X days, weeks or months · Weekday, date and time']];
  return '<div class="w1-content"><div class="wc"><h3>Habit name</h3><input id="wn" placeholder="e.g. Meditate" maxlength="60" value="'+esc(h.name)+'"><div class="rh w1-category"><h3 style="margin:0">Category</h3></div><select id="wcat" aria-label="Category" style="margin-top:6px"><option value="">None</option>'+lookupChoices('Habits').map(function(c){return '<option value="'+esc(c)+'"'+(lookupKey(h.cat)===lookupKey(c)?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><div class="sr w1-category-add"><input id="nc" placeholder="Add a category" maxlength="30" aria-label="New category"><button data-a="ncat">Add</button></div></div>'+
  '<div class="wc"><h3>Frequency</h3><p class="hp">Choose how often you want to do this habit.</p>'+o.map(function(x){return '<button class="fo'+(h.type===x[0]?' on':'')+'" data-a="ftype" data-i="'+esc(x[0])+'" aria-pressed="'+(h.type===x[0])+'"><i class="rd"></i><div><b>'+x[1]+'</b>'+(x[0]==='weekdays'?'<div class="dc">'+'MTWTFSS'.split('').map(function(c){return '<i>'+c+'</i>'}).join('')+'</div>':'')+'<span>'+x[2]+'</span></div></button>'}).join('')+'</div></div>'+
  (wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="cancel">‹ Back</button><button class="pr" data-a="next">Continue →</button></div>'}
function dayChips(arr,a,names,single){return '<div class="ch">'+WO.map(function(n,ix){return chb(a,n,names?WDS[n]:'MTWTFSS'.charAt(ix),single?arr===n:arr.indexOf(n)>-1)}).join('')+'</div>'}
function w2(){var h=dr,t=h.type,b='<div class="wc"><p class="selected-schedule">Selected schedule: '+TNUM[t]+'. '+TN[t]+'</p><h3>Habit name</h3><input id="wn" placeholder="'+esc(PH[t])+'" maxlength="60" value="'+esc(h.name)+'">';
  if(t==='weekly')b+='<h3>Weekly target</h3><div class="sp"><button data-a="tm" aria-label="Fewer">−</button><b>'+h.target+'</b><span class="hp" style="margin:0">times per week</span><button data-a="tp" aria-label="More">+</button></div><h3>Which days?</h3><button class="rr'+(h.restrict?'':' on')+'" data-a="rs" data-i="0"><i></i>Any days of the week</button><button class="rr'+(h.restrict?' on':'')+'" data-a="rs" data-i="1"><i></i>Restrict to selected weekdays</button>'+(h.restrict?dayChips(h.days,'day'):'');
  if(t==='monthly'){b+='<h3>Monthly schedule</h3><p class="hp">Choose a date or a week of the month.</p><button class="rr'+(h.mMode==='date'?' on':'')+'" data-a="mm" data-i="date"><i></i>Specific date</button><button class="rr'+(h.mMode==='week'?' on':'')+'" data-a="mm" data-i="week"><i></i>A week of the month</button>';
    if(h.mMode==='date'){var op='<option value="0">Select day</option>';for(var x=1;x<=31;x++)op+='<option value="'+x+'"'+(h.mDate===x?' selected':'')+'>'+x+'</option>';b+='<h3>Day of the month</h3><select id="wmd" aria-label="Day of month">'+op+'</select><p class="hp" style="margin-top:6px">In shorter months it falls on the last day.</p>'}
    if(h.mMode==='week'){b+='<h3>Which week?</h3><div class="ch">'+[1,2,3,4,5].map(function(n){return chb('wk',n,ORD[n],h.mWeek===n)}).join('')+'</div><h3>Weekday</h3>'+dayChips(h.mWd,'mwd',true,true)}}
  if(t==='interval'){b+='<h3>Custom interval</h3><p class="hp">Repeat this habit every:</p><div class="g2" style="grid-template-columns:90px 1fr"><input id="wev" type="number" min="1" max="99" inputmode="numeric" value="'+h.every+'" aria-label="Interval"><select id="wu" aria-label="Unit">'+['days','weeks','months'].map(function(u){return '<option value="'+u+'"'+(h.unit===u?' selected':'')+'>'+u.charAt(0).toUpperCase()+u.slice(1)+'</option>'}).join('')+'</select></div>';
    if(h.unit==='weeks')b+='<h3>Weekday</h3>'+dayChips(h.iDays,'iday',true);
    if(h.unit==='months')b+='<h3>Date</h3><input id="wd" type="date" value="'+esc(h.iDate)+'" aria-label="Date">'}
  b+='<h3>Preferred time</h3><div class="ch t">'+SLK.map(function(k){return chb('ps',k,SLN[k],h.slots.indexOf(k)>-1,'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:'+SC[k]+'">'+IC[k]+'</svg>')}).join('')+'</div>'+(t==='daily'?'<p class="hp" style="margin-top:6px">Pick several to repeat the habit, for example Morning, Afternoon and Evening.</p>':'')+'<h3 style="font-size:15px;color:var(--mut);font-weight:400">Or set a specific time</h3><input id="wt" type="time" aria-label="Specific time" value="'+esc(h.time)+'">'+
  (t==='weekdays'?'<h3>Which days?</h3>'+dayChips(h.days,'day'):'')+
  '<h3>Duration</h3><div class="g2 duration-fields"><div><label for="ws">Start date</label><input id="ws" type="date" value="'+esc(h.start)+'"></div><div><label for="we">End date</label><input id="we" type="date" value="'+esc(h.end)+'"></div></div><p class="hp" style="margin-top:6px">Leave the end date empty for Never. An empty start date means today.</p>'+
  '<div class="rh"><h3 style="margin:16px 0 8px">Reminder</h3></div><select id="wr" aria-label="Reminder">'+[['','No reminder set'],['At the time','At the time'],['10 minutes before','10 minutes before'],['1 hour before','1 hour before'],['The day before','The day before']].map(function(o){return '<option value="'+o[0]+'"'+(h.reminder===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><p class="hp" style="margin-top:6px">For phone alerts, choose a reminder and confirm its Calendar copy.</p>'+calHabitFields(h)+'</div>'+
  (wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="back">‹ Back</button><button class="pr" data-a="next">Continue</button></div>';return b}
function rvr(a,b){return b?'<div class="rv"><span>'+a+'</span><b>'+esc(b)+'</b></div>':''}
function w3(){var h=dr,r='<div class="wc"><div class="rh"><h3 style="margin:0">Habit details</h3><button data-a="goto" data-i="1">Edit</button></div>'+rvr('Name',h.name)+rvr('Category',h.cat)+'</div>';
  var sc=rvr('Frequency',TN[h.type]);
  if(h.type==='weekdays')sc+=rvr('Days',sd(h.days).join(', '));
  if(h.type==='weekly')sc+=rvr('Target',h.target+' times per week')+rvr('Days',h.restrict?sd(h.days).join(', '):'Any days');
  if(h.type==='monthly')sc+=h.mMode==='date'?rvr('When','Day '+h.mDate):rvr('When',ORD[h.mWeek]+' week')+rvr('Preferred weekday',h.mWd!=null?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][h.mWd]:'');
  if(h.type==='interval')sc+=rvr('Repeats','Every '+h.every+' '+h.unit)+(h.unit==='weeks'&&h.iDays.length?rvr('Weekday',sd(h.iDays).join(', ')):'')+(h.iDate?rvr('Date',h.iDate):'');
  sc+=rvr('Preferred time',h.slots.map(function(k){return SLN[k]}).join(', '))+rvr('Specific time',h.time);
  r+='<div class="wc"><div class="rh"><h3 style="margin:0">Schedule</h3><button data-a="goto" data-i="2">Edit</button></div>'+sc+'<h3>Duration</h3><div class="duration-summary">'+rvr('Start date',h.start||dk(today)+' (today)')+rvr('End date',h.end||'Never')+'</div><h3>Reminder</h3>'+rvr('Reminder',h.reminder||'No reminder set')+(h.reminder?calHabitSlots(h).map(function(s){return rvr(s.label,s.time?f12(s.time):'Not set')}).join(''):'')+'</div>';
  return r+(wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="back">‹ Back</button><button class="pr" data-a="save">✓ Save habit</button></div>'}
function wz(){var sub=wst===1?'Build consistency, one day at a time.':wst===2?'Habit settings':'Review your habit';
  return '<div class="wp'+(wst===1?' wizard-step-1':'')+'"><div class="wt"><div><h1>'+(editId?'Edit habit':'New habit')+'</h1><p>'+sub+'</p></div><span class="bd">'+wst+' of 3</span></div><div class="sg">'+[1,2,3].map(function(x){return '<i class="'+(x<=wst?'on':'')+'"></i>'}).join('')+'</div>'+(wst===1?w1():wst===2?w2():w3())+'</div>'}
function vld(){var h=dr;h.name=h.name.trim();
  if(wst===1){if(!h.name)return 'Enter a habit name.';if(!h.type)return 'Choose a frequency.';return ''}
  if(!h.name)return 'Enter a habit name.';
  if((h.type==='weekdays'||(h.type==='weekly'&&h.restrict))&&!h.days.length)return 'Select at least one day.';
  if(h.type==='weekly'&&h.restrict&&h.target>h.days.length)return 'Weekly target cannot exceed the number of selected days.';
  if(h.type==='monthly'){if(!h.mMode)return 'Choose a date or a week of the month.';if(h.mMode==='date'&&!h.mDate)return 'Select a day of the month.';if(h.mMode==='week'&&!h.mWeek)return 'Select which week.'}
  if(h.type==='interval'&&(!(h.every>=1)))return 'Enter an interval of 1 or more.';
  if(h.start&&h.end&&h.end<h.start)return 'The end date must be after the start date.';
  if(h.reminder&&!demoMode){try{calHabitSchedule(h)}catch(e){return e.message}}
  return ''}
function wact(a,i){var h=dr;
  if(a==='ftype'){h.type=i;if(i==='monthly'&&!h.mMode)h.mMode='';wmsg=''}
  else if(a==='ncat'){var v=lookupName(document.getElementById('nc').value),canonical=lookupCanonical('Habits',v);if(v&&!canonical){var err=lookupWrite('Habits','add','',v);if(err){wmsg=err;render();return}canonical=v}if(canonical){h.cat=canonical;wmsg=''}}
  else if(a==='cancel'){dr=null;editId=null;wmsg='';view='Habits';renderAtTop();return}
  else if(a==='next'){wmsg=vld();if(wmsg){render();return}wst++;wmsg='';renderAtTop();return}
  else if(a==='back'){wst=Math.max(1,wst-1);wmsg='';renderAtTop();return}
  else if(a==='goto'){wst=+i;wmsg='';renderAtTop();return}
  else if(a==='day'){var n=+i,k=h.days.indexOf(n);if(k>-1)h.days.splice(k,1);else h.days.push(n)}
  else if(a==='iday'){var m=+i,k2=h.iDays.indexOf(m);if(k2>-1)h.iDays.splice(k2,1);else h.iDays.push(m)}
  else if(a==='mwd'){h.mWd=h.mWd===+i?null:+i}
  else if(a==='wk')h.mWeek=+i;else if(a==='mm')h.mMode=i;
  else if(a==='calday'){h.calendarDays=h.calendarDays||[];var d=+i;h.calendarDays=h.calendarDays.includes(d)?h.calendarDays.filter(function(x){return x!==d}):h.calendarDays.concat(d)}
  else if(a==='rs')h.restrict=i==='1';
  else if(a==='tm')h.target=Math.max(1,h.target-1);else if(a==='tp')h.target=Math.min(7,h.target+1);
  else if(a==='ps'){var q=h.slots.indexOf(i);if(q>-1)h.slots.splice(q,1);else if(h.type==='daily')h.slots.push(i);else h.slots=[i];h.slots=SLK.filter(function(x){return h.slots.indexOf(x)>-1})}
  else if(a==='save'){wmsg=vld();if(wmsg){render();return}var c=JSON.parse(JSON.stringify(h));if(!c.start)c.start=dk(today);if(c.type!=='interval'&&(!Number.isInteger(c.every)||c.every<1))c.every=1;if(c.type==='daily'&&c.slots.length>1)c.every=1;
    var old=editId?fh(editId):null;c.id=editId||uid();var job;
    try{job=calStage('Habits',old,c,!!c.reminder)}catch(e){wmsg=e.message;render();return}
    if(editId){HS.habits=HS.habits.map(function(x){return x.id===editId?c:x})}else HS.habits.push(c);
    if(!hsave()){render();return}dr=null;editId=null;view='Habits';renderAtTop();if(job)calAdvance(job);return}
  else return;
  render()}
/* --- basic sections --- */
function f12(t){if(!t)return '';var H=+t.slice(0,2),m=t.slice(3,5);return (H%12||12)+':'+m+' '+(H>=12?'PM':'AM')}
function isDT(k){return k==='To-do'||k==='Events'}
function eventRepeatLabel(mode){
  return ({daily:'Daily',weekly:'Weekly',weekdays:'Selected weekdays',monthly:'Monthly',ordinal:'Monthly weekday',yearly:'Yearly'})[mode]||''
}
function eventDayGap(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)}
function eventShift(a,n){return dk(addD(pd(a),n))}
function eventEndDate(x){return x.eventOptions?.endDate||x.date}
function eventDuration(x){return x.date?eventDayGap(x.date,eventEndDate(x)):0}
function eventValidDetails(x,o,categories){
  return validDay(x.date)&&typeof o.location==='string'&&o.location.length<=160&&
    (o.category===undefined||(categories||eventCategories()).includes(o.category))&&
    (o.reminder===undefined||calValidAlarm(o.reminder))&&
    (o.endDate===undefined||(validDay(o.endDate)&&o.endDate>=x.date&&eventDayGap(x.date,o.endDate)<=3660))&&
    (!x.time||calTime(x.time))&&
    (o.end===''?(!x.time||eventEndDate(x)===x.date):(calTime(o.end)&&x.time&&new Date(eventEndDate(x)+'T'+o.end)>new Date(x.date+'T'+x.time)))
}
function validEventOptions(x,categories){
  if(x.eventOptions===undefined)return true;
  var o=x.eventOptions;
  return validObject(o)&&eventValidDetails(x,o,categories)&&
    ['','daily','weekly','weekdays','monthly','ordinal','yearly'].includes(o.repeat)&&
    (o.until===''||(o.repeat&&validDay(o.until)&&o.until>=x.date))&&
    (o.interval===undefined||(o.repeat==='weekly'||o.repeat==='weekdays')&&Number.isInteger(o.interval)&&o.interval>=1&&o.interval<=99)&&
    (o.weekdays===undefined||(o.repeat==='weekdays'&&Array.isArray(o.weekdays)&&o.weekdays.length>0&&o.weekdays.length<=7&&new Set(o.weekdays).size===o.weekdays.length&&o.weekdays.every(function(d){return Number.isInteger(d)&&d>=0&&d<=6})))&&
    (o.repeat!=='weekdays'||Array.isArray(o.weekdays))&&
    (o.repeat!=='ordinal'||([1,2,3,4,-1].includes(o.ordinal)&&Number.isInteger(o.weekday)&&o.weekday>=0&&o.weekday<=6))&&
    (o.exceptions===undefined||(o.repeat&&validObject(o.exceptions)&&Object.keys(o.exceptions).length<=500&&Object.entries(o.exceptions).every(function(e){
      var v=e[1];return validDay(e[0])&&validObject(v)&&(v.cancelled===true||
        (typeof v.name==='string'&&typeof v.body==='string'&&typeof v.time==='string'&&validObject(v.eventOptions)&&!v.eventOptions.repeat&&v.eventOptions.exceptions===undefined&&eventValidDetails(v,v.eventOptions,categories)))
    })))
}
function eventState(event,now){
  if(/^cancell?ed$/i.test(event.status||''))return 'cancelled';
  if(!event.date)return 'open';
  if(!event.time)return eventEndDate(event)<dk(now)?'completed':'open';
  return new Date(eventEndDate(event)+'T'+(event.eventOptions?.end||event.time))<=now?'completed':'open'
}
function eventStartsOn(x,day){
  if(!x.date)return true;
  if(day<x.date)return false;
  var o=x.eventOptions||{},mode=o.repeat,d=pd(day),anchor=pd(x.date);
  if(!mode)return x.date===day;
  if(o.until&&day>o.until)return false;
  if(mode==='daily')return true;
  if(mode==='weekly'||mode==='weekdays'){
    var weekGap=Math.floor((eventDayGap(x.date,day)+(anchor.getDay()+6)%7)/7);
    return weekGap%(o.interval||1)===0&&(mode==='weekdays'?o.weekdays||[]:[anchor.getDay()]).includes(d.getDay())
  }
  if(mode==='monthly')return x.date.slice(8)===day.slice(8);
  if(mode==='ordinal')return d.getDay()===o.weekday&&(o.ordinal===-1?addD(d,7).getMonth()!==d.getMonth():Math.ceil(d.getDate()/7)===o.ordinal);
  return mode==='yearly'&&x.date.slice(5)===day.slice(5)
}
function eventOccurrence(x,day){
  var o=x.eventOptions||{},exception=o.exceptions?.[day],options=Object.assign({},o);
  delete options.exceptions;
  var copy=Object.assign({},x,{date:day,_eventOriginal:day,eventOptions:options});
  if(o.endDate)options.endDate=eventShift(day,eventDuration(x));
  if(exception?.cancelled){copy.status='cancelled';return copy}
  if(exception){copy=Object.assign(copy,exception,{eventOptions:Object.assign({},options,exception.eventOptions),_eventOriginal:day});if(!exception.eventOptions.endDate)delete copy.eventOptions.endDate;if(!exception.eventOptions.reminder)delete copy.eventOptions.reminder;if(!exception.eventOptions.category)delete copy.eventOptions.category;copy.eventOptions.repeat=o.repeat;copy.eventOptions.until=o.until}
  return copy
}
function eventOnDay(x,day){
  if(!x.date)return [x];
  var out=[],seen=new Set(),duration=eventDuration(x);
  function consider(origin){if(seen.has(origin))return;seen.add(origin);
    var e=eventOccurrence(x,origin);
    if(e.date<=day&&eventEndDate(e)>=day)out.push(e)
  }
  for(var i=0;i<=duration;i++){var origin=eventShift(day,-i);if(eventStartsOn(x,origin))consider(origin)}
  Object.keys(x.eventOptions?.exceptions||{}).forEach(consider);
  return out
}
function eventOccursOn(x,day){return eventOnDay(x,day).length>0}
function eventRecords(day){
  return HS.lists.Events.flatMap(function(x){return eventOnDay(x,day)}).sort(function(a,b){return (a.time||'99').localeCompare(b.time||'99')})
}
function eventNext(x,day){
  if(!x.date||/^cancell?ed$/i.test(x.status||''))return null;
  var best=null,o=x.eventOptions||{};
  function consider(e){if(eventState(e,pd(day))==='cancelled'||e.date<=day)return;
    if(!best||tasksByDate(e,best)<0)best=e
  }
  Object.keys(o.exceptions||{}).forEach(function(origin){consider(eventOccurrence(x,origin))});
  if(!o.repeat){if(x.date>day)consider(eventOccurrence(x,x.date));return best}
  var from=x.date>day?x.date:eventShift(day,1);
  // Leap-day yearly events can be eight years apart through a century boundary.
  for(var i=0;i<3300;i++){
    var date=eventShift(from,i);
    if((o.until&&date>o.until)||(best&&date>best.date))break;
    if(eventStartsOn(x,date)){consider(eventOccurrence(x,date));if(best&&best.date<=date)break}
  }
  return best
}
function visibleMedicine(x){return x.status!=='archived'&&x.status!=='inactive'&&x.status!=='paused'}
/* To-do: fixed recurrence, independent occurrence logs and local checklists. */
var todoSearch='',todoFilter='',todoPriorityFilter='';
function todoDefaultCategories(){return ['Family','Finance','Fitness','Health','Home','Personal','Pets','Shopping','Work','Other']}
function todoCleanCategory(s){return String(s||'').trim().replace(/\s+/g,' ')}
function todoCategoryKey(s){return todoCleanCategory(s).normalize('NFKC').toLowerCase()}
function validTodoCategories(xs){
  if(xs===undefined)return true;
  if(!Array.isArray(xs)||xs.length>200)return false;
  var seen=new Set(todoDefaultCategories().map(todoCategoryKey));
  return xs.every(function(c){
    if(typeof c!=='string'||!c||c.length>80||todoCleanCategory(c)!==c||seen.has(todoCategoryKey(c)))return false;
    seen.add(todoCategoryKey(c));return true
  })
}
function todoPriorityChoices(){return [['','None'],['low','Low'],['medium','Medium'],['high','High']]}
function todoCategoryChoice(c){var key=todoCategoryKey(c);return key?'cat:'+key:''}
function todoCategoryLabel(c){var key=todoCategoryKey(c);return todoCategories().find(function(v){return todoCategoryKey(v)===key})||todoCleanCategory(c)}
function todoCategoryOptions(){return todoCategories().map(function(c){return [todoCategoryChoice(c),c]})}

function validTodoRecord(x){
  if(x.taskPriority!==undefined&&!['','low','medium','high'].includes(x.taskPriority))return false;
  if(x.taskCategory!==undefined&&typeof x.taskCategory!=='string')return false;
  if(x.completedOn!==undefined&&x.completedOn!==''&&!validDay(x.completedOn))return false;
  var r=x.taskRepeat;
  if(r!==undefined&&r!==null&&(!validObject(r)||!validDay(x.date)||!['days','weeks','months','years'].includes(r.unit)||!Number.isInteger(r.every)||r.every<1||r.every>365||typeof r.until!=='string'||(r.until&&(!validDay(r.until)||r.until<x.date))))return false;
  var steps=x.taskChecklist;
  if(steps!==undefined&&(!Array.isArray(steps)||steps.length>100||new Set(steps.map(function(s){return s&&s.id})).size!==steps.length||!steps.every(function(s){return validObject(s)&&safeId(s.id)&&typeof s.name==='string'})))return false;
  var logs=x.taskCompletions;
  if(logs!==undefined&&(!validObject(logs)||!Object.keys(logs).every(function(d){return validDay(d)&&(logs[d]===''||validDay(logs[d]))})))return false;
  var checks=x.taskChecks;
  return checks===undefined||(validObject(checks)&&Object.keys(checks).every(function(d){return (d==='single'||validDay(d))&&Array.isArray(checks[d])&&checks[d].every(safeId)}))
}
function todoDayNumber(d){return Math.round(Date.parse(d+'T00:00:00Z')/86400000)}
function todoDateAt(x,n){
  if(n<0||!x.taskRepeat)return '';
  var r=x.taskRepeat,s=x.date,dt;
  if(r.unit==='days'||r.unit==='weeks'){
    dt=new Date((todoDayNumber(s)+n*r.every*(r.unit==='weeks'?7:1))*86400000);
    if(!Number.isFinite(dt.getTime()))return '';
    var d=dt.toISOString().slice(0,10);return validDay(d)?d:''
  }
  var y=+s.slice(0,4),m=+s.slice(5,7)-1,day=+s.slice(8,10),index=y*12+m+n*r.every*(r.unit==='years'?12:1),yr=Math.floor(index/12),month=index%12+1;
  if(yr>9999)return '';
  var key=String(yr).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  return validDay(key)?key:''
}
function todoIndexOnOrAfter(x,day){
  if(day<=x.date)return 0;
  var r=x.taskRepeat;
  if(r.unit==='days'||r.unit==='weeks')return Math.ceil((todoDayNumber(day)-todoDayNumber(x.date))/(r.every*(r.unit==='weeks'?7:1)));
  var diff=(+day.slice(0,4)-+x.date.slice(0,4))*12+(+day.slice(5,7)-+x.date.slice(5,7));
  return Math.max(0,Math.floor(diff/(r.every*(r.unit==='years'?12:1))))
}
function todoIsOccurrence(x,d){
  if(!x.taskRepeat||!validDay(d)||d<x.date||(x.taskRepeat.until&&d>x.taskRepeat.until))return false;
  return todoDateAt(x,todoIndexOnOrAfter(x,d))===d
}
function todoLogged(x,d){return Object.prototype.hasOwnProperty.call(x.taskCompletions||{},d)}
function todoNext(x,from,limit,includeDone){
  if(!x.taskRepeat||!validDay(x.date))return '';
  var r=x.taskRepeat,until=r.until||'9999-12-31';
  if(limit&&limit<until)until=limit;
  if(from>until||x.date>until)return '';
  var n=todoIndexOnOrAfter(x,from),budget=(Object.keys(x.taskCompletions||{}).length+2)*16;
  for(var i=0;i<budget;i++,n++){
    var d=todoDateAt(x,n);
    if(!d)continue;
    if(d>until)return '';
    if(d>=from&&(includeDone||!todoLogged(x,d)))return d
  }
  return ''
}
function todoOccurrence(x,d,history){
  var recurring=history||!!x.taskRepeat;
  return {record:x,date:d||'',key:recurring?d:'',done:recurring?todoLogged(x,d):!!x.done,completedOn:recurring?(x.taskCompletions||{})[d]:x.completedOn}
}
function todoHomeEntries(day){
  return HS.lists['To-do'].map(function(x){
    if(!x.taskRepeat)return !x.date||x.date<=day?todoOccurrence(x,x.date):null;
    // One Home row per series. Prefer today's outstanding occurrence; otherwise
    // the oldest outstanding one. Completed series only appear for their due day.
    if(todoIsOccurrence(x,day)&&!todoLogged(x,day))return todoOccurrence(x,day);
    var next=todoNext(x,x.date,day,false);
    if(next)return todoOccurrence(x,next);
    return todoIsOccurrence(x,day)?todoOccurrence(x,day):null
  }).filter(Boolean).sort(function(a,b){return Number(a.done)-Number(b.done)||todoSort(a,b)})
}
function todoHomeRows(day){
  return todoHomeEntries(day).map(function(o){
    var x=o.record,time=o.date===day?f12(x.time):'';
    return '<div class="row"><button type="button" class="ck'+(o.done?' on':'')+'" data-a="gt" data-i="'+esc('To-do|'+x.id+(o.key?'|'+o.key:''))+'" aria-label="Toggle '+esc(x.name)+'" aria-pressed="'+o.done+'"></button><span>'+esc(x.name)+'</span>'+(time?'<em class="home-task-time">'+esc(time)+'</em>':'')+'</div>'
  }).join('')
}
function todoSort(a,b){
  var ranks={high:3,medium:2,low:1};
  return (a.date||'').localeCompare(b.date||'')||(ranks[b.record.taskPriority]||0)-(ranks[a.record.taskPriority]||0)||(a.record.time||'99').localeCompare(b.record.time||'99')
}
function todoGroups(day){
  var g={overdue:[],today:[],upcoming:[],undated:[],completed:[]};
  HS.lists['To-do'].forEach(function(x){
    if(x.taskRepeat){
      var past=todoNext(x,x.date,day,false);
      if(past&&past<day)g.overdue.push(todoOccurrence(x,past));
      if(todoIsOccurrence(x,day)&&!todoLogged(x,day))g.today.push(todoOccurrence(x,day));
      var tomorrow=dk(addD(pd(day),1)),future=todoNext(x,tomorrow,'',false);
      if(future)g.upcoming.push(todoOccurrence(x,future))
    }else{
      var o=todoOccurrence(x,x.date);
      g[o.done?'completed':!x.date?'undated':x.date<day?'overdue':x.date===day?'today':'upcoming'].push(o)
    }
    Object.keys(x.taskCompletions||{}).filter(function(d){return d<=day}).forEach(function(d){g.completed.push(todoOccurrence(x,d,true))})
  });
  Object.keys(g).forEach(function(k){g[k].sort(k==='completed'?function(a,b){return (b.completedOn||b.date||'').localeCompare(a.completedOn||a.date||'')}:todoSort)});
  return g
}
function todoDateLabel(d){return d?pd(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''}
function todoRepeatLabel(r){if(!r)return '';var unit=r.unit.slice(0,-1);return r.every===1?{days:'Daily',weeks:'Weekly',months:'Monthly',years:'Yearly'}[r.unit]:'Every '+r.every+' '+r.unit}
function todoKey(o){return 'To-do|'+o.record.id+(o.key?'|'+o.key:'')}
function todoChecklist(o){
  var steps=o.record.taskChecklist||[];if(!steps.length)return '';
  var checked=(o.record.taskChecks||{})[o.key||'single']||[];
  return '<details class="todo-checklist"'+(todoOpenChecklists.has(todoKey(o))?' open':'')+' data-todo-checklist="'+esc(todoKey(o))+'"><summary>Checklist · '+steps.filter(function(s){return checked.includes(s.id)}).length+'/'+steps.length+'</summary>'+steps.map(function(s){
    return '<label><input type="checkbox" data-todo-step="'+esc(todoKey(o)+'|'+s.id)+'"'+(checked.includes(s.id)?' checked':'')+'>'+esc(s.name)+'</label>'
  }).join('')+'</details>'
}
var todoOpenChecklists=new Set();
function todoRow(o,state){
  var x=o.record,key=esc(todoKey(o)),priority=x.taskPriority||'',label=esc(x.name),detail=[o.date?todoDateLabel(o.date):'',x.time?f12(x.time):'',todoRepeatLabel(x.taskRepeat),todoCategoryLabel(x.taskCategory)].filter(Boolean).join(' · ');
  return '<div class="gr todo-row" data-state="'+(o.done?'completed':state==='upcoming'?'upcoming':'open')+'"><button type="button" class="gk'+(o.done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="Toggle '+label+'" aria-pressed="'+o.done+'">'+(o.done?checkedCircle():'')+'</button><div class="hm"><b>'+label+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(priority?'<span class="todo-priority" data-priority="'+priority+'">'+esc(priority[0].toUpperCase()+priority.slice(1))+' priority</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+(o.done?'<span>'+(o.completedOn?'Completed '+esc(todoDateLabel(o.completedOn)):'Completion date not recorded')+'</span>':'')+todoChecklist(o)+'</div>'+
    (o.done?'<button type="button" class="un list-undo" data-a="gt" data-i="'+key+'" aria-label="Undo '+label+'">Undo</button>':'')+'<button type="button" class="hv" data-a="ge" data-i="'+esc('To-do|'+x.id)+'" aria-label="'+(x.taskRepeat?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" style="'+(dar===x.id?'color:#a33;font-size:14px':'')+'" data-a="gd" data-i="'+esc('To-do|'+x.id)+'" aria-label="'+(x.taskRepeat?'Delete series':'Delete')+'">'+(dar===x.id?(x.taskRepeat?'Delete series':'Confirm'):'×')+'</button></div>'
}
function todoMatches(o){
  var x=o.record,q=todoSearch.trim().toLowerCase();
  return (!todoFilter||(todoFilter==='none'?!todoCategoryChoice(x.taskCategory):todoCategoryChoice(x.taskCategory)===todoFilter))&&(!todoPriorityFilter||(x.taskPriority||'none')===todoPriorityFilter)&&(!q||[x.name,x.body,x.taskCategory].concat((x.taskChecklist||[]).map(function(s){return s.name})).some(function(s){return String(s||'').toLowerCase().includes(q)}))
}
function todoGroupHTML(g){
  var day=dk(sel);
  return [['overdue','Overdue','No overdue tasks.'],['today',day===dk(new Date())?'Today':'Selected day','Nothing due.'],['upcoming','Upcoming','No upcoming tasks.'],['undated','No date','No undated tasks.'],['completed','Completed','Nothing completed yet.']].map(function(z){
    var a=g[z[0]].filter(todoMatches);return '<section class="list-group" aria-label="'+z[1]+'" data-group="'+z[0]+'"><h2 class="hs'+(z[0]==='completed'?' s':'')+'">'+z[1]+'</h2>'+(a.length?a.map(function(o){return todoRow(o,z[0])}).join(''):'<p class="empty">'+z[2]+'</p>')+'</section>'
  }).join('')
}
function todoCategories(){
  var seen=new Set(),categories=[];
  todoDefaultCategories().concat(HS.taskCategories||[],HS.lists['To-do'].map(function(x){return x.taskCategory||''})).forEach(function(c){
    c=todoCleanCategory(c);var key=todoCategoryKey(c);
    if(c&&!seen.has(key)){seen.add(key);categories.push(c)}
  });
  return categories.sort(function(a,b){return a.localeCompare(b)})
}
function todoView(){
  var day=dk(sel),g=todoGroups(day),rows=todoHomeEntries(day);
  var choices=todoCategoryOptions();
  if(todoFilter&&todoFilter!=='none'&&!choices.some(function(c){return c[0]===todoFilter}))todoFilter='';
  return listSectionStart('To-do','todo-page')+sectionHeader(sectionTitle('To-do'),'Your tasks',sectionProgress('Done',rows.filter(function(o){return o.done}).length,rows.length))+dpanel()+
    '<div class="sr todo-filters"><input type="search" id="todo-search" aria-label="Search tasks" placeholder="Search tasks" value="'+esc(todoSearch)+'">'+
    todoSelect('todo-filter',[['','All categories'],['none','No category']].concat(choices),todoFilter,'Filter category')+
    todoSelect('todo-priority-filter',[['','All priorities'],['none','No priority']].concat(todoPriorityChoices().slice(1)),todoPriorityFilter,'Filter priority')+
    '</div><div class="list-groups" id="todo-groups">'+todoGroupHTML(g)+'</div><button class="add list-open" type="button" data-a="gnew" data-i="To-do">+ Add task</button></div>'
}
function todoSelect(id,choices,value,label){return '<select id="'+id+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+choices.map(function(c){return '<option value="'+esc(c[0])+'"'+(c[0]===value?' selected':'')+'>'+esc(c[1])+'</option>'}).join('')+'</select>'}
function todoEditor(){
  var old=editListId?HS.lists['To-do'].find(function(x){return x.id===editListId}):null,x=old||{},r=x.taskRepeat;
  var title=listEditorTitle('To-do');
  return listSectionStart('To-do','list-editor todo-editor')+'<header class="wt"><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>To-do</p></header><form id="list-editor-form" aria-labelledby="list-editor-title"><div class="wc">'+
    '<label for="gn">Name</label><input id="gn" maxlength="80" required placeholder="Name" value="'+esc(x.name||'')+'"><label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(old?x.date||'':dk(sel))+'"><label for="gt">Time</label><input id="gt" type="time" value="'+esc(x.time||'')+'">'+
    '<label for="todo-priority">Priority</label>'+todoSelect('todo-priority',todoPriorityChoices(),x.taskPriority||'')+
    '<label for="todo-category">Category</label>'+todoSelect('todo-category',[['','No category']].concat(todoCategoryOptions(),[['new','+ New category']]),todoCategoryChoice(x.taskCategory))+
    '<div id="todo-new-category-fields" hidden><label for="todo-new-category">New category name</label><input id="todo-new-category" maxlength="80" placeholder="Category name" disabled><p class="hp">Existing category names are reused automatically.</p></div>'+
    '<label for="todo-repeat">Repeat</label>'+todoSelect('todo-repeat',[['','Never'],['days','Days'],['weeks','Weeks'],['months','Months'],['years','Years']],r?r.unit:'')+
    '<div id="todo-repeat-fields"'+(r?'':' hidden')+'><label for="todo-every">Repeat every</label><input id="todo-every" type="number" min="1" max="365" step="1" value="'+(r?r.every:1)+'"'+(r?'':' disabled')+'><label for="todo-until">Repeat until</label><input id="todo-until" type="date" value="'+esc(r?r.until:'')+'"'+(r?'':' disabled')+'><p class="hp">Fixed schedule from the task date. Monthly and yearly repeats skip dates that do not exist. Leave the end date blank to repeat indefinitely.</p></div>'+
    '<label for="gb">Details</label><textarea id="gb" rows="2">'+esc(x.body||'')+'</textarea><label for="todo-steps">Checklist</label><textarea id="todo-steps" rows="3" placeholder="One step per line">'+esc((x.taskChecklist||[]).map(function(s){return s.name}).join('\n'))+'</textarea></div>'+
    '<p id="list-editor-error" role="alert" class="ms" hidden></p><div class="list-editor-actions"><button type="button" class="bk" data-a="gx">‹ Back</button><button type="submit" class="add" data-a="ga" data-i="To-do">'+(old?'Save changes':'Save task')+'</button></div></form></div>'
}
function todoSave(){
  var L=HS.lists['To-do'],old=editListId?L.find(function(x){return x.id===editListId}):null;
  function val(id){return document.getElementById(id).value}
  var n=val('gn').trim(),date=val('gdte'),time=val('gt'),unit=val('todo-repeat'),every=Number(val('todo-every')),until=val('todo-until');
  if(!n){listEditorError('Enter a name.');return}
  if((time||unit)&&!validDay(date)){listEditorError('Choose a date if you set a time or repeat for this task.');return}
  if(unit&&(!Number.isInteger(every)||every<1||every>365)){listEditorError('Choose a repeat interval from 1 to 365.');return}
  if(unit&&until&&(!validDay(until)||until<date)){listEditorError('Choose a repeat end date on or after the task date.');return}
  var names=val('todo-steps').split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean);
  if(names.length>100){listEditorError('Use up to 100 checklist steps.');return}
  var category=val('todo-category'),newCategory=null,chosen='';
  if(category==='new'){
    chosen=todoCleanCategory(val('todo-new-category'));
    if(!chosen||chosen.length>80){listEditorError('Enter a category name.');return}
    var canonical=todoCategories().find(function(c){return todoCategoryKey(c)===todoCategoryKey(chosen)});
    if(canonical)chosen=canonical;
    else{
      newCategory=(HS.taskCategories||[]).concat(chosen);
      if(!validTodoCategories(newCategory)){listEditorError('Choose an existing category or enter a unique new category.');return}
    }
  }else if(category){
    chosen=todoCategories().find(function(c){return todoCategoryChoice(c)===category});
    if(!chosen){listEditorError('Choose a valid category.');return}
  }
  var previous=(old&&old.taskChecklist||[]).slice(),steps=names.map(function(name){var i=previous.findIndex(function(s){return s.name===name});return i>=0?previous.splice(i,1)[0]:{id:uid(),name:name}});
  var item=Object.assign({},old||{id:uid(),done:false},{name:n,date:date,time:time,body:val('gb').trim(),taskPriority:val('todo-priority'),taskCategory:chosen,taskRepeat:unit?{unit:unit,every:every,until:until}:null,taskChecklist:steps});
  // When changing a one-off completed task into a series, keep its completion
  // linked to its original scheduled day, rather than completing all repeats.
  if(unit&&old&&!old.taskRepeat&&old.done){
    var oldDay=old.date||old.completedOn||date;
    item.taskCompletions=Object.assign({},old.taskCompletions||{});
    item.taskCompletions[oldDay]=old.completedOn||'';
    item.done=false;delete item.completedOn
  }
  if(unit&&old&&!old.taskRepeat&&old.taskChecks?.single){
    var checkedDay=old.date||date;
    item.taskChecks=Object.assign({},old.taskChecks);
    item.taskChecks[checkedDay]=Array.from(new Set((item.taskChecks[checkedDay]||[]).concat(old.taskChecks.single)))
  }
  if(!unit&&old&&old.taskRepeat){item.done=false;delete item.completedOn}
  if(!validTodoRecord(item)){listEditorError('Check the task details.');return}
  if(newCategory)HS.taskCategories=newCategory;
  HS.lists['To-do']=old?L.map(function(x){return x.id===old.id?item:x}):L.concat(item);
  if(!hsave()){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;renderAtTop();focusSectionAdd()
}
function todoToggle(x,d){
  if(!x)return;
  if(d){
    if(!todoIsOccurrence(x,d)&&!todoLogged(x,d))return;
    x.taskCompletions=x.taskCompletions||{};
    if(todoLogged(x,d))delete x.taskCompletions[d];else x.taskCompletions[d]=dk(new Date())
  }else if(!x.taskRepeat){
    x.done=!x.done;
    if(x.done)x.completedOn=dk(new Date());else delete x.completedOn
  }else return;
  hsave();render()
}
document.addEventListener('input',function(e){
  if(e.target.id==='todo-search'){todoSearch=e.target.value;document.getElementById('todo-groups').innerHTML=todoGroupHTML(todoGroups(dk(sel)))}
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='todo-filter'||t.id==='todo-priority-filter'){
    if(t.id==='todo-filter')todoFilter=t.value;else todoPriorityFilter=t.value;
    document.getElementById('todo-groups').innerHTML=todoGroupHTML(todoGroups(dk(sel)));return
  }
  if(t.id==='todo-category'){
    var fields=document.getElementById('todo-new-category-fields'),input=document.getElementById('todo-new-category');
    fields.hidden=t.value!=='new';input.disabled=fields.hidden;return
  }
  if(t.id==='todo-repeat'){var f=document.getElementById('todo-repeat-fields');f.hidden=!t.value;document.getElementById('todo-every').disabled=!t.value;document.getElementById('todo-until').disabled=!t.value;return}
  if(!t.dataset.todoStep)return;
  var p=t.dataset.todoStep.split('|'),x=HS.lists['To-do'].find(function(v){return v.id===p[1]});
  if(!x)return;
  var step=p.pop(),d=p[2]||'single',old=x.taskChecks;
  if(!(x.taskChecklist||[]).some(function(s){return s.id===step})||(d!=='single'&&!todoIsOccurrence(x,d)&&!todoLogged(x,d)))return;
  var checks=(old&&old[d]||[]).filter(function(id){return id!==step});
  if(t.checked)checks.push(step);
  x.taskChecks=Object.assign({},old||{});x.taskChecks[d]=checks;
  hsave();render()
});
document.addEventListener('toggle',function(e){
  var t=e.target;if(!t.dataset||!t.dataset.todoChecklist)return;
  if(t.open)todoOpenChecklists.add(t.dataset.todoChecklist);else todoOpenChecklists.delete(t.dataset.todoChecklist)
},true);

function tasksByDate(a,b){
  return (a.date||'').localeCompare(b.date||'')||(a.time||'99').localeCompare(b.time||'99')
}
function lsD(k){
  var L=HS.lists[k],ds=dk(sel);
  if(k==='To-do')return todoHomeEntries(ds).map(function(o){return [o.record.name,o.done?1:0]});
  if(k==='Groceries')return L.filter(function(x){return !x.done}).map(function(x){return x.name});
  if(k==='Notes')return noteHomeNames();
  if(k==='Medicine')return medEntries(ds).map(function(x){return [x.name,x.done?1:0]});
  if(k==='Events'){
    var now=new Date();
    return eventRecords(ds).map(function(x){return [x.name,x.time?Number(x.time.slice(0,2))+Number(x.time.slice(3,5))/60:null,eventState(x,now)]})
  }
  return L.filter(function(x){return !x.date||x.date<=ds}).sort(tasksByDate).map(function(x){return [x.name,x.done?1:0]})
}
function real(k){return k==='Habits'?HS.habits.length>0:!!(HS.lists[k]&&HS.lists[k].length)}
var EVENT_CLOCK='<svg class="event-clock" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
/* Groceries: locally stored shopping records and repeat-purchase history. */
var purchaseQuery='',purchaseFilter='',purchaseMessage='';
function purchaseNormal(x){return String(x||'').trim().replace(/\s+/g,' ').toLocaleLowerCase()}
function validPurchaseRecord(x){
  return (x.purchaseType===undefined||typeof x.purchaseType==='string')&&
    (x.purchaseStore===undefined||typeof x.purchaseStore==='string'&&x.purchaseStore.length<=120)&&
    (x.purchasedAt===undefined||typeof x.purchasedAt==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(x.purchasedAt)&&!isNaN(Date.parse(x.purchasedAt)))
}
function validPurchaseTypes(xs){
  if(xs===undefined)return true;
  if(!Array.isArray(xs)||xs.length>100)return false;
  var seen=new Set(PURCHASE_TYPES.map(purchaseNormal));
  return xs.every(function(x){
    if(typeof x!=='string'||x!==x.trim()||!x||x.length>60||seen.has(purchaseNormal(x)))return false;
    seen.add(purchaseNormal(x));return true
  })
}
function purchaseDuplicate(name,exclude){return HS.lists.Groceries.some(function(x){return !x.done&&x.id!==exclude&&purchaseNormal(x.name)===purchaseNormal(name)})}
function purchaseHistory(){
  return HS.lists.Groceries.filter(function(x){return !!x.done}).slice().sort(function(a,b){
    return String(b.purchasedAt||'').localeCompare(String(a.purchasedAt||''))||HS.lists.Groceries.indexOf(b)-HS.lists.Groceries.indexOf(a)
  })
}
function purchaseMatching(x,q,type){
  return (!type||purchaseType(x)===type)&&(!q||purchaseNormal([x.name,x.quantity,x.purchaseStore,x.body,purchaseType(x)].filter(Boolean).join(' ')).includes(purchaseNormal(q)))
}
function purchaseSuggestions(query,quantity){
  query=purchaseParseLine(query,quantity).name;
  var seen=new Set();
  return purchaseHistory().filter(function(x){
    var key=purchaseNormal(x.name);
    if(seen.has(key)||purchaseDuplicate(x.name)||!purchaseMatching(x,query,purchaseFilter))return false;
    seen.add(key);return true
  }).slice(0,6)
}
function purchaseSuggestionHtml(query,quantity){
  var items=purchaseSuggestions(query,quantity);
  return items.length?'<span class="purchase-caption">Buy again</span>'+items.map(function(x){return '<button type="button" class="purchase-suggestion" data-purchase-action="again" data-id="'+esc(x.id)+'">'+esc(x.name)+'</button>'}).join(''):''
}
function purchaseTypeOptions(value,all){return (all?'<option value="">All types</option>':'')+purchaseTypes().map(function(t){
  return '<option value="'+esc(t)+'"'+(t===value?' selected':'')+'>'+esc(t)+'</option>'
}).join('')}
function purchaseRow(x,state){
  var done=state==='completed',key=esc('Groceries|'+x.id),label=esc(x.name);
  var detail=[done?purchaseType(x):'',x.quantity,x.purchaseStore,done&&x.purchasedAt?new Date(x.purchasedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''].filter(Boolean).join(' · ');
  return '<div class="gr" data-state="'+state+'"><button type="button" class="gk'+(done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="Toggle '+label+'" aria-pressed="'+done+'">'+(done?checkedCircle():'')+'</button>'+
    '<div class="hm"><b>'+label+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+'</div>'+
    (done?'<button type="button" class="un list-undo" data-a="gt" data-i="'+key+'" aria-label="Undo '+label+'">Undo</button><button type="button" class="purchase-again" data-purchase-action="again" data-id="'+esc(x.id)+'" aria-label="Buy '+label+' again">Buy again</button>':'')+
    '<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="Edit">✎</button><button type="button" class="hv" data-a="gd" data-i="'+key+'" aria-label="Delete">'+(dar===x.id?'Confirm':'×')+'</button></div>'
}
function purchaseGroup(type,state,items,empty){return '<section class="list-group" aria-label="'+esc(type)+'" data-group="'+state+'"><h2 class="hs'+(state==='completed'?' s':'')+'">'+esc(type)+'</h2>'+(items.length?items.map(function(x){return purchaseRow(x,state)}).join(''):'<p class="empty">'+esc(empty)+'</p>')+'</section>'}
function purchaseGroupHtml(){
  var list=HS.lists.Groceries.filter(function(x){return purchaseMatching(x,purchaseQuery,purchaseFilter)}),open=list.filter(function(x){return !x.done});
  var groups=purchaseTypes().map(function(t){var items=open.filter(function(x){return purchaseType(x)===t});return items.length?purchaseGroup(t,'open',items,''):''}).join('');
  return (groups||purchaseGroup('To buy','open',[],'Nothing pending.'))+purchaseGroup('Completed','completed',purchaseHistory().filter(function(x){return purchaseMatching(x,purchaseQuery,purchaseFilter)}),'Nothing completed yet.')
}
function groceriesView(){
  if(purchaseFilter&&!purchaseTypes().includes(purchaseFilter))purchaseFilter='';
  return listSectionStart('Groceries')+sectionHeader(sectionTitle('Groceries'),'Your shopping list',listSectionProgress('Groceries',HS.lists.Groceries,new Date()))+
    '<div class="wc purchase-tools"><div class="purchase-search-row"><input id="purchase-search" type="search" aria-label="Search purchases" placeholder="Search purchases" value="'+esc(purchaseQuery)+'"></div><form id="purchase-quick-form" class="purchase-inline"><input id="purchase-quick" aria-label="Quick add item" placeholder="Quick add item" maxlength="120" required><input id="purchase-qty" aria-label="Quick add quantity" placeholder="Qty" maxlength="60"><button class="purchase-button" type="submit">Add</button></form>'+
    '<p class="hp purchase-quantity-hint">Enter a quantity or type e.g. 4 socks, 2 kg apples.</p><div id="purchase-suggestions">'+purchaseSuggestionHtml('')+'</div>'+
    '<details><summary>Add several items</summary><form id="purchase-batch-form"><label for="purchase-batch">One item per line</label><textarea id="purchase-batch" rows="3" required placeholder="2 milk&#10;1 bread&#10;4 socks"></textarea><button class="purchase-button" type="submit">Add items</button></form></details>'+
    '<div class="purchase-inline purchase-filters"><label for="purchase-filter">Purchase type · Filter / Quick Add</label><select id="purchase-filter" aria-label="Filter purchase type">'+purchaseTypeOptions(purchaseFilter,true)+'</select></div>'+
    '<p id="purchase-message" class="purchase-message" role="status">'+esc(purchaseMessage)+'</p></div>'+
    '<div id="purchase-groups" class="list-groups">'+purchaseGroupHtml()+'</div><button class="add list-open" type="button" data-a="gnew" data-i="Groceries">+ Add item</button></div>'
}
function purchaseToggle(id){
  var record=HS.lists.Groceries.find(function(x){return x.id===id});
  if(!record)return;
  record.done=!record.done;
  if(record.done)record.purchasedAt=new Date().toISOString();else delete record.purchasedAt;
  hsave();render()
}
function purchaseFlash(message){purchaseMessage=message;render()}
function purchaseCopy(name,prior){
  return {id:uid(),name:name,done:false,purchaseType:prior?purchaseType(prior):(purchaseFilter||PURCHASE_TYPES[0]),quantity:prior?.quantity||'',purchaseStore:prior?.purchaseStore||'',body:prior?.body||''}
}
// Quick and batch input use the same quantity parser. An explicit Qty field
// overrides parsing, allowing product names that themselves begin with a number.
function purchaseParseLine(raw,explicit){
  var name=String(raw||'').trim(),quantity=String(explicit||'').trim();
  if(quantity)return {name:name,quantity:quantity};
  var amount='(?:[0-9]+(?:[.,][0-9]+)?|[0-9]+/[0-9]+)';
  var lead=new RegExp('^('+amount+')(?:\\s*[x×]\\s+|\\s+)(.+)$','i').exec(name);
  if(lead){
    quantity=lead[1];name=lead[2].trim();
    var unit=/^(kg|g|mg|l|ml|lb|lbs|oz|packs?|box(?:es)?|bags?|bottles?|pairs?|pcs|pieces?|dozen|rolls?|cans?|jars?|litres?|liters?)\s+(?:of\s+)?(.+)$/i.exec(name);
    if(unit){quantity+=' '+unit[1];name=unit[2].trim()}
  }else{
    var tail=new RegExp('^(.+?)\\s+[x×]\\s*('+amount+')$','i').exec(name);
    if(tail){name=tail[1].trim();quantity=tail[2]}
  }
  return {name:name,quantity:quantity}
}
function purchaseAddNames(names,explicitQuantity){
  var added=0,duplicates=0,invalid=0,history=purchaseHistory();
  names.forEach(function(raw){
    var parsed=purchaseParseLine(raw,explicitQuantity),name=parsed.name;if(!name)return;
    if(name.length>80||parsed.quantity.length>60){invalid++;return}
    if(purchaseDuplicate(name)){duplicates++;return}
    var prior=history.find(function(x){return purchaseNormal(x.name)===purchaseNormal(name)&&(!purchaseFilter||purchaseType(x)===purchaseFilter)});
    var record=purchaseCopy(name,prior);record.quantity=parsed.quantity||record.quantity||'1';
    HS.lists.Groceries.push(record);added++
  });
  if(added&&!hsave()){purchaseFlash(storageIssue);return}
  purchaseFlash([added?added+' item'+(added===1?'':'s')+' added.':'',duplicates?duplicates+' already on your shopping list.':'',invalid?invalid+' name or quantity too long.':''].filter(Boolean).join(' ')||'Enter an item.')
}
document.addEventListener('input',function(e){
  if(view!=='Groceries'||listEditorOpen)return;
  if(e.target.id==='purchase-search'){purchaseQuery=e.target.value;document.getElementById('purchase-groups').innerHTML=purchaseGroupHtml()}
  if(['purchase-quick','purchase-qty'].includes(e.target.id))document.getElementById('purchase-suggestions').innerHTML=purchaseSuggestionHtml(document.getElementById('purchase-quick').value,document.getElementById('purchase-qty').value)
});
document.addEventListener('change',function(e){
  if(e.target.id==='purchase-filter'){
    purchaseFilter=e.target.value;document.getElementById('purchase-groups').innerHTML=purchaseGroupHtml();
    document.getElementById('purchase-suggestions').innerHTML=purchaseSuggestionHtml(document.getElementById('purchase-quick').value,document.getElementById('purchase-qty').value)
  }
});
document.addEventListener('submit',function(e){
  if(view!=='Groceries'||listEditorOpen||!['purchase-quick-form','purchase-batch-form'].includes(e.target.id))return;
  e.preventDefault();
  var field=document.getElementById(e.target.id==='purchase-quick-form'?'purchase-quick':'purchase-batch');
  purchaseAddNames(e.target.id==='purchase-quick-form'?[field.value]:field.value.split(/\r?\n/),e.target.id==='purchase-quick-form'?document.getElementById('purchase-qty').value:'')
});
document.addEventListener('click',function(e){
  var button=e.target.closest('[data-purchase-action]');
  if(!button||view!=='Groceries'||listEditorOpen)return;
  var action=button.dataset.purchaseAction;
  if(action==='again'){
    var x=HS.lists.Groceries.find(function(x){return x.id===button.dataset.id&&x.done});if(!x)return;
    if(purchaseDuplicate(x.name)){purchaseFlash(x.name+' is already on your shopping list.');return}
    var record=purchaseCopy(x.name,x);
    if(button.classList.contains('purchase-suggestion')){
      var parsed=purchaseParseLine(document.getElementById('purchase-quick').value,document.getElementById('purchase-qty').value);
      if(parsed.quantity)record.quantity=parsed.quantity
    }
    HS.lists.Groceries.push(record);purchaseFlash(hsave()?x.name+' added.':storageIssue);return
  }

});
var eventSearch='',eventCategory='',eventEditOrigin=null;
function eventGroupRow(x,state){
  var series=!!x.eventOptions?.repeat,key=esc('Events|'+x.id),origin=esc(x._eventOriginal||x.date||''),time=x.time?f12(x.time):'All day';
  if(x.eventOptions?.end)time+=' – '+f12(x.eventOptions.end);
  var date=!x.date?'No date':(x.date!==dk(sel)||eventDuration(x)>0?pd(x.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'');
  if(eventDuration(x)>0)date+=' – '+pd(eventEndDate(x)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  var detail=[date,time,x.eventOptions?.category,x.eventOptions?.location,eventRepeatLabel(x.eventOptions?.repeat)].filter(Boolean).join(' · ');
  return '<div class="gr event-row" data-state="'+state+'">'+(state==='completed'?'<span class="passed-mark">'+checkedCircle()+'</span>':EVENT_CLOCK)+
    '<div class="hm"><b>'+esc(x.name)+'</b><span>'+esc(detail)+'</span>'+(x.body?'<span>'+esc(x.body)+'</span>':'')+
    (series?'<div class="event-occurrence-actions"><button type="button" data-event-action="edit" data-event-id="'+esc(x.id)+'" data-event-origin="'+origin+'">Edit occurrence</button>'+(state!=='cancelled'?'<button type="button" data-event-action="cancel" data-event-id="'+esc(x.id)+'" data-event-origin="'+origin+'">Cancel occurrence</button>':'')+'</div>':'')+'</div>'+
    calItemControl('Events',x.id)+'<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="'+(series?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" data-a="gd" data-i="'+key+'" aria-label="'+(series?'Delete series':'Delete')+'">'+(dar===x.id?'Confirm':'×')+'</button></div>'
}
function eventCategoryOptions(value,all){
  return '<option value="">'+(all?'All categories':'Uncategorised')+'</option>'+eventCategories().map(function(c){return '<option'+(c===value?' selected':'')+'>'+esc(c)+'</option>'}).join('')+(all?'<option value="uncategorised"'+(value==='uncategorised'?' selected':'')+'>Uncategorised</option>':'')
}
function eventGroups(ds,now){
  function matches(x){var term=eventSearch.trim().toLowerCase(),cat=x.eventOptions?.category||'uncategorised';return (!eventCategory||cat===eventCategory)&&(!term||[x.name,x.body,x.eventOptions?.location].join(' ').toLowerCase().includes(term))}
  var records=eventRecords(ds).filter(matches),open=[],completed=[],cancelled=[];
  records.forEach(function(x){({open:open,completed:completed,cancelled:cancelled})[eventState(x,now)].push(x)});
  var upcoming=HS.lists.Events.map(function(x){return eventNext(x,ds)}).filter(function(x){return x&&matches(x)}).sort(tasksByDate);
  return listGroup('Events',ds===dk(now)?'Upcoming today':'Scheduled','open',open,'No upcoming events for this day.')+listGroup('Events','Completed','completed',completed,'Nothing completed yet.')+
    (cancelled.length?listGroup('Events','Cancelled','cancelled',cancelled,''):'')+listGroup('Events','Upcoming','upcoming',upcoming,'No future events.')
}
function eventGroupView(){
  var ds=dk(sel),now=new Date();
  return listSectionStart('Events')+sectionHeader(sectionTitle('Events'),'Events for this day',listSectionProgress('Events',eventRecords(ds),now))+dpanel()+
    (eventCalendarMessage?'<p class="ms" role="status">'+esc(eventCalendarMessage)+'</p>':'')+calPanel('Events')+
    '<div class="event-filters"><input type="search" id="event-search" aria-label="Search events" placeholder="Search events" value="'+esc(eventSearch)+'"><select aria-label="Filter event category" id="event-category-filter">'+eventCategoryOptions(eventCategory,true)+'</select></div>'+
    '<div class="list-groups" id="event-groups">'+eventGroups(ds,now)+'</div><button class="add list-open" type="button" data-a="gnew" data-i="Events">+ Add event</button></div>'
}
function eventUpdateGroups(){var element=document.getElementById('event-groups');if(element)element.innerHTML=eventGroups(dk(sel),new Date())}
document.addEventListener('input',function(e){if(e.target.id==='event-search'){eventSearch=e.target.value;eventUpdateGroups()}});
document.addEventListener('change',function(e){if(e.target.id==='event-category-filter'){eventCategory=e.target.value;eventUpdateGroups()}});
document.addEventListener('click',function(e){
  var btn=e.target.closest?.('[data-event-action]');if(!btn||view!=='Events'||listEditorOpen)return;
  var id=btn.dataset.eventId,origin=btn.dataset.eventOrigin,x=HS.lists.Events.find(function(r){return r.id===id});
  if(!x?.eventOptions?.repeat||!validDay(origin))return;
  if(btn.dataset.eventAction==='edit'){eventEditOrigin=origin;editListId=id;listEditorOpen=true;dar=null;renderAtTop();focusListScreen('list-editor-title');return}
  if(btn.dataset.eventAction==='cancel'){
    var old=JSON.parse(JSON.stringify(x)),item=JSON.parse(JSON.stringify(x));
    item.eventOptions.exceptions=Object.assign({},item.eventOptions.exceptions,{[origin]:{cancelled:true}});
    if(!validEventOptions(item)){eventCalendarMessage='Too many individual occurrence changes.';render();return}
    if(!confirm('Cancel only this occurrence? Other dates stay scheduled.'+(calFind('Events',id)?' Your Apple Calendar copy must be replaced separately.':'')))return;
    var job;try{job=calStage('Events',old,item,false)}catch(err){eventCalendarMessage=err.message;render();return}
    HS.lists.Events=HS.lists.Events.map(function(r){return r.id===id?item:r});if(hsave()){render();if(job)calAdvance(job)}
  }
});
function groupRow(k,x,state){
  if(k==='Events')return eventGroupRow(x,state);
  if(k==='Medicine'&&state==='another-day'&&x.nextDay)return '<div class="gr" data-state="another-day"><div class="hm"><b>'+esc(x.name)+'</b><span>'+esc([x.dose,x.medLabel].filter(Boolean).join(' · '))+'</span></div><button type="button" class="hv med-next-day" data-med-action="view-day" data-med-day="'+esc(x.nextDay)+'" aria-label="View next scheduled day for '+esc(x.name)+'">›</button></div>';
  var hasSlot=x.medSlot!==undefined,locked=hasSlot&&dk(sel)>dk(new Date());
  var done=state==='completed'||(state==='upcoming'&&!!x.done),toggle=k!=='Events'&&state!=='inactive'&&state!=='another-day'&&(state!=='not-taken'||(k==='Medicine'&&hasSlot)),
    key=esc(k+'|'+x.id),toggleKey=key+(hasSlot?'|'+x.medSlot:''),label=esc(x.name+(hasSlot?' '+x.medLabel:''));
  var indicator=toggle?'<button type="button" class="gk'+(done?' on':'')+'" data-a="gt" data-i="'+toggleKey+'" aria-label="'+(k==='Medicine'&&hasSlot?'Log ':'Toggle ')+label+'" aria-pressed="'+done+'"'+(locked?' disabled':'')+'>'+(done?checkedCircle():'')+'</button>':k==='Events'?(done?'<span class="passed-mark">'+checkedCircle()+'</span>':EVENT_CLOCK):'';
  var date=k==='To-do'&&x.date&&x.date!==dk(sel)?pd(x.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
  var series=k==='Events'&&!!x.eventOptions?.repeat;
  var time=x.time?f12(x.time):k==='Events'&&x.date?'All day':'';
  if(k==='Events'&&x.time&&x.eventOptions?.end)time+=' – '+f12(x.eventOptions.end);
  var detail=[date,time,k==='Events'?x.eventOptions?.location:'',series?eventRepeatLabel(x.eventOptions.repeat):'',k==='Medicine'?[x.dose,x.frequency].filter(Boolean).join(' · '):'',x.medLabel,x.medActual?'Taken '+f12(x.medActual):'',x.medStatus==='skipped'?'Skipped':x.medStatus==='missed'?'Missed':'',x.quantity,k==='Groceries'&&state==='completed'?purchaseType(x):''].filter(Boolean).join(' · ');
  return '<div class="gr" data-state="'+state+'">'+indicator+
    '<div class="hm"><b>'+esc(x.name)+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+'</div>'+
    (toggle&&done&&!locked&&!(k==='Medicine'&&hasSlot)?'<button type="button" class="un list-undo" data-a="gt" data-i="'+toggleKey+'" aria-label="Undo '+label+'">Undo</button>':'')+
    (!hasSlot||x.medEditable?(calSection(k)?calItemControl(k,x.id):'')+'<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="'+(series?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" style="'+(dar===x.id?'color:#a33;font-size:14px':'')+'" data-a="gd" data-i="'+key+'" aria-label="'+(series?'Delete series':'Delete')+'">'+(dar===x.id?(series?'Delete series':'Confirm'):'×')+'</button>':'')+'</div>'
}
function listGroup(k,label,state,items,empty){
  return '<section class="list-group" aria-label="'+esc(label)+'" data-group="'+state+'"><h2 class="hs'+(state==='completed'?' s':'')+'">'+esc(label)+'</h2>'+
    (items.length?items.map(function(x){return groupRow(k,x,state)}).join(''):'<p class="empty">'+esc(empty)+'</p>')+'</section>'
}
function gv(k){
  if(k==='To-do')return todoView();
  if(k==='Notes')return noteView();
  if(k==='Groceries')return groceriesView();
  if(k==='Events')return eventGroupView();
  var L=HS.lists[k],ds=dk(sel),now=new Date(),isToday=ds===dk(now),f=L;
  var subtitle={'To-do':'Tasks due by this day',Events:'Events for this day',Medicine:'Your medicine list',Groceries:'Your shopping list',Notes:'Your notes'}[k];
  var heading={'To-do':isToday?'Tasks due by today':'Tasks due by this day',Events:isToday?'Upcoming today':'Scheduled',Medicine:isToday?'To take':ds<dk(now)?'Not logged':'Scheduled',Groceries:'To buy',Notes:'Active notes'}[k];
  var open=[],completed=[],later=[],other=[],notTaken=[];
  if(k==='To-do'){
    later=L.filter(function(x){return x.date&&x.date>ds}).sort(tasksByDate);
    f=L.filter(function(x){return !x.date||x.date<=ds}).sort(tasksByDate)
  }else if(k==='Events')f=eventRecords(ds);
  if(k==='Medicine')f=medEntries(ds).concat(L.filter(function(x){return !visibleMedicine(x)}));
  f.forEach(function(x){
    var state=k==='Events'?eventState(x,now):k==='Medicine'&&!visibleMedicine(x)?'inactive':x.done?'completed':'open';
    if(state==='completed')completed.push(x);
    else if(state==='inactive'||state==='cancelled')other.push(x);
    else if(k==='Medicine'&&['skipped','missed'].includes(x.medStatus))notTaken.push(x);
    else open.push(x)
  });
  var openGroups=k==='Groceries'?PURCHASE_TYPES.map(function(type){
    var items=open.filter(function(x){return purchaseType(x)===type});
    return items.length?listGroup(k,type,'open',items,''):''
  }).join(''):listGroup(k,heading,'open',open,k==='Events'?'No upcoming events for this day.':'Nothing pending.');
  if(!openGroups)openGroups=listGroup(k,heading,'open',[],'Nothing pending.');
  var groups=openGroups+listGroup(k,'Completed','completed',completed,'Nothing completed yet.');
  if(k==='Medicine'){if(notTaken.length)groups+=listGroup(k,'Skipped / Missed','not-taken',notTaken,'');groups+=medPRNSection(ds)}
  if(k==='Medicine'){var upcoming=medOther(ds);if(upcoming.length)groups+=listGroup(k,'Upcoming','another-day',upcoming,'')}
  if(later.length)groups+=listGroup(k,'Upcoming tasks','upcoming',later,'');
  if(other.length&&k!=='Medicine')groups+=listGroup(k,k==='Events'?'Cancelled':'Inactive',k==='Events'?'cancelled':'inactive',other,'');
  return listSectionStart(k)+sectionHeader(sectionTitle(k),subtitle,listSectionProgress(k,f,now))+(isDT(k)||k==='Medicine'?dpanel():'')+(k==='Medicine'?'<button type="button" class="bk med-history-button" data-med-action="medicines">Medicines &amp; History ›</button>':'')+(k==='Medicine'&&medLogMessage?'<p class="ms" role="alert">'+esc(medLogMessage)+'</p>':'')+(k==='Events'&&eventCalendarMessage?'<p class="ms" role="status">'+esc(eventCalendarMessage)+'</p>':'')+
    (calSection(k)?calPanel(k):'')+'<div class="list-groups">'+groups+'</div><button class="add list-open" type="button" data-a="gnew" data-i="'+esc(k)+'">+ Add '+LIST_ITEM_KIND[k]+'</button></div>'
}
// Re-check the visible schedule as time passes or the app returns from the background.
// Never change stored records, interrupt an editor, or close a pending delete confirmation.
var eventViewStamp='';
function eventClockStamp(){
  var now=new Date(),ds=dk(sel);
  return dk(now)+'|'+eventRecords(ds).map(function(x){return eventState(x,now)}).join(',')
}
function updateLiveDate(){
  var current=mid(new Date());
  if(same(today,current))return false;
  if(same(sel,today))sel=current;
  today=current;return true
}
function refreshEventClock(){
  if(privacyHidden){if(updateLiveDate())render();return}
  if(praxisTourLayer||!['home','Events','Medicine'].includes(view)||listEditorOpen||(view==='Medicine'&&medScreen==='log')||dar||document.visibilityState==='hidden')return;
  if(updateLiveDate()||((view==='Events'||view==='home')&&eventClockStamp()!==eventViewStamp))render()
}

var LIST_ITEM_KIND={'To-do':'task',Events:'event',Medicine:'medicine',Groceries:'item',Notes:'note'};
function listSectionStart(k,extra){
  var s=SEC[k];
  return '<div class="sv'+(extra?' '+extra:'')+'" data-section="'+esc(k)+'" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'">'
}
function listEditorTitle(k){return (editListId?'Edit ':'New ')+LIST_ITEM_KIND[k]}
function eventEditorFields(x,editing,body){
  var o=x.eventOptions||{},timed=!!x.time,mode=o.repeat||'';
  var repeatOptions=[['','Never'],['daily','Daily'],['weekly','Weekly'],['weekdays','Selected weekdays'],['monthly','Monthly'],['ordinal','Monthly weekday'],['yearly','Yearly']];
  return '<label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(editing?x.date||'':dk(sel))+'" required>'+
    '<label for="event-end-date">End date</label><input id="event-end-date" type="date" value="'+esc(o.endDate||'')+'">'+
    '<label class="event-all-day" for="event-all-day"><input id="event-all-day" type="checkbox"'+(timed?'':' checked')+'> All day</label>'+
    '<div class="event-times">'+
      '<div><label for="gt">Start time</label><input id="gt" type="time" step="any" value="'+esc(x.time||'')+'"'+(timed?' required':' disabled')+'></div>'+
      '<div><label for="event-end">End time</label><input id="event-end" type="time" step="any" value="'+esc(o.end||'')+'"'+(timed?'':' disabled')+'></div></div>'+
    '<div class="event-extra">'+
      '<label for="event-location">Location</label><input id="event-location" maxlength="160" value="'+esc(o.location||'')+'">'+
      '<label for="gb">Notes</label><textarea id="gb" rows="2">'+esc(body||'')+'</textarea>'+
      '<label for="event-category">Category</label><select id="event-category">'+eventCategoryOptions(o.category||'',false)+'</select>'+
      '<div'+(eventEditOrigin?' hidden':'')+'><label for="event-repeat">Repeat</label><select id="event-repeat">'+repeatOptions.map(function(choice){
        return '<option value="'+choice[0]+'"'+(choice[0]===mode?' selected':'')+'>'+choice[1]+'</option>'
      }).join('')+'</select>'+
      '<div class="event-recurrence" id="event-interval-fields"'+(['weekly','weekdays'].includes(mode)?'':' hidden')+'><label for="event-interval">Every (weeks)</label><input id="event-interval" type="number" min="1" max="99" value="'+(o.interval||1)+'"></div>'+
      '<div class="event-recurrence" id="event-weekday-fields"'+(mode==='weekdays'?'':' hidden')+'><label>Weekdays</label><div class="event-weekdays">'+EVENT_DAYS.map(function(label,i){return '<label><input type="checkbox" value="'+i+'" data-event-weekday'+((o.weekdays||[]).includes(i)?' checked':'')+'>'+label.slice(0,3)+'</label>'}).join('')+'</div></div>'+
      '<div class="event-recurrence" id="event-ordinal-fields"'+(mode==='ordinal'?'':' hidden')+'><label for="event-ordinal">Week of month</label><select id="event-ordinal">'+EVENT_ORDINALS.map(function(v){return '<option value="'+v[0]+'"'+(o.ordinal===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select><label for="event-ordinal-day">Weekday</label><select id="event-ordinal-day">'+EVENT_DAYS.map(function(v,i){return '<option value="'+i+'"'+(o.weekday===i?' selected':'')+'>'+v+'</option>'}).join('')+'</select></div>'+
      '<label for="event-until">Repeat until</label>'+
      '<input id="event-until" type="date" value="'+esc(o.until||'')+'"'+(mode?'':' disabled')+'>'+
      '<p class="event-hint" id="event-repeat-hint"'+(mode?'':' hidden')+'>Leave blank to repeat indefinitely. Monthly and yearly repeats skip dates that don’t exist. Edits here apply to the whole series.</p></div><label for="event-reminder">Reminder</label><select id="event-reminder">'+calOptions(o.reminder||'')+'</select><p class="hp">Confirm the Calendar alert before adding. All-day reminders are relative to midnight; choose a timed event for a precise alert time.</p></div>'
}
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='event-all-day'){
    var start=document.getElementById('gt');
    start.disabled=t.checked;start.required=!t.checked;
    document.getElementById('event-end').disabled=t.checked
  }else if(t.id==='event-repeat'){
    document.getElementById('event-repeat-hint').hidden=!t.value;
    document.getElementById('event-until').disabled=!t.value;
    document.getElementById('event-interval-fields').hidden=!['weekly','weekdays'].includes(t.value);
    document.getElementById('event-weekday-fields').hidden=t.value!=='weekdays';
    document.getElementById('event-ordinal-fields').hidden=t.value!=='ordinal'
  }
});
/* Calendar handoff: a private, short-lived file served entirely by this app's worker. */
var eventCalendarMessage='';
var CALENDAR_CACHE='praxis-calendar-local-v1';
function icsText(value){
  return String(value||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')
}
function icsFold(line){
  var bytes=0,out='',encoder=new TextEncoder();
  for(var ch of line){
    var n=encoder.encode(ch).length;
    if(bytes+n>75){out+='\r\n ';bytes=1}
    out+=ch;bytes+=n
  }
  return out
}
function icsDate(day){return day.replace(/-/g,'')}
function icsTime(time){return time.slice(0,8).replace(/:/g,'').padEnd(6,'0')}
function eventCalendarRule(x){
  var o=x.eventOptions||{};
  if(o.repeat==='weekly'||o.repeat==='weekdays'){
    var rule='FREQ=WEEKLY';
    if(o.interval)rule+=';INTERVAL='+o.interval;
    if(o.repeat==='weekdays')rule+=';'+calDayRule(o.weekdays)+';WKST=MO';
    return rule
  }
  if(o.repeat==='ordinal')return 'FREQ=MONTHLY;BYDAY='+o.ordinal+CAL_DAY[o.weekday];
  return o.repeat?'FREQ='+o.repeat.toUpperCase():''
}
function eventCalendarFile(item){
  var o=item.eventOptions||{},day=icsDate(item.date),timed=!!item.time;
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Praxis//Events//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:praxis-'+item.id+'@praxis.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),
    'SUMMARY:'+icsText(item.name)];
  if(timed){
    lines.push('DTSTART:'+day+'T'+icsTime(item.time));
    if(o.end)lines.push('DTEND:'+icsDate(o.endDate||item.date)+'T'+icsTime(o.end))
  }else{
    lines.push('DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+icsDate(dk(addD(pd(o.endDate||item.date),1))))
  }
  if(o.location)lines.push('LOCATION:'+icsText(o.location));
  if(item.body)lines.push('DESCRIPTION:'+icsText(item.body));
  if(o.repeat){
    lines.push('RRULE:'+eventCalendarRule(item)+(o.until?';UNTIL='+icsDate(o.until)+(timed?'T235959':''):''))
  }
  lines.push('END:VEVENT','END:VCALENDAR');
  return lines.map(icsFold).join('\r\n')+'\r\n'
}
async function purgeCalendarExports(){
  if(typeof caches==='undefined')return;
  try{
    var cache=await caches.open(CALENDAR_CACHE),keys=await cache.keys();
    await Promise.all(keys.map(async function(key){
      var response=await cache.match(key);
      if(!response||!(Number(response.headers.get('X-Praxis-Expires'))>Date.now()))await cache.delete(key)
    }))
  }catch(ignore){}
}
async function openCalendarPayload(file,k,commit){
  if(demoMode||privacyHidden||view!==k||listEditorOpen)return;
  try{
    if(!navigator.serviceWorker?.controller||typeof caches==='undefined'||!crypto.randomUUID)throw Error('Unavailable');
    await purgeCalendarExports();
    var url=new URL('./praxis-calendar-'+crypto.randomUUID()+'.ics',location.href);
    var cache=await caches.open(CALENDAR_CACHE);
    await cache.put(url.href,new Response(file,{headers:{
      'Content-Type':'text/calendar; charset=utf-8','Cache-Control':'no-store','X-Praxis-Expires':String(Date.now()+15*60000)
    }}));
    if(view!==k||listEditorOpen||privacyHidden||demoMode||!commit()){await cache.delete(url.href);return}
    location.href=url.href
  }catch(e){
    calendarStatusSection=k;calendarStatus='Calendar could not open. Your Praxis data is saved. Reopen Praxis online and retry the Calendar reminder.';
    if(view===k&&!listEditorOpen&&!privacyHidden)render()
  }
}
function calSection(k){return ['Habits','Medicine','Events'].includes(k)}
function calOptions(value){return CAL_ALERTS.map(function(row){return '<option value="'+esc(row[0])+'"'+(value===row[0]?' selected':'')+'>'+row[1]+'</option>'}).join('')}
function calTime(t){return typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/.test(t)}
function calValidAlarm(a){return a===''||Object.hasOwnProperty.call(CAL_TRIGGERS,a)}
function calDateRule(n){return n<=28?'BYMONTHDAY='+n:'BYMONTHDAY='+Array.from({length:n},function(_,i){return i+1}).join(',')+';BYSETPOS=-1'}
function calDayRule(days){return 'BYDAY='+Array.from(new Set(days)).sort().map(function(d){return CAL_DAY[d]}).join(',')}
function calFirst(start,end,match){
  var day=pd(start);
  // A selected fixed weekday/date can be at most a few months away. Interval
  // schedules begin at the stored anchor and are bounded by the wizard.
  for(var i=0;i<37000;i++,day=addD(day,1)){
    var key=dk(day);if(end&&key>end)return null;
    if(match(day,key))return key;
  }
  return null
}
function calSpec(id,name,date,time,rule,until,alarm){
  return {id:id,name:name,date:date,time:time||'',rule:rule||'',until:until||'',alarm:alarm||'',end:'',location:'',body:''}
}
function calHabitSlots(h){
  var slots=h.slots||[];
  if(h.type==='daily'&&slots.length>1)return slots.map(function(s){return {key:s,label:SLN[s],time:h.calendarTimes?.[s]||''}});
  var key=slots[0]||'custom';
  return [{key:key,label:slots[0]?SLN[slots[0]]:'Reminder time',time:h.time||h.calendarTimes?.[key]||''}]
}
function calHabitSchedule(h){
  if(!h.reminder||!calValidAlarm(h.reminder)||h.status!=='active')return [];
  var start=h.start||dk(today),end=h.end||'',rule='',select=h.calendarDays||[],monthWeek=h.calendarWeekday;
  var match=function(d){return sched(h,d)};
  if(h.type==='daily')rule='FREQ=DAILY';
  else if(h.type==='weekdays')rule='FREQ=WEEKLY;'+calDayRule(h.days)+';WKST=MO';
  else if(h.type==='weekly'){
    var days=h.restrict?h.days:select;
    if(!days.length)throw Error('Choose fixed weekdays for Calendar reminders.');
    rule='FREQ=WEEKLY;'+calDayRule(days)+';WKST=MO';
    match=function(d){return sched(h,d)&&days.includes(d.getDay())}
  }else if(h.type==='monthly'){
    rule='FREQ=MONTHLY;';
    if(h.mMode==='date')rule+=calDateRule(h.mDate);
    else{
      var weekday=h.mWd===null?monthWeek:h.mWd;
      if(!Number.isInteger(weekday)||weekday<0||weekday>6)throw Error('Choose a fixed reminder weekday.');
      rule+='BYDAY='+(h.mWeek===5?-1:h.mWeek)+CAL_DAY[weekday];
      match=function(d){return sched(h,d)&&d.getDay()===weekday}
    }
  }else if(h.type==='interval'){
    if(h.every>99)throw Error('Calendar reminders support intervals up to 99.');
    rule='FREQ='+({days:'DAILY',weeks:'WEEKLY',months:'MONTHLY'}[h.unit])+';INTERVAL='+h.every;
    if(h.unit==='weeks')rule+=';'+calDayRule(h.iDays.length?h.iDays:[pd(start).getDay()])+';WKST=MO';
    if(h.unit==='months')rule+=';'+calDateRule(pd(h.iDate||start).getDate())
  }
  var slots=calHabitSlots(h);
  if(slots.some(function(s){return !calTime(s.time)}))throw Error('Set an exact reminder time for each selected time of day.');
  if(new Set(slots.map(function(s){return s.time})).size!==slots.length)throw Error('Choose different reminder times.');
  var first=calFirst(start,end,match);
  if(!first)return [];
  return slots.map(function(s,i){return calSpec('habit-'+h.id+'-'+i,h.name,first,s.time,rule,end,h.reminder)})
}
function calMedicineSchedule(x){
  if(!x.calendarReminder||!calValidAlarm(x.calendarReminder)||!visibleMedicine(x))return [];
  var p=x.medPlans?.[x.medPlans.length-1];
  if(!p)throw Error('Choose a medication schedule before adding Calendar reminders.');
  if(p.kind==='prn')return [];
  var start=p.start>p.effective?p.start:p.effective,end=p.end,rule;var resumed=x.medInactive?.[x.medInactive.length-1]?.end;if(resumed&&resumed>start)start=resumed;
  if(p.kind==='interval'&&p.unit==='hours'){
    // An interval that fits evenly into a day can use Calendar's ordinary
    // daily series instead of asking iOS to interpret hourly recurrence.
    if(p.every>=2&&24%p.every===0){
      var step=p.every*60,phase=medMinutes(p.anchor)%step,times=[];
      for(var m=phase;m<1440;m+=step)times.push(medClock(m));
      return times.map(function(t,i){
        var first=calFirst(start,end,function(d,key){return medSlotsForDate(p,key).some(function(slot){return slot.time===t})});
        return first?calSpec('medicine-'+x.id+'-'+i,'Praxis · Medicine reminder',first,t,'FREQ=DAILY',end,x.calendarReminder):null
      }).filter(Boolean)
    }
    var firstHour=calFirst(start,end,function(d,key){return medDue(p,key)&&key>=start});
    if(!firstHour)return [];
    return [calSpec('medicine-'+x.id+'-0','Praxis · Medicine reminder',firstHour,medSlotsForDate(p,firstHour)[0].time,'FREQ=HOURLY;INTERVAL='+p.every,end,x.calendarReminder)]
  }
  if(p.kind==='daily')rule='FREQ=DAILY';
  else if(p.kind==='weekdays')rule='FREQ=WEEKLY;'+calDayRule(p.days.map(function(d){return (d+1)%7}))+';WKST=MO';
  else if(p.kind==='interval')rule='FREQ='+(p.unit==='days'?'DAILY':'WEEKLY')+';INTERVAL='+p.every;
  else rule='FREQ=MONTHLY;BYMONTHDAY='+p.monthDay;
  var times=p.slots.map(function(s,i){return s.when==='exact'?s.time:x.calendarTimes?.[i]||''});
  if(times.some(function(t){return !calTime(t)}))throw Error('Set an exact reminder time for each dose.');
  if(new Set(times).size!==times.length)throw Error('Choose different reminder times for each dose.');
  var first=calFirst(start,end,function(d,key){return medDue(p,key)});
  if(!first)return [];
  return times.map(function(t,i){return calSpec('medicine-'+x.id+'-'+i,'Praxis · Medicine reminder',first,t,rule,end,x.calendarReminder)})
}
function calEventSchedule(x){
  if(!x||!validDay(x.date)||/^cancell?ed$/i.test(x.status||''))return [];
  var o=x.eventOptions||{},first=calFirst(x.date,o.until,function(d,key){return eventStartsOn(x,key)}),out=[];
  function spec(id,event,date,rule,until){
    var options=event.eventOptions||{},s=calSpec(id,event.name,date,event.time,rule,until,options.reminder||'');
    s.end=options.end||'';s.location=options.location||'';s.body=event.body||'';
    if(options.endDate)s.endDate=eventShift(date,eventDuration(event));
    return s
  }
  if(first){
    var s=spec(x.id,x,first,eventCalendarRule(x),o.until);
    var exdates=Object.keys(o.exceptions||{}).filter(function(date){return eventStartsOn(x,date)}).sort();
    if(exdates.length)s.exdates=exdates;
    out.push(s)
  }
  Object.entries(o.exceptions||{}).forEach(function(e){
    if(!e[1].cancelled)out.push(spec(x.id+'-occ-'+e[0],e[1],e[1].date,'',''))
  });
  if(out.length>12)throw Error('Calendar export supports up to 11 individually edited occurrences per repeating event. Keep the other changes in Praxis or split the series.');
  return out
}
function calSpecs(k,x){
  if(!x)return [];
  return k==='Habits'?calHabitSchedule(x):k==='Medicine'?calMedicineSchedule(x):calEventSchedule(x)
}
function calFile(spec){
  var day=icsDate(spec.date),timed=!!spec.time;
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Praxis//Calendar//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:praxis-'+spec.id+'@praxis.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),'SUMMARY:'+icsText(spec.name)];
  if(timed){lines.push('DTSTART:'+day+'T'+icsTime(spec.time));if(spec.end)lines.push('DTEND:'+icsDate(spec.endDate||spec.date)+'T'+icsTime(spec.end))}
  else lines.push('DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+icsDate(dk(addD(pd(spec.endDate||spec.date),1))));
  if(timed&&/^(habit|medicine)-/.test(spec.id)){lines.push('DURATION:PT1M','TRANSP:TRANSPARENT')}
  if(spec.rule)lines.push('RRULE:'+spec.rule+(spec.until?';UNTIL='+icsDate(spec.until)+(timed?'T235959':''):''));
  if(spec.exdates?.length)lines.push((timed?'EXDATE:':'EXDATE;VALUE=DATE:')+spec.exdates.map(function(d){return icsDate(d)+(timed?'T'+icsTime(spec.time):'')}).join(','));
  if(spec.location)lines.push('LOCATION:'+icsText(spec.location));
  if(spec.body)lines.push('DESCRIPTION:'+icsText(spec.body));
  if(spec.alarm)lines.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:'+CAL_TRIGGERS[spec.alarm],'DESCRIPTION:'+icsText(spec.name),'END:VALARM');
  lines.push('END:VEVENT','END:VCALENDAR');return lines.map(icsFold).join('\r\n')+'\r\n'
}
function validCalendarLinks(links){
  if(links===undefined)return true;
  if(!Array.isArray(links))return false;
  var keys=new Set();
  function spec(s){
    return validObject(s)&&typeof s.id==='string'&&/^[A-Za-z0-9_-]{1,170}$/.test(s.id)&&typeof s.name==='string'&&validDay(s.date)&&
      (s.time===''||calTime(s.time))&&(s.end===''||calTime(s.end))&&(s.until===''||validDay(s.until))&&calValidAlarm(s.alarm)&&
      (s.endDate===undefined||(validDay(s.endDate)&&s.endDate>=s.date))&&(s.exdates===undefined||(Array.isArray(s.exdates)&&s.exdates.length<=500&&s.exdates.every(validDay)))&&
      typeof s.body==='string'&&typeof s.location==='string'&&typeof s.rule==='string'&&/^(?:|FREQ=(?:HOURLY|DAILY|WEEKLY|MONTHLY|YEARLY)(?:;[A-Z]+=[A-Z0-9,-]+)*)$/.test(s.rule)
  }
  return links.every(function(l){
    if(!validObject(l)||!calSection(l.section)||!safeId(l.id)||typeof l.name!=='string'||typeof l.removing!=='boolean'||typeof l.opened!=='boolean'||keys.has(l.section+'|'+l.id))return false;
    keys.add(l.section+'|'+l.id);
    return ['copies','pending','target'].every(function(k){return Array.isArray(l[k])&&l[k].length<=12&&l[k].every(spec)&&new Set(l[k].map(function(s){return s.id})).size===l[k].length})&&(!l.removing||l.copies.length>0)&&(!l.opened||l.removing)
  })
}
var calendarStatus='',calendarStatusSection='',calendarBusy=false;
function calFind(k,id){return (HS.calendarLinks||[]).find(function(l){return l.section===k&&l.id===id})}
function calSame(a,b){
  // No needless updates for a medicine whose metadata changed without affecting
  // its future schedule. Date is significant for actual event and recurrence anchors.
  return JSON.stringify(a)===JSON.stringify(b)
}
// Called as part of the same local transaction as the record edit/deletion.
function calStage(k,old,item,want){
  if(!calSection(k)||demoMode)return null;
  var id=(item||old).id,l=calFind(k,id);
  var legacy=k==='Events'&&old&&!old.calendarKnown&&!l&&(want||!item);
  if(item&&k==='Events'&&(!old||old.calendarKnown||want))item.calendarKnown=true;
  if(!l&&!want&&!legacy)return null;
  var target=item?calSpecs(k,item):[];
  if(!l){
    l={section:k,id:id,name:(item||old).name,copies:legacy?calEventSchedule(old):[],pending:[],target:[],removing:false,opened:false};
    HS.calendarLinks=(HS.calendarLinks||[]).concat(l)
  }
  l.name=(item||old).name;
  if(!calSame(l.target,target)||!item||legacy){
    l.target=target;l.pending=target.slice();
    if(l.copies.length){l.removing=true;l.opened=false}else{l.removing=false;l.opened=false}
  }
  if(!l.copies.length&&!l.pending.length){HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==l});return null}
  return l.removing||l.pending.length?{section:k,id:id}:null
}
// A final removal needs no follow-up in the section. Retain the exact old
// Calendar copy in Settings in case the user cancelled the Apple popup.
function calQuiet(l){return l.removing&&l.opened&&l.copies.length===1&&!l.pending.length}
function calCleanupSettings(){
  if(demoMode||privacyHidden||hbad)return '';
  var links=(HS.calendarLinks||[]).filter(calQuiet);
  if(!links.length)return '';
  return '<details id="calendar-cleanup" class="wc calendar-reminder-panel"><summary>Calendar cleanup</summary><p class="hp">Only needed if you cancelled a removal in Apple Calendar. Remove the old entry there, or mark it cleared here if it is already gone.</p><p class="hp" data-calendar-cleanup-status role="status" hidden></p>'+links.map(function(l){
    var attrs=' data-cal-section="'+esc(l.section)+'" data-cal-id="'+esc(l.id)+'"';
    return '<div class="calendar-transfer"><b>'+esc(l.name)+'</b><p class="hp">'+esc(l.section)+(l.copies[0].time?' · '+esc(f12(l.copies[0].time)):'')+'</p><button type="button" class="bk" data-cal-action="retry-cleanup"'+attrs+'>Reopen Apple Calendar</button><button type="button" class="bk" data-cal-action="clear-cleanup"'+attrs+'>Already removed</button></div>'
  }).join('')+'</details>'
}
function calPanel(k){
  if(demoMode||privacyHidden||hbad)return '';
  var links=(HS.calendarLinks||[]).filter(function(l){return l.section===k&&(l.removing||l.pending.length)&&!calQuiet(l)});
  var result=calendarStatus&&calendarStatusSection===k?'<p class="hp" role="status">'+esc(calendarStatus)+'</p>':'';
  if(!links.length)return result;
  return result+'<div class="wc calendar-reminder-panel">'+links.map(function(l){
    var id=esc(l.id),s=l.removing?l.copies[0]:l.pending[0],remaining=l.removing?l.copies.length:l.pending.length,
      time=s&&s.time?' · '+esc(f12(s.time)):'',replacing=l.target.length>0;
    if(l.removing){
      var heading=replacing?'Update Calendar reminder':'Remove Calendar reminder';
      var hint='Remove the '+(remaining>1?'selected':'old')+' entry in Apple Calendar. If it offers Add instead, cancel.';
      if(l.opened){
        var next=remaining>1?'Remove next reminder':'Add updated reminder';
        return '<div class="calendar-transfer"><h3>'+heading+'</h3><b>'+esc(l.name)+time+'</b><p class="hp">'+hint+' Then tap below.</p>'+
          '<button type="button" class="bk calendar-primary" data-cal-action="removed" data-cal-id="'+id+'">'+next+'</button>'+
          '<button type="button" class="ib calendar-retry" data-cal-action="open" data-cal-id="'+id+'">Reopen Apple Calendar</button></div>'
      }
      return '<div class="calendar-transfer"><h3>'+heading+'</h3><b>'+esc(l.name)+time+'</b><p class="hp">'+hint+'</p><button type="button" class="bk calendar-primary" data-cal-action="open" data-cal-id="'+id+'">Open Apple Calendar</button></div>'
    }
    return '<div class="calendar-transfer"><h3>Add Calendar reminder</h3><b>'+esc(l.name)+time+'</b><p class="hp">'+(remaining>1?remaining+' reminders left. ':'')+'Confirm Add and check the alert in Apple Calendar.</p><button type="button" class="bk calendar-primary" data-cal-action="open" data-cal-id="'+id+'">'+(l.copies.length?'Add next reminder':'Add to Calendar')+'</button></div>'
  }).join('')+'</div>'
}
function calItemControl(k,id){
  if(demoMode||hbad||privacyHidden)return '';
  var l=calFind(k,id);if(!l||l.removing||l.pending.length||!l.copies.length)return '';
  return '<button type="button" class="hv calendar-reopen" data-cal-action="reopen" data-cal-id="'+esc(id)+'" aria-label="Open Calendar copy" title="Open Calendar copy">◷</button>'
}
async function calAdvance(job){
  if(!job||demoMode||privacyHidden||view!==job.section||listEditorOpen)return;
  var l=calFind(job.section,job.id);if(!l||calendarBusy)return;
  var removing=l.removing,s=removing?l.copies[0]:l.pending[0];if(!s)return;
  calendarBusy=true;
  // After leaving Praxis we cannot verify what was added, removed or cancelled.
  // Keep an exact copy of the UID for later reopening, and require an explicit
  // user confirmation before dropping an old UID from the removal queue.
  try{await openCalendarPayload(calFile(s),job.section,function(){
    var live=calFind(job.section,job.id);if(live!==l||l.removing!==removing||(removing?l.copies[0]:l.pending[0])!==s)return false;
    if(l.removing)l.opened=true;
    else{l.copies.push(l.pending.shift());l.opened=false}
    if(!hsave())return false;
    calendarStatusSection=job.section;calendarStatus='';
    render();return true
  })}finally{calendarBusy=false}
}
function calAction(action,id,section,button){
  if(demoMode||privacyHidden||hbad||calendarBusy||listEditorOpen)return;
  if(view==='Settings'&&calSection(section)){
    var cleanup=calFind(section,id);if(!cleanup||!calQuiet(cleanup))return;
    if(action==='clear-cleanup'){
      // Keep the existing details element and all other Settings controls intact.
      // Re-rendering the page would collapse the panel and reset mobile scroll.
      var panel=button?.closest('#calendar-cleanup'),row=button?.closest('.calendar-transfer'),y=window.scrollY||0;
      HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==cleanup});
      if(hsave()){
        if(panel&&row){
          var next=row.nextElementSibling||row.previousElementSibling;
          var focused=document.activeElement===button;
          row.remove();
          if(!(HS.calendarLinks||[]).some(calQuiet)){if(undoWideLayout)render();else panel.remove()}
          else if(focused){next?.querySelector?.('[data-cal-action="clear-cleanup"]')?.focus({preventScroll:true})}
          window.scrollTo(0,y);
        }else render()
      }else if(panel){
        var status=panel.querySelector('[data-calendar-cleanup-status]');
        if(status){status.textContent=storageIssue;status.hidden=false}
      }
      return
    }
    if(action==='retry-cleanup'){
      view=section;medScreen='today';medLogDraft=null;renderAtTop();calAdvance({section:section,id:id});return
    }
    return
  }
  if(!calSection(view))return;
  var l=calFind(view,id);if(!l)return;
  if(action==='open'){calAdvance({section:view,id:id});return}
  if(action==='reopen'&&!l.removing&&!l.pending.length&&l.copies.length){
    // For several slots choose an individual copy, not a bulk import that
    // could behave differently in iOS.
    var index=l.copies.length===1?0:Number(prompt('Which Calendar copy? '+l.copies.map(function(s,i){return (i+1)+': '+f12(s.time)}).join(' · '),'1'))-1;
    if(index>=0&&index<l.copies.length)openCalendarPayload(calFile(l.copies[index]),view,()=>true);return
  }
  if(action==='removed'&&l.removing&&l.opened){
    l.copies.shift();l.opened=false;
    if(!l.copies.length)l.removing=false;
    if(!l.copies.length&&!l.pending.length)HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==l});
    if(hsave()){calendarStatusSection=view;calendarStatus='';render();if(l.removing||l.pending.length)calAdvance({section:view,id:id})}
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-cal-action]');if(b?.dataset.calAction){e.preventDefault();calAction(b.dataset.calAction,b.dataset.calId,b.dataset.calSection,b)}
});
function calHabitFields(h){
  if(!h.reminder)return '';
  var slotFields=calHabitSlots(h).map(function(s){
    if(h.time&&calHabitSlots(h).length===1)return '';
    return '<label for="hcal-'+s.key+'">'+esc(s.label)+' · Calendar time</label><input type="time" id="hcal-'+s.key+'" data-hcal-time="'+s.key+'" value="'+esc(s.time)+'">'
  }).join('');
  var days=h.type==='weekly'&&!h.restrict?'<h3>Reminder weekdays</h3><div class="ch">'+WO.map(function(d){
    return chb('calday',d,WDS[d],(h.calendarDays||[]).includes(d))
  }).join('')+'</div>':'';
  var month=h.type==='monthly'&&h.mMode==='week'&&h.mWd===null?'<label for="hcal-weekday">Reminder weekday</label><select id="hcal-weekday"><option value="">Choose weekday</option>'+WO.map(function(d){
    return '<option value="'+d+'"'+(h.calendarWeekday===d?' selected':'')+'>'+WDS[d]+'</option>'
  }).join('')+'</select>':'';
  return slotFields+days+month+'<p class="hp">Calendar alerts repeat on fixed days even if you complete the habit early. Save the reminder, then confirm it in Apple Calendar.</p>'
}
function calMedFields(x){
  if(x.kind==='prn')return '<p class="hp">As-needed doses are logged when taken, not scheduled or exported to Calendar.</p>';
  if(x.kind==='interval'&&x.unit==='hours')return '<label for="med-cal-alert">Reminder</label><select id="med-cal-alert">'+calOptions(x.calendarReminder||'')+'</select><p class="hp">Calendar uses your fixed interval and may need more than one repeating entry. Check that Apple Calendar repeats it correctly before relying on the alert.</p>';
  return '<label for="med-cal-alert">Reminder</label><select id="med-cal-alert">'+calOptions(x.calendarReminder||'')+'</select>'+
    (x.calendarReminder?((['weekly','monthly'].includes(x.kind)?x.slots.slice(0,1):x.slots).map(function(s,i){
      return s.when==='exact'?'':'<label for="med-cal-time-'+i+'">Dose '+(i+1)+' · Calendar time</label><input type="time" id="med-cal-time-'+i+'" value="'+esc(x.calendarTimes?.[i]||'')+'">'
    }).join('')+'<p class="hp">Calendar alerts use a private title (“Praxis · Medicine reminder”), without a medicine name or dose. Choose the times prescribed for you, then confirm each Calendar copy.</p>'):'')
}


function listEditor(k){
  if(k==='To-do')return todoEditor();
  if(k==='Medicine')return medEditor();
  var editing=editListId?HS.lists[k].find(function(x){return x.id===editListId}):null;
  var x=editing||{},title=k==='Events'&&x.eventOptions?.repeat?'Edit event series':listEditorTitle(k),nameLabel=k==='Notes'?'Title':'Name';
  if(k==='Events'&&eventEditOrigin&&editing){x=eventOccurrence(editing,eventEditOrigin);title='Edit occurrence'}
  return listSectionStart(k,'list-editor')+
    '<header class="wt"><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>'+esc(sectionTitle(k))+'</p></header>'+
    '<form id="list-editor-form" aria-labelledby="list-editor-title"><div class="wc">'+
    '<label for="gn">'+nameLabel+'</label><input id="gn" maxlength="80" required placeholder="'+nameLabel+'" value="'+esc(x.name||'')+'">'+
    (k==='Events'?eventEditorFields(x,editing,x.body):isDT(k)?'<label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(editing?x.date||'':dk(sel))+'">':'')+
    (k==='To-do'?'<label for="gt">Time</label><input id="gt" type="time" value="'+esc(x.time||'')+'">':'')+
    (k==='Groceries'?purchaseTypeFields(x,editing)+'<label for="gq">Quantity</label><input id="gq" placeholder="e.g. 2 packs" value="'+esc(x.quantity||'')+'"><label for="purchase-store">Store / Shop</label><input id="purchase-store" maxlength="120" value="'+esc(x.purchaseStore||'')+'"><label for="gb">Notes</label><textarea id="gb" rows="3" maxlength="1000" placeholder="Brand, size or instructions">'+esc(x.body||'')+'</textarea>':'')+
    (k==='Notes'||k==='To-do'?'<label for="gb">Details</label><textarea id="gb" rows="3">'+esc(x.body||'')+'</textarea>':'')+
    '</div><p id="list-editor-error" role="alert" class="ms" hidden></p><div class="list-editor-actions">'+
    '<button type="button" class="bk" data-a="gx">‹ Back</button><button type="submit" class="add" data-a="ga" data-i="'+esc(k)+'">'+(editing?'Save changes':'Save '+LIST_ITEM_KIND[k])+'</button></div>'+
    (k==='Events'&&!demoMode&&x.status!=='cancelled'?'<button type="submit" class="add calendar-add" data-calendar-add>'+(editing&&(calFind(k,x.id)||!x.calendarKnown)?'Save &amp; Update Calendar':'Save &amp; Add to Calendar')+'</button><p class="event-hint calendar-copy-hint">When editing, remove the old entry in Apple Calendar, then add its replacement. For a repeating event this replaces the Calendar series and any individually changed dates; Praxis cannot verify Apple Calendar changes.</p>':'')+'</form></div>'
}
function focusListScreen(id){
  var target=document.getElementById(id);
  if(target&&typeof target.focus==='function')target.focus({preventScroll:true})
}
function listEditorError(message){
  var err=document.getElementById('list-editor-error');
  if(err){err.hidden=false;err.textContent=message}
}
document.addEventListener('submit',function(e){
  if(e.target.id!=='list-editor-form')return;
  e.preventDefault();
  if(listEditorOpen)gact('ga',view,!!e.submitter?.hasAttribute('data-calendar-add'))
});
function eventSave(addToCalendar){
  if(!listEditorOpen||view!=='Events')return;
  var L=HS.lists.Events,old=editListId?L.find(function(x){return x.id===editListId}):null;
  function field(id){return document.getElementById(id)}
  function val(id){return field(id).value}
  function fail(message,id){listEditorError(message);if(id)field(id).focus()}
  var n=val('gn').trim(),date=val('gdte'),allDay=field('event-all-day').checked,time=allDay?'':val('gt'),end=allDay?'':val('event-end'),endDate=val('event-end-date'),repeat=eventEditOrigin?'':val('event-repeat'),until=repeat?val('event-until'):'';
  if(!n)return fail('Enter a name.','gn');
  if(!validDay(date))return fail('Choose a date for this event.','gdte');
  if(!allDay&&!time)return fail('Choose a start time or switch on All day.','gt');
  if(endDate&&(!validDay(endDate)||endDate<date||eventDayGap(date,endDate)>3660))return fail('Choose an end date on or after the start date (up to 10 years).','event-end-date');
  if(time&&endDate>date&&!end)return fail('Choose an end time for a multi-day event.','event-end');
  if(end&&new Date((endDate||date)+'T'+end)<=new Date(date+'T'+time))return fail('Choose an end time after the start time, or choose a later end date.','event-end');
  if(until&&(!validDay(until)||until<date))return fail('Choose a repeat end date on or after the event date.','event-until');
  var o={location:val('event-location').trim(),repeat:repeat,until:until,end:end};
  if(endDate&&endDate!==date)o.endDate=endDate;
  var reminder=val('event-reminder');if(reminder)o.reminder=reminder;
  var category=val('event-category');if(category)o.category=category;
  if(['weekly','weekdays'].includes(repeat)){
    var interval=Number(val('event-interval'));if(!Number.isInteger(interval)||interval<1||interval>99)return fail('Choose a weekly interval from 1 to 99.','event-interval');
    if(interval!==1)o.interval=interval;
  }
  if(repeat==='weekdays'){o.weekdays=Array.from(document.querySelectorAll('[data-event-weekday]:checked')).map(function(c){return +c.value});if(!o.weekdays.length)return fail('Choose at least one weekday.')}
  if(repeat==='ordinal'){o.ordinal=+val('event-ordinal');o.weekday=+val('event-ordinal-day')}
  var changed={name:n,date:date,time:time,body:val('gb').trim(),eventOptions:o};
  var item=Object.assign({},old||{id:uid(),done:false},changed);
  if(eventEditOrigin&&old){
    item=JSON.parse(JSON.stringify(old));item.eventOptions.exceptions=Object.assign({},item.eventOptions.exceptions,{[eventEditOrigin]:changed});
  }else if(old?.eventOptions?.exceptions&&repeat)o.exceptions=old.eventOptions.exceptions;
  else if(old?.eventOptions?.exceptions&&!repeat&&!confirm('Changing to a non-repeating event removes individual recurrence changes. Continue?'))return;
  if(!validEventOptions(item))return fail('Check the event dates, recurrence and individual occurrence changes.');
  if(repeat&&!calFirst(date,until,function(d,key){return eventStartsOn(item,key)}))return fail('No matching date in this recurrence. Change the repeat or repeat end date.');
  var job;
  try{job=calStage('Events',old,item,!!addToCalendar||!!reminder)}catch(e){return fail(e.message)}
  HS.lists.Events=old?L.map(function(x){return x.id===old.id?item:x}):L.concat(item);
  if(!hsave())return fail(storageIssue);
  editListId=null;eventEditOrigin=null;listEditorOpen=false;eventCalendarMessage='';renderAtTop();focusSectionAdd();if(job)calAdvance(job)
}
function gact(a,i,addToCalendar){
 var p=(i||'').split('|'),k=p[0]||view;
 if(LK.indexOf(k)<0)return;
 if(k==='Events'&&['gnew','ge','gx'].includes(a))eventEditOrigin=null;
 if(k==='Events'&&a==='ga'){eventSave(addToCalendar);return}
 var L=HS.lists[k],calJob=null;
 if(k==='Groceries'&&a==='gt'){purchaseToggle(p[1]);return}
 if(a==='mday'||a==='mback'||a==='mkind'||a==='mgoto'){
  if(view!=='Medicine'||!listEditorOpen||!medDraft)return;
  syncMedDraft();
  if(a==='mback'){openMedStep(Math.max(1,medStep-1));return}
  if(a==='mgoto'){if(medStep===3&&['1','2'].includes(p[1]))openMedStep(Number(p[1]));return}
  if(a==='mkind'){selectMedKind(p[1]);return}
  var d=Number(p[1]);if(!Number.isInteger(d)||d<0||d>6||medStep!==2)return;
  if(medDraft.kind==='weekly')medDraft.weeklyDay=d;
  else medDraft.days=medDraft.days.includes(d)?medDraft.days.filter(function(x){return x!==d}):medDraft.days.concat(d);
  render();document.querySelector('[data-a="mday"][data-i="Medicine|'+d+'"]')?.focus({preventScroll:true});return
 }
 if(a==='gt'){
  var record=L.find(function(x){return x.id===p[1]});
  if(k==='To-do'){todoToggle(record,p[2]||'');return}
  if(k==='Medicine'&&record&&record.medPlans){medToggle(record,p[2]);return}
  if(record)record.done=!record.done
 }
 else if(a==='gd'){if(dar===p[1]){var deleted=L.find(function(x){return x.id===p[1]});if(k==='Medicine'&&deleted&&(medLatestLog(deleted)||deleted.done)){dar=null;medChangeLife(deleted,'archive');return}if(calSection(k)&&deleted)calJob=calStage(k,deleted,null,false);HS.lists[k]=L.filter(function(x){return x.id!==p[1]});dar=null}else{dar=p[1];render();return}}
 else if(a==='gnew'||a==='ge'){
  if(view!==k||listEditorOpen||(a==='ge'&&!L.some(function(x){return x.id===p[1]})))return;
  editListId=a==='ge'?p[1]:null;if(k==='Medicine')beginMedDraft(L.find(function(x){return x.id===editListId}));listEditorOpen=true;dar=null;renderAtTop();focusListScreen('list-editor-title');return
 }
 else if(a==='gx'){
  editListId=null;listEditorOpen=false;renderAtTop();focusSectionAdd();return
 }
 else if(a==='ga'){
  if(!listEditorOpen||view!==k)return;
  if(k==='To-do'){todoSave();return}
  if(k==='Medicine'){medSubmit();return}
  var input=document.getElementById('gn'),n=input.value.trim();
  if(!n){listEditorError('Enter a '+(k==='Notes'?'title':'name')+'.');input.focus();return}
  var t=document.getElementById('gt'),b=document.getElementById('gb'),dt=document.getElementById('gdte'),q=document.getElementById('gq'),old=editListId?L.find(function(x){return x.id===editListId}):null;
  var item={id:old?old.id:uid(),name:n,time:t?t.value:(old?old.time||'':''),body:b?b.value.trim():(old?old.body||'':''),date:dt?dt.value:(old?old.date||'':''),done:old?old.done:false};
  if(old)item=Object.assign({},old,item);
  if(k==='Events'){
    if(!validDay(item.date)){listEditorError('Choose a date for this event.');dt.focus();return}
    var allDay=document.getElementById('event-all-day').checked,end=document.getElementById('event-end'),
      repeat=document.getElementById('event-repeat').value,until=document.getElementById('event-until');
    if(allDay)item.time='';
    else if(!item.time){listEditorError('Choose a start time or switch on All day.');t.focus();return}
    item.eventOptions={location:document.getElementById('event-location').value.trim(),repeat:repeat,
      until:repeat?until.value:'',end:allDay?'':end.value};
     var reminder=document.getElementById('event-reminder').value;if(reminder)item.eventOptions.reminder=reminder;
    if(item.eventOptions.end&&!(new Date(item.date+'T'+item.eventOptions.end)>new Date(item.date+'T'+item.time))){
      listEditorError('Choose an end time after the start time on the same day.');end.focus();return
    }
    if(item.eventOptions.until&&item.eventOptions.until<item.date){
      listEditorError('Choose a repeat end date on or after the event date.');until.focus();return
    }
  }
  if(k==='To-do'&&item.time&&!validDay(item.date)){
    listEditorError('Choose a date if you set a time for this task.');dt.focus();return
  }
  if(q&&k==='Groceries'){
     item.quantity=q.value.trim();
     item.purchaseType=purchaseType({purchaseType:document.getElementById('purchase-type').value});
     item.purchaseStore=document.getElementById('purchase-store').value.trim();
     if(!item.done&&purchaseDuplicate(item.name,item.id)&&!confirm('This item is already on your shopping list. Add another entry anyway?')){listEditorError('Item already on your shopping list.');return}
   }
  if(k==='Events'){try{calJob=calStage(k,old,item,!!addToCalendar||!!item.eventOptions.reminder)}catch(e){listEditorError(e.message);return}}
   HS.lists[k]=old?L.map(function(x){return x.id===old.id?item:x}):L.concat(item);
  if(!hsave()){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;
   if(k==='Events')eventCalendarMessage='';
   renderAtTop();focusSectionAdd();
   if(calJob)calAdvance(calJob);
   return
 }else return;
 var saved=hsave();render();if(saved&&calJob)calAdvance(calJob)
}
function focusSectionAdd(){
  var button=document.querySelector?.('#app [data-a="gnew"]');
  if(button)button.focus({preventScroll:true})
}
/* --- Medication schedule foundation (local; no reminder delivery) --- */
var medDraft=null,medStep=1,medLogMessage='';
/* Medicine records preserve the old medTaken format while storing richer logs
   separately. Old check marks have no invented intake time. */
var medScreen='today',medHistoryTab='medicines',medHistoryDays=30,medHistoryFilter='',medLogDraft=null;
function medDayNumber(day){return Math.round(Date.parse(day+'T00:00:00Z')/86400000)}
function medMinutes(t){return Number(t.slice(0,2))*60+Number(t.slice(3,5))}
function medClock(min){return String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0')}
function medSlotsForDate(p,day){
  if(!p||!validDay(day)||day<p.start||day<p.effective||(p.end&&day>p.end)||p.kind==='prn')return [];
  var gap=medDayNumber(day)-medDayNumber(p.start);
  if(p.kind==='interval'){
    if(p.unit==='hours'){
      var period=p.every*60,anchor=medMinutes(p.anchor),elapsed=gap*1440-anchor;
      var first=(((-elapsed)%period)+period)%period;
      if(!gap&&first<anchor)first=anchor;
      var slots=[];for(var m=first;m<1440;m+=period)slots.push({when:'exact',time:medClock(m),amount:p.slots[0]?.amount||''});
      return slots
    }
    return gap%(p.every*(p.unit==='weeks'?7:1))===0?p.slots:[]
  }
  return p.kind==='daily'||(p.kind==='monthly'?Number(day.slice(-2))===p.monthDay:p.days.includes((pd(day).getDay()+6)%7))?p.slots:[]
}
function medPausedOn(x,day){
  return (x.medInactive||[]).some(function(r){return day>=r.start&&(!r.end||day<r.end)})
}
function medLogValue(x,day,i){
  var detail=x.medLogs?.[day]?.[String(i)];
  if(detail)return detail;
  return (x.medTaken?.[day]||[]).includes(i)?{status:'taken',time:'',amount:'',note:''}:null
}
function validMedRecord(x){
  if(x.medNotes!==undefined&&(typeof x.medNotes!=='string'||x.medNotes.length>2000))return false;
  if(x.medInactive!==undefined&&(!Array.isArray(x.medInactive)||!x.medInactive.every(function(r,i,a){
    return validObject(r)&&validDay(r.start)&&(r.end===''||(validDay(r.end)&&r.end>=r.start))&&(!i||(a[i-1].end&&a[i-1].end<=r.start))
  })))return false;
  if(x.medPlans===undefined)return x.medTaken===undefined&&x.medLogs===undefined&&x.medPRN===undefined;
  var plans=x.medPlans;
  if(!Array.isArray(plans)||!plans.length||!plans.every(function(p,i){
    return validObject(p)&&validDay(p.effective)&&(!i||p.effective>plans[i-1].effective)&&validDay(p.start)&&
      (p.end===''||(validDay(p.end)&&p.end>=p.start))&&typeof p.dose==='string'&&p.dose.length<=160&&
      ['daily','weekdays','monthly','interval','prn'].includes(p.kind)&&Array.isArray(p.days)&&p.days.every(function(d){return Number.isInteger(d)&&d>=0&&d<7})&&
      new Set(p.days).size===p.days.length&&(p.kind==='weekdays'?p.days.length>0:p.days.length===0)&&
      (p.kind!=='monthly'||(Number.isInteger(p.monthDay)&&p.monthDay>=1&&p.monthDay<=31))&&
      (p.kind!=='interval'||(['hours','days','weeks'].includes(p.unit)&&Number.isInteger(p.every)&&p.every>=1&&p.every<=(p.unit==='hours'?24:99)&&(p.unit!=='hours'||calTime(p.anchor))))&&
      Array.isArray(p.slots)&&p.slots.length>=1&&p.slots.length<=12&&(!(['monthly','prn'].includes(p.kind)||(p.kind==='interval'&&p.unit==='hours'))||p.slots.length===1)&&p.slots.every(function(slot){
        return validObject(slot)&&Object.hasOwnProperty.call(MED_TIMES,slot.when)&&(slot.amount===undefined||(typeof slot.amount==='string'&&slot.amount.length<=160))&&
          (slot.when==='exact'?/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(slot.time):slot.time==='')
      })
  }))return false;
  if(x.medTaken!==undefined&&(!validObject(x.medTaken)||!Object.keys(x.medTaken).every(function(day){
    var ids=x.medTaken[day],slots=medSlotsForDate(medicinePlan(x,day),day);
    return validDay(day)&&Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(function(i){return Number.isInteger(i)&&i>=0&&i<slots.length})
  })))return false;
  function log(r){return validObject(r)&&['taken','skipped','missed'].includes(r.status)&&(r.time===''||calTime(r.time))&&typeof r.amount==='string'&&r.amount.length<=160&&typeof r.note==='string'&&r.note.length<=1000}
  if(x.medLogs!==undefined&&(!validObject(x.medLogs)||!Object.keys(x.medLogs).every(function(day){
    var rows=x.medLogs[day],slots=medSlotsForDate(medicinePlan(x,day),day);
    return validDay(day)&&validObject(rows)&&Object.keys(rows).every(function(i){
      var row=rows[i];return /^\d+$/.test(i)&&String(+i)===i&&Number(i)<slots.length&&log(row)&&
        ((row.status==='taken')===(x.medTaken?.[day]||[]).includes(Number(i)))
    })
  })))return false;
  if(x.medPRN!==undefined&&(!Array.isArray(x.medPRN)||new Set(x.medPRN.map(function(r){return r.id})).size!==x.medPRN.length||!x.medPRN.every(function(r){
    return safeId(r.id)&&validDay(r.day)&&log(r)&&r.status==='taken'&&medicinePlan(x,r.day)?.kind==='prn'&&r.day>=medicinePlan(x,r.day).start&&(!medicinePlan(x,r.day).end||r.day<=medicinePlan(x,r.day).end)
  })))return false;
  return true
}
function medicinePlan(x,day){
  var plans=x.medPlans||[];
  for(var i=plans.length-1;i>=0;i--)if(plans[i].effective<=day)return plans[i];
  return null
}
function medDue(plan,day){return medSlotsForDate(plan,day).length>0}
function medDayText(day){return pd(day).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function medSlotText(slot){return slot.when==='exact'?f12(slot.time):MED_TIMES[slot.when]}
function medEntries(ds){
  var entries=[];
  HS.lists.Medicine.filter(visibleMedicine).forEach(function(x){
    if(!x.medPlans){entries.push({id:x.id,name:x.name,done:!!x.done,dose:x.dose,frequency:x.frequency,time:x.time});return}
    var p=medicinePlan(x,ds),slots=medSlotsForDate(p,ds);
    if(medPausedOn(x,ds))return;
    slots.forEach(function(slot,i){
      var label=medSlotText(slot),r=medLogValue(x,ds,i),status=r?.status||'';
      entries.push({id:x.id,name:x.name,done:status==='taken',medStatus:status,medActual:r?.time||'',dose:r?.amount||slot.amount||p.dose,
        medSlot:i,medHomeTime:slot.when==='any'?'':label,medLabel:slots.length>1?'Dose '+(i+1)+' · '+label:label,medEditable:i===0})
    })
  });
  return entries
}
function medNextDay(x,after){
  var plans=x.medPlans||[],next=dk(addD(pd(after),1));
  for(var i=0;i<plans.length;i++){
    var p=plans[i];if(p.kind==='prn')continue;
    var start=[next,p.start,p.effective].sort().pop(),end=p.end||'9999-12-31';
    if(plans[i+1]&&plans[i+1].effective<=end)end=dk(addD(pd(plans[i+1].effective),-1));
    if(start>end)continue;
    // The longest supported interval is 99 weeks. Start at the first eligible
    // date even when a prescription begins several years from today.
    for(var j=0,d=pd(start);j<=700&&dk(d)<=end;j++,d=addD(d,1)){
      var day=dk(d),slots=medSlotsForDate(p,day);
      if(slots.length&&!medPausedOn(x,day))return {day:day,plan:p,slots:slots}
    }
  }
  return null
}
function medOther(ds){
  return HS.lists.Medicine.filter(visibleMedicine).map(function(x){
    var n=medNextDay(x,ds);if(!n)return null;
    var date=medDayText(n.day)+(n.day.slice(0,4)!==ds.slice(0,4)?' '+n.day.slice(0,4):'');
    var timing=n.slots[0].when==='any'?'':medSlotText(n.slots[0]);
    return {id:x.id,name:x.name,dose:n.slots[0].amount||n.plan.dose,medLabel:'Next: '+date+(timing?' · '+timing:'')+(n.slots.length>1?' +'+(n.slots.length-1):''),nextDay:n.day}
  }).filter(Boolean).sort(function(a,b){return a.nextDay.localeCompare(b.nextDay)||a.name.localeCompare(b.name)})
}
function medLocalNow(){var d=new Date();return medClock(d.getHours()*60+d.getMinutes())}
function medSetLog(x,day,i,status,time,amount,note){
  var slots=medSlotsForDate(medicinePlan(x,day),day);
  if(!validDay(day)||day>dk(new Date())||!Number.isInteger(i)||i<0||i>=slots.length||!['','taken','skipped','missed'].includes(status)||(time&&!calTime(time)))return false;
  var days=Object.assign({},x.medTaken),ids=(days[day]||[]).filter(function(n){return n!==i});
  if(status==='taken')ids.push(i);
  if(ids.length)days[day]=ids;else delete days[day];
  var logs=Object.assign({},x.medLogs),row=Object.assign({},logs[day]);
  if(status)row[String(i)]={status:status,time:time||'',amount:amount||'',note:note||''};else delete row[String(i)];
  if(Object.keys(row).length)logs[day]=row;else delete logs[day];
  x.medTaken=days;x.medLogs=logs;
  return hsave()
}
function medToggle(x,slot){
  var ds=dk(sel),i=Number(slot),slots=medSlotsForDate(medicinePlan(x,ds),ds);
  if(privacyHidden||!visibleMedicine(x)||medPausedOn(x,ds)||ds>dk(new Date())||!/^\d+$/.test(slot||'')||i>=slots.length)return;
  medOpenLog(x,ds,i,false,'')
}
function medActionButton(action,label,x,extra){
  return '<button type="button" class="bk med-action" data-med-action="'+action+'"'+(x?' data-med-id="'+esc(x.id)+'"':'')+(extra||'')+'>'+esc(label)+'</button>'
}
function medCurrentPlan(x,day){return medicinePlan(x,day)||x.medPlans?.[0]}
function medLabelPlan(p){
  if(!p)return 'No schedule';
  if(p.kind==='prn')return 'As needed';
  if(p.kind==='interval')return 'Every '+p.every+' '+p.unit+(p.unit==='hours'?' · first '+f12(p.anchor):'');
  if(p.kind==='monthly')return 'Monthly · day '+p.monthDay;
  if(p.kind==='weekdays')return p.days.map(function(d){return MED_DAYS[d].slice(0,3)}).join(', ');
  return 'Every day'
}
function medLifeStatus(x){
  var p=medCurrentPlan(x,dk(new Date()));
  if(x.status==='archived')return 'Discontinued';
  if(x.status==='inactive'||x.status==='paused')return 'Paused';
  if(p?.end&&p.end<dk(new Date()))return 'Course ended';
  return 'Active'
}
function medPRNSection(ds){
  var rows=HS.lists.Medicine.filter(function(x){
    var p=medicinePlan(x,ds);return visibleMedicine(x)&&!medPausedOn(x,ds)&&p?.kind==='prn'&&ds>=p.start&&(!p.end||ds<=p.end)
  });
  if(!rows.length)return '';
  return '<section class="list-group" aria-label="As needed"><h2 class="hs">As needed</h2>'+rows.map(function(x){
    var p=medicinePlan(x,ds),logs=(x.medPRN||[]).filter(function(r){return r.day===ds});
    return '<div class="gr med-prn" data-state="open"><div class="hm"><b>'+esc(x.name)+'</b><span>'+esc(p.dose||'As prescribed')+' · '+logs.length+' logged</span>'+
      logs.map(function(r){return '<button type="button" class="med-log-link" data-med-action="prnlog" data-med-id="'+esc(x.id)+'" data-med-day="'+ds+'" data-med-log="'+esc(r.id)+'">'+esc(r.time?f12(r.time):'Time not recorded')+(r.amount?' · '+esc(r.amount):'')+' · Edit</button>'}).join('')+'</div>'+
      (ds<=dk(new Date())?medActionButton('prnlog','Log dose',x,' data-med-day="'+ds+'"'):'')+'</div>'
  }).join('')+'</section>'
}
function medHistoryRows(days,id){
  var end=dk(new Date()),start=dk(addD(pd(end),1-days)),rows=[];
  HS.lists.Medicine.filter(function(x){return !id||x.id===id}).forEach(function(x){
    for(var d=pd(start);dk(d)<=end;d=addD(d,1)){
      var day=dk(d),p=medicinePlan(x,day),slots=medSlotsForDate(p,day),paused=medPausedOn(x,day);
      slots.forEach(function(slot,i){
        var r=medLogValue(x,day,i);
        // Do not assume unlogged doses during a paused/discontinued course were due.
        if(!r&&(paused||(!visibleMedicine(x)&&!x.medInactive?.length)))return;
        rows.push({x:x,day:day,slot:i,scheduled:medSlotText(slot),sortTime:r?.time||(slot.when==='exact'?slot.time:({morning:'07:00',noon:'12:00',afternoon:'15:00',evening:'18:00',night:'21:00',any:'99:99'})[slot.when]),status:r?.status||'',time:r?.time||'',amount:r?.amount||slot.amount||p.dose,note:r?.note||'',prn:false})
      });
      (x.medPRN||[]).filter(function(r){return r.day===day}).forEach(function(r){rows.push({x:x,day:day,logId:r.id,scheduled:'As needed',sortTime:r.time||'99:99',status:'taken',time:r.time,amount:r.amount||p?.dose||'',note:r.note,prn:true})})
    }
  });
  return rows.sort(function(a,b){return b.day.localeCompare(a.day)||a.sortTime.localeCompare(b.sortTime)||a.x.name.localeCompare(b.x.name)})
}
function medReportStats(rows){
  var scheduled=rows.filter(function(r){return !r.prn}),count=function(status){return scheduled.filter(function(r){return r.status===status}).length};
  return {total:scheduled.length,taken:count('taken'),skipped:count('skipped'),missed:count('missed'),unlogged:count(''),prn:rows.length-scheduled.length}
}
function medStatusText(status){return ({taken:'Taken',skipped:'Skipped',missed:'Missed','':'Not logged'})[status]||'Not logged'}
function medHistoryScreen(){
  var records=HS.lists.Medicine,tab=medHistoryTab,rows=tab==='history'?medHistoryRows(medHistoryDays,medHistoryFilter):[],st=medReportStats(rows);
  var controls='<div class="med-tabs"><button type="button" class="bk" data-med-action="medicines" aria-pressed="'+(tab==='medicines')+'">My medicines</button><button type="button" class="bk" data-med-action="history" aria-pressed="'+(tab==='history')+'">History & reports</button></div>';
  var groups='';
  if(tab==='medicines'){
    ['Active','Paused','Discontinued','Course ended'].forEach(function(status){
      var list=records.filter(function(x){return medLifeStatus(x)===status});
      if(!list.length)return;
      groups+='<h2 class="hs">'+status+'</h2>'+list.map(function(x){
        var p=x.medPlans?.[x.medPlans.length-1],dose=p?.dose||x.dose||'',action=status==='Active'?medActionButton('pause','Pause',x):status==='Paused'?medActionButton('resume','Resume',x):status==='Discontinued'?medActionButton('resume','Resume',x):'';
        return '<section class="gr med-record"><div class="hm med-record-info"><h3>'+esc(x.name)+'</h3><span>'+esc([dose,medLabelPlan(p)].filter(Boolean).join(' · '))+'</span>'+
          (p?'<span>'+esc(medDayText(p.start))+(p.end?' – '+esc(medDayText(p.end)):' · Ongoing')+'</span>':'')+
          (x.medNotes?'<span class="med-note">'+esc(x.medNotes)+'</span>':'')+'</div>'+
          '<div class="med-record-actions"><button type="button" class="bk med-action" data-a="ge" data-i="Medicine|'+esc(x.id)+'">Edit</button>'+medActionButton('show-history','History',x)+action+
          (status==='Discontinued'?'':medActionButton('archive','Discontinue',x))+'</div></section>'
      }).join('')
    });
    if(!groups)groups='<p class="empty">No medicines yet.</p>';
    groups+='<button class="add" data-a="gnew" data-i="Medicine">+ Add medicine</button>'
  }else{
    groups='<div class="wc med-report-controls"><label for="med-history-range">Period</label><select id="med-history-range">'+medOptions({'7':'Last 7 days','30':'Last 30 days','90':'Last 90 days'},String(medHistoryDays))+'</select>'+
    '<label for="med-history-filter">Medicine</label><select id="med-history-filter"><option value="">All medicines</option>'+records.map(function(x){return '<option value="'+esc(x.id)+'"'+(medHistoryFilter===x.id?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></div>'+
    '<div class="wc med-report-summary"><h3>Scheduled doses</h3><b class="med-adherence">'+(st.total?Math.round(100*st.taken/st.total)+'%':'–')+'</b><p class="hp">'+st.taken+' taken of '+st.total+' scheduled · '+st.prn+' as-needed doses</p><div class="bar"><i style="width:'+(st.total?100*st.taken/st.total:0)+'%"></i></div><div class="med-stat-grid">'+[['Taken',st.taken],['Skipped',st.skipped],['Missed',st.missed],['Not logged',st.unlogged]].map(function(x){return '<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>'}).join('')+'</div><p class="hp">Includes today’s scheduled doses. Unlogged doses are not automatically missed.</p></div>';
    groups+='<h2 class="hs">Dose history</h2>'+(rows.length?rows.map(function(r){return '<div class="gr med-history-row" data-state="'+(r.status==='taken'?'completed':'open')+'"><div class="hm"><b>'+esc(r.x.name)+'</b><span>'+esc(medDayText(r.day)+' · '+r.scheduled)+'</span><span>'+esc(medStatusText(r.status)+(r.time?' · '+f12(r.time):'')+(r.amount?' · '+(r.status==='taken'?'':'Planned ')+r.amount:''))+'</span>'+(r.note?'<span>'+esc(r.note)+'</span>':'')+'</div>'+medActionButton(r.prn?'prnlog':'log','Edit log',r.x,' data-med-day="'+r.day+'"'+(r.prn?' data-med-log="'+esc(r.logId)+'"':' data-med-index="'+r.slot+'"'))+'</div>'}).join(''):'<p class="empty">No doses in this period.</p>')
  }
  return listSectionStart('Medicine','med-history-page')+sectionHeader('Medicines & History','Your private medical records')+'<button type="button" class="bk med-back" data-med-action="today">‹ Back</button>'+controls+
    '<div class="med-report-buttons">'+medActionButton('pdf','Medication list (PDF)')+(tab==='history'?medActionButton('history-pdf','History report (PDF)'):'')+'</div>'+groups+'</div>'
}
function medLogScreen(){
  var d=medLogDraft,x=HS.lists.Medicine.find(function(r){return r.id===d.id}),p=medicinePlan(x,d.day),slot=medSlotsForDate(p,d.day)[d.index];
  return listSectionStart('Medicine','list-editor med-log-page')+sectionHeader(d.prn?'Log as-needed dose':'Dose log',x.name)+
    '<form id="med-log-form"><div class="wc"><h3>'+esc(medDayText(d.day))+(slot?' · '+esc(medSlotText(slot)):'')+'</h3>'+
    (!d.prn?'<label for="med-log-status">Status</label><select id="med-log-status">'+medOptions({'':'Not logged',taken:'Taken',skipped:'Skipped',missed:'Missed'},d.status)+'</select>':'')+
    '<div id="med-intake-fields"'+(!d.prn&&d.status!=='taken'?' hidden':'')+'><label for="med-log-time">Actual time taken</label><input id="med-log-time" type="time" value="'+esc(d.time)+'"><label for="med-log-amount">Amount taken</label><input id="med-log-amount" maxlength="160" value="'+esc(d.amount)+'"></div><div id="med-log-note-field"'+(!d.prn&&!d.status?' hidden':'')+'><label for="med-log-note">Notes</label><textarea id="med-log-note" rows="3" maxlength="1000">'+esc(d.note)+'</textarea></div><p class="hp">Only record what actually happened. This does not alter your prescribed schedule or Calendar alerts.</p><p role="alert" id="med-log-error" class="ms" hidden></p></div><div class="list-editor-actions"><button type="button" class="bk" data-med-action="cancel-log">‹ Back</button><button type="submit" class="add">Save log</button></div>'+(d.prn&&d.logId?medActionButton('remove-prn','Remove this log',x):'')+'</form></div>'
}
function medOpenLog(x,day,i,prn,logId){
  if(!x||!validDay(day)||day>dk(new Date()))return;
  var p=medicinePlan(x,day),slots=medSlotsForDate(p,day);
  if(prn?(!p||p.kind!=='prn'||day<p.start||(p.end&&day>p.end)):(!Number.isInteger(i)||i<0||i>=slots.length))return;
  var r=prn?(x.medPRN||[]).find(function(r){return r.id===logId&&r.day===day}):medLogValue(x,day,i);
  if(logId&&!r)return;
  medLogDraft={id:x.id,day:day,index:i,prn:prn,logId:logId||'',back:view==='home'?'home':medScreen,status:r?.status||'taken',time:r?r.time:day===dk(new Date())?medLocalNow():'',amount:r?.amount||(!prn?slots[i].amount:'')||p.dose,note:r?.note||''};
  view='Medicine';medScreen='log';renderAtTop()
}
function medFinishLog(){
  var back=medLogDraft?.back||'today';medLogDraft=null;if(back==='home'){view='home';medScreen='today'}else medScreen=back;renderAtTop()
}
function medLogError(msg){var el=document.getElementById('med-log-error');if(el){el.hidden=false;el.textContent=msg}}
function medSubmitLog(){
  if(view!=='Medicine'||medScreen!=='log'||!medLogDraft||demoMode&&privacyHidden)return;
  var d=medLogDraft,x=HS.lists.Medicine.find(function(r){return r.id===d.id});if(!x)return;
  var status=d.prn?'taken':document.getElementById('med-log-status').value,time=document.getElementById('med-log-time').value,amount=document.getElementById('med-log-amount').value.trim(),note=document.getElementById('med-log-note').value.trim();
  if(d.day>dk(new Date())||(time&&!calTime(time))){medLogError('Check the date and time.');return}
  if(status==='taken'&&d.day===dk(new Date())&&time&&time>medLocalNow()){medLogError('Actual intake time cannot be in the future.');return}
  if(status!=='taken'){time='';amount=''}
  var ok;
  if(d.prn){
    var rows=(x.medPRN||[]).filter(function(r){return r.id!==d.logId});
    rows.push({id:d.logId||uid(),day:d.day,status:'taken',time:time,amount:amount,note:note});x.medPRN=rows;ok=hsave()
  }else ok=medSetLog(x,d.day,d.index,status,time,amount,note);
  if(ok)medFinishLog();else medLogError(storageIssue||'Nothing was saved.')
}
function medChangeLife(x,action){
  var now=dk(new Date()),periods=(x.medInactive||[]).map(function(p){return Object.assign({},p)}),last=periods[periods.length-1],updated=Object.assign({},x);
  if(action==='resume'){
    if(!confirm('Resume this medication only if it matches your current instructions. Continue?'))return;
    if(last&&!last.end)last.end=now;
    updated.status='active';
  }else{
    if(!confirm((action==='archive'?'Discontinue':'Pause')+' this medication in Praxis? Its existing history will be kept.'))return;
    if(!last||last.end)periods.push({start:now,end:''});
    updated.status=action==='archive'?'archived':'inactive'
  }
  updated.medInactive=periods;
  var job;try{job=calStage('Medicine',x,updated,action==='resume'&&!!updated.calendarReminder)}catch(e){alert(e.message);return}
  var lists=Object.assign({},HS.lists,{Medicine:HS.lists.Medicine.map(function(r){return r.id===x.id?updated:r})});
  if(writeState(Object.assign({},HS,{lists:lists}),false)){medScreen='today';renderAtTop();if(job)calAdvance(job)}else{medLogMessage=storageIssue;render()}
}
function medUIAction(b){
  if(view!=='Medicine'||privacyHidden||hbad||listEditorOpen)return;
  var a=b.dataset.medAction,x=HS.lists.Medicine.find(function(r){return r.id===b.dataset.medId}),day=b.dataset.medDay||dk(sel);
  if(a==='today'){medScreen='today';medLogDraft=null;renderAtTop()}
  else if(a==='medicines'||a==='history'){medScreen='history';medHistoryTab=a;renderAtTop()}
  else if(a==='view-day'&&validDay(day)){sel=pd(day);renderAtTop()}
  else if(a==='show-history'&&x){medHistoryFilter=x.id;medScreen='history';medHistoryTab='history';renderAtTop()}
  else if(a==='log'||a==='prnlog')medOpenLog(x,day,Number(b.dataset.medIndex),a==='prnlog',b.dataset.medLog);
  else if(a==='cancel-log')medFinishLog();
  else if(a==='remove-prn'&&x&&medLogDraft?.logId&&confirm('Remove this recorded dose?')){x.medPRN=(x.medPRN||[]).filter(function(r){return r.id!==medLogDraft.logId});if(hsave())medFinishLog();else medLogError(storageIssue)}
  else if(['pause','resume','archive'].includes(a)&&x)medChangeLife(x,a);
  else if(a==='pdf'||a==='history-pdf')medExportPDF(a==='history-pdf')
}
document.addEventListener('click',function(e){var b=e.target.closest('button[data-med-action]');if(b&&b.dataset.medAction){e.preventDefault();medUIAction(b)}});
document.addEventListener('submit',function(e){if(e.target.id==='med-log-form'){e.preventDefault();medSubmitLog()}});
document.addEventListener('change',function(e){
  if(view!=='Medicine')return;
  if(medScreen==='log'&&e.target.id==='med-log-status'){document.getElementById('med-intake-fields').hidden=e.target.value!=='taken';document.getElementById('med-log-note-field').hidden=!e.target.value;return}
  if(medScreen!=='history')return;
  if(e.target.id==='med-history-range'){medHistoryDays=Number(e.target.value);render()}
  else if(e.target.id==='med-history-filter'){medHistoryFilter=e.target.value;render()}
});
/* Local PDF generation: a small page renderer, using device fonts so medicine
   names and notes are not uploaded or limited to ASCII. */
function medPDF(title,lines,subtitle,accent){
  var W=1000,H=1414,margin=65,bottom=H-90,pages=[],canvas,ctx,y,page=0;
  function begin(){
    canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
    ctx.fillStyle=accent||'#9f4265';ctx.fillRect(margin,54,W-margin*2,5);
    ctx.font='bold 37px system-ui, sans-serif';ctx.fillStyle='#18243e';ctx.fillText('Praxis · '+title,margin,110);
    ctx.font='21px system-ui, sans-serif';ctx.fillStyle='#53627a';ctx.fillText((subtitle||'Private medication records')+' · '+new Date().toLocaleDateString('en-GB'),margin,148);
    y=195;page++
  }
  function finish(){
    ctx.font='18px system-ui, sans-serif';ctx.fillStyle='#53627a';ctx.fillText('Praxis  |  '+page,margin,H-45);
    var raw=atob(canvas.toDataURL('image/jpeg',.88).split(',')[1]);pages.push(Uint8Array.from(raw,function(c){return c.charCodeAt(0)}))
  }
  function wrap(text,max){
    var out=[],line='';String(text).split(/\r?\n/).forEach(function(part,j){
      if(j&&line){out.push(line);line=''}
      part.split(/\s+/).forEach(function(word){
        if(!word)return;
        var test=line?line+' '+word:word;
        if(ctx.measureText(test).width<=max){line=test;return}
        if(line){out.push(line);line=''}
        for(var ch of word){if(ctx.measureText(line+ch).width>max&&line){out.push(line);line=''}line+=ch}
      })
    });if(line)out.push(line);return out.length?out:['']
  }
  begin();
  lines.forEach(function(item){
    var strong=!!item.bold,font=(strong?'bold 28px':'23px')+' system-ui, sans-serif';
    ctx.font=font;var wrapped=wrap(item.text,W-2*margin);
    wrapped.forEach(function(line){
      if(y+35>bottom){finish();begin();ctx.font=font}
      ctx.fillStyle=strong?'#24344e':'#34445a';ctx.fillText(line,margin,y);y+=strong?40:34
    });y+=item.gap||5
  });finish();
  var enc=new TextEncoder(),chunks=[],offsets=[0],size=0;
  function push(v){var bytes=typeof v==='string'?enc.encode(v):v;chunks.push(bytes);size+=bytes.length}
  function obj(n,v){offsets[n]=size;push(n+' 0 obj\n');push(v);push('\nendobj\n')}
  push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  var kids=pages.map(function(_,i){return (3+i*3)+' 0 R'}).join(' ');
  obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+kids+'] >>');
  pages.forEach(function(jpeg,i){
    var n=3+i*3,stream='q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n';
    obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
    offsets[n+1]=size;push((n+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');push(jpeg);push('\nendstream\nendobj\n');
    obj(n+2,'<< /Length '+enc.encode(stream).length+' >>\nstream\n'+stream+'endstream')
  });
  var xref=size;push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(var n=1;n<offsets.length;n++)push(String(offsets[n]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'})
}
function medReportLines(history){
  var lines=[],add=function(t,b,g){lines.push({text:t,bold:b,gap:g})};
  if(history){
    var rows=medHistoryRows(medHistoryDays,medHistoryFilter),st=medReportStats(rows);
    add('Last '+medHistoryDays+' days'+(medHistoryFilter?' · '+(HS.lists.Medicine.find(function(x){return x.id===medHistoryFilter})?.name||''):'') ,true);
    add(st.taken+' taken of '+st.total+' scheduled · '+st.skipped+' skipped · '+st.missed+' missed · '+st.unlogged+' not logged · '+st.prn+' as needed',false,20);
    rows.forEach(function(r){add(r.x.name+' · '+medDayText(r.day),true);add(r.scheduled+' · '+medStatusText(r.status)+(r.time?' · '+f12(r.time):'')+(r.amount?' · '+(r.status==='taken'?'':'Planned ')+r.amount:''));if(r.note)add('Notes: '+r.note);add('',false,7)});
    if(!rows.length)add('No log entries or scheduled doses in this period.')
  }else{
    add('Current and past medications',true,10);
    HS.lists.Medicine.forEach(function(x){
      var p=x.medPlans?.[x.medPlans.length-1];add(x.name+' · '+medLifeStatus(x),true);
      add([p?.dose||x.dose||'',medLabelPlan(p)].filter(Boolean).join(' · '));
      if(p){add('Start: '+p.start+'   End: '+(p.end||'Ongoing'));if(p.kind!=='prn'&&!(p.kind==='interval'&&p.unit==='hours'))p.slots.forEach(function(slot){add(medSlotText(slot)+(slot.amount?' · '+slot.amount:''))})}
      if(x.medNotes)add('Notes: '+x.medNotes);add('',false,12)
    });
    if(!HS.lists.Medicine.length)add('No medicines recorded.')
  }
  add('Self-reported records, not a prescription. Verify treatment instructions with your healthcare professional.',false,8);
  return lines
}
function medExportPDF(history){
  if(privacyHidden||hbad)return;
  try{
    var blob=medPDF(history?'Dose history':'Medication list',medReportLines(history)),name='Praxis-'+(history?'Dose-History':'Medication-List')+'-'+dk(new Date())+'.pdf';
    var file=typeof File==='function'?new File([blob],name,{type:'application/pdf'}):null;
    function download(){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
    if(file&&navigator.canShare?.({files:[file]})){navigator.share({files:[file],title:name}).catch(function(e){if(e.name!=='AbortError')download()})}else download()
  }catch(e){alert('The PDF could not be generated. Your saved records have not changed.')}
}
function medLatestLog(x){return x?Object.keys(x.medTaken||{}).concat(Object.keys(x.medLogs||{}),(x.medPRN||[]).map(function(r){return r.day})).sort().pop():null}
function beginMedDraft(x){
  var p=x&&x.medPlans&&x.medPlans[x.medPlans.length-1];
  medStep=1;
  medDraft={name:x?x.name:'',dose:p?p.dose:(x?[x.dose,x.frequency].filter(Boolean).join(' · '):''),
    kind:p?(p.kind==='weekdays'&&p.days.length===1&&p.slots.length===1?'weekly':p.kind):(x?'legacy':''),
    days:p?p.days.slice():[],weeklyDay:p&&p.days.length===1?p.days[0]:null,monthDay:p&&p.monthDay||null,start:p?p.start:dk(new Date()),end:p?p.end:'',
    slots:p?p.slots.map(function(s){return Object.assign({},s)}):[{when:x&&x.time?'exact':'any',time:x&&x.time||''}],calendarReminder:x?.calendarReminder||'',calendarTimes:(x?.calendarTimes||[]).slice(),notes:x?.medNotes??x?.body??'',unit:p?.unit||'days',every:p?.every||2,anchor:p?.anchor||''}
}
function medOptions(values,chosen){
  return Object.keys(values).map(function(v){return '<option value="'+esc(v)+'"'+(v===chosen?' selected':'')+'>'+esc(values[v])+'</option>'}).join('')
}
var MED_CHOICES={
  daily:['Every day','One or more doses each day.'],
  weekly:['Once a week','One dose on a fixed weekday.'],
  weekdays:['Specific weekdays','Select the days and set the doses for each of those days.'],
  monthly:['Once a month','One dose on the same calendar date each month.'],
  interval:['Custom interval','Every X hours, days or weeks.'],
  prn:['As needed','Log when taken, without scheduled reminders.'],
  legacy:['Keep without a schedule','Keep the existing entry and check as they are.']
};
function medEditor(){
  var x=medDraft,first=medStep===1,review=medStep===3,legacy=x.kind==='legacy',hourly=x.kind==='interval'&&x.unit==='hours',prn=x.kind==='prn',single=x.kind==='weekly'||x.kind==='monthly'||hourly||prn;
  var old=HS.lists.Medicine.find(function(r){return r.id===editListId}),last=medLatestLog(old);
  var editNote=last&&last>=dk(new Date())?' Schedule changes apply from '+medDayText(dk(addD(pd(last),1)))+' to keep logged doses intact.':'';
  var kinds=['daily','weekly','weekdays','monthly','interval','prn'];
  if(old&&!old.medPlans)kinds.push('legacy');
  var choices=kinds.map(function(k,i){
    var entry=MED_CHOICES[k];
    return '<button type="button" id="med-choice-'+k+'" class="med-choice" data-a="mkind" data-i="Medicine|'+k+'" aria-label="'+entry[0]+'" aria-pressed="'+(x.kind===k)+'"><span class="med-choice-num" aria-hidden="true">'+(i+1)+'</span><span><b>'+entry[0]+'</b><small>'+entry[1]+'</small></span><span class="med-choice-mark" aria-hidden="true">'+(x.kind===k?'✓':'')+'</span></button>'
  }).join('');
  var weekdays=(x.kind==='weekly'||x.kind==='weekdays')?'<h3 class="med-field-caption">'+(single?'Choose the weekday':'Choose the weekdays')+'</h3><div class="med-weekdays" role="group" aria-label="Scheduled weekdays">'+MED_DAYS.map(function(d,i){
    return '<button type="button" data-a="mday" data-i="Medicine|'+i+'" aria-label="'+d+'" aria-pressed="'+(single?x.weeklyDay===i:x.days.includes(i))+'">'+d.slice(0,2)+'</button>'
  }).join('')+'</div>':'';
  var monthly=x.kind==='monthly'?'<label for="med-month-day">Day of the month</label><select id="med-month-day" required><option value="">Choose the calendar date</option>'+
    Array.from({length:31},function(_,i){var day=i+1;return '<option value="'+day+'"'+(day===x.monthDay?' selected':'')+'>'+day+'</option>'}).join('')+'</select>'+
    '<p class="hp">If a month doesn’t have that date, Praxis won’t move or schedule a dose for that month.</p>':'';
  var count=!single?'<label for="med-count">Doses per scheduled day</label><select id="med-count">'+Array.from({length:12},function(_,i){return '<option'+(i+1===x.slots.length?' selected':'')+'>'+(i+1)+'</option>'}).join('')+'</select>':'';
  var selection=first?'<label for="gn">Medication name</label><input id="gn" maxlength="80" required value="'+esc(x.name)+'">'+
    '<label for="gq">'+(legacy?'Existing dose / frequency':'Amount per dose')+'</label><input id="gq" maxlength="160" placeholder="'+(legacy?'':'As prescribed')+'" value="'+esc(x.dose)+'">'+
    '<label for="med-notes">Notes</label><textarea id="med-notes" rows="2" maxlength="2000">'+esc(x.notes)+'</textarea><h3 class="med-field-caption">How often?</h3><p class="hp med-choice-help">Choose the schedule you were given.</p><div class="med-choices" role="group" aria-label="How often?">'+choices+'</div>':'';
  var settings=medStep!==2?'':legacy?'<p class="hp">This entry has no scheduled doses. Its existing check will be kept.</p>':'<p class="hp med-summary">'+esc(medDraftSummary(x))+'</p>'+weekdays+monthly+(x.kind==='interval'?'<label for="med-every">Every</label><input id="med-every" type="number" min="1" max="'+(hourly?24:99)+'" value="'+esc(x.every)+'"><label for="med-unit">Interval unit</label><select id="med-unit">'+medOptions({hours:'Hours',days:'Days',weeks:'Weeks'},x.unit)+'</select>':'')+(hourly?'<label for="med-anchor">First dose time</label><input type="time" id="med-anchor" value="'+esc(x.anchor)+'"><p class="hp">Fixed local-clock intervals continue through midnight. They do not change based on when you log a dose.</p>':prn?'':count)+
    (hourly||prn?[]:single?x.slots.slice(0,1):x.slots).map(function(slot,i){return '<div class="med-slot"><label for="med-when-'+i+'">Dose '+(i+1)+' timing</label><select id="med-when-'+i+'" data-med-slot="'+i+'">'+medOptions(MED_TIMES,slot.when)+'</select>'+
      (slot.when==='exact'?'<label for="med-time-'+i+'">Time for dose '+(i+1)+'</label><input type="time" id="med-time-'+i+'" value="'+esc(slot.time)+'" required>':'')+
      (!single&&x.slots.length>1?'<label for="med-amount-'+i+'">Amount for dose '+(i+1)+'</label><input id="med-amount-'+i+'" maxlength="160" placeholder="'+esc(x.dose||'Use amount per dose')+'" value="'+esc(slot.amount||'')+'">':'')+'</div>'}).join('')+
    '<div class="med-dates"><div><label for="med-start">Start date</label><input type="date" id="med-start" value="'+esc(x.start)+'" required></div><div><label for="med-end">End date</label><input type="date" id="med-end" value="'+esc(x.end)+'"></div></div>'+
    calMedFields(x)+'<p class="hp">'+esc(editNote)+'</p>';
  var title=editListId?'Edit medicine':'New medicine',subtitle=first?'Choose a schedule':review?'Review your medicine':'Schedule details';
  var steps='<div class="sg" aria-hidden="true">'+[1,2,3].map(function(n){return '<i'+(n<=medStep?' class="on"':'')+'></i>'}).join('')+'</div>';
  return listSectionStart('Medicine','list-editor med-editor')+'<header class="wt"><div><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>'+subtitle+'</p></div><span class="bd" aria-label="Step '+medStep+' of 3">'+medStep+' of 3</span></header>'+steps+
    '<form id="list-editor-form" aria-labelledby="list-editor-title">'+(review?medReview(x,old,editNote):'<div class="wc">'+selection+settings+'</div>')+'<p id="list-editor-error" role="alert" class="ms" hidden></p>'+
    '<div class="list-editor-actions"><button type="button" class="bk" data-a="'+(first?'gx':'mback')+'" data-i="Medicine">‹ Back</button>'+
    '<button type="submit" class="add" data-a="ga" data-i="Medicine">'+(review?(editListId?'Save changes':'Save medicine'):'Continue →')+'</button></div></form></div>'
}
function medReview(x,old,editNote){
  var legacy=x.kind==='legacy',hourly=x.kind==='interval'&&x.unit==='hours',prn=x.kind==='prn',single=x.kind==='weekly'||x.kind==='monthly'||hourly||prn;
  var details=rvr('Name',x.name.trim())+rvr(legacy?'Dose / frequency':'Amount per dose',x.dose.trim()||'Not entered')+(x.notes.trim()?rvr('Notes',x.notes.trim()):'');
  var schedule=rvr('Frequency',legacy?'No schedule':medDraftSummary(x));
  if(legacy)schedule+=rvr('Existing time',old&&old.time?f12(old.time):'Not set');
  else{
    var fmt=function(d){return pd(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
    schedule+=(hourly?rvr('First dose time',f12(x.anchor)):prn?rvr('Dose timing','As needed'):(single?x.slots.slice(0,1):x.slots).map(function(slot,i){return rvr('Dose '+(i+1)+' timing',medSlotText(slot)+(slot.amount?' · '+slot.amount:''))}).join(''))+
      rvr('Start date',fmt(x.start))+rvr('End date',x.end?fmt(x.end):'No end date');
    if(x.kind==='monthly'&&x.monthDay>28)schedule+='<p class="hp">Months without day '+x.monthDay+' won’t have a scheduled dose.</p>';
    schedule+=rvr('Reminder',x.calendarReminder||'No reminder set');
    if(x.calendarReminder&&!hourly&&!prn)schedule+=(single?x.slots.slice(0,1):x.slots).map(function(s,i){return rvr('Calendar alert '+(i+1),f12(s.when==='exact'?s.time:x.calendarTimes[i]))}).join('');
    if(editNote)schedule+='<p class="hp">'+esc(editNote.trim())+'</p>';
  }
  return '<div class="med-review">'+medReviewCard('Medicine details',1,details)+medReviewCard('Schedule',2,schedule)+'</div>'
}
function medReviewCard(title,step,rows){
  return '<section class="wc" aria-label="'+title+'"><div class="rh"><h2>'+title+'</h2><button type="button" data-a="mgoto" data-i="Medicine|'+step+'" aria-label="Edit '+title.toLowerCase()+'">Edit</button></div>'+rows+'</section>'
}
function openMedStep(step){medStep=step;renderAtTop();focusListScreen('list-editor-title')}
function medDraftSummary(x){
  if(x.kind==='prn')return 'As needed';
  if(x.kind==='interval')return 'Every '+x.every+' '+x.unit+(x.unit==='hours'?' · '+(x.anchor?f12(x.anchor):'Choose first time'):' · '+x.slots.length+' dose(s) per scheduled day');
  if(x.kind==='monthly')return x.monthDay?'Once a month · Day '+x.monthDay:'Once a month';
  if(x.kind==='weekly')return x.weeklyDay===null?'Once a week':'Once a week · '+MED_DAYS[x.weeklyDay];
  if(x.kind==='weekdays'&&!x.days.length)return 'Specific weekdays';
  var days=x.kind==='daily'?7:x.days.length;
  return (x.kind==='daily'?'Every day':x.days.map(function(d){return MED_DAYS[d]}).join(', '))+
    ' · '+x.slots.length+(x.slots.length===1?' dose':' doses')+' per scheduled day · '+days*x.slots.length+' per week'
}
function selectMedKind(kind){
  if(medStep!==1||!Object.hasOwnProperty.call(MED_CHOICES,kind))return;
  var old=HS.lists.Medicine.find(function(x){return x.id===editListId&&!x.medPlans});
  if(kind==='legacy'&&!old)return;
  if(old){
    var combined=[old.dose,old.frequency].filter(Boolean).join(' · ');
    if(medDraft.kind==='legacy'&&kind!=='legacy'&&medDraft.dose===combined)medDraft.dose=old.dose||'';
    else if(kind==='legacy'&&medDraft.dose===(old.dose||''))medDraft.dose=combined
  }
  medDraft.kind=kind;if(kind==='prn')medDraft.calendarReminder='';redrawMed('med-choice-'+kind)
}
function syncMedDraft(){
  var get=function(id){return document.getElementById(id)};
  if(medStep===1){medDraft.name=get('gn').value;medDraft.dose=get('gq').value;medDraft.notes=get('med-notes').value}
  else if(medStep===2&&medDraft.kind!=='legacy'){
    var month=get('med-month-day');if(month)medDraft.monthDay=Number(month.value)||null;
    var every=get('med-every'),unit=get('med-unit'),anchor=get('med-anchor');if(every)medDraft.every=Number(every.value);if(unit)medDraft.unit=unit.value;if(anchor)medDraft.anchor=anchor.value;
    medDraft.start=get('med-start').value;medDraft.end=get('med-end').value;
    medDraft.slots.forEach(function(s,i){var t=get('med-time-'+i),a=get('med-amount-'+i);if(t)s.time=t.value;if(a)s.amount=a.value});
    var al=get('med-cal-alert');if(al)medDraft.calendarReminder=al.value;
    medDraft.calendarTimes=medDraft.slots.map(function(s,i){var t=get('med-cal-time-'+i);return t?t.value:medDraft.calendarTimes[i]||''})
  }
}
function redrawMed(id){
  render();var target=document.getElementById(id);if(target?.tagName!=='SELECT')focusListScreen(id)
}
function medSubmit(){
  syncMedDraft();
  var x=medDraft,L=HS.lists.Medicine,old=L.find(function(r){return r.id===editListId});
  if(!x.name.trim()){listEditorError('Enter a medication name.');focusListScreen('gn');return}
  if(!x.kind){listEditorError('Choose a schedule.');focusListScreen('med-choice-daily');return}
  if(medStep===1){openMedStep(2);return}
  if(medStep===2&&x.kind==='legacy'){openMedStep(3);return}
  var item=Object.assign({id:uid(),done:false},old,{name:x.name.trim()});
  if(x.notes.trim()!==(old?.medNotes??old?.body??'')||old?.medNotes!==undefined)item.medNotes=x.notes.trim();
  if(x.kind==='legacy'){
    if(x.dose.trim()!==[item.dose,item.frequency].filter(Boolean).join(' · ')){
      item.dose=x.dose.trim();delete item.frequency
    }
  }else{
    if(x.kind==='weekdays'&&!x.days.length){listEditorError('Choose at least one weekday.');return}
    if(x.kind==='weekly'&&x.weeklyDay===null){listEditorError('Choose the weekday.');return}
    if(x.kind==='monthly'&&!x.monthDay){listEditorError('Choose the day of the month.');focusListScreen('med-month-day');return}
    var hourly=x.kind==='interval'&&x.unit==='hours',prn=x.kind==='prn',single=['weekly','monthly'].includes(x.kind)||hourly||prn;
    var slots=hourly||prn?[{when:'any',time:''}]:single?x.slots.slice(0,1):x.slots;
    if(x.kind==='interval'&&(!Number.isInteger(x.every)||x.every<1||x.every>(hourly?24:99))){listEditorError('Enter a valid interval.');return}
    if(hourly&&!calTime(x.anchor)){listEditorError('Choose the first dose time.');return}
    if(!validDay(x.start)||(x.end&&(!validDay(x.end)||x.end<x.start))){listEditorError('End date cannot be before the start date.');return}
    if(slots.some(function(s){return s.when==='exact'&&!s.time})){listEditorError('Enter a time for every dose set to Specific time.');return}
    if(x.calendarReminder&&!demoMode&&!hourly&&!prn){
      var rt=slots.map(function(s,i){return s.when==='exact'?s.time:x.calendarTimes[i]||''});
      if(rt.some(function(t){return !calTime(t)})){listEditorError('Set an exact reminder time for each dose.');return}
      if(new Set(rt).size!==rt.length){listEditorError('Choose different reminder times for each dose.');return}
    }
    if(medStep===2){openMedStep(3);return}
    var now=dk(new Date()),plans=item.medPlans||[],prev=plans[plans.length-1];
    var plan={effective:now,start:x.start,end:x.end,kind:x.kind==='weekly'?'weekdays':x.kind,
      days:x.kind==='weekly'?[x.weeklyDay]:x.kind==='weekdays'?x.days.slice().sort():[],
      dose:x.dose.trim(),slots:slots.map(function(s){var out={when:s.when,time:s.when==='exact'?s.time:''};if(s.amount&&s.amount.trim())out.amount=s.amount.trim();return out})};
    if(x.kind==='interval'){plan.every=x.every;plan.unit=x.unit;if(hourly)plan.anchor=x.anchor}
    if(x.kind==='monthly')plan.monthDay=x.monthDay;
    if(!prev)plan.effective=x.start<now?x.start:now;
    var latestLog=medLatestLog(item);
    if(prev&&latestLog&&latestLog>=now)plan.effective=dk(addD(pd(latestLog),1));
    if(!prev||JSON.stringify(Object.assign({},plan,{effective:prev.effective}))!==JSON.stringify(prev)){
      item.medPlans=plans.filter(function(p){return p.effective<plan.effective}).concat(plan)
    }
  }
  if(x.kind!=='legacy'&&x.kind!=='prn'&&x.calendarReminder){item.calendarReminder=x.calendarReminder;item.calendarTimes=x.calendarTimes.slice(0,['weekly','monthly'].includes(x.kind)||(x.kind==='interval'&&x.unit==='hours')?1:x.slots.length)}else{delete item.calendarReminder;delete item.calendarTimes}
  var job;
  try{job=calStage('Medicine',old,item,!!item.calendarReminder)}catch(e){listEditorError(e.message);return}
  var lists=Object.assign({},HS.lists,{Medicine:old?L.map(function(r){return r.id===item.id?item:r}):L.concat(item)});
  if(!writeState(Object.assign({},HS,{lists:lists}),false)){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;medDraft=null;medLogMessage='';if(job)medScreen='today';renderAtTop();focusSectionAdd();if(job)calAdvance(job)
}
document.addEventListener('change',function(e){
  if(view!=='Medicine'||!listEditorOpen||!medDraft)return;
  var t=e.target,id=t.id;
  if(id==='med-cal-alert'||id==='med-unit'){syncMedDraft();redrawMed(id)}
  else if(id==='med-month-day'){syncMedDraft();document.querySelector('.med-summary').textContent=medDraftSummary(medDraft)}
  else if(id==='med-count'){
    syncMedDraft();
    while(medDraft.slots.length<Number(t.value))medDraft.slots.push({when:'any',time:''});
    medDraft.slots.length=Number(t.value);medDraft.calendarTimes.length=medDraft.slots.length;redrawMed(id)
  }else if(t.dataset.medSlot!==undefined){
    syncMedDraft();var i=Number(t.dataset.medSlot),slot=medDraft.slots[i];
    if(slot&&slot.when!==t.value){slot.when=t.value;slot.time='';medDraft.calendarTimes[i]=''}
    redrawMed(id)
  }
});

/* --- Becoming: local weekly review --- */
var reviewOffset=0,reviewMessage='';
function validReviews(rs){
  return validObject(rs)&&Object.keys(rs).every(function(day){
    var r=rs[day];
    return validDay(day)&&pd(day).getDay()===1&&validObject(r)&&REVIEW_FIELDS.every(function(k){
      return typeof r[k]==='string'&&r[k].length<=(k==='action'?80:1200)
    })&&['','Body','Mind','Growth'].includes(r.focus)&&
    (r.taskId===undefined||safeId(r.taskId));
  })
}
function reviewWeek(){return addD(mw(today),reviewOffset*7)}
function reviewStats(start,end){
  var first=dk(start),last=dk(end),now=dk(today),habitDays=0,loggedDays=new Set();
  HS.habits.forEach(function(h){
    var log=HS.log[h.id]||{};
    Object.keys(log).forEach(function(day){
      if(day<first||day>last||day>now||!log[day].some(function(x){return x==='done'||x==='x'||SLK.includes(x)}))return;
      habitDays++;loggedDays.add(day);
    });
  });
  var tasks=0,done=0;
  HS.lists['To-do'].forEach(function(t){
    if(!t.taskRepeat){if(t.date&&t.date>=first&&t.date<=last){tasks++;if(t.done)done++}return}
    for(var day=first;day<=last;day=dk(addD(pd(day),1))){if(todoIsOccurrence(t,day)){tasks++;if(todoLogged(t,day))done++}}
  });
  return {habitDays:habitDays,days:loggedDays.size,tasks:tasks,done:done};
}
function reviewField(id,label,val){
  return '<label for="rv-'+id+'">'+label+'</label><textarea id="rv-'+id+'" rows="2" maxlength="1200">'+esc(val||'')+'</textarea>';
}
function reviewScreen(){
  var week=reviewWeek(),end=addD(week,6),key=dk(week),r=(HS.reviews||{})[key]||{},s=reviewStats(week,end);
  var dformat={day:'numeric',month:'short'},ef={day:'numeric',month:'short',year:'numeric'};
  var here=reviewOffset===0?'This week':reviewOffset===-1?'Last week':'Week of '+week.toLocaleDateString('en-GB',dformat);
  var next=addD(mw(today),7).toLocaleDateString('en-GB',dformat);
  var taskExists=!!r.taskId&&HS.lists['To-do'].some(function(t){return t.id===r.taskId});
  return '<div class="sv becoming">'+sectionHeader('Becoming','Look back. Choose what comes next.')+''+
    '<section class="wc rv-card" aria-labelledby="rv-week"><div class="rv-nav"><button type="button" data-a="rv-prev" aria-label="Previous week">‹</button><div><h2 id="rv-week">'+here+'</h2><p>'+week.toLocaleDateString('en-GB',dformat)+' – '+end.toLocaleDateString('en-GB',ef)+'</p></div><button type="button" data-a="rv-next" aria-label="Next week"'+(reviewOffset===0?' disabled':'')+'>›</button></div>'+
    '<div class="rv-stats"><div><strong>'+s.habitDays+'</strong><span>Habit check-ins</span><small>Across '+s.days+' '+(s.days===1?'day':'days')+'; max one per habit per day</small></div><div><strong>'+s.done+'/'+s.tasks+'</strong><span>Tasks due that week</span><small>Currently marked done</small></div></div></section>'+
    '<section class="wc rv-card"><h2>Weekly reflection</h2><p>Two minutes. Start wherever you like.</p>'+
    reviewField('worked','What worked?',r.worked)+reviewField('blocked','What got in the way?',r.blocked)+reviewField('change',"What's one change worth trying next week?",r.change)+
    '<label for="rv-focus">Focus</label><select id="rv-focus"><option value="">No focus</option>'+['Body','Mind','Growth'].map(function(f){return '<option'+(r.focus===f?' selected':'')+'>'+f+'</option>'}).join('')+'</select>'+
    '<label for="rv-action">One action</label><input id="rv-action" maxlength="80" value="'+esc(r.action||'')+'" placeholder="e.g. Try two shorter workouts">'+
    '<p class="rv-action-note">New actions start the week of '+next+'.</p><div class="rv-actions"><button class="pr" type="button" data-a="rv-save">Save review</button><button type="button" class="bk" data-a="rv-task"'+(taskExists?' disabled':'')+'>'+(taskExists?'Added to To-do':'Add to To-do')+'</button><button type="button" class="bk" data-a="rv-habit">Set up a habit</button></div>'+
    '<p class="rv-message" role="status">'+esc(reviewMessage||(HS.reviews&&HS.reviews[key]?'Saved on this device.':'Reviews stay on this device and are included in JSON backups.'))+'</p></section></div>';
}
function reviewDraft(){
  var out={};
  REVIEW_FIELDS.forEach(function(k){out[k]=document.getElementById('rv-'+k).value.trim()});
  return out;
}
function leaveReview(){
  var saved=(HS.reviews||{})[dk(reviewWeek())]||{},draft=reviewDraft();
  return REVIEW_FIELDS.every(function(k){return draft[k]===(saved[k]||'')})||confirm('Leave this review without saving your changes?');
}
function reviewAct(a){
  if(a==='rv-prev'||a==='rv-next'){
    if(!leaveReview())return;
    reviewOffset=Math.min(0,reviewOffset+(a==='rv-prev'?-1:1));reviewMessage='';renderAtTop();return
  }
  if(!['rv-save','rv-task','rv-habit'].includes(a))return;
  var key=dk(reviewWeek()),r=reviewDraft(),old=(HS.reviews||{})[key];
  var message=document.querySelector('.rv-message');
  if(a!=='rv-save'&&!r.action){message.textContent='Enter one action first.';document.getElementById('rv-action').focus();return}
  if(!old&&!REVIEW_FIELDS.some(function(k){return r[k]})){message.textContent='Write something before saving your review.';return}
  var start=dk(addD(mw(today),7)),task;
  if(old&&old.taskId)r.taskId=old.taskId;
  if(a==='rv-task'){
    if(r.taskId&&HS.lists['To-do'].some(function(t){return t.id===r.taskId}))return;
    task={id:uid(),name:r.action,time:'',body:'',date:start,done:false};
    r.taskId=task.id;
  }
  var candidate=Object.assign({},HS,{reviews:Object.assign({},HS.reviews,{[key]:r})});
  if(task)candidate.lists=Object.assign({},HS.lists,{'To-do':HS.lists['To-do'].concat(task)});
  if(!writeState(candidate,false)){message.textContent=storageIssue;return}
  reviewMessage=task?'Review saved and action added to To-do for '+pd(start).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'.':'Review saved on this device.';
  if(a==='rv-habit'){
    dr=newDraft();dr.name=r.action;dr.start=start;editId=null;wst=1;wmsg='';view='wiz';renderAtTop();return;
  }
  message.textContent=reviewMessage;
  if(task){var button=document.querySelector('[data-a="rv-task"]');button.disabled=true;button.textContent='Added to To-do'}
}
/* Guided tour: local preference only, independent of personal record storage. */
var praxisTourKey='praxis_tour_seen_v1',praxisTourIndex=-1,praxisTourReturn='home',praxisTourLayer=null,praxisTourSessionSeen=false;
var PRAXIS_TOUR=[
 {title:'Welcome to Praxis',text:'Your life, in every tense. Use Home to see what matters on any day, switch dates and check your daily progress.',target:'.home-brand',tone:'#638dc7'},
 {title:'Habits',text:'Build routines on your own schedule. Track each check-off, see today’s progress, and plan your next habit day.',target:'.grid > .card:nth-child(1)',tone:'var(--home-habits-accent,#6297df)'},
 {title:'To-do',text:'Keep tasks and deadlines in one place. Organize priorities, recurring commitments, and the steps needed to finish them.',target:'.grid > .card:nth-child(2)',tone:'var(--home-todo-accent,#9272dc)'},
 {title:'Events',text:'Plan appointments, occasions and repeating events. See what’s coming, and add reminders to Apple Calendar when you choose.',target:'.grid > .card:nth-child(3)',tone:'var(--home-events-accent,#dea17e)'},
 {title:'Medicine',text:'Track your prescribed schedules, log doses and revisit your history. Medicine starts hidden on Home for privacy. Tap Show when you need it.',target:'.grid > .card:nth-child(4)',tone:'var(--home-medicine-accent,#df6792)'},
 {title:'Shopping',text:'Organize shopping by purchase type, add quantities and details, and quickly reuse items you buy regularly.',target:'.groceries-card',tone:'var(--home-groceries-accent,#54ad8c)'},
 {title:'Notes',text:'Keep formatted notes, reusable checklists and custom record templates. Search, pin and archive notes; export records when needed.',target:'.notes-card',tone:'var(--home-notes-accent,#cfb35a)'},
 {title:'Becoming',text:'Tap the progress bubble for your weekly reflection. Review what worked, what got in the way, and what you want to improve.',target:'.becoming-entry',tone:'#7fa6bb'},
 {title:'Privacy & backups',text:'Your records stay on this device. Use the eye to hide personal details, Demo to show sample data, and Settings to export a backup or revisit this tour.',target:'.rt',tone:'#7393bc'}
];
function praxisTourSettings(){
 return '<div class="wc tour-settings"><h3>Getting started</h3><p class="hp">Explore the sections and features of Praxis again.</p><button type="button" class="settings-action" data-praxis-tour="start">App tour</button></div>'
}
function praxisTourPosition(scroll){
  if(!praxisTourLayer||praxisTourIndex<0)return;
  var step=PRAXIS_TOUR[praxisTourIndex],target=document.querySelector('#app '+step.target),spot=praxisTourLayer.querySelector('.tour-spotlight'),card=praxisTourLayer.querySelector('.tour-card');
  if(scroll&&target&&typeof target.scrollIntoView==='function'){
    var rect=target.getBoundingClientRect();
    if(rect.top<80||rect.bottom>innerHeight-50)target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'})
  }
  var width=window.innerWidth,height=window.innerHeight,r=target?.getBoundingClientRect(),padding=6;
  var visible=r&&r.width>0&&r.height>0&&r.bottom>0&&r.top<height;
  if(visible){
    var x=Math.max(4,r.left-padding),y=Math.max(4,r.top-padding),right=Math.min(width-4,r.right+padding),bottom=Math.min(height-4,r.bottom+padding);
    Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.max(0,right-x)+'px',height:Math.max(0,bottom-y)+'px',borderColor:step.tone,display:'block'});
    praxisTourLayer.classList.remove('tour-no-target')
  }else{spot.style.display='none';praxisTourLayer.classList.add('tour-no-target')}
  var h=card.getBoundingClientRect().height,top=Math.max(24,(height-h)/2),safeTop=32,safeBottom=28;
  if(visible&&h<height-safeTop-safeBottom){
    var below=r.bottom+20,above=r.top-h-20;
    if(below+h<=height-safeBottom)top=Math.max(safeTop,below);
    else if(above>=safeTop)top=above;
    else{
      // On small screens where the card and spotlight cannot both fit
      // separately, minimize overlap rather than covering the target centrally.
      var bottomTop=height-h-safeBottom;
      var overlap=function(t){return Math.max(0,Math.min(t+h,r.bottom)-Math.max(t,r.top))};
      top=overlap(safeTop)<overlap(bottomTop)?safeTop:bottomTop
    }
  }
  card.style.top=Math.min(Math.max(safeTop,top),Math.max(safeTop,height-h-safeBottom))+'px'
}
function praxisTourDraw(){
  var step=PRAXIS_TOUR[praxisTourIndex],last=praxisTourIndex===PRAXIS_TOUR.length-1,first=praxisTourIndex===0;
  praxisTourLayer.style.setProperty('--tour-accent',step.tone);
  praxisTourLayer.innerHTML='<div class="tour-spotlight" aria-hidden="true"></div><div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="praxis-tour-title" aria-describedby="praxis-tour-description"><p class="tour-kicker">PRAXIS · '+(praxisTourIndex+1)+' OF '+PRAXIS_TOUR.length+'</p><h2 id="praxis-tour-title" tabindex="-1">'+esc(step.title)+'</h2><p id="praxis-tour-description">'+esc(step.text)+'</p><div class="tour-dots" aria-label="Step '+(praxisTourIndex+1)+' of '+PRAXIS_TOUR.length+'">'+PRAXIS_TOUR.map(function(_,i){return '<span'+(i===praxisTourIndex?' class="active" aria-current="step"':'')+'></span>'}).join('')+'</div><div class="tour-actions">'+(first?'':'<button type="button" class="tour-back" data-praxis-tour="prev">‹ Back</button>')+'<button type="button" class="tour-next" data-praxis-tour="next">'+(last?'Get started':'Next')+'</button></div><button type="button" class="tour-skip" data-praxis-tour="skip">'+(last?'Close tour':'Skip tour')+'</button></div>';
  praxisTourPosition(true);
  window.requestAnimationFrame?.(function(){praxisTourPosition(false);praxisTourLayer?.querySelector('#praxis-tour-title')?.focus({preventScroll:true})})
}
function praxisTourStart(revisit){
  if(praxisTourLayer||!document.body||typeof document.createElement!=='function'||typeof document.getElementById('app')?.setAttribute!=='function')return;
  praxisTourReturn=revisit?'Settings':'home';
  // Never reveal medication or personal data simply to demonstrate a feature.
  medHidden=true;view='home';medScreen='today';medLogDraft=null;listEditorOpen=false;editListId=null;renderAtTop();
  praxisTourLayer=document.createElement('div');praxisTourLayer.className='praxis-tour';
  document.body.appendChild(praxisTourLayer);
  var app=document.getElementById('app');if(app){app.inert=true;app.setAttribute('aria-hidden','true')}
  praxisTourIndex=0;praxisTourDraw()
}
function praxisTourEnd(){
  if(!praxisTourLayer)return;
  praxisTourSessionSeen=true;
  // Demo never writes any personal or preference data.
  if(!demoMode)try{localStorage.setItem(praxisTourKey,'1')}catch(ignore){}
  praxisTourLayer.remove();praxisTourLayer=null;praxisTourIndex=-1;
  var app=document.getElementById('app');if(app){app.inert=false;app.removeAttribute('aria-hidden')}
  view=praxisTourReturn;updateLiveDate();renderAtTop();
  if(view==='Settings')document.querySelector('[data-praxis-tour="start"]')?.focus({preventScroll:true})
}
function maybePraxisTour(){
  if(demoMode||praxisTourSessionSeen||!document.body||typeof document.createElement!=='function')return;
  try{if(localStorage.getItem(praxisTourKey)==='1')return}catch(ignore){}
  praxisTourStart(false)
}
document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-praxis-tour]');if(!b||!b.dataset.praxisTour)return;
  e.preventDefault();
  var a=b.dataset.praxisTour;
  if(a==='start'&&view==='Settings')praxisTourStart(true);
  else if(praxisTourLayer&&a==='skip')praxisTourEnd();
  else if(praxisTourLayer&&a==='prev'&&praxisTourIndex>0){praxisTourIndex--;praxisTourDraw()}
  else if(praxisTourLayer&&a==='next'){if(++praxisTourIndex>=PRAXIS_TOUR.length)praxisTourEnd();else praxisTourDraw()}
});
document.addEventListener('keydown',function(e){
  if(!praxisTourLayer)return;
  if(e.key==='Escape'){e.preventDefault();praxisTourEnd()}
  if(e.key==='Tab'){
    var buttons=Array.from(praxisTourLayer.querySelectorAll('button')),first=buttons[0],last=buttons[buttons.length-1],active=document.activeElement;
    if(e.shiftKey&&(active===first||!buttons.includes(active))){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&active===last){e.preventDefault();first.focus()}
  }
});
if(typeof window.addEventListener==='function')window.addEventListener('resize',function(){if(praxisTourLayer)praxisTourPosition(false)});

/* --- wiring --- */
document.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!t.dataset.a)return;var a=t.dataset.a,i=t.dataset.i;
  if(a!=='hdel'&&a!=='gd'&&dar)dar=null;
  if(view==='wiz')wact(a,i);else if(view==='Habits')act(a,i,t.dataset.s);else if(LK.indexOf(view)>-1){if(a!=='ga')gact(a,i)}else if(view==='Settings')settingsAct(a);else if(view==='Becoming')reviewAct(a);else if(view==='home'){if(a==='ht')act('homeTick',i);else gact(a,i)}});
document.addEventListener('change',function(e){if(e.target.id==='restore'&&e.target.files&&e.target.files[0]){var file=e.target.files[0];e.target.value='';restoreBackup(file)}});
document.addEventListener('change',function(e){
  if(view==='wiz'&&dr&&e.target.id==='wr'){dr.reminder=e.target.value;render()}else if(view==='wiz'&&dr&&e.target.id==='wt'&&dr.reminder){dr.time=e.target.value;render()}
});
document.addEventListener('input',function(e){var x=e.target,id=x.id,h=dr;
  if(id==='hsq'){hq=x.value;document.getElementById('hl').innerHTML=hlist();return}
  if(id==='fc'||id==='ft'||id==='fs'){hf[id==='fc'?'c':id==='ft'?'t':'s']=x.value;render();return}
  if(!h)return;
  if(id==='wn')h.name=x.value;else if(id==='wcat')h.cat=x.value;else if(id==='wt')h.time=x.value;else if(id==='ws')h.start=x.value;else if(id==='we')h.end=x.value;else if(id==='wr')h.reminder=x.value;else if(x.dataset.hcalTime!==undefined){h.calendarTimes=h.calendarTimes||{};h.calendarTimes[x.dataset.hcalTime]=x.value}else if(id==='hcal-weekday')h.calendarWeekday=x.value===''?null:+x.value;else if(id==='wd')h.iDate=x.value;
  else if(id==='wev')h.every=parseInt(x.value,10)||0;else if(id==='wmd')h.mDate=+x.value;else if(id==='wu'){h.unit=x.value;render()}});

/* Notes — local notes, reusable checklists and user-defined data collections. */
var noteScreen='list',noteSelected='',noteDraft=null,noteRecordDraft=null,noteQuery='',noteTypeFilter='',noteCategoryFilter='',noteArchiveFilter='active',noteMessage='',noteRowQuery='',noteRowFilter='',noteSort='',noteSortDirection='desc';
function noteDefaultCategories(){return ['Personal','Work','Home','Health','Pets','Finance','Travel','Ideas','Reference','Other']}
function noteKinds(){return {text:'Free-form note',checklist:'Checklist',records:'Structured records'}}
function noteFieldTypes(){return {text:'Text',long:'Long text',number:'Number / decimal',date:'Date',time:'Time',datetime:'Date & time',yesno:'Yes / No',select:'Dropdown',multi:'Multi-select',currency:'Currency / amount',url:'Web link'}}
function noteKind(x){return x.noteKind||'text'}
function noteArchived(x){return x.noteArchived===undefined?!!x.done:x.noteArchived}
function noteFields(x){return (x.noteFields||[]).filter(function(f){return !f.archived})}
function noteOptionsValid(xs,presets){
  if(xs===undefined)return true;
  if(!Array.isArray(xs))return false;
  var seen=new Set((presets||[]).map(lookupKey));
  return xs.every(function(v){if(typeof v!=='string'||!v||v.length>80||lookupName(v)!==v||/[\x00-\x1f\x7f]/.test(v)||seen.has(lookupKey(v)))return false;seen.add(lookupKey(v));return true})
}
function validNoteValue(v,f){
  if(f.type==='multi')return Array.isArray(v)&&new Set(v).size===v.length&&v.every(function(x){return (f.options||[]).includes(x)});
  if(typeof v!=='string')return false;
  if(!v)return true;
  if(f.type==='date')return validDay(v);
  if(f.type==='time')return calTime(v);
  if(f.type==='datetime')return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)&&validDay(v.slice(0,10))&&calTime(v.slice(11));
  if(f.type==='number'||f.type==='currency')return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)&&Number.isFinite(Number(v));
  if(f.type==='yesno')return ['yes','no'].includes(v);
  if(f.type==='select')return (f.options||[]).includes(v);
  if(f.type==='url')return /^https?:\/\//i.test(v)&&v.length<=3000;
  return true
}
function validNoteRecord(x){
  if(x.noteKind!==undefined&&!Object.hasOwnProperty.call(noteKinds(),x.noteKind))return false;
  if(x.noteCategory!==undefined&&typeof x.noteCategory!=='string')return false;
  if(['notePinned','noteArchived','noteFormatted'].some(function(k){return x[k]!==undefined&&typeof x[k]!=='boolean'}))return false;
  if(['noteCreated','noteUpdated'].some(function(k){return x[k]!==undefined&&(typeof x[k]!=='string'||!Number.isFinite(Date.parse(x[k])))}))return false;
  if(x.noteItems!==undefined&&(!Array.isArray(x.noteItems)||new Set(x.noteItems.map(function(v){return v?.id})).size!==x.noteItems.length||!x.noteItems.every(function(v){return validObject(v)&&safeId(v.id)&&typeof v.text==='string'&&typeof v.done==='boolean'})))return false;
  if(x.noteFields!==undefined){
    var names=new Set(),ids=new Set();
    if(!Array.isArray(x.noteFields)||!x.noteFields.every(function(f){
      if(!validObject(f)||!safeId(f.id)||ids.has(f.id)||typeof f.name!=='string'||!lookupName(f.name)||names.has(lookupKey(f.name))||!Object.hasOwnProperty.call(noteFieldTypes(),f.type)||(f.archived!==undefined&&typeof f.archived!=='boolean')||(['select','multi'].includes(f.type)&&(!Array.isArray(f.options)||!noteOptionsValid(f.options))))return false;
      names.add(lookupKey(f.name));ids.add(f.id);return true
    }))return false
  }
  if(x.noteRows!==undefined){
    if(!Array.isArray(x.noteRows)||new Set(x.noteRows.map(function(v){return v?.id})).size!==x.noteRows.length)return false;
    var byId=new Map((x.noteFields||[]).map(function(f){return [f.id,f]}));
    if(!x.noteRows.every(function(r){return validObject(r)&&safeId(r.id)&&validObject(r.values)&&
      (r.created===undefined||typeof r.created==='string'&&Number.isFinite(Date.parse(r.created)))&&Object.entries(r.values).every(function(e){return byId.has(e[0])&&validNoteValue(e[1],byId.get(e[0]))})}))return false
  }
  return true
}
function noteLookupKinds(){
  return HS.lists.Notes.flatMap(function(x){return (x.noteFields||[]).filter(function(f){return ['select','multi'].includes(f.type)}).map(function(f){return 'noteField:'+x.id+':'+f.id})})
}
function noteLookupConfig(kind){
  if(kind==='Notes')return {presets:noteDefaultCategories(),values:HS.noteCategories||[],refs:HS.lists.Notes.map(function(x){return [x,'noteCategory']}),key:'noteCategories',label:'categories',max:80,includeRefs:true};
  if(!kind.startsWith('noteField:'))return null;
  var parts=kind.split(':'),x=HS.lists.Notes.find(function(n){return n.id===parts[1]}),f=x?.noteFields?.find(function(field){return field.id===parts[2]});
  if(!f||!['select','multi'].includes(f.type))return null;
  return {presets:[],values:f.options||[],refs:(x.noteRows||[]).map(function(r){return [r.values,f.id]}),label:'choices',title:'Notes · '+x.name+' · '+f.name+(f.archived?' (hidden field)':''),max:80,write:function(v){f.options=v},validate:function(v){return noteOptionsValid(v)},array:f.type==='multi'}
}
function noteFind(){return HS.lists.Notes.find(function(x){return x.id===noteSelected})}
function noteSorted(rows){return rows.slice().sort(function(a,b){return Number(!!b.notePinned)-Number(!!a.notePinned)||(b.noteUpdated||b.noteCreated||'').localeCompare(a.noteUpdated||a.noteCreated||'')||a.name.localeCompare(b.name)})}
function noteHomeNames(){return noteSorted(HS.lists.Notes.filter(function(x){return !noteArchived(x)})).map(function(x){return x.name})}
function noteCategoryOptions(value,all){
  return '<option value="">'+(all?'All categories':'No category')+'</option>'+lookupChoices('Notes').map(function(c){return '<option value="'+esc(c)+'"'+(lookupKey(c)===lookupKey(value)&&value?' selected':'')+'>'+esc(c)+'</option>'}).join('')
}
function noteFormat(x){
  if(!x.noteFormatted)return '<div class="note-body">'+esc(x.body||'').replace(/\n/g,'<br>')+'</div>';
  function line(s){
    s=esc(s);s=s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/gi,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
    if(/^#{1,3}\s/.test(s))return '<h3>'+s.replace(/^#{1,3}\s+/,'')+'</h3>';
    if(/^[-•]\s/.test(s))return '<div class="note-bullet">• '+s.slice(2)+'</div>';
    return '<div>'+ (s||'<br>')+'</div>'
  }
  return '<div class="note-body">'+String(x.body||'').split(/\r?\n/).map(line).join('')+'</div>'
}
function noteDescription(x){
  var kind=noteKind(x);
  if(kind==='checklist'){var rows=x.noteItems||[];return rows.filter(function(r){return r.done}).length+'/'+rows.length+' checked'}
  if(kind==='records')return (x.noteRows||[]).length+' records · '+noteFields(x).length+' fields';
  return String(x.body||'').replace(/\s+/g,' ').trim().slice(0,100)
}
function noteSearchText(x){return [x.name,x.body,x.noteCategory,(x.noteItems||[]).map(function(i){return i.text}).join(' '),(x.noteFields||[]).map(function(f){return f.name}).join(' '),(x.noteRows||[]).map(function(r){return Object.values(r.values).flat().join(' ')}).join(' ')].join(' ').toLowerCase()}
function noteButton(action,label,extra,cls){return '<button type="button" class="'+(cls||'bk')+'" data-note-action="'+action+'"'+(extra||'')+'>'+esc(label)+'</button>'}
function noteInfo(x){return [noteKinds()[noteKind(x)],x.noteCategory||'',x.notePinned?'Pinned':''].filter(Boolean).join(' · ')}
function noteListRows(){
  var rows=noteSorted(HS.lists.Notes.filter(function(x){
    return (noteArchiveFilter==='all'||(noteArchiveFilter==='archive')===noteArchived(x))&&(!noteTypeFilter||noteKind(x)===noteTypeFilter)&&(!noteCategoryFilter||lookupKey(x.noteCategory)===lookupKey(noteCategoryFilter))&&(!noteQuery||noteSearchText(x).includes(noteQuery.trim().toLowerCase()))
  }));
  function group(title,items){return items.length?'<section class="list-group"><h2 class="hs">'+title+'</h2>'+items.map(function(x){
    return '<div class="gr note-row"><button type="button" class="hm note-open" data-note-action="open" data-note-id="'+esc(x.id)+'"><b>'+esc(x.name)+'</b><span>'+esc(noteInfo(x))+'</span>'+(noteDescription(x)?'<span>'+esc(noteDescription(x))+'</span>':'')+'</button><button type="button" class="hv" data-note-action="open" data-note-id="'+esc(x.id)+'" aria-label="Open '+esc(x.name)+'">›</button></div>'
  }).join('')+'</section>':''}
  return group('Pinned',rows.filter(function(x){return x.notePinned}))+
    ['text','checklist','records'].map(function(k){return group({text:'Free-form notes',checklist:'Checklists',records:'Structured records'}[k],rows.filter(function(x){return noteKind(x)===k&&!x.notePinned}))}).join('')||
    '<p class="empty">No matching notes.</p>'
}
function noteMain(){
  var active=HS.lists.Notes.filter(function(x){return !noteArchived(x)});
  if(noteCategoryFilter&&!lookupCanonical('Notes',noteCategoryFilter))noteCategoryFilter='';
  return listSectionStart('Notes','notes-page')+sectionHeader('Notes','Capture, organise and revisit.',listSectionProgress('Notes',active,new Date()))+
    '<div class="note-filters"><input id="note-search" type="search" aria-label="Search notes" placeholder="Search notes and records" value="'+esc(noteQuery)+'">'+
    '<select id="note-type-filter" aria-label="Note type filter">'+medOptions({'':'All types',text:'Free-form notes',checklist:'Checklists',records:'Structured records'},noteTypeFilter)+'</select>'+
    '<select id="note-category-filter" aria-label="Note category filter">'+noteCategoryOptions(noteCategoryFilter,true)+'</select>'+
    '<select id="note-archive-filter" aria-label="Note status filter">'+medOptions({active:'Active notes',archive:'Archived notes',all:'All notes'},noteArchiveFilter)+'</select></div>'+
    '<div class="list-groups" id="note-groups">'+noteListRows()+'</div>'+noteButton('new','+ Add note','','add')+'</div>'
}
function notePageHeader(title,subtitle,back){
  return listSectionStart('Notes','notes-page')+sectionHeader(title,subtitle)+(back?noteButton(back,'‹ Back','','bk note-back'):'')
}
function noteChoose(){return notePageHeader('New note','Choose what you want to keep.','list')+[
  ['text','Free-form note','Ideas, information, formatted text and links.'],['checklist','Checklist','A reusable list with individual checkboxes.'],['records','Structured records','Build your own fields and enter multiple records.']
].map(function(k){return '<button type="button" class="wc note-choice" data-note-action="kind" data-kind="'+k[0]+'"><b>'+k[1]+'</b><span>'+k[2]+'</span></button>'}).join('')+'</div>'}
function noteBegin(kind,old){
  noteDraft=old?JSON.parse(JSON.stringify(old)):{id:uid(),name:'',body:'',noteKind:kind,noteCategory:'',notePinned:false,noteArchived:false,noteFormatted:true};
  noteDraft.noteKind=kind;noteDraft.noteArchived=old?noteArchived(old):false;
  if(kind==='checklist')noteDraft.noteItems=noteDraft.noteItems||[];
  if(kind==='records'){noteDraft.noteFields=noteDraft.noteFields||[];noteDraft.noteRows=noteDraft.noteRows||[]}
  noteSelected=old?.id||'';noteMessage='';noteScreen='edit';renderAtTop()
}
function noteFieldEditor(f,i,old){
  var locked=!!old?.noteFields?.some(function(v){return v.id===f.id}),id=esc(f.id),attr=' data-field="'+id+'"';
  if(f.archived)return '<div class="note-field"><span>'+esc(f.name)+' (hidden)</span>'+noteButton('field-restore','Restore',attr)+'</div>';
  return '<div class="note-field"><label for="note-field-name-'+id+'">Field '+(i+1)+' name</label><input id="note-field-name-'+id+'" value="'+esc(f.name)+'" placeholder="Field name" maxlength="80">'+
    '<label for="note-field-type-'+id+'">Field type</label><select id="note-field-type-'+id+'" data-note-field-type="'+id+'"'+(locked?' disabled':'')+'>'+medOptions(noteFieldTypes(),f.type)+'</select>'+
    (['select','multi'].includes(f.type)?(locked?'<p class="hp">Manage choices in Settings → Edit custom lists.</p>':'<label for="note-field-options-'+id+'">Choices, one per line</label><textarea id="note-field-options-'+id+'" rows="3">'+esc((f.options||[]).join('\n'))+'</textarea>'):'')+
    '<div class="note-small-actions">'+noteButton('field-up','↑',attr)+noteButton('field-down','↓',attr)+noteButton('field-hide',locked?'Hide field':'Remove field',attr)+'</div></div>'
}
function noteEditor(){
  var x=noteDraft,kind=noteKind(x),old=noteFind();
  return notePageHeader(old?'Edit '+(kind==='records'?'template':'note'):'New '+({text:'note',checklist:'checklist',records:'record template'}[kind]),noteKinds()[kind],null)+
    '<form id="note-editor-form"><div class="wc"><label for="note-title">Title</label><input id="note-title" required maxlength="120" value="'+esc(x.name)+'"><label for="note-category">Category</label><select id="note-category">'+noteCategoryOptions(x.noteCategory,false)+'</select>'+
    '<label for="note-text">'+(kind==='text'?'Note':'Description / notes')+'</label>'+
    (kind==='text'?'<div class="note-small-actions note-toolbar">'+noteButton('format-bold','Bold')+noteButton('format-italic','Italic')+noteButton('format-heading','Heading')+noteButton('format-bullet','List')+noteButton('format-link','Link')+'</div>':'')+
    '<textarea id="note-text" rows="'+(kind==='text'?9:3)+'" placeholder="Write here…">'+esc(x.body||'')+'</textarea>'+
    (kind==='checklist'?'<label for="note-checklist">Items · one per line</label><textarea id="note-checklist" rows="6" placeholder="One item per line">'+esc((x.noteItems||[]).map(function(i){return i.text}).join('\n'))+'</textarea><p class="hp">Reorder lines here or move individual items in the checklist.</p>':'')+
    (kind==='records'?'<h3>Custom fields</h3><p class="hp">Add as many fields as needed. Existing field types remain fixed to protect stored data. Hidden fields retain their values.</p>'+x.noteFields.map(function(f,i){return noteFieldEditor(f,i,old)}).join('')+noteButton('field-add','+ Add field','','add'):'')+
    '</div><p class="ms" role="alert">'+esc(noteMessage)+'</p><div class="list-editor-actions">'+noteButton('editor-back','‹ Back')+'<button type="submit" class="add">Save '+(kind==='records'?'template':'note')+'</button></div></form></div>'
}
function noteSyncDraft(){
  var x=noteDraft;if(!x||noteScreen!=='edit')return;
  var get=function(id){return document.getElementById(id)};
  x.name=get('note-title').value;x.noteCategory=get('note-category').value;x.body=get('note-text').value;
  if(x.noteKind==='checklist'){
    var previous=(x.noteItems||[]).slice();x.noteItems=get('note-checklist').value.split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean).map(function(text){var i=previous.findIndex(function(r){return r.text===text});return i<0?{id:uid(),text:text,done:false}:previous.splice(i,1)[0]})
  }
  if(x.noteKind==='records')x.noteFields.forEach(function(f){
    if(f.archived)return;
    f.name=get('note-field-name-'+f.id).value.trim();
    var sel=get('note-field-type-'+f.id),options=get('note-field-options-'+f.id);
    if(sel&&!sel.disabled)f.type=sel.value;
    if(options)f.options=options.value.split(/\r?\n/).map(lookupName).filter(Boolean).filter(function(v,i,all){return all.findIndex(function(a){return lookupKey(a)===lookupKey(v)})===i});
    if(['select','multi'].includes(f.type))f.options=f.options||[]
  })
}
function noteError(message){noteMessage=message;render()}
function notePersist(x){
  var list=HS.lists.Notes,old=list.find(function(n){return n.id===x.id});
  x.noteCreated=x.noteCreated||new Date().toISOString();x.noteUpdated=new Date().toISOString();
  if(!validNoteRecord(x))return 'Check the note or field values.';
  var next=Object.assign({},HS,{lists:Object.assign({},HS.lists,{Notes:old?list.map(function(n){return n.id===x.id?x:n}):list.concat(x)})});
  return writeState(next,false)?'':storageIssue
}
function noteSave(){
  noteSyncDraft();var x=noteDraft;x.name=x.name.trim();
  if(!x.name)return noteError('Enter a title.');
  if(x.noteKind==='records'&&!noteFields(x).length)return noteError('Add at least one field.');
  if(x.noteKind==='records'&&x.noteFields.some(function(f){return !f.name||!f.archived&&['select','multi'].includes(f.type)&&!f.options.length&&!noteFind()?.noteFields?.some(function(v){return v.id===f.id})}))return noteError('Enter field names and at least one choice for each new choice field.');
  if(x.noteKind==='records'&&new Set(x.noteFields.map(function(f){return lookupKey(f.name)})).size!==x.noteFields.length)return noteError('Use a unique name for each field.');
  var err=notePersist(x);if(err)return noteError(err);
  noteSelected=x.id;noteDraft=null;noteMessage='';noteScreen='detail';renderAtTop()
}
function noteFieldValueText(v,f){if(Array.isArray(v))return v.join(', ');if(f.type==='yesno')return v==='yes'?'Yes':v==='no'?'No':'';return v||''}
function noteRowItems(x){
  var fields=noteFields(x),query=noteRowQuery.trim().toLowerCase(),filter=fields.find(function(f){return f.id===noteRowFilter}),sort=fields.find(function(f){return f.id===noteSort});
  var rows=(x.noteRows||[]).filter(function(r){return !query||(filter?[filter]:fields).some(function(f){return noteFieldValueText(r.values[f.id],f).toLowerCase().includes(query)})});
  return rows.slice().sort(function(a,b){
    var av=sort?noteFieldValueText(a.values[sort.id],sort):a.created||'',bv=sort?noteFieldValueText(b.values[sort.id],sort):b.created||'';
    var n=sort&&['number','currency'].includes(sort.type)&&av!==''&&bv!==''?Number(av)-Number(bv):av.localeCompare(bv,undefined,{numeric:true});
    return noteSortDirection==='asc'?n:-n
  })
}
function noteTable(x){
  var fields=noteFields(x),rows=noteRowItems(x);
  if(!rows.length)return '<p class="empty">No matching records.</p>';
  return '<div class="note-table-scroll"><table class="note-table"><thead><tr>'+fields.map(function(f){return '<th>'+esc(f.name)+'</th>'}).join('')+'<th>Record</th></tr></thead><tbody>'+rows.map(function(r){
    return '<tr>'+fields.map(function(f){return '<td>'+esc(noteFieldValueText(r.values[f.id],f)||'—')+'</td>'}).join('')+'<td>'+noteButton('row-edit','Open',' data-row="'+esc(r.id)+'"')+'</td></tr>'
  }).join('')+'</tbody></table></div>'
}
function noteRecordFilters(x){
  var fields=noteFields(x);function fopts(value){return fields.map(function(f){return '<option value="'+esc(f.id)+'"'+(value===f.id?' selected':'')+'>'+esc(f.name)+'</option>'}).join('')}
  return '<div class="note-filters note-record-filters"><input id="note-row-search" type="search" aria-label="Search records" placeholder="Search records" value="'+esc(noteRowQuery)+'">'+
    '<select id="note-row-filter" aria-label="Search field"><option value="">All fields</option>'+fopts(noteRowFilter)+'</select><select id="note-row-sort" aria-label="Sort records"><option value="">Date added</option>'+fopts(noteSort)+'</select>'+
    '<select id="note-row-direction" aria-label="Sort direction">'+medOptions({desc:'Descending',asc:'Ascending'},noteSortDirection)+'</select></div>'
}
function noteDetail(){
  var x=noteFind();if(!x){noteScreen='list';return noteMain()}
  var kind=noteKind(x),rows=x.noteItems||[],body=x.body?noteFormat(x):'';
  var actions='<div class="note-detail-actions">'+noteButton('edit',kind==='records'?'Edit template':'Edit')+noteButton('pin',x.notePinned?'Unpin':'Pin')+noteButton('archive',noteArchived(x)?'Restore':'Archive')+noteButton('pdf','PDF')+noteButton('delete','Delete')+'</div>';
  if(kind==='text')return notePageHeader(x.name,noteInfo(x),'list')+actions+'<div class="wc">'+(body||'<p class="empty">Empty note.</p>')+'</div></div>';
  if(kind==='checklist')return notePageHeader(x.name,noteInfo(x),'list')+actions+'<div class="wc">'+body+'<h3>'+rows.filter(function(r){return r.done}).length+'/'+rows.length+' checked</h3>'+
    (rows.length?rows.map(function(r,i){var attr=' data-item="'+esc(r.id)+'"';return '<div class="gr note-check-row"><button class="gk'+(r.done?' on':'')+'" type="button" data-note-action="check"'+attr+' aria-label="Toggle '+esc(r.text)+'" aria-pressed="'+r.done+'">'+(r.done?checkedCircle():'')+'</button><span>'+esc(r.text)+'</span>'+noteButton('check-up','↑',attr)+noteButton('check-down','↓',attr)+'</div>'}).join(''):'<p class="empty">No checklist items.</p>')+
    '<div class="note-small-actions">'+noteButton('reset','Reset checklist')+'</div></div></div>';
  return notePageHeader(x.name,noteInfo(x),'list')+actions+(body?'<div class="wc">'+body+'</div>':'')+
    noteRecordFilters(x)+'<div class="wc note-record-panel"><div class="note-record-header"><b>'+((x.noteRows||[]).length)+' records</b>'+noteButton('csv','CSV')+'</div><div id="note-record-table">'+noteTable(x)+'</div></div>'+noteButton('row-add','+ Add record','','add')+'</div>'
}
function noteRecordField(f,v){
  var id='note-value-'+f.id,tag='<label for="'+id+'">'+esc(f.name)+'</label>';
  if(f.type==='long')return tag+'<textarea id="'+id+'" rows="3">'+esc(v||'')+'</textarea>';
  if(f.type==='yesno')return tag+'<select id="'+id+'">'+medOptions({'':'Not recorded',yes:'Yes',no:'No'},v||'')+'</select>';
  if(f.type==='select')return tag+'<select id="'+id+'"><option value="">No selection</option>'+(f.options||[]).map(function(o){return '<option value="'+esc(o)+'"'+(v===o?' selected':'')+'>'+esc(o)+'</option>'}).join('')+'</select>';
  if(f.type==='multi')return '<fieldset class="note-multi"><legend>'+esc(f.name)+'</legend>'+(f.options||[]).map(function(o,i){return '<label><input type="checkbox" data-note-multi="'+esc(f.id)+'" value="'+esc(o)+'"'+(Array.isArray(v)&&v.includes(o)?' checked':'')+'>'+esc(o)+'</label>'}).join('')+'</fieldset>';
  var type=({number:'number',currency:'number',date:'date',time:'time',datetime:'datetime-local',url:'url',text:'text'})[f.type]||'text';
  return tag+'<input type="'+type+'" id="'+id+'" value="'+esc(v||'')+'"'+(['number','currency'].includes(f.type)?' step="any"':'')+'>'
}
function noteRowScreen(){
  var x=noteFind(),r=noteRecordDraft;if(!x||!r)return noteMain();
  return notePageHeader(r.edit?'Edit record':'New record',x.name,null)+'<form id="note-row-form"><div class="wc">'+noteFields(x).map(function(f){return noteRecordField(f,r.values[f.id])}).join('')+
    '</div><p class="ms" role="alert">'+esc(noteMessage)+'</p><div class="list-editor-actions">'+noteButton('detail','‹ Back')+'<button class="add" type="submit">Save record</button></div></form>'+(r.edit?noteButton('row-delete','Delete record',' data-row="'+esc(r.id)+'"'):'')+'</div>'
}
function noteReadRow(){
  var x=noteFind(),r=noteRecordDraft,v=Object.assign({},r.values);
  noteFields(x).forEach(function(f){v[f.id]=f.type==='multi'?Array.from(document.querySelectorAll('[data-note-multi="'+f.id+'"]:checked')).map(function(i){return i.value}):document.getElementById('note-value-'+f.id).value});
  r.values=v;return r
}
function noteSaveRow(){
  var r=noteReadRow(),x=JSON.parse(JSON.stringify(noteFind()));
  if(!noteFields(x).some(function(f){var v=r.values[f.id];return Array.isArray(v)?v.length:!!v}))return noteError('Enter at least one field.');
  if(noteFields(x).some(function(f){return !validNoteValue(r.values[f.id],f)}))return noteError('Check the entered field values.');
  var newRow={id:r.id,created:r.created||new Date().toISOString(),values:r.values},rows=x.noteRows||[];x.noteRows=r.edit?rows.map(function(v){return v.id===r.id?newRow:v}):rows.concat(newRow);
  var err=notePersist(x);if(err)return noteError(err);noteRecordDraft=null;noteScreen='detail';noteMessage='';renderAtTop()
}
function noteDownload(blob,name){
  var file=typeof File==='function'?new File([blob],name,{type:blob.type}):null;
  function download(){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
  if(file&&navigator.canShare?.({files:[file]}))navigator.share({files:[file],title:name}).catch(function(e){if(e.name!=='AbortError')download()});else download()
}
function noteCsvCell(v,numeric){
  v=String(v||'');if(!numeric&&/^\s*[=+\-@\t\r]/.test(v))v="'"+v;
  return '"'+v.replace(/"/g,'""')+'"'
}
function noteExport(x,csv){
  if(privacyHidden||hbad)return;
  var name='Praxis-'+x.name.replace(/[^a-z0-9]+/gi,'-').slice(0,60)+'-'+dk(new Date());
  try{
    if(csv){var fields=noteFields(x),lines=[fields.map(function(f){return noteCsvCell(f.name,false)}).join(',')].concat(noteRowItems(x).map(function(r){return fields.map(function(f){return noteCsvCell(noteFieldValueText(r.values[f.id],f),['number','currency'].includes(f.type))}).join(',')}));
      noteDownload(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),name+'.csv');return}
    var lines=[],add=function(text,bold){lines.push({text:text,bold:!!bold})};add(noteInfo(x),true);if(x.body)add(x.body);
    if(noteKind(x)==='checklist')(x.noteItems||[]).forEach(function(i){add((i.done?'[x] ':'[ ] ')+i.text)});
    if(noteKind(x)==='records')noteRowItems(x).forEach(function(r,i){add('Record '+(i+1),true);noteFields(x).forEach(function(f){add(f.name+': '+(noteFieldValueText(r.values[f.id],f)||'—'))})});
    noteDownload(medPDF(x.name,lines,'Private notes and records','#b49a45'),name+'.pdf')
  }catch(e){alert('Unable to export. Your saved records have not changed.')}
}
function noteResetView(){noteScreen='list';noteSelected='';noteDraft=null;noteRecordDraft=null;noteMessage='';noteRowQuery='';noteRowFilter='';noteSort='';noteSortDirection='desc'}
function noteView(){return noteScreen==='choose'?noteChoose():noteScreen==='edit'&&noteDraft?noteEditor():noteScreen==='detail'?noteDetail():noteScreen==='row'&&noteRecordDraft?noteRowScreen():noteMain()}
function noteAction(b){
  if(view!=='Notes'||privacyHidden||hbad)return;
  var a=b.dataset.noteAction,x=noteFind(),i,old;
  if(a==='new'){noteScreen='choose';renderAtTop();return}
  if(a==='kind'){if(Object.hasOwnProperty.call(noteKinds(),b.dataset.kind))noteBegin(b.dataset.kind,null);return}
  if(a==='list'){noteResetView();renderAtTop();return}
  if(a==='open'){noteSelected=b.dataset.noteId;noteScreen='detail';noteRowQuery='';noteRowFilter='';noteSort='';noteSortDirection='desc';renderAtTop();return}
  if(a==='edit'&&x){noteBegin(noteKind(x),x);return}
  if(a==='editor-back'){noteDraft=null;noteScreen=noteSelected?'detail':'choose';noteMessage='';renderAtTop();return}
  if(a==='detail'){noteRecordDraft=null;noteScreen='detail';noteMessage='';renderAtTop();return}
  if(a.startsWith('format-')&&noteDraft){
    var t=document.getElementById('note-text'),start=t.selectionStart,end=t.selectionEnd,selected=t.value.slice(start,end),parts={bold:['**','**'],italic:['*','*'],heading:['# ',''],bullet:['- ',''],link:['[','](https://example.com)']}[a.slice(7)];
    if(parts){t.setRangeText(parts[0]+(selected||'Text')+parts[1],start,end,'end');noteDraft.noteFormatted=true;t.focus()}return
  }
  if(a.startsWith('field-')&&noteDraft){
    noteSyncDraft();var fs=noteDraft.noteFields,i=fs.findIndex(function(f){return f.id===b.dataset.field});
    if(a==='field-add')fs.push({id:uid(),name:'',type:'text'});
    else if(i>=0){if(a==='field-hide'){if(x?.noteFields?.some(function(f){return f.id===fs[i].id})){if(!confirm('Hide this field? Its existing values will be kept.'))return;fs[i].archived=true}else fs.splice(i,1)}
      else if(a==='field-restore')delete fs[i].archived;
      else {var j=i+(a==='field-up'?-1:1);if(j>=0&&j<fs.length){var tmp=fs[i];fs[i]=fs[j];fs[j]=tmp}}
    }
    noteMessage='';render();return
  }
  if(!x)return;
  if(a==='pdf'||a==='csv'){noteExport(x,a==='csv');return}
  if(a==='delete'){
    if(!confirm('Delete "'+x.name+'"? This also removes its checklist or records.'))return;
    var list=HS.lists.Notes.filter(function(n){return n.id!==x.id});if(writeState(Object.assign({},HS,{lists:Object.assign({},HS.lists,{Notes:list})}),false)){noteResetView();renderAtTop()}else alert(storageIssue);return
  }
  if(a==='row-add'||a==='row-edit'){
    old=(x.noteRows||[]).find(function(r){return r.id===b.dataset.row});if(a==='row-edit'&&!old)return;
    noteRecordDraft=old?Object.assign(JSON.parse(JSON.stringify(old)),{edit:true}):{id:uid(),values:{},edit:false};noteMessage='';noteScreen='row';renderAtTop();return
  }
  x=JSON.parse(JSON.stringify(x));
  if(a==='pin')x.notePinned=!x.notePinned;
  else if(a==='archive'){x.noteArchived=!noteArchived(x)}
  else if(a==='reset'){if(!confirm('Uncheck all items so you can reuse this checklist?'))return;(x.noteItems||[]).forEach(function(r){r.done=false})}
  else if(a==='check'||a==='check-up'||a==='check-down'){
    var items=x.noteItems||[];i=items.findIndex(function(r){return r.id===b.dataset.item});if(i<0)return;
    if(a==='check')items[i].done=!items[i].done;else{var j=i+(a==='check-up'?-1:1);if(j<0||j>=items.length)return;var tmp=items[i];items[i]=items[j];items[j]=tmp}
  }else if(a==='row-delete'){if(!confirm('Delete this record?'))return;x.noteRows=(x.noteRows||[]).filter(function(r){return r.id!==b.dataset.row});noteRecordDraft=null;noteScreen='detail'}
  else return;
  var err=notePersist(x);if(err){alert(err);return}render()
}
document.addEventListener('click',function(e){var b=e.target.closest?.('[data-note-action]');if(view==='Notes'&&b?.dataset?.noteAction){e.preventDefault();noteAction(b)}});
document.addEventListener('submit',function(e){if(view!=='Notes')return;if(e.target.id==='note-editor-form'){e.preventDefault();noteSave()}else if(e.target.id==='note-row-form'){e.preventDefault();noteSaveRow()}});
function noteRefreshFilter(){var target=document.getElementById('note-groups');if(target)target.innerHTML=noteListRows();var table=document.getElementById('note-record-table');if(table&&noteFind())table.innerHTML=noteTable(noteFind())}
document.addEventListener('input',function(e){if(view!=='Notes')return;if(e.target.id==='note-search'){noteQuery=e.target.value;noteRefreshFilter()}else if(e.target.id==='note-row-search'){noteRowQuery=e.target.value;noteRefreshFilter()}});
document.addEventListener('change',function(e){
  if(view!=='Notes')return;var t=e.target,id=t.id;
  if(t.dataset.noteFieldType!==undefined&&noteDraft){noteSyncDraft();render();return}
  if(id==='note-type-filter')noteTypeFilter=t.value;else if(id==='note-category-filter')noteCategoryFilter=t.value;else if(id==='note-archive-filter')noteArchiveFilter=t.value;else if(id==='note-row-filter')noteRowFilter=t.value;else if(id==='note-row-sort')noteSort=t.value;else if(id==='note-row-direction')noteSortDirection=t.value;else return;
  noteRefreshFilter()
});

function progress(isT){var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){if(!(isT||real(k)))return;D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
if(demoMode)addSampleItems();else render();
window.__praxisStarted=true;
maybePraxisTour();
if(typeof window.setTimeout==='function'){
  (function scheduleEventClock(){
    window.setTimeout(function(){refreshEventClock();scheduleEventClock()},60000-Date.now()%60000+50)
  })();
  document.addEventListener('visibilitychange',refreshEventClock);
  window.addEventListener('pageshow',refreshEventClock)
}
if(!demoMode){checkStorageProtection();purgeCalendarExports()}

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(function(){})})}
