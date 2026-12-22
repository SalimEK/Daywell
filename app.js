var SEC={
 Habits:{c:'#DDF6EC',a:'#19B37A',d:'#0B7A52',h:'rgba(25,179,122,.2)',i:'<path d="M3 12h4l2-5 3 10 2-5h5"/><path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 12 19 16 12 21z"/>'},
 'To-do':{c:'#E3EDFE',a:'#3A7BF0',d:'#1F55C7',h:'rgba(58,123,240,.2)',i:'<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>'},
 Events:{c:'#FEF0DC',a:'#F59A23',d:'#9A5206',h:'rgba(245,154,35,.24)',i:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'},
 Medicine:{c:'#FCE3EE',a:'#EC4E86',d:'#B8235E',h:'rgba(236,78,134,.2)',i:'<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>'},
 Groceries:{c:'#D9F5F8',a:'#14B8C8',d:'#0A6F7B',h:'rgba(20,184,200,.2)',i:'<path d="M3 10h18l-2 9H5z"/><path d="M8 10l3-6M16 10l-3-6"/>'},
 Notes:{c:'#ECE6FD',a:'#8B67F0',d:'#5B3FC4',h:'rgba(139,103,240,.2)',i:'<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M9 9h4M9 13h3M15 18l5-5"/>'}
};
var PURCHASE_TYPES=['Supermarket','Pharmacy','Pet Stores','Household & Hardware','Personal Care & Beauty','Clothing & Accessories','Electronics','Books & Stationery','Other'];
function sectionTitle(k){return k==='Groceries'?'Groceries/Other Purchases':k}
function purchaseType(x){return PURCHASE_TYPES.includes(x.purchaseType)?x.purchaseType:'Other'}
function purchaseTypeFields(x,editing){
  var value=editing?purchaseType(x):PURCHASE_TYPES[0];
  return '<label for="purchase-type">Type</label><select id="purchase-type">'+PURCHASE_TYPES.map(function(type){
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
      return {dose:x,done:x.done,detail:x.medSlot===undefined?f12(x.time):x.medHomeTime}
    }
    var left=doses.filter(function(dose){return !dose.done});
    var target=left[0]||doses[doses.length-1];
    return {dose:target,done:!left.length,detail:left.length?homeTimeSummary(target.medHomeTime||'Any time',left.length-1):''}
  })
}
function rows(k,isT){
  if(!isT)return '';
  if(k==='Habits')return HS.habits.filter(function(h){return due(h,sel)}).map(function(h){
    var state=st(h,sel),checked=homeHabitChecked(h,state),canTap=h.type!=='weekly'||weekEligible(h,sel),detail=habitHomeTime(h,state);
    return '<button type="button" class="row home-habit-row" data-a="ht" data-i="'+esc(h.id)+'" aria-label="Toggle '+esc(h.name)+'" aria-pressed="'+checked+'"'+(canTap?'':' disabled')+'><span class="ck'+(checked?' on':'')+'" aria-hidden="true"></span><span>'+esc(h.name)+'</span>'+(detail?'<em class="home-habit-time">'+esc(detail)+'</em>':'')+'</button>'
  }).join('');
  if(k==='To-do'){
    var day=dk(sel);
    return HS.lists[k].filter(function(x){return !x.date||x.date<=day}).sort(function(a,b){return Number(!!a.done)-Number(!!b.done)}).map(function(x){
      var time=x.date===day?f12(x.time):'';
      return '<div class="row"><button class="ck'+(x.done?' on':'')+'" data-a="gt" data-i="To-do|'+esc(x.id)+'" aria-label="Toggle '+esc(x.name)+'" aria-pressed="'+!!x.done+'"></button><span>'+esc(x.name)+'</span>'+
        (time?'<em class="home-task-time">'+esc(time)+'</em>':'')+'</div>'
    }).join('')
  }
  if(k==='Medicine')return homeMedicineEntries(dk(sel)).map(function(row){
    var x=row.dose,key=esc('Medicine|'+x.id+(x.medSlot===undefined?'':'|'+x.medSlot));
    var detail=row.detail;
    var locked=x.medSlot!==undefined&&dk(sel)>dk(new Date());
    return '<div class="row"><button class="ck'+(row.done?' on':'')+'" data-a="gt" data-i="'+key+'" aria-label="Toggle '+esc(x.name+(x.medSlot===undefined?'':' '+x.medLabel))+'" aria-pressed="'+row.done+'"'+(locked?' disabled':'')+'></button><span>'+esc(x.name)+'</span>'+(detail?'<em class="med-dose">'+esc(detail)+'</em>':'')+'</div>'
  }).join('');
  return D[k].map(function(x){if(k==='Events')return '<div class="row"><svg class="event-clock" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>'+esc(x[0])+'</span>'+(x[1]===null?'':'<em>'+tm(x[1])+'</em>')+'</div>';return '<div class="row"><span>'+esc(x[0])+'</span></div>'}).join('')
}
function count(k,isT){
  if(!isT)return '0/0';var L=D[k];
  return L.filter(function(x){return k==='Events'?x[2]==='completed':x[1]}).length+'/'+L.length}
