var SEC={
 Habits:{c:'#E3EDFE',a:'#3A7BF0',d:'#1F55C7',h:'rgba(58,123,240,.2)',i:'<path d="M3 12h4l2-5 3 10 2-5h5"/><path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 12 19 16 12 21z"/>'},
 'To-do':{c:'#DDF6EC',a:'#19B37A',d:'#0B7A52',h:'rgba(25,179,122,.2)',i:'<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>'},
 Events:{c:'#FEF0DC',a:'#F59A23',d:'#9A5206',h:'rgba(245,154,35,.24)',i:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'},
 Medicine:{c:'#FCE3EE',a:'#EC4E86',d:'#B8235E',h:'rgba(236,78,134,.2)',i:'<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>'},
 Groceries:{c:'#D9F5F8',a:'#14B8C8',d:'#0A6F7B',h:'rgba(20,184,200,.2)',i:'<path d="M3 10h18l-2 9H5z"/><path d="M8 10l3-6M16 10l-3-6"/>'},
 Notes:{c:'#ECE6FD',a:'#8B67F0',d:'#5B3FC4',h:'rgba(139,103,240,.2)',i:'<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M9 9h4M9 13h3M15 18l5-5"/>'}
};
var D={Habits:[], 'To-do':[], Events:[], Medicine:[], Groceries:[], Notes:[]};
var today=mid(new Date()),sel=today,view='home',medHidden=true;
function mid(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function addD(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
function same(a,b){return a.getTime()===b.getTime()}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function svg(k,s){return '<svg width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+SEC[k].i+'</svg>'}
function tm(h){var H=Math.floor(h),m=Math.round((h-H)*60),ap=H>=12?'PM':'AM',h12=H%12||12;return h12+':'+(m<10?'0':'')+m+' '+ap}
function rows(k,isT){
  if(!isT)return '';
  if(k==='Habits')return HS.habits.filter(function(h){return due(h,sel)}).map(function(h){var s=st(h,sel),done=s.done||s.sk;return '<div class="row"><button class="ck'+(done?' on':'')+'" data-a="ht" data-i="'+h.id+'" aria-label="Toggle '+esc(h.name)+'">'+(done?'✓':'')+'</button><span>'+esc(h.name)+'</span></div>'}).join('');
  if(k==='To-do')return HS.lists[k].filter(function(x){return !x.date||x.date<=dk(sel)}).sort(function(a,b){return Number(!!a.done)-Number(!!b.done)}).map(function(x){return '<div class="row"><button class="ck'+(x.done?' on':'')+'" data-a="gt" data-i="To-do|'+x.id+'" aria-label="Toggle '+esc(x.name)+'">'+(x.done?'✓':'')+'</button><span>'+esc(x.name)+'</span></div>'}).join('');
  if(k==='Medicine')return HS.lists[k].filter(function(x){return x.status!=='archived'&&x.status!=='inactive'}).map(function(x){return '<div class="row"><button class="ck'+(x.done?' on':'')+'" data-a="gt" data-i="Medicine|'+x.id+'" aria-label="Toggle '+esc(x.name)+'">'+(x.done?'✓':'')+'</button><span>'+esc(x.name)+'</span></div>'}).join('');
  return D[k].map(function(x){if(k==='Events')return '<div class="row"><span>'+esc(x[0])+'</span><em>'+tm(x[1])+'</em></div>';return '<div class="row"><span>'+esc(x[0])+'</span></div>'}).join('')
}
function count(k,isT){
  if(!isT)return '0/0';var L=D[k],n=0,nowH=new Date().getHours()+new Date().getMinutes()/60;
  L.forEach(function(x){if(k==='Events'?x[1]<nowH:x[1])n++});return n+'/'+L.length}
function card(k,isT){
  var s=SEC[k],body;
  var ft='<div class="ft"><span></span><button class="ar" data-sc="'+k+'" aria-label="Scroll '+k+' list">⌄</button></div>';
  if(k==='Medicine'){
    if(medHidden)body='<div class="show"><button data-med="show">Show</button></div>';
    else body='<div class="list" id="l-'+k+'">'+(isT?rows(k,isT):'<div class="empty">Nothing scheduled.</div>')+'</div><div class="ft"><span></span><button data-med="hide">Hide</button><button class="ar" data-sc="'+k+'" aria-label="Scroll Medicine list">⌄</button></div>';
  }else body='<div class="list" id="l-'+k+'">'+(isT?rows(k,isT):'<div class="empty">Nothing scheduled.</div>')+'</div>'+ft;
  return '<section class="card" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd" data-go="'+k+'">'+svg(k)+'<h2>'+k+'</h2><b>'+count(k,isT)+'</b></button>'+body+'</section>'}
function wide(k,isT){
  var s=SEC[k],n=D[k].length,inner;
  if(k==='Groceries'){var items=HS.lists[k].filter(function(x){return !x.done});n=items.length;inner='<div class="chips">'+items.map(function(x){return '<button class="chip" data-a="gt" data-i="Groceries|'+x.id+'">'+esc(x.name)+'</button>'}).join('')+'</div>'}
  else inner='<div class="nl">'+D[k].map(function(x){return '<div class="row"><span>'+esc(x)+'</span></div>'}).join('')+'</div>';
  return '<section class="card wide-card '+(k==='Groceries'?'groceries-card':'notes-card')+'" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><button class="hd" data-go="'+k+'">'+svg(k)+'<h2>'+k+'</h2><b>'+n+'</b></button>'+inner+'</section>'
}
function progress(isT){
  if(!isT)return [0,0];var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
function home(){
  D.Habits=HS.habits.filter(function(h){return due(h,sel)}).map(function(h){var s=st(h,sel);return [h.name,s.done||s.sk?1:0]});LK.forEach(function(k){D[k]=lsD(k)});var isT=same(sel,today),p=progress(isT),mon=addD(sel,-((sel.getDay()+6)%7)),wk='';
  for(var i=0;i<7;i++){var d=addD(mon,i);wk+='<button data-day="'+i+'" class="'+(same(d,sel)?'on':'')+'" aria-label="'+d.toDateString()+'"><span>'+'MTWTFSS'.charAt(i)+'</span><b>'+d.getDate()+'</b></button>'}
  return '<div class="hdr"><div><h1>Daywell</h1><p class="tag">Your day, organised.</p></div><div class="rt"><div class="cap"><b><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 20v-6M12 20V8M18 20v-9"/></svg>'+p[0]+'/'+p[1]+'</b><div class="bar"><i style="width:'+(p[1]?p[0]/p[1]*100:0)+'%"></i></div></div><button class="ib" data-go="Settings" aria-label="Settings"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg></button></div></div>'+
  '<div class="dp"><div class="dn"><button data-step="-1" aria-label="Previous day">‹</button><b>'+sel.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</b><button data-step="1" aria-label="Next day">›</button></div><div class="wk">'+wk+'</div><div class="lk"><button data-today="1">Today</button><button data-pick="1">Choose date</button></div><input type="date" id="dpick" style="position:absolute;opacity:0;pointer-events:none;width:1px;height:1px" aria-label="Choose date"></div>'+
  '<div class="grid">'+['Habits','To-do','Events','Medicine'].map(function(k){return card(k,real(k)||isT)}).join('')+'</div>'+
  '<div style="height:12px"></div>'+wide('Groceries')+wide('Notes')}
function placeholder(k){
 if(k!=='Settings')return '<div class="ph"><h1>'+esc(k)+'</h1><button data-go="Home">Back to Home</button></div>';
 return '<div class="sv"><div class="hh"><div><button class="ib" data-go="Home">‹ Home</button><h1>Settings</h1><p class="tag">Your Daywell data and preferences.</p></div></div><div class="wc"><h3>Backup & restore</h3><p class="hp">Your records are stored on this device. Export backups regularly and keep them somewhere private.</p><button class="add" data-a="export">Export JSON backup</button><label class="add" style="display:block;text-align:center;margin-top:9px">Restore backup<input id="restore" type="file" accept="application/json" hidden></label></div><div class="wc"><h3>Storage</h3><button class="bk" data-a="persist">Request persistent storage</button></div><div class="wc"><h3>Categories</h3><p class="hp">'+HS.cats.map(function(c){return esc(c)}).join(' · ')+'</p><button class="bk" data-a="catadd">Add category</button></div></div>'
}
function exportBackup(){var p={app:'Daywell',schemaVersion:4,createdAt:new Date().toISOString(),data:HS},b=new Blob([JSON.stringify(p,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='daywell-backup-'+dk(today)+'.json';a.click();URL.revokeObjectURL(u)}
function restoreBackup(file){var r=new FileReader();r.onload=function(){try{var p=JSON.parse(r.result),incoming;if(p.app!=='Daywell'||!p.data)throw Error('Unsupported backup.');if(p.schemaVersion===4&&Array.isArray(p.data.habits))incoming=p.data;else if(p.schemaVersion===3&&Array.isArray(p.data.habits))incoming=migrateV3(p.data);else throw Error('Unsupported backup version.');if(!confirm('Replace current Daywell data?'))return;var prev=HS;HS=incoming;if(!hsave()){HS=prev;throw Error('Could not save restored data.')}alert('Backup restored.');view='home';render()}catch(e){alert('Restore failed: '+e.message)}};r.readAsText(file)}
function settingsAct(a){if(a==='export')exportBackup();else if(a==='persist'){if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(function(v){alert(v?'Persistent storage granted.':'Not granted.')});else alert('Not available in this browser.')}else if(a==='catadd'){var n=prompt('Category name');if(n&&n.trim()&&HS.cats.indexOf(n.trim())<0){HS.cats.push(n.trim());hsave();render()}}}

function render(){
  var a=document.getElementById('app');a.className=view==='home'?'fit':'';a.innerHTML=view==='home'?home():view==='Habits'?hv():view==='wiz'?wz():LK.indexOf(view)>-1?gv(view):placeholder(view);
  document.querySelectorAll('.list').forEach(function(l){upd(l)});
  document.title=view==='home'?'Daywell':'Daywell · '+view}
function upd(l){var b=l.parentNode.querySelector('.ar');if(!b)return;var over=l.scrollHeight>l.clientHeight+2;b.style.visibility=over?'visible':'hidden';b.classList.toggle('up',l.scrollTop+l.clientHeight>=l.scrollHeight-2)}
document.addEventListener('scroll',function(e){if(e.target.classList&&e.target.classList.contains('list'))upd(e.target)},true);
document.addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t){var c=e.target.closest('.card');if(c){var h=c.querySelector('[data-go]');if(h){editListId=null;view=h.dataset.go;render();window.scrollTo(0,0)}}return}
  var d=t.dataset;
  if(d.go){editListId=null;view=d.go==='Home'?'home':d.go;render();window.scrollTo(0,0)}
  else if(d.step){sel=addD(sel,+d.step);render()}
  else if(d.day!==undefined){sel=addD(addD(sel,-((sel.getDay()+6)%7)),+d.day);render()}
  else if(d.today){sel=today;render()}
  else if(d.pick){var p=document.getElementById('dpick');try{p.showPicker()}catch(x){p.focus();p.click()}}
  else if(d.med){medHidden=d.med==='hide';render()}
  else if(d.sc){var l=document.getElementById('l-'+d.sc);if(l){var end=l.scrollTop+l.clientHeight>=l.scrollHeight-2;l.scrollTo({top:end?0:l.scrollTop+112,behavior:'smooth'})}}
});
document.addEventListener('change',function(e){if(e.target.id==='dpick'&&e.target.value){var p=e.target.value.split('-');sel=new Date(+p[0],+p[1]-1,+p[2]);render()}});
/* ===== Habits + basic sections ===== */
var SK='daywell_v4',LK=['To-do','Events','Medicine','Groceries','Notes'],editListId=null;
var HS={v:1,cats:['Health','Fitness','Home','Personal','Pets','Work'],habits:[],log:{},lists:{}},hbad=false,hq='',hf={c:'',t:'',s:'active'},hfo=false,dr=null,wst=1,editId=null,hdet=null,wmsg='',dar=null;
try{var _r=localStorage.getItem(SK);if(_r){var _p=JSON.parse(_r);if(_p&&_p.v===1&&Array.isArray(_p.habits)&&_p.log&&typeof _p.log==='object')HS=_p;else hbad=true}}catch(e){hbad=true}
if(!HS.lists)HS.lists={};LK.forEach(function(k){if(!Array.isArray(HS.lists[k]))HS.lists[k]=[]});if(!Array.isArray(HS.cats))HS.cats=[];
function migrateV3(old){
 var out={v:1,cats:(old.categories||[]).map(function(c){return typeof c==='string'?c:c.name}).filter(Boolean),habits:[],log:{},lists:{'To-do':[],'Events':[],'Medicine':[],'Groceries':[],'Notes':[]},legacyV3:old};
 var ord={First:1,Second:2,Third:3,Fourth:4,Last:5};
 (old.habits||[]).forEach(function(h){
  var types={'Every day':'daily','Specific weekdays':'weekdays','Times per week':'weekly','Monthly':'monthly','Custom interval':'interval'},slots=['Morning','Afternoon','Evening','Night'],t=h.time||'',slot=slots.indexOf(t)>-1?t.toLowerCase():'';
  var x={id:h.id||uid(),name:h.name||'',cat:h.category||'',type:types[h.schedule]||'daily',days:(h.days||[]).map(Number),target:Number(h.target)||3,restrict:!!h.restrict,mMode:h.monthMode||'date',mDate:Number(h.monthDate)||1,mWeek:ord[h.monthWeek]||Number(h.monthWeek)||1,mWd:h.monthDay===undefined||h.monthDay===''?null:Number(h.monthDay),every:Number(h.interval)||1,unit:String(h.unit||'Weeks').toLowerCase(),iDays:h.intervalDay===undefined||h.intervalDay===''?[]:[Number(h.intervalDay)],iDate:'',slots:slot?[slot]:[],time:h.specificTime||(t.indexOf(':')>-1?t:''),start:h.start||'',end:h.end||'',reminder:h.reminder||'',status:h.status||'active'};
  out.habits.push(x);out.log[x.id]={};(h.logs||[]).forEach(function(d){out.log[x.id][d]=['done']});
 });
 var map={todos:'To-do',events:'Events',medicines:'Medicine',groceries:'Groceries',notes:'Notes'};
 Object.keys(map).forEach(function(k){out.lists[map[k]]=(old[k]||[]).map(function(x){var y=Object.assign({},x);y.name=x.name||x.title||'';y.body=x.body||'';y.done=!!x.done;return y})});
 return out;
}
try{if(!localStorage.getItem(SK)){var legacy=localStorage.getItem('daywell_v3');if(legacy){var oldDb=JSON.parse(legacy);if(oldDb&&Array.isArray(oldDb.habits)){HS=migrateV3(oldDb);hsave()}}}}catch(migrationError){hbad=true}

function hsave(){if(hbad){wmsg='Stored data could not be read, so nothing was saved or changed.';return false}try{localStorage.setItem(SK,JSON.stringify(HS));return true}catch(e){wmsg='Could not save to this browser.';return false}}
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
function exb(h){if(hdet!==h.id)return '';var a=h.status==='active';return '<div class="ex"><button data-a="edit" data-i="'+h.id+'">Edit</button>'+(a&&due(h,sel)&&!st(h,sel).done&&!st(h,sel).sk?'<button data-a="skip" data-i="'+h.id+'">Skip today</button>':'')+(a?'<button data-a="pause" data-i="'+h.id+'">Pause</button>':'<button data-a="resume" data-i="'+h.id+'">Resume</button>')+(h.status!=='archived'?'<button data-a="arch" data-i="'+h.id+'">Archive</button>':'')+'<button class="dg" data-a="hdel" data-i="'+h.id+'">'+(dar===h.id?'Confirm delete':'Delete')+'</button></div>'}
function chev(h){return '<button class="hv" data-a="exp" data-i="'+h.id+'" aria-label="Details">'+(hdet===h.id?'⌃':'⌄')+'</button>'}
function wrow(h){var m=mw(sel),r='<div class="wr" role="group" aria-label="Days this week">';for(var i=0;i<7;i++){var d=addD(m,i),l=lg(h,d),on=l.length&&l[0]!=='skip',off=!weekEligible(h,d);r+='<button class="wd'+(on?' on':'')+(same(d,sel)?' cur':'')+'" data-a="wday" data-i="'+h.id+'" data-s="'+dk(d)+'"'+(off?' disabled':'')+' aria-pressed="'+(!!on)+'" aria-label="'+d.toDateString()+(on?', done. Tap to undo':'. Tap to mark done')+'"><span>'+'MTWTFSS'.charAt(i)+'</span><i></i></button>'}return r+'</div>'}
function hc(h){
  var s=st(h,sel),done=s.done||s.sk,w=h.type==='weekly',txt=s.sk?'Skipped':(w?s.c+'/'+s.tg+' this week · '+ord(h)+(s.l.length?' · Logged':''):(s.tg>1?s.c+'/'+s.tg+' today · Daily':ord(h)));
  if(done)return '<div class="hc g"><div class="hr"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4f8a5e" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg><button class="hm" style="border:0;background:none;text-align:left;padding:0" data-a="exp" data-i="'+h.id+'"><b>'+esc(h.name)+'</b><span>'+esc(txt)+'</span></button><button class="un" data-a="undo" data-i="'+h.id+'">Undo</button></div>'+(w?wrow(h):'')+exb(h)+'</div>';
  var reps='';if(h.type==='daily'&&h.slots&&h.slots.length>1){reps='<div class="reps">'+h.slots.map(function(k){return '<button class="rp'+(s.l.indexOf(k)>-1?' on':'')+'" data-a="slot" data-i="'+h.id+'" data-s="'+k+'"><i></i>'+SLN[k]+'</button>'}).join('')+'</div>'}
  return '<div class="hc b"><div class="hr"><button class="hk'+(w&&s.l.length&&!s.sk?' on':'')+'" data-a="tick" data-i="'+h.id+'" aria-label="Complete '+esc(h.name)+'"></button><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(txt)+'</span>'+'</div>'+chev(h)+'</div>'+(w?wrow(h):reps)+exb(h)+'</div>'}
function hlist(){
  var L=HS.habits.filter(match),out='';
  if(hf.s!=='active'){return L.length?L.map(function(h){return '<div class="hc o"><div class="hr"><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(ord(h))+' · '+h.status+'</span></div>'+chev(h)+'</div>'+exb(h)+'</div>'}).join(''):'<p class="empty">No '+hf.s+' habits.</p>'}
  var dl=L.filter(function(h){return due(h,sel)}),inc=dl.filter(function(h){var s=st(h,sel);return !s.done&&!s.sk}),com=dl.filter(function(h){var s=st(h,sel);return s.done||s.sk}),oth=L.filter(function(h){return !due(h,sel)}).map(function(h){return{h:h,next:nxt(h,sel)}}).sort(function(a,b){return (a.next?a.next.getTime():Infinity)-(b.next?b.next.getTime():Infinity)||0});
  out+='<div class="hs">'+(same(sel,today)?'Today\'s habits':'Habits for this day')+'</div>'+(inc.length?inc.map(hc).join(''):'<p class="empty">'+(dl.length?'All done.':'Nothing due.')+'</p>');
  if(com.length)out+='<div class="hs s">Completed</div>'+com.map(hc).join('');
  if(oth.length)out+='<div class="hs">Another day</div>'+oth.map(function(entry){var h=entry.h,next=nxtTxt(h,entry.next);return '<div class="hc o"><div class="hr"><div class="hm"><b>'+esc(h.name)+'</b><span>'+esc(ord(h))+(next?' · '+esc(next):'')+'</span></div>'+chev(h)+'</div>'+exb(h)+'</div>'}).join('');
  if(!L.length)out+='<p class="empty">No habits yet. Tap Add Habit to create one.</p>';
  return out}
function dpanel(){var mon=mw(sel),wk='';for(var i=0;i<7;i++){var d=addD(mon,i);wk+='<button data-day="'+i+'" class="'+(same(d,sel)?'on':'')+'" aria-label="'+d.toDateString()+'"><span>'+'MTWTFSS'.charAt(i)+'</span><b>'+d.getDate()+'</b></button>'}
  return '<div class="dp"><div class="dn"><button data-step="-1" aria-label="Previous day">‹</button><b>'+sel.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'</b><button data-step="1" aria-label="Next day">›</button></div><div class="wk">'+wk+'</div><div class="lk"><button data-today="1">Today</button><button data-today="1">This week</button></div></div>'}
function hv(){
  var dl=HS.habits.filter(function(h){return due(h,sel)}),dn=dl.filter(function(h){var s=st(h,sel);return s.done||s.sk}).length;
  var opt=function(a,v){return a.map(function(x){return '<option value="'+x[0]+'"'+(v===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')};
  var fp=hfo?'<div class="fp"><select id="fc" aria-label="Category">'+opt([['','All categories']].concat(HS.cats.map(function(c){return [c,c]})),hf.c)+'</select><select id="ft" aria-label="Schedule type">'+opt([['','All schedules'],['daily','Every day'],['weekdays','Specific weekdays'],['weekly','Times per week'],['monthly','Monthly'],['interval','Custom interval']],hf.t)+'</select><select id="fs" aria-label="Status">'+opt([['active','Active'],['paused','Paused'],['archived','Archived']],hf.s)+'</select></div>':'';
  return '<div class="hh"><div><h1>Habits</h1><p class="tag">Build consistency, one day at a time.</p></div><div class="habit-head-actions"><button class="ib" data-go="Home">‹ Home</button><span class="hcap">'+(same(sel,today)?'Today':sel.toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+' · '+dn+'/'+dl.length+'</span></div></div>'+dpanel()+
  '<div class="sr"><input id="hsq" type="search" placeholder="Search habits" aria-label="Search habits" value="'+esc(hq)+'"><button data-a="filt">Filter</button></div>'+fp+(hbad?'<p class="ms">Stored data could not be read. Changes will not be saved.</p>':'')+'<div id="hl">'+hlist()+'</div><button class="add" data-a="new">+ Add Habit</button>'}
/* --- actions --- */
function fh(i){return HS.habits.filter(function(h){return h.id===i})[0]}
function setLog(h,l){var L=HS.log[h.id]=HS.log[h.id]||{},k=dk(sel);if(l&&l.length)L[k]=l;else delete L[k]}
function act(a,i,s){
  var h=fh(i);
  if((a==='tick'||a==='homeTick')&&h){var status=st(h,sel),l=status.l;if(h.type==='weekly'&&!weekEligible(h,sel))return;if(a==='homeTick'&&h.type==='daily'&&(status.done||status.sk)){setLog(h,[]);hsave();render();return}if(l[0]==='skip')l=[];if(h.type==='daily'&&h.slots&&h.slots.length>1){var nx=h.slots.filter(function(k){return l.indexOf(k)<0})[0];if(nx)setLog(h,l.concat([nx]))}else if(h.type==='weekly'&&l.length)setLog(h,[]);else setLog(h,['x'])}
  else if(a==='slot'&&h){var l2=st(h,sel).l.filter(function(x){return x!=='skip'}),ix=l2.indexOf(s);if(ix>-1)l2.splice(ix,1);else l2.push(s);setLog(h,l2)}
  else if(a==='undo'&&h)setLog(h,[]);
  else if(a==='wday'&&h&&h.type==='weekly'&&typeof s==='string'&&weekEligible(h,pd(s))&&same(mw(pd(s)),mw(sel))){var L=HS.log[h.id]=HS.log[h.id]||{};if((L[s]||[]).length)delete L[s];else L[s]=['x']}
  else if(a==='skip'&&h)setLog(h,['skip']);
  else if(a==='pause'&&h)h.status='paused';else if(a==='resume'&&h)h.status='active';else if(a==='arch'&&h)h.status='archived';
  else if(a==='exp'){hdet=hdet===i?null:i;dar=null;render();return}
  else if(a==='hdel'&&h){if(dar===i){HS.habits=HS.habits.filter(function(x){return x.id!==i});delete HS.log[i];dar=null;hdet=null}else{dar=i;render();return}}
  else if(a==='filt'){hfo=!hfo;render();return}
  else if(a==='new'){dr=newDraft();editId=null;wst=1;wmsg='';view='wiz';render();window.scrollTo(0,0);return}
  else if(a==='edit'&&h){dr=JSON.parse(JSON.stringify(h));editId=h.id;wst=1;wmsg='';view='wiz';render();window.scrollTo(0,0);return}
  else return;
  wmsg='';hsave();render()}
/* --- wizard --- */
function newDraft(){return{name:'',cat:'',type:'',days:[],target:3,restrict:false,mMode:'',mDate:0,mWeek:0,mWd:null,every:2,unit:'weeks',iDays:[],iDate:'',slots:[],time:'',start:'',end:'',reminder:'',status:'active'}}
var TC={daily:['#4f8a5e','#E5F3E8'],weekdays:['#b8793f','#FBEBDD'],weekly:['#4a64a0','#DCEBFA'],monthly:['#b45f80','#F8E6ED'],interval:['#3f8387','#DDF0F0']},SC={morning:'#e0a030',afternoon:'#e07a3a',evening:'#c4607a',night:'#5a63b8'};
var TN={daily:'Every day',weekdays:'Specific weekdays',weekly:'Times per week',monthly:'Monthly',interval:'Custom interval'};
var PH={daily:'e.g. Meditate',weekdays:"e.g. Clean Cindy's litter",weekly:'e.g. Go to the gym',monthly:"e.g. Clean Cindy's water fountain",interval:'e.g. Replace water filter'};
function chb(a,i,txt,on,extra){return '<button class="'+(on?'on':'')+'" data-a="'+a+'" data-i="'+i+'" aria-pressed="'+(on?'true':'false')+'">'+(extra||'')+txt+'</button>'}
function w1(){var h=dr,o=[['daily','1. Every day','Daily · Optional time: Morning, Afternoon, Evening, Night or specific time'],['weekdays','2. Specific weekdays','Select days · Optional preferred time'],['weekly','3. Times per week','Target 1–7 times · Any days or selected weekdays · Optional time'],['monthly','4. Monthly','Specific date, or First / Second / Third / Fourth / Last week · Optional weekday and time'],['interval','5. Custom interval','Every X days, weeks or months · Optional weekday, date and time']];
  return '<div class="wc"><h3>Habit name</h3><input id="wn" placeholder="e.g. Meditate" maxlength="60" value="'+esc(h.name)+'"><div class="rh" style="margin-top:14px"><h3 style="margin:0">Category</h3><span class="hp" style="margin:0">Optional</span></div><select id="wcat" aria-label="Category" style="margin-top:6px"><option value="">None</option>'+HS.cats.map(function(c){return '<option'+(h.cat===c?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select><div class="sr" style="margin:8px 0 0"><input id="nc" placeholder="Add a category" maxlength="30" aria-label="New category"><button data-a="ncat">Add</button></div></div>'+
  '<div class="wc"><h3>Frequency</h3><p class="hp">Choose how often you want to do this habit.</p>'+o.map(function(x){return '<button class="fo'+(h.type===x[0]?' on':'')+'" data-a="ftype" data-i="'+x[0]+'" aria-pressed="'+(h.type===x[0])+'"><i class="rd"></i><div><b>'+x[1]+'</b>'+(x[0]==='weekdays'?'<div class="dc">'+'MTWTFSS'.split('').map(function(c){return '<i>'+c+'</i>'}).join('')+'</div>':'')+'<span>'+x[2]+'</span></div></button>'}).join('')+'</div>'+
  (wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="cancel">‹ Back</button><button class="pr" data-a="next">Continue →</button></div>'}
function dayChips(arr,a,names,single){return '<div class="ch">'+WO.map(function(n,ix){return chb(a,n,names?WDS[n]:'MTWTFSS'.charAt(ix),single?arr===n:arr.indexOf(n)>-1)}).join('')+'</div>'}
function w2(){var h=dr,t=h.type,b='<div class="wc"><h3>Habit name</h3><input id="wn" placeholder="'+esc(PH[t])+'" maxlength="60" value="'+esc(h.name)+'">';
  if(t==='weekdays')b+='<h3>Which days?</h3>'+dayChips(h.days,'day');
  if(t==='weekly')b+='<h3>Weekly target</h3><div class="sp"><button data-a="tm" aria-label="Fewer">−</button><b>'+h.target+'</b><span class="hp" style="margin:0">times per week</span><button data-a="tp" aria-label="More">+</button></div><h3>Which days?</h3><button class="rr'+(h.restrict?'':' on')+'" data-a="rs" data-i="0"><i></i>Any days of the week</button><button class="rr'+(h.restrict?' on':'')+'" data-a="rs" data-i="1"><i></i>Restrict to selected weekdays</button>'+(h.restrict?dayChips(h.days,'day'):'');
  if(t==='monthly'){b+='<h3>Monthly schedule</h3><p class="hp">Choose a date or a week of the month.</p><button class="rr'+(h.mMode==='date'?' on':'')+'" data-a="mm" data-i="date"><i></i>Specific date</button><button class="rr'+(h.mMode==='week'?' on':'')+'" data-a="mm" data-i="week"><i></i>A week of the month</button>';
    if(h.mMode==='date'){var op='<option value="0">Select day</option>';for(var x=1;x<=31;x++)op+='<option value="'+x+'"'+(h.mDate===x?' selected':'')+'>'+x+'</option>';b+='<h3>Day of the month</h3><select id="wmd" aria-label="Day of month">'+op+'</select><p class="hp" style="margin-top:6px">In shorter months it falls on the last day.</p>'}
    if(h.mMode==='week'){b+='<h3>Which week?</h3><div class="ch">'+[1,2,3,4,5].map(function(n){return chb('wk',n,ORD[n],h.mWeek===n)}).join('')+'</div><h3>Optional weekday</h3>'+dayChips(h.mWd,'mwd',true,true)}}
  if(t==='interval'){b+='<h3>Custom interval</h3><p class="hp">Repeat this habit every:</p><div class="g2" style="grid-template-columns:90px 1fr"><input id="wev" type="number" min="1" max="99" inputmode="numeric" value="'+h.every+'" aria-label="Interval"><select id="wu" aria-label="Unit">'+['days','weeks','months'].map(function(u){return '<option value="'+u+'"'+(h.unit===u?' selected':'')+'>'+u.charAt(0).toUpperCase()+u.slice(1)+'</option>'}).join('')+'</select></div>';
    if(h.unit==='weeks')b+='<h3>Optional weekday</h3>'+dayChips(h.iDays,'iday',true);
    if(h.unit==='months')b+='<h3>Optional date</h3><input id="wd" type="date" value="'+esc(h.iDate)+'" aria-label="Date">'}
  b+='<h3>Preferred time (optional)</h3><div class="ch t">'+SLK.map(function(k){return chb('ps',k,SLN[k],h.slots.indexOf(k)>-1,'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:'+SC[k]+'">'+IC[k]+'</svg>')}).join('')+'</div>'+(t==='daily'?'<p class="hp" style="margin-top:6px">Pick several to repeat the habit, for example Morning, Afternoon and Evening.</p>':'')+'<h3 style="font-size:15px;color:var(--mut);font-weight:400">Or set a specific time</h3><input id="wt" type="time" aria-label="Specific time" value="'+esc(h.time)+'">'+
  '<h3>Duration</h3><div class="g2 duration-fields"><div><label for="ws">Start date</label><input id="ws" type="date" value="'+esc(h.start)+'"></div><div><label for="we">End date</label><input id="we" type="date" value="'+esc(h.end)+'"></div></div><p class="hp" style="margin-top:6px">Leave the end date empty for Never. An empty start date means today.</p>'+
  '<div class="rh"><h3 style="margin:16px 0 8px">Reminder</h3><span class="hp" style="margin:0">Optional</span></div><select id="wr" aria-label="Reminder">'+[['','No reminder set'],['At the time','At the time'],['10 minutes before','10 minutes before'],['1 hour before','1 hour before'],['The day before','The day before']].map(function(o){return '<option value="'+o[0]+'"'+(h.reminder===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><p class="hp" style="margin-top:6px">This only records your preference. iPhone alerts need the Reminders app.</p></div>'+
  (wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="back">‹ Back</button><button class="pr" data-a="next">Continue</button></div>';return b}
function rvr(a,b){return b?'<div class="rv"><span>'+a+'</span><b>'+esc(b)+'</b></div>':''}
function w3(){var h=dr,r='<div class="wc"><div class="rh"><h3 style="margin:0">Habit details</h3><button data-a="goto" data-i="1">Edit</button></div>'+rvr('Name',h.name)+rvr('Category',h.cat)+'</div>';
  var sc=rvr('Frequency',TN[h.type]);
  if(h.type==='weekdays')sc+=rvr('Days',sd(h.days).join(', '));
  if(h.type==='weekly')sc+=rvr('Target',h.target+' times per week')+rvr('Days',h.restrict?sd(h.days).join(', '):'Any days');
  if(h.type==='monthly')sc+=h.mMode==='date'?rvr('When','Day '+h.mDate):rvr('When',ORD[h.mWeek]+' week')+rvr('Preferred weekday',h.mWd!=null?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][h.mWd]:'');
  if(h.type==='interval')sc+=rvr('Repeats','Every '+h.every+' '+h.unit)+(h.unit==='weeks'&&h.iDays.length?rvr('Weekday',sd(h.iDays).join(', ')):'')+(h.iDate?rvr('Date',h.iDate):'');
  sc+=rvr('Preferred time',h.slots.map(function(k){return SLN[k]}).join(', '))+rvr('Specific time',h.time);
  r+='<div class="wc"><div class="rh"><h3 style="margin:0">Schedule</h3><button data-a="goto" data-i="2">Edit</button></div>'+sc+'<h3>Duration</h3><div class="duration-summary">'+rvr('Start date',h.start||dk(today)+' (today)')+rvr('End date',h.end||'Never')+'</div><h3>Reminder</h3>'+rvr('Reminder',h.reminder||'No reminder set')+'</div>';
  return r+(wmsg?'<p class="ms">'+esc(wmsg)+'</p>':'')+'<div class="wf"><button class="bk" data-a="back">‹ Back</button><button class="pr" data-a="save">✓ Save habit</button></div>'}
function wz(){var sub=wst===1?'Build consistency, one day at a time.':wst===2?'Habit settings':'Review your habit';
  return '<div class="wp"><div class="wt"><div><h1>'+(editId?'Edit habit':'New habit')+'</h1><p>'+sub+'</p></div><span class="bd">'+wst+' of 3</span></div><div class="sg">'+[1,2,3].map(function(x){return '<i class="'+(x<=wst?'on':'')+'"></i>'}).join('')+'</div>'+(wst===1?w1():wst===2?w2():w3())+'</div>'}
function vld(){var h=dr;h.name=h.name.trim();
  if(wst===1){if(!h.name)return 'Enter a habit name.';if(!h.type)return 'Choose a frequency.';return ''}
  if(!h.name)return 'Enter a habit name.';
  if((h.type==='weekdays'||(h.type==='weekly'&&h.restrict))&&!h.days.length)return 'Select at least one day.';
  if(h.type==='weekly'&&h.restrict&&h.target>h.days.length)return 'Weekly target cannot exceed the number of selected days.';
  if(h.type==='monthly'){if(!h.mMode)return 'Choose a date or a week of the month.';if(h.mMode==='date'&&!h.mDate)return 'Select a day of the month.';if(h.mMode==='week'&&!h.mWeek)return 'Select which week.'}
  if(h.type==='interval'&&(!(h.every>=1)))return 'Enter an interval of 1 or more.';
  if(h.start&&h.end&&h.end<h.start)return 'The end date must be after the start date.';return ''}
function wact(a,i){var h=dr;
  if(a==='ftype'){h.type=i;if(i==='monthly'&&!h.mMode)h.mMode='';wmsg=''}
  else if(a==='ncat'){var v=document.getElementById('nc').value.trim();if(v&&HS.cats.indexOf(v)<0){HS.cats.push(v);hsave()}if(v)h.cat=v}
  else if(a==='cancel'){dr=null;editId=null;wmsg='';view='Habits';render();window.scrollTo(0,0);return}
  else if(a==='next'){wmsg=vld();if(wmsg){render();return}wst++;wmsg=''}
  else if(a==='back'){wst=Math.max(1,wst-1);wmsg=''}
  else if(a==='goto'){wst=+i;wmsg=''}
  else if(a==='day'){var n=+i,k=h.days.indexOf(n);if(k>-1)h.days.splice(k,1);else h.days.push(n)}
  else if(a==='iday'){var m=+i,k2=h.iDays.indexOf(m);if(k2>-1)h.iDays.splice(k2,1);else h.iDays.push(m)}
  else if(a==='mwd'){h.mWd=h.mWd===+i?null:+i}
  else if(a==='wk')h.mWeek=+i;else if(a==='mm')h.mMode=i;
  else if(a==='rs')h.restrict=i==='1';
  else if(a==='tm')h.target=Math.max(1,h.target-1);else if(a==='tp')h.target=Math.min(7,h.target+1);
  else if(a==='ps'){var q=h.slots.indexOf(i);if(q>-1)h.slots.splice(q,1);else if(h.type==='daily')h.slots.push(i);else h.slots=[i];h.slots=SLK.filter(function(x){return h.slots.indexOf(x)>-1})}
  else if(a==='save'){wmsg=vld();if(wmsg){render();return}var c=JSON.parse(JSON.stringify(h));if(!c.start)c.start=dk(today);if(c.type==='daily'&&c.slots.length>1)c.every=1;
    if(editId){HS.habits=HS.habits.map(function(x){return x.id===editId?Object.assign(c,{id:editId}):x})}else{c.id=uid();HS.habits.push(c)}
    if(!hsave()){render();return}dr=null;editId=null;view='Habits';render();window.scrollTo(0,0);return}
  else return;
  render()}
/* --- basic sections --- */
function f12(t){if(!t)return '';var H=+t.slice(0,2),m=t.slice(3,5);return (H%12||12)+':'+m+' '+(H>=12?'PM':'AM')}
function isDT(k){return k==='To-do'||k==='Events'}
function lsD(k){var L=HS.lists[k],ds=dk(sel);
  if(k==='Groceries')return L.filter(function(x){return !x.done}).map(function(x){return x.name});
  if(k==='Notes')return L.map(function(x){return x.name});
  if(k==='Medicine')return L.filter(function(x){return x.status!=='archived'&&x.status!=='inactive'}).map(function(x){return [x.name,x.done?1:0]});
  var f=L.filter(function(x){return k==='To-do'?(!x.date||x.date<=ds):(!x.date||x.date===ds)}).sort(function(a,b){return (a.time||'99')<(b.time||'99')?-1:1});
  if(k==='Events')return f.map(function(x){return [x.name,x.time?+x.time.slice(0,2)+(+x.time.slice(3,5))/60:0]});
  return f.map(function(x){return [x.name,x.done?1:0]})}
function real(k){return k==='Habits'?HS.habits.length>0:!!(HS.lists[k]&&HS.lists[k].length)}
function gv(k){
  var L=HS.lists[k],ds=dk(sel),dt=isDT(k),s=SEC[k],f=dt?L.filter(function(x){return k==='To-do'?(!x.date||x.date<=ds):(!x.date||x.date===ds)}).sort(function(a,b){return (a.time||'99')<(b.time||'99')?-1:1}):L,dn=f.filter(function(x){return x.done}).length;
  var tag=k==='Notes'?f.length+' notes':k==='Events'?f.length+' on this day':dn+' of '+f.length+(k==='Groceries'?' bought':' done');
  var dp=dt?'<div class="dp"><div class="dn"><button data-step="-1" aria-label="Previous day">‹</button><b>'+sel.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})+'</b><button data-step="1" aria-label="Next day">›</button></div><div class="lk"><button data-today="1">Today</button><span></span></div></div>':'';
  var editing=editListId?L.find(function(x){return x.id===editListId}):null;
  var rows=f.length?f.map(function(x){return '<div class="gr" style="background:'+s.c+'">'+(k==='Events'?'':'<button class="gk'+(x.done?' on':'')+'" style="--ac:'+s.a+'" data-a="gt" data-i="'+k+'|'+x.id+'" aria-label="Toggle '+esc(x.name)+'"></button>')+'<div class="hm"><b style="font-size:16px;'+(x.done?'text-decoration:line-through;color:var(--mut)':'')+'">'+esc(x.name)+'</b>'+(x.time?'<span>'+f12(x.time)+'</span>':'')+(x.body?'<span>'+esc(x.body)+'</span>':'')+(x.quantity?'<span>'+esc(x.quantity)+'</span>':'')+'</div><button class="hv" data-a="ge" data-i="'+k+'|'+x.id+'" aria-label="Edit">✎</button><button class="hv" style="'+(dar===x.id?'color:#a33;font-size:14px':'')+'" data-a="gd" data-i="'+k+'|'+x.id+'" aria-label="Delete">'+(dar===x.id?'Confirm':'×')+'</button></div>'}).join(''):'<p class="empty">Nothing here yet.</p>';
  var form='<div class="wc" style="margin-top:12px"><h3>'+(editing?'Edit ':'Add ')+(k==='Notes'?'note':k==='Groceries'?'item':k==='To-do'?'task':k==='Events'?'event':'medicine')+'</h3><input id="gn" maxlength="80" placeholder="'+(k==='Notes'?'Title':'Name')+'" aria-label="Name" value="'+esc(editing?editing.name:'')+'">'+(dt?'<label for="gdte" class="hp" style="display:block;margin-top:10px">Date</label><input id="gdte" type="date" value="'+esc(editing?editing.date:dk(sel))+'">':'')+(k==='Events'||k==='Medicine'?'<label for="gt" class="hp" style="display:block;margin-top:10px">Time (optional)</label><input id="gt" type="time" value="'+esc(editing?editing.time:'')+'">':'')+(k==='Groceries'?'<label for="gq" class="hp" style="display:block;margin-top:10px">Quantity (optional)</label><input id="gq" placeholder="e.g. 2 packs" value="'+esc(editing?editing.quantity:'')+'">':'')+(k==='Medicine'?'<label for="gq" class="hp" style="display:block;margin-top:10px">Dose / frequency</label><input id="gq" placeholder="e.g. 1 tablet · Daily" value="'+esc(editing?([editing.dose,editing.frequency].filter(Boolean).join(' · ')):'')+'">':'')+(k==='Notes'||k==='To-do'?'<textarea id="gb" rows="3" placeholder="Details / notes" aria-label="Details" style="width:100%;margin-top:10px;font:inherit;padding:12px;border:1.5px solid #dcdcec;border-radius:14px">'+esc(editing?editing.body:'')+'</textarea>':'')+'<button class="add" style="margin:12px 0 0" data-a="ga" data-i="'+k+'">'+(editing?'Save changes':'Add')+'</button>'+(editing?'<button class="bk" data-a="gx">Cancel edit</button>':'')+'</div>';
  return '<div class="sv" style="--c:'+s.a+';--cd:'+s.d+';--soft:'+s.c+';--sh:'+s.h+'"><div class="hh"><div><button class="ib" data-go="Home" style="padding:0 0 4px">‹ Home</button><h1>'+k+'</h1><p class="tag">'+tag+'</p></div></div>'+dp+rows+form+'</div>'
}
function gact(a,i){
 var p=(i||'').split('|'),k=p[0]||view,L=HS.lists[k]||[];
 if(a==='gt'){L.forEach(function(x){if(x.id===p[1])x.done=!x.done})}
 else if(a==='gd'){if(dar===p[1]){HS.lists[k]=L.filter(function(x){return x.id!==p[1]});dar=null}else{dar=p[1];render();return}}
 else if(a==='ge'){editListId=p[1];render();return}
 else if(a==='gx'){editListId=null;render();return}
 else if(a==='ga'){
  var n=document.getElementById('gn').value.trim();if(!n)return;
  var t=document.getElementById('gt'),b=document.getElementById('gb'),dt=document.getElementById('gdte'),q=document.getElementById('gq'),old=editListId?L.find(function(x){return x.id===editListId}):null;
  var item={id:old?old.id:uid(),name:n,time:t?t.value:(old?old.time||'':''),body:b?b.value.trim():(old?old.body||'':''),date:dt?dt.value:(isDT(k)?dk(sel):''),done:old?old.done:false};
  if(old){item=Object.assign({},old,item);HS.lists[k]=L.map(function(x){return x.id===editListId?item:x})}else L.push(item);
  if(q){if(k==='Groceries')item.quantity=q.value.trim();if(k==='Medicine')item.dose=q.value.trim()}
  editListId=null;
 }else return;
 hsave();render()
}
/* --- wiring --- */
document.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!t.dataset.a)return;var a=t.dataset.a,i=t.dataset.i;
  if(a!=='hdel'&&a!=='gd'&&dar)dar=null;
  if(view==='wiz')wact(a,i);else if(view==='Habits')act(a,i,t.dataset.s);else if(LK.indexOf(view)>-1)gact(a,i);else if(view==='Settings')settingsAct(a);else if(view==='home'){if(a==='ht')act('homeTick',i);else gact(a,i)}});
document.addEventListener('change',function(e){if(e.target.id==='restore'&&e.target.files&&e.target.files[0])restoreBackup(e.target.files[0])});
document.addEventListener('input',function(e){var x=e.target,id=x.id,h=dr;
  if(id==='hsq'){hq=x.value;document.getElementById('hl').innerHTML=hlist();return}
  if(id==='fc'||id==='ft'||id==='fs'){hf[id==='fc'?'c':id==='ft'?'t':'s']=x.value;render();return}
  if(!h)return;
  if(id==='wn')h.name=x.value;else if(id==='wcat')h.cat=x.value;else if(id==='wt')h.time=x.value;else if(id==='ws')h.start=x.value;else if(id==='we')h.end=x.value;else if(id==='wr')h.reminder=x.value;else if(id==='wd')h.iDate=x.value;
  else if(id==='wev')h.every=parseInt(x.value,10)||0;else if(id==='wmd')h.mDate=+x.value;else if(id==='wu'){h.unit=x.value;render()}});

function progress(isT){var d=0,t=0;['Habits','To-do','Medicine'].forEach(function(k){if(!(isT||real(k)))return;D[k].forEach(function(x){t++;if(x[1])d++})});return [d,t]}
render();
window.__daywellStarted=true;

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js').catch(function(){})})}