function card(k,isT){
  var s=SEC[k],body;
  var ft='<div class="ft"><span></span><button class="ar" data-sc="'+k+'" aria-label="Scroll '+k+' list">⌄</button></div>';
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
  return '<section class="card wide-card '+(k==='Groceries'?'groceries-card':'notes-card')+'" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd"'+(privacyHidden?' disabled':' data-go="'+k+'"')+'>'+svg(k)+'<h2>'+esc(sectionTitle(k))+'</h2>'+(privacyHidden?'':'<b>'+n+'</b>')+'</button>'+inner+'<div class="ft wide-ft"><button class="ar" data-sc="'+k+'" aria-label="Scroll '+k+' list">⌄</button></div></section>'
}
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
 if(k!=='Settings')return '<div class="ph"><h1>'+esc(k)+'</h1><button data-go="Home">Back to Home</button></div>';
 if(demoMode)return '<div class="sv settings-page">'+sectionHeader('Settings','Demo mode · Sample data only.')+
   '<div class="wc"><h3>Demo mode</h3><p class="hp">Personal data and backups aren’t available here.</p><button type="button" class="settings-action" data-demo-exit>Exit demo</button></div></div>';
 return '<div class="sv settings-page">'+sectionHeader('Settings','Your Praxis data and preferences.')+privacySettings()+
   (privacyHidden?'<div class="wc"><p class="hp">Reveal on Home to access personal settings and backups.</p></div></div>':'<div class="wc">'+backupSettings()+'</div><div class="wc"><h3>Storage</h3>'+storageSettings()+'</div><div class="wc">'+sampleSettings()+'</div><div class="wc"><h3>Categories</h3><p class="hp">'+HS.cats.map(function(c){return esc(c)}).join(' · ')+'</p><button class="settings-action" data-a="catadd">Add category</button></div>'+calCleanupSettings()+'</div>')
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
var sampleStatus='';
function sampleSettings(){
  return '<h3>Sample items</h3><p class="hp">Add examples to all six Home cards. Existing records stay as they are. Sample events are dated today.</p>'+
    '<button type="button" class="settings-action" data-a="add-samples"'+(hbad?' disabled':'')+'>Add sample items</button>'+
    '<p class="hp" role="status">'+esc(sampleStatus||(hbad?'Sample items are unavailable in recovery mode.':''))+'</p>';
}
function addSampleItems(){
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
    ['Notes','note',['Weekend ideas','Books to read','Packing list']]
  ];
  groups.forEach(function(group){
    var k=group[0];
    group[2].forEach(function(name,i){
      var item={id:'praxis-sample-'+group[1]+'-'+i,name:name,done:k==='To-do'&&i===3};
      if(k==='Events'){item.date=day;item.time=['09:00','11:15','14:30','18:00','20:00'][i]}
      if(k==='Medicine')item.body='Sample item only. Not a medication.';
      if(k==='Groceries')item.purchaseType='Supermarket';
      add(candidate.lists[k],item);
    });
  });
  if(!added)sampleStatus='The sample items or matching entries are already here.';
  else if(writeState(candidate,false)){
    today=mid(new Date());sel=today;
    sampleStatus=added+' sample '+(added===1?'item':'items')+' added. Go to Home to see them.';
  }else sampleStatus=storageIssue;
  render();
}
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
  if(a==='add-samples')addSampleItems();else if(a==='export')exportBackup();else if(a==='confirm-copy')confirmBackupCopy();else if(a==='prior-backup')recoveryDownload(true);else if(a==='raw-recovery')recoveryDownload(false);else if(a==='catadd'){var n=prompt('Category name');if(n&&n.trim()&&HS.cats.indexOf(n.trim())<0){HS.cats.push(n.trim());hsave();render()}}}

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
  if(undoWideLayout)return;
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
function render(){
  undoWideLayout=null;
  if(!privacyHidden&&(view==='Events'||view==='home')&&!listEditorOpen)eventViewStamp=eventClockStamp();
  var a=document.getElementById('app'),stepOneScroll=a.querySelector?.('.w1-content')?.scrollTop||0;a.className=view==='home'?'fit':'';a.innerHTML=view==='home'?home():view==='Habits'?hv():view==='Becoming'?reviewScreen():view==='wiz'?wz():LK.indexOf(view)>-1?(listEditorOpen?listEditor(view):gv(view)):placeholder(view);
  if(stepOneScroll){var stepOne=a.querySelector?.('.w1-content');if(stepOne)stepOne.scrollTop=stepOneScroll}
  var notice=backupNotice();if(notice)a.insertAdjacentHTML('afterbegin',notice);
  fitWideScreen();
  if(view==='home')refreshHomeOverflow();
  else document.querySelectorAll('.list, .home-tail').forEach(upd);
  document.title=view==='home'?'Praxis':'Praxis · '+(listEditorOpen?listEditorTitle(view):view)}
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
  var t=e.target.closest('button');if(!t){var c=e.target.closest('.card');if(c){var h=c.querySelector('[data-go]');if(h){editListId=null;listEditorOpen=false;view=h.dataset.go;render();window.scrollTo(0,0)}}return}
  var d=t.dataset;
  if(d.demoExit!==undefined&&demoMode){switchDemo(false);return}
  if(d.privacyEye!==undefined&&view==='home'&&!demoMode){togglePrivacy();return}
  if(privacyHidden&&d.go&&d.go!=='Home'&&d.go!=='Settings')return;
  if(d.go){if(view==='Becoming'&&!leaveReview())return;if(d.go==='Becoming'){reviewMessage='';reviewOffset=0}editListId=null;listEditorOpen=false;view=d.go==='Home'?'home':d.go;render();window.scrollTo(0,0)}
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
  var ok=uniqueIds(d.habits,function(x){
    return validReminderFields(x,true)&&hb.includes(x.type)&&['active','paused','archived'].includes(x.status)&&optionalText(x,'cat')&&optionalText(x,'reminder')&&['start','end','iDate'].every(function(k){return optionalDay(x,k)})&&optionalTime(x,'time')&&days(x.days)&&days(x.iDays)&&Array.isArray(x.slots)&&x.slots.every(function(k){return slots.includes(k)})&&integer(x.target,1,7)&&integer(x.every,1,Number.MAX_SAFE_INTEGER)&&['days','weeks','months'].includes(x.unit)&&['','date','week'].includes(x.mMode)&&integer(x.mDate,0,31)&&integer(x.mWeek,0,5)&&(x.mWd===null||integer(x.mWd,0,6))&&typeof x.restrict==='boolean'
  })&&LK.every(function(k){
    return Object.prototype.hasOwnProperty.call(d.lists,k)&&Array.isArray(d.lists[k])&&uniqueIds(d.lists[k],function(x){
      return optionalDay(x,'date')&&optionalTime(x,'time')&&['body','quantity','dose','frequency','status'].every(function(f){return optionalText(x,f)})&&(x.done===undefined||typeof x.done==='boolean')&&(k!=='Medicine'||(validReminderFields(x,false)&&validMedRecord(x)))&&(k!=='Events'||(validEventOptions(x)&&(x.calendarKnown===undefined||typeof x.calendarKnown==='boolean')))&&(k!=='Groceries'||optionalText(x,'purchaseType'))
    })
  })&&Object.keys(d.log).every(function(id){
    return safeId(id)&&validObject(d.log[id])&&Object.keys(d.log[id]).every(function(day){
      var xs=d.log[id][day];
      return validDay(day)&&Array.isArray(xs)&&xs.every(function(x){return ['skip','x','done'].includes(x)||slots.includes(x)})
    })
  });
  if(!ok||!validCalendarLinks(d.calendarLinks)||(d.reviews!==undefined&&!validReviews(d.reviews)))throw Error('Backup contains invalid Praxis records. Existing data was not replaced.');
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
function match(h){var q=hq.toLowerCase();return(!q||h.name.toLowerCase().indexOf(q)>-1)&&(!hf.c||h.cat===hf.c)&&(!hf.t||h.type===hf.t)&&h.status===hf.s}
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
  var fp=hfo?'<div class="fp"><select id="fc" aria-label="Category">'+opt([['','All categories']].concat(HS.cats.map(function(c){return [c,c]})),hf.c)+'</select><select id="ft" aria-label="Schedule type">'+opt([['','All schedules'],['daily','Every day'],['weekdays','Specific weekdays'],['weekly','Times per week'],['monthly','Monthly'],['interval','Custom interval']],hf.t)+'</select><select id="fs" aria-label="Status">'+opt([['active','Active'],['paused','Paused'],['archived','Archived']],hf.s)+'</select></div>':'';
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
  return '<div class="w1-content"><div class="wc"><h3>Habit name</h3><input id="wn" placeholder="e.g. Meditate" maxlength="60" value="'+esc(h.name)+'"><div class="rh w1-category"><h3 style="margin:0">Category</h3></div><select id="wcat" aria-label="Category" style="margin-top:6px"><option value="">None</option>'+HS.cats.map(function(c){return '<option'+(h.cat===c?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><div class="sr w1-category-add"><input id="nc" placeholder="Add a category" maxlength="30" aria-label="New category"><button data-a="ncat">Add</button></div></div>'+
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
  else if(a==='ncat'){var v=document.getElementById('nc').value.trim();if(v&&HS.cats.indexOf(v)<0){HS.cats.push(v);if(!hsave()){render();return}}if(v)h.cat=v}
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
  return ({daily:'Daily',weekly:'Weekly',monthly:'Monthly',yearly:'Yearly'})[mode]||''
}
function validEventOptions(x){
  if(x.eventOptions===undefined)return true;
  var o=x.eventOptions;
  return validObject(o)&&validDay(x.date)&&typeof o.location==='string'&&o.location.length<=160&&
    ['','daily','weekly','monthly','yearly'].includes(o.repeat)&&(o.reminder===undefined||calValidAlarm(o.reminder))&&
    (o.until===''||(o.repeat&&validDay(o.until)&&o.until>=x.date))&&
    (o.end===''||(typeof o.end==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/.test(o.end)&&
      x.time&&new Date(x.date+'T'+o.end)>new Date(x.date+'T'+x.time)))
}
function eventState(event,now){
  if(/^cancell?ed$/i.test(event.status||''))return 'cancelled';
  if(!event.date)return 'open';
  var day=dk(now);
  if(event.date!==day)return event.date<day?'completed':'open';
  if(!event.time)return 'open'; // All-day events pass at the next local midnight.
  return new Date(event.date+'T'+(event.eventOptions?.end||event.time))<=now?'completed':'open'
}
function eventOccursOn(x,day){
  if(!x.date||x.date===day)return true;
  var o=x.eventOptions;
  if(!o?.repeat||day<x.date||(o.until&&day>o.until))return false;
  if(o.repeat==='daily')return true;
  if(o.repeat==='weekly')return pd(x.date).getDay()===pd(day).getDay();
  if(o.repeat==='monthly')return x.date.slice(8)===day.slice(8);
  return o.repeat==='yearly'&&x.date.slice(5)===day.slice(5)
}
function eventRecords(day){
  return HS.lists.Events.filter(function(x){return eventOccursOn(x,day)}).map(function(x){
    return x.date&&x.date!==day?Object.assign({},x,{date:day}):x
  }).sort(function(a,b){return (a.time||'99').localeCompare(b.time||'99')})
}
function visibleMedicine(x){return x.status!=='archived'&&x.status!=='inactive'}
function tasksByDate(a,b){
  return (a.date||'').localeCompare(b.date||'')||(a.time||'99').localeCompare(b.time||'99')
}
function lsD(k){
  var L=HS.lists[k],ds=dk(sel);
  if(k==='Groceries')return L.filter(function(x){return !x.done}).map(function(x){return x.name});
  if(k==='Notes')return L.map(function(x){return x.name});
  if(k==='Medicine')return medEntries(ds).map(function(x){return [x.name,x.done?1:0]});
  if(k==='Events'){
    var now=new Date();
    return eventRecords(ds).map(function(x){return [x.name,x.time?Number(x.time.slice(0,2))+Number(x.time.slice(3,5))/60:null,eventState(x,now)]})
  }
  return L.filter(function(x){return !x.date||x.date<=ds}).sort(tasksByDate).map(function(x){return [x.name,x.done?1:0]})
}
function real(k){return k==='Habits'?HS.habits.length>0:!!(HS.lists[k]&&HS.lists[k].length)}
var EVENT_CLOCK='<svg class="event-clock" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
function groupRow(k,x,state){
  var hasSlot=x.medSlot!==undefined,locked=hasSlot&&dk(sel)>dk(new Date());
  var done=state==='completed'||(state==='upcoming'&&!!x.done),toggle=k!=='Events'&&state!=='inactive'&&state!=='another-day',
    key=esc(k+'|'+x.id),toggleKey=key+(hasSlot?'|'+x.medSlot:''),label=esc(x.name+(hasSlot?' '+x.medLabel:''));
  var indicator=toggle?'<button type="button" class="gk'+(done?' on':'')+'" data-a="gt" data-i="'+toggleKey+'" aria-label="Toggle '+label+'" aria-pressed="'+done+'"'+(locked?' disabled':'')+'>'+(done?checkedCircle():'')+'</button>':k==='Events'?(done?'<span class="passed-mark">'+checkedCircle()+'</span>':EVENT_CLOCK):'';
  var date=k==='To-do'&&x.date&&x.date!==dk(sel)?pd(x.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
  var series=k==='Events'&&!!x.eventOptions?.repeat;
  var time=x.time?f12(x.time):k==='Events'&&x.date?'All day':'';
  if(k==='Events'&&x.time&&x.eventOptions?.end)time+=' – '+f12(x.eventOptions.end);
  var detail=[date,time,k==='Events'?x.eventOptions?.location:'',series?eventRepeatLabel(x.eventOptions.repeat):'',k==='Medicine'?[x.dose,x.frequency].filter(Boolean).join(' · '):'',x.medLabel,x.quantity,k==='Groceries'&&state==='completed'?purchaseType(x):''].filter(Boolean).join(' · ');
  return '<div class="gr" data-state="'+state+'">'+indicator+
    '<div class="hm"><b>'+esc(x.name)+'</b>'+(detail?'<span>'+esc(detail)+'</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+'</div>'+
    (toggle&&done&&!locked?'<button type="button" class="un list-undo" data-a="gt" data-i="'+toggleKey+'" aria-label="Undo '+label+'">Undo</button>':'')+
    (!hasSlot||x.medEditable?(calSection(k)?calItemControl(k,x.id):'')+'<button type="button" class="hv" data-a="ge" data-i="'+key+'" aria-label="'+(series?'Edit series':'Edit')+'">✎</button><button type="button" class="hv" style="'+(dar===x.id?'color:#a33;font-size:14px':'')+'" data-a="gd" data-i="'+key+'" aria-label="'+(series?'Delete series':'Delete')+'">'+(dar===x.id?(series?'Delete series':'Confirm'):'×')+'</button>':'')+'</div>'
}
function listGroup(k,label,state,items,empty){
  return '<section class="list-group" aria-label="'+esc(label)+'" data-group="'+state+'"><h2 class="hs'+(state==='completed'?' s':'')+'">'+esc(label)+'</h2>'+
    (items.length?items.map(function(x){return groupRow(k,x,state)}).join(''):'<p class="empty">'+esc(empty)+'</p>')+'</section>'
}
function gv(k){
  var L=HS.lists[k],ds=dk(sel),now=new Date(),isToday=ds===dk(now),f=L;
  var subtitle={'To-do':'Tasks due by this day',Events:'Events for this day',Medicine:'Your medicine list',Groceries:'Your shopping list',Notes:'Your notes'}[k];
  var heading={'To-do':isToday?'Tasks due by today':'Tasks due by this day',Events:isToday?'Upcoming today':'Scheduled',Medicine:'To take',Groceries:'To buy',Notes:'Active notes'}[k];
  var open=[],completed=[],later=[],other=[];
  if(k==='To-do'){
    later=L.filter(function(x){return x.date&&x.date>ds}).sort(tasksByDate);
    f=L.filter(function(x){return !x.date||x.date<=ds}).sort(tasksByDate)
  }else if(k==='Events')f=eventRecords(ds);
  if(k==='Medicine')f=medEntries(ds).concat(L.filter(function(x){return !visibleMedicine(x)}));
  f.forEach(function(x){
    var state=k==='Events'?eventState(x,now):k==='Medicine'&&!visibleMedicine(x)?'inactive':x.done?'completed':'open';
    if(state==='completed')completed.push(x);
    else if(state==='inactive'||state==='cancelled')other.push(x);
    else open.push(x)
  });
  var openGroups=k==='Groceries'?PURCHASE_TYPES.map(function(type){
    var items=open.filter(function(x){return purchaseType(x)===type});
    return items.length?listGroup(k,type,'open',items,''):''
  }).join(''):listGroup(k,heading,'open',open,k==='Events'?'No upcoming events for this day.':'Nothing pending.');
  if(!openGroups)openGroups=listGroup(k,heading,'open',[],'Nothing pending.');
  var groups=openGroups+listGroup(k,'Completed','completed',completed,'Nothing completed yet.');
  if(k==='Medicine'&&medOther(ds).length)groups+=listGroup(k,'Another day','another-day',medOther(ds),'');
  if(later.length)groups+=listGroup(k,'Upcoming tasks','upcoming',later,'');
  if(other.length)groups+=listGroup(k,k==='Events'?'Cancelled':'Inactive',k==='Events'?'cancelled':'inactive',other,'');
  return listSectionStart(k)+sectionHeader(sectionTitle(k),subtitle,listSectionProgress(k,f,now))+(isDT(k)||k==='Medicine'?dpanel():'')+(k==='Medicine'&&medLogMessage?'<p class="ms" role="alert">'+esc(medLogMessage)+'</p>':'')+(k==='Events'&&eventCalendarMessage?'<p class="ms" role="status">'+esc(eventCalendarMessage)+'</p>':'')+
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
  if(!['home','Events','Medicine'].includes(view)||listEditorOpen||dar||document.visibilityState==='hidden')return;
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
  var repeatOptions=[['','Never'],['daily','Daily'],['weekly','Weekly'],['monthly','Monthly'],['yearly','Yearly']];
  return '<label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(editing?x.date||'':dk(sel))+'" required>'+
    '<label class="event-all-day" for="event-all-day"><input id="event-all-day" type="checkbox"'+(timed?'':' checked')+'> All day</label>'+
    '<div class="event-times">'+
      '<div><label for="gt">Start time</label><input id="gt" type="time" step="any" value="'+esc(x.time||'')+'"'+(timed?' required':' disabled')+'></div>'+
      '<div><label for="event-end">End time</label><input id="event-end" type="time" step="any" value="'+esc(o.end||'')+'"'+(timed?'':' disabled')+'></div></div>'+
    '<div class="event-extra">'+
      '<label for="event-location">Location</label><input id="event-location" maxlength="160" value="'+esc(o.location||'')+'">'+
      '<label for="gb">Notes</label><textarea id="gb" rows="2">'+esc(body||'')+'</textarea>'+
      '<label for="event-repeat">Repeat</label><select id="event-repeat">'+repeatOptions.map(function(choice){
        return '<option value="'+choice[0]+'"'+(choice[0]===mode?' selected':'')+'>'+choice[1]+'</option>'
      }).join('')+'</select>'+
      '<label for="event-until">Repeat until</label>'+
      '<input id="event-until" type="date" value="'+esc(o.until||'')+'"'+(mode?'':' disabled')+'>'+
      '<p class="event-hint" id="event-repeat-hint"'+(mode?'':' hidden')+'>Leave blank to repeat indefinitely. Monthly and yearly repeats skip dates that don’t exist. Edits apply to the whole series.</p><label for="event-reminder">Reminder</label><select id="event-reminder">'+calOptions(o.reminder||'')+'</select><p class="hp">Confirm the Calendar alert before adding. All-day reminders are relative to midnight; choose a timed event for a precise alert time.</p></div>'
}
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='event-all-day'){
    var start=document.getElementById('gt');
    start.disabled=t.checked;start.required=!t.checked;
    document.getElementById('event-end').disabled=t.checked
  }else if(t.id==='event-repeat'){
    document.getElementById('event-repeat-hint').hidden=!t.value;
    document.getElementById('event-until').disabled=!t.value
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
function eventCalendarFile(item){
  var o=item.eventOptions||{},day=icsDate(item.date),timed=!!item.time;
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Praxis//Events//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:praxis-'+item.id+'@praxis.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),
    'SUMMARY:'+icsText(item.name)];
  if(timed){
    lines.push('DTSTART:'+day+'T'+icsTime(item.time));
    if(o.end)lines.push('DTEND:'+day+'T'+icsTime(o.end))
  }else{
    lines.push('DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+icsDate(dk(addD(pd(item.date),1))))
  }
  if(o.location)lines.push('LOCATION:'+icsText(o.location));
  if(item.body)lines.push('DESCRIPTION:'+icsText(item.body));
  if(['daily','weekly','monthly','yearly'].includes(o.repeat)){
    lines.push('RRULE:FREQ='+o.repeat.toUpperCase()+(o.until?';UNTIL='+icsDate(o.until)+(timed?'T235959':''):''))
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
  var start=p.start>p.effective?p.start:p.effective,end=p.end,rule;
  if(p.kind==='daily')rule='FREQ=DAILY';
  else if(p.kind==='weekdays')rule='FREQ=WEEKLY;'+calDayRule(p.days.map(function(d){return (d+1)%7}))+';WKST=MO';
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
  var o=x.eventOptions||{},rule=o.repeat?'FREQ='+o.repeat.toUpperCase():'';
  var s=calSpec(x.id,x.name,x.date,x.time,rule,o.until,o.reminder||'');
  s.end=o.end||'';s.location=o.location||'';s.body=x.body||'';
  return [s]
}
function calSpecs(k,x){
  if(!x)return [];
  return k==='Habits'?calHabitSchedule(x):k==='Medicine'?calMedicineSchedule(x):calEventSchedule(x)
}
function calFile(spec){
  var day=icsDate(spec.date),timed=!!spec.time;
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Praxis//Calendar//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:praxis-'+spec.id+'@praxis.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),'SUMMARY:'+icsText(spec.name)];
  if(timed){lines.push('DTSTART:'+day+'T'+icsTime(spec.time));if(spec.end)lines.push('DTEND:'+day+'T'+icsTime(spec.end))}
  else lines.push('DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+icsDate(dk(addD(pd(spec.date),1))));
  if(timed&&/^(habit|medicine)-/.test(spec.id)){lines.push('DURATION:PT1M','TRANSP:TRANSPARENT')}
  if(spec.rule)lines.push('RRULE:'+spec.rule+(spec.until?';UNTIL='+icsDate(spec.until)+(timed?'T235959':''):''));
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
      typeof s.body==='string'&&typeof s.location==='string'&&typeof s.rule==='string'&&/^(?:|FREQ=(?:DAILY|WEEKLY|MONTHLY|YEARLY)(?:;[A-Z]+=[A-Z0-9,-]+)*)$/.test(s.rule)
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
  return '<details class="wc calendar-reminder-panel"><summary>Calendar cleanup</summary><p class="hp">Only needed if you cancelled a removal in Apple Calendar. Remove the old entry there, or mark it cleared here if it is already gone.</p>'+links.map(function(l){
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
function calAction(action,id,section){
  if(demoMode||privacyHidden||hbad||calendarBusy||listEditorOpen)return;
  if(view==='Settings'&&calSection(section)){
    var cleanup=calFind(section,id);if(!cleanup||!calQuiet(cleanup))return;
    if(action==='clear-cleanup'){
      HS.calendarLinks=HS.calendarLinks.filter(function(x){return x!==cleanup});
      if(hsave())render();return
    }
    if(action==='retry-cleanup'){
      view=section;renderAtTop();calAdvance({section:section,id:id});return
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
  var b=e.target.closest('button[data-cal-action]');if(b?.dataset.calAction){e.preventDefault();calAction(b.dataset.calAction,b.dataset.calId,b.dataset.calSection)}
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
  return '<label for="med-cal-alert">Reminder</label><select id="med-cal-alert">'+calOptions(x.calendarReminder||'')+'</select>'+
    (x.calendarReminder?((['weekly','monthly'].includes(x.kind)?x.slots.slice(0,1):x.slots).map(function(s,i){
      return s.when==='exact'?'':'<label for="med-cal-time-'+i+'">Dose '+(i+1)+' · Calendar time</label><input type="time" id="med-cal-time-'+i+'" value="'+esc(x.calendarTimes?.[i]||'')+'">'
    }).join('')+'<p class="hp">Calendar alerts use a private title (“Praxis · Medicine reminder”), without a medicine name or dose. Choose the times prescribed for you, then confirm each Calendar copy.</p>'):'')
}


function listEditor(k){
  if(k==='Medicine')return medEditor();
  var editing=editListId?HS.lists[k].find(function(x){return x.id===editListId}):null;
  var x=editing||{},title=k==='Events'&&x.eventOptions?.repeat?'Edit event series':listEditorTitle(k),nameLabel=k==='Notes'?'Title':'Name';
  return listSectionStart(k,'list-editor')+
    '<header class="wt"><h1 tabindex="-1" id="list-editor-title">'+title+'</h1><p>'+esc(sectionTitle(k))+'</p></header>'+
    '<form id="list-editor-form" aria-labelledby="list-editor-title"><div class="wc">'+
    '<label for="gn">'+nameLabel+'</label><input id="gn" maxlength="80" required placeholder="'+nameLabel+'" value="'+esc(x.name||'')+'">'+
    (k==='Events'?eventEditorFields(x,editing,x.body):isDT(k)?'<label for="gdte">Date</label><input id="gdte" type="date" value="'+esc(editing?x.date||'':dk(sel))+'">':'')+
    (k==='To-do'?'<label for="gt">Time</label><input id="gt" type="time" value="'+esc(x.time||'')+'">':'')+
    (k==='Groceries'?purchaseTypeFields(x,editing)+'<label for="gq">Quantity</label><input id="gq" placeholder="e.g. 2 packs" value="'+esc(x.quantity||'')+'">':'')+
    (k==='Notes'||k==='To-do'?'<label for="gb">Details</label><textarea id="gb" rows="3">'+esc(x.body||'')+'</textarea>':'')+
    '</div><p id="list-editor-error" role="alert" class="ms" hidden></p><div class="list-editor-actions">'+
    '<button type="button" class="bk" data-a="gx">‹ Back</button><button type="submit" class="add" data-a="ga" data-i="'+esc(k)+'">'+(editing?'Save changes':'Save '+LIST_ITEM_KIND[k])+'</button></div>'+
    (k==='Events'&&!demoMode&&x.status!=='cancelled'?'<button type="submit" class="add calendar-add" data-calendar-add>'+(editing&&(calFind(k,x.id)||!x.calendarKnown)?'Save &amp; Update Calendar':'Save &amp; Add to Calendar')+'</button><p class="event-hint calendar-copy-hint">When editing, remove the old entry in Apple Calendar, then add its replacement.</p>':'')+'</form></div>'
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
function gact(a,i,addToCalendar){
 var p=(i||'').split('|'),k=p[0]||view;
 if(LK.indexOf(k)<0)return;
 var L=HS.lists[k],calJob=null;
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
  if(k==='Medicine'&&record&&record.medPlans){medToggle(record,p[2]);return}
  if(record)record.done=!record.done
 }
 else if(a==='gd'){if(dar===p[1]){var deleted=L.find(function(x){return x.id===p[1]});if(calSection(k)&&deleted)calJob=calStage(k,deleted,null,false);HS.lists[k]=L.filter(function(x){return x.id!==p[1]});dar=null}else{dar=p[1];render();return}}
 else if(a==='gnew'||a==='ge'){
  if(view!==k||listEditorOpen||(a==='ge'&&!L.some(function(x){return x.id===p[1]})))return;
  editListId=a==='ge'?p[1]:null;if(k==='Medicine')beginMedDraft(L.find(function(x){return x.id===editListId}));listEditorOpen=true;dar=null;renderAtTop();focusListScreen('list-editor-title');return
 }
 else if(a==='gx'){
  editListId=null;listEditorOpen=false;renderAtTop();focusSectionAdd();return
 }
 else if(a==='ga'){
  if(!listEditorOpen||view!==k)return;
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
     item.purchaseType=purchaseType({purchaseType:document.getElementById('purchase-type').value})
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
function validMedRecord(x){
  if(x.medPlans===undefined)return x.medTaken===undefined;
  var plans=x.medPlans;
  if(!Array.isArray(plans)||!plans.length||!plans.every(function(p,i){
    return validObject(p)&&validDay(p.effective)&&(!i||p.effective>plans[i-1].effective)&&validDay(p.start)&&
      (p.end===''||(validDay(p.end)&&p.end>=p.start))&&typeof p.dose==='string'&&p.dose.length<=160&&
      ['daily','weekdays','monthly'].includes(p.kind)&&Array.isArray(p.days)&&p.days.every(function(d){return Number.isInteger(d)&&d>=0&&d<7})&&
      new Set(p.days).size===p.days.length&&(p.kind==='weekdays'?p.days.length>0:p.days.length===0)&&
      (p.kind!=='monthly'||(Number.isInteger(p.monthDay)&&p.monthDay>=1&&p.monthDay<=31))&&
      Array.isArray(p.slots)&&p.slots.length>=1&&p.slots.length<=12&&(p.kind!=='monthly'||p.slots.length===1)&&p.slots.every(function(slot){
        return validObject(slot)&&Object.hasOwnProperty.call(MED_TIMES,slot.when)&&
          (slot.when==='exact'?/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(slot.time):slot.time==='')
      })
  }))return false;
  return x.medTaken===undefined||(validObject(x.medTaken)&&Object.keys(x.medTaken).every(function(day){
    var ids=x.medTaken[day],plan=medicinePlan(x,day);
    return validDay(day)&&medDue(plan,day)&&Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&
      ids.every(function(i){return Number.isInteger(i)&&i>=0&&i<plan.slots.length})
  }))
}
function medicinePlan(x,day){
  var plans=x.medPlans||[];
  for(var i=plans.length-1;i>=0;i--)if(plans[i].effective<=day)return plans[i];
  return null
}
function medDue(plan,day){
  return !!plan&&day>=plan.start&&(!plan.end||day<=plan.end)&&
    (plan.kind==='daily'||(plan.kind==='monthly'?Number(day.slice(-2))===plan.monthDay:plan.days.includes((pd(day).getDay()+6)%7)))
}
function medDayText(day){return pd(day).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function medSlotText(slot){return slot.when==='exact'?f12(slot.time):MED_TIMES[slot.when]}
function medEntries(ds){
  var entries=[];
  HS.lists.Medicine.filter(visibleMedicine).forEach(function(x){
    if(!x.medPlans){entries.push({id:x.id,name:x.name,done:!!x.done,dose:x.dose,frequency:x.frequency,time:x.time});return}
    var p=medicinePlan(x,ds);
    if(!medDue(p,ds))return;
    var logged=(x.medTaken||{})[ds]||[];
    p.slots.forEach(function(slot,i){
      var label=medSlotText(slot);
      entries.push({id:x.id,name:x.name,done:logged.includes(i),dose:p.dose,
        medSlot:i,medHomeTime:slot.when==='any'?'':label,medLabel:p.slots.length>1?'Dose '+(i+1)+' · '+label:label,medEditable:i===0})
    })
  });
  return entries
}
function medOther(ds){
  return HS.lists.Medicine.filter(function(x){return visibleMedicine(x)&&x.medPlans&&!medDue(medicinePlan(x,ds),ds)}).map(function(x){
    var p=medicinePlan(x,ds)||x.medPlans[0];
    return {id:x.id,name:x.name,dose:p.dose,medLabel:'Not scheduled for this day'}
  })
}
function medToggle(x,slot){
  var ds=dk(sel),now=dk(new Date()),p=medicinePlan(x,ds),i=Number(slot);
  if(!visibleMedicine(x)||ds>now||!medDue(p,ds)||!/^\d+$/.test(slot||'')||i>=p.slots.length)return;
  var days=Object.assign({},x.medTaken),entries=days[ds]||[];
  var next=entries.includes(i)?entries.filter(function(n){return n!==i}):entries.concat(i);
  if(next.length)days[ds]=next;else delete days[ds];
  x.medTaken=days;
  medLogMessage=hsave()?'':storageIssue;
  if(view==='home'&&medLogMessage)alert(medLogMessage);
  render()
}
function beginMedDraft(x){
  var p=x&&x.medPlans&&x.medPlans[x.medPlans.length-1];
  medStep=1;
  medDraft={name:x?x.name:'',dose:p?p.dose:(x?[x.dose,x.frequency].filter(Boolean).join(' · '):''),
    kind:p?(p.kind==='weekdays'&&p.days.length===1&&p.slots.length===1?'weekly':p.kind):(x?'legacy':''),
    days:p?p.days.slice():[],weeklyDay:p&&p.days.length===1?p.days[0]:null,monthDay:p&&p.monthDay||null,start:p?p.start:dk(new Date()),end:p?p.end:'',
    slots:p?p.slots.map(function(s){return Object.assign({},s)}):[{when:x&&x.time?'exact':'any',time:x&&x.time||''}],calendarReminder:x?.calendarReminder||'',calendarTimes:(x?.calendarTimes||[]).slice()}
}
function medOptions(values,chosen){
  return Object.keys(values).map(function(v){return '<option value="'+esc(v)+'"'+(v===chosen?' selected':'')+'>'+esc(values[v])+'</option>'}).join('')
}
var MED_CHOICES={
  daily:['Every day','One or more doses each day.'],
  weekly:['Once a week','One dose on a fixed weekday.'],
  weekdays:['Specific weekdays','Select the days and set the doses for each of those days.'],
  monthly:['Once a month','One dose on the same calendar date each month.'],
  legacy:['Keep without a schedule','Keep the existing entry and check as they are.']
};
function medEditor(){
  var x=medDraft,first=medStep===1,review=medStep===3,legacy=x.kind==='legacy',single=x.kind==='weekly'||x.kind==='monthly';
  var old=HS.lists.Medicine.find(function(r){return r.id===editListId}),last=Object.keys(old&&old.medTaken||{}).sort().pop();
  var editNote=last&&last>=dk(new Date())?' Schedule changes apply from '+medDayText(dk(addD(pd(last),1)))+' to keep logged doses intact.':'';
  var kinds=['daily','weekly','weekdays','monthly'];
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
    '<h3 class="med-field-caption">How often?</h3><p class="hp med-choice-help">Choose the schedule you were given.</p><div class="med-choices" role="group" aria-label="How often?">'+choices+'</div>':'';
  var settings=medStep!==2?'':legacy?'<p class="hp">This entry has no scheduled doses. Its existing check will be kept.</p>':'<p class="hp med-summary">'+esc(medDraftSummary(x))+'</p>'+weekdays+monthly+count+
    (single?x.slots.slice(0,1):x.slots).map(function(slot,i){return '<div class="med-slot"><label for="med-when-'+i+'">Dose '+(i+1)+' timing</label><select id="med-when-'+i+'" data-med-slot="'+i+'">'+medOptions(MED_TIMES,slot.when)+'</select>'+
      (slot.when==='exact'?'<label for="med-time-'+i+'">Time for dose '+(i+1)+'</label><input type="time" id="med-time-'+i+'" value="'+esc(slot.time)+'" required>':'')+'</div>'}).join('')+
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
  var legacy=x.kind==='legacy',single=x.kind==='weekly'||x.kind==='monthly';
  var details=rvr('Name',x.name.trim())+rvr(legacy?'Dose / frequency':'Amount per dose',x.dose.trim()||'Not entered');
  var schedule=rvr('Frequency',legacy?'No schedule':medDraftSummary(x));
  if(legacy)schedule+=rvr('Existing time',old&&old.time?f12(old.time):'Not set');
  else{
    var fmt=function(d){return pd(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
    schedule+=(single?x.slots.slice(0,1):x.slots).map(function(slot,i){return rvr('Dose '+(i+1)+' timing',medSlotText(slot))}).join('')+
      rvr('Start date',fmt(x.start))+rvr('End date',x.end?fmt(x.end):'No end date');
    if(x.kind==='monthly'&&x.monthDay>28)schedule+='<p class="hp">Months without day '+x.monthDay+' won’t have a scheduled dose.</p>';
    schedule+=rvr('Reminder',x.calendarReminder||'No reminder set');
    if(x.calendarReminder)schedule+=(single?x.slots.slice(0,1):x.slots).map(function(s,i){return rvr('Calendar alert '+(i+1),f12(s.when==='exact'?s.time:x.calendarTimes[i]))}).join('');
    if(editNote)schedule+='<p class="hp">'+esc(editNote.trim())+'</p>';
  }
  return '<div class="med-review">'+medReviewCard('Medicine details',1,details)+medReviewCard('Schedule',2,schedule)+'</div>'
}
function medReviewCard(title,step,rows){
  return '<section class="wc" aria-label="'+title+'"><div class="rh"><h2>'+title+'</h2><button type="button" data-a="mgoto" data-i="Medicine|'+step+'" aria-label="Edit '+title.toLowerCase()+'">Edit</button></div>'+rows+'</section>'
}
function openMedStep(step){medStep=step;renderAtTop();focusListScreen('list-editor-title')}
function medDraftSummary(x){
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
  medDraft.kind=kind;redrawMed('med-choice-'+kind)
}
function syncMedDraft(){
  var get=function(id){return document.getElementById(id)};
  if(medStep===1){medDraft.name=get('gn').value;medDraft.dose=get('gq').value}
  else if(medStep===2&&medDraft.kind!=='legacy'){
    var month=get('med-month-day');if(month)medDraft.monthDay=Number(month.value)||null;
    medDraft.start=get('med-start').value;medDraft.end=get('med-end').value;
    medDraft.slots.forEach(function(s,i){var t=get('med-time-'+i);if(t)s.time=t.value});
    var al=get('med-cal-alert');if(al)medDraft.calendarReminder=al.value;
    medDraft.calendarTimes=medDraft.slots.map(function(s,i){var t=get('med-cal-time-'+i);return t?t.value:medDraft.calendarTimes[i]||''})
  }
}
function redrawMed(id){
  render();focusListScreen(id)
}
function medSubmit(){
  syncMedDraft();
  var x=medDraft,L=HS.lists.Medicine,old=L.find(function(r){return r.id===editListId});
  if(!x.name.trim()){listEditorError('Enter a medication name.');focusListScreen('gn');return}
  if(!x.kind){listEditorError('Choose a schedule.');focusListScreen('med-choice-daily');return}
  if(medStep===1){openMedStep(2);return}
  if(medStep===2&&x.kind==='legacy'){openMedStep(3);return}
  var item=Object.assign({id:uid(),done:false},old,{name:x.name.trim()});
  if(x.kind==='legacy'){
    if(x.dose.trim()!==[item.dose,item.frequency].filter(Boolean).join(' · ')){
      item.dose=x.dose.trim();delete item.frequency
    }
  }else{
    if(x.kind==='weekdays'&&!x.days.length){listEditorError('Choose at least one weekday.');return}
    if(x.kind==='weekly'&&x.weeklyDay===null){listEditorError('Choose the weekday.');return}
    if(x.kind==='monthly'&&!x.monthDay){listEditorError('Choose the day of the month.');focusListScreen('med-month-day');return}
    var slots=x.kind==='weekly'||x.kind==='monthly'?x.slots.slice(0,1):x.slots;
    if(!validDay(x.start)||(x.end&&(!validDay(x.end)||x.end<x.start))){listEditorError('End date cannot be before the start date.');return}
    if(slots.some(function(s){return s.when==='exact'&&!s.time})){listEditorError('Enter a time for every dose set to Specific time.');return}
    if(x.calendarReminder&&!demoMode){
      var rt=slots.map(function(s,i){return s.when==='exact'?s.time:x.calendarTimes[i]||''});
      if(rt.some(function(t){return !calTime(t)})){listEditorError('Set an exact reminder time for each dose.');return}
      if(new Set(rt).size!==rt.length){listEditorError('Choose different reminder times for each dose.');return}
    }
    if(medStep===2){openMedStep(3);return}
    var now=dk(new Date()),plans=item.medPlans||[],prev=plans[plans.length-1];
    var plan={effective:now,start:x.start,end:x.end,kind:x.kind==='weekly'?'weekdays':x.kind,
      days:x.kind==='weekly'?[x.weeklyDay]:x.kind==='weekdays'?x.days.slice().sort():[],
      dose:x.dose.trim(),slots:slots.map(function(s){return {when:s.when,time:s.when==='exact'?s.time:''}})};
    if(x.kind==='monthly')plan.monthDay=x.monthDay;
    if(!prev)plan.effective=x.start<now?x.start:now;
    var latestLog=Object.keys(item.medTaken||{}).sort().pop();
    if(prev&&latestLog&&latestLog>=now)plan.effective=dk(addD(pd(latestLog),1));
    if(!prev||JSON.stringify(Object.assign({},plan,{effective:prev.effective}))!==JSON.stringify(prev)){
      item.medPlans=plans.filter(function(p){return p.effective<plan.effective}).concat(plan)
    }
  }
  if(x.kind!=='legacy'&&x.calendarReminder){item.calendarReminder=x.calendarReminder;item.calendarTimes=x.calendarTimes.slice(0,['weekly','monthly'].includes(x.kind)?1:x.slots.length)}else{delete item.calendarReminder;delete item.calendarTimes}
  var job;
  try{job=calStage('Medicine',old,item,!!item.calendarReminder)}catch(e){listEditorError(e.message);return}
  var lists=Object.assign({},HS.lists,{Medicine:old?L.map(function(r){return r.id===item.id?item:r}):L.concat(item)});
  if(!writeState(Object.assign({},HS,{lists:lists}),false)){listEditorError(storageIssue);return}
  editListId=null;listEditorOpen=false;medDraft=null;medLogMessage='';renderAtTop();focusSectionAdd();if(job)calAdvance(job)
}
document.addEventListener('change',function(e){
  if(view!=='Medicine'||!listEditorOpen||!medDraft)return;
  var t=e.target,id=t.id;
  if(id==='med-cal-alert'){syncMedDraft();redrawMed(id)}
  else if(id==='med-month-day'){syncMedDraft();document.querySelector('.med-summary').textContent=medDraftSummary(medDraft)}
  else if(id==='med-count'){
    syncMedDraft();
    while(medDraft.slots.length<Number(t.value))medDraft.slots.push({when:'any',time:''});
    medDraft.slots.length=Number(t.value);redrawMed(id)
  }else if(t.dataset.medSlot!==undefined){
    syncMedDraft();medDraft.slots[Number(t.dataset.medSlot)].when=t.value;redrawMed(id)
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
  var tasks=HS.lists['To-do'].filter(function(t){return t.date&&t.date>=first&&t.date<=last});
  return {habitDays:habitDays,days:loggedDays.size,tasks:tasks.length,done:tasks.filter(function(t){return t.done}).length};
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

function progress(isT){var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){if(!(isT||real(k)))return;D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
if(demoMode){addSampleItems();sampleStatus=''}else render();
window.__praxisStarted=true;
if(typeof window.setTimeout==='function'){
  (function scheduleEventClock(){
    window.setTimeout(function(){refreshEventClock();scheduleEventClock()},60000-Date.now()%60000+50)
  })();
  document.addEventListener('visibilitychange',refreshEventClock);
  window.addEventListener('pageshow',refreshEventClock)
}
if(!demoMode){checkStorageProtection();purgeCalendarExports()}

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(function(){})})}
