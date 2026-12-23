/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
/* Becoming: private daily wellbeing check-ins and descriptive trends. */
(function(){
  'use strict';
  const SCALES={
    sleepQuality:['Very poor','Poor','Fair','Good','Excellent'],
    mood:['Very low','Low','Neutral','Good','Very good'],
    energy:['Very low','Low','Moderate','High','Very high'],
    stress:['Very low','Low','Moderate','High','Very high']
  };
  const LABELS={sleepQuality:'Sleep quality',mood:'Mood',energy:'Energy',stress:'Stress'};
  const NUMERIC=[
    ['sleep','Sleep duration (hours)',0,24,'.25'],
    ['weight','Weight (kg)',0,1000,'.1'],
    ['waist','Waist (cm)',0,1000,'.1'],
    ['hips','Hips (cm)',0,1000,'.1']
  ];
  const blank=date=>({kind:'checkin',title:'Daily check-in',date,custom:[],notes:''});
  const hasNumber=x=>typeof x==='number'&&Number.isFinite(x);
  const fmt=(x,d=1)=>hasNumber(x)?Number(x.toFixed(d)).toLocaleString('en-GB'):'—';
  const average=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const clone=x=>JSON.parse(JSON.stringify(x));
  const fromDate=s=>new Date(s+'T00:00:00');
  const readable=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')?fromDate(s).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'';
  function shifted(s,n){
    const d=fromDate(s);d.setDate(d.getDate()+n);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function validDate(s,today){
    return /^\d{4}-\d\d-\d\d$/.test(s||'')&&s>= '1900-01-01'&&s<=today&&Number.isFinite(fromDate(s).getTime())&&shifted(s,0)===s;
  }
  const records=B=>B.records().filter(r=>r.kind==='checkin').slice().sort((a,b)=>b.date.localeCompare(a.date));
  function current(B){
    if(!B.state.draft)B.state.draft=clone(records(B).find(r=>r.date===B.today())||blank(B.today()));
    if(!Array.isArray(B.state.draft.custom))B.state.draft.custom=[];
    return B.state.draft;
  }
  function scaleField(B,k,value){
    return '<label for="bw-'+k+'">'+LABELS[k]+'</label><select id="bw-'+k+'"><option value="">Not recorded</option>'+
      SCALES[k].map((v,i)=>'<option value="'+(i+1)+'"'+(+value===i+1?' selected':'')+'>'+(i+1)+' · '+v+'</option>').join('')+'</select>';
  }
  function numberField(B,k,label,min,max,step,d){
    return B.field(label,'bw-'+k,'number',d[k]??'','min="'+min+'" max="'+max+'" step="'+step+'" inputmode="decimal" placeholder="Not recorded"');
  }
  function readDraft(B){
    const prev=current(B), d=blank(B.value('bw-date')||B.today());
    if(prev.id)d.id=prev.id;
    NUMERIC.forEach(([k])=>{const v=B.value('bw-'+k);if(String(v??'').trim()!=='')d[k]=String(v).trim()});
    Object.keys(SCALES).forEach(k=>{const v=B.value('bw-'+k);if(String(v??'').trim()!=='')d[k]=String(v).trim()});
    d.notes=String(B.value('bw-notes')||'').trim().slice(0,1500);
    d.custom=prev.custom.map((m,i)=>({
      name:String(B.value('bw-custom-name-'+i)||'').trim().slice(0,60),
      unit:String(B.value('bw-custom-unit-'+i)||'').trim().slice(0,24),
      value:String(B.value('bw-custom-value-'+i)??'').trim()
    }));
    return d;
  }
  function validation(B,d){
    if(!validDate(d.date,B.today()))return 'Choose a valid date, today or earlier.';
    if(records(B).some(r=>r.date===d.date&&r.id!==d.id))return 'There is already a check-in for that date. Open it from History to edit.';
    for(const [k,label,min,max] of NUMERIC){
      if(!own(d,k))continue;
      const n=Number(d[k]);
      if(!hasNumber(n)||n<min||n>max)return 'Check the value for '+label+'.';
      d[k]=n;
    }
    for(const k of Object.keys(SCALES)){
      if(!own(d,k))continue;
      const n=Number(d[k]);if(!Number.isInteger(n)||n<1||n>5)return 'Choose a value for '+LABELS[k]+'.';
      d[k]=n;
    }
    const used=new Set(), custom=[];
    for(const m of d.custom){
      if(!m.name&&!m.unit&&m.value==='')continue;
      if(!m.name||m.value==='')return 'Each custom measurement needs a name and a value.';
      const n=Number(m.value);if(!hasNumber(n))return 'Use a valid number for '+m.name+'.';
      const key=m.name.toLowerCase()+'\0'+m.unit.toLowerCase();
      if(used.has(key))return 'A custom measurement can only appear once per day.';
      used.add(key);custom.push({name:m.name,unit:m.unit,value:n});
    }
    d.custom=custom;
    if(!d.notes&&!d.custom.length&&!Object.keys(SCALES).some(k=>own(d,k))&&!NUMERIC.some(([k])=>own(d,k)))
      return 'Record at least one measure or a note before saving.';
    return '';
  }
  function nav(B){
    const selected=B.state.tab||'checkin';
    return '<div class="b-actions" role="group" aria-label="Wellbeing views">'+
      [['Daily check-in','checkin'],['History','history'],['Trends','trends']].map(([label,tab])=>B.button(label,'wellbeing-nav','data-tab="'+tab+'" aria-pressed="'+(tab===selected)+'"')).join('')+'</div>';
  }
  function form(B){
    const d=current(B);
    let html='<p class="b-muted">A minute to notice how you feel. Record only the measures that matter to you.</p>'+
      '<p role="status" class="b-muted">'+(d.id?'Editing '+B.escape(readable(d.date))+'.':'One check-in per day.')+'</p>'+
      B.field('Date','bw-date','date',d.date,'min="1900-01-01" max="'+B.escape(B.today())+'"')+
      numberField(B,...NUMERIC[0],d)+scaleField(B,'sleepQuality',d.sleepQuality)+
      '<div class="b-grid">'+['mood','energy','stress'].map(k=>'<div>'+scaleField(B,k,d[k])+'</div>').join('')+'</div>';
    html+= '<details'+(B.state.bodyOpen?' open':'')+' id="bw-body"><summary>Body measurements</summary>'+
      '<p class="b-muted">Optional. Leave blank if you do not measure these regularly.</p>'+
      NUMERIC.slice(1).map(args=>numberField(B,...args,d)).join('')+
      '<h3>Other measurements</h3><p class="b-muted">Use consistent names and units to see their trends, e.g. steps (count).</p>'+
      d.custom.map((m,i)=>'<div class="b-card">'+B.field('Name','bw-custom-name-'+i,'text',m.name||'','maxlength="60" placeholder="e.g. Steps"')+
      B.field('Value','bw-custom-value-'+i,'number',m.value??'','step="any" inputmode="decimal"')+
      B.field('Unit','bw-custom-unit-'+i,'text',m.unit||'','maxlength="24" placeholder="e.g. count"')+
      B.button('Remove measurement','wellbeing-remove-metric','data-index="'+i+'"')+'</div>').join('')+
      B.button('+ Add measurement','wellbeing-add-metric')+'</details>';
    html+='<label for="bw-notes">Comments or notes</label><textarea id="bw-notes" rows="3" maxlength="1500" placeholder="What affected your day?">'+B.escape(d.notes||'')+'</textarea>'+
      '<div class="b-actions">'+B.button(d.id?'Save changes':'Save check-in','wellbeing-save','class="b-primary"')+
      (d.id?B.button('New check-in','wellbeing-new'):'')+'</div>';
    return B.card('Daily check-in',html);
  }
  function summary(B,r){
    const bits=[];
    if(hasNumber(r.sleep))bits.push('Sleep '+fmt(r.sleep,2)+' h');
    for(const k of ['mood','energy','stress'])if(hasNumber(r[k])&&SCALES[k][r[k]-1])bits.push(LABELS[k]+' '+SCALES[k][r[k]-1].toLowerCase());
    if(hasNumber(r.weight))bits.push(fmt(r.weight)+' kg');
    return bits.length?B.escape(bits.join(' · ')):'Other measures or notes';
  }
  function history(B){
    const rs=records(B);
    const max=B.state.historyLimit||30,shown=rs.slice(0,max);
    let html='<p class="b-muted">'+rs.length+' '+(rs.length===1?'check-in':'check-ins')+' saved on this device.</p>';
    if(!rs.length)html+='<p>No check-ins yet.</p>';
    html+=shown.map(r=>'<div class="b-row"><div><strong>'+B.escape(readable(r.date))+'</strong><p class="b-muted">'+summary(B,r)+'</p>'+
      (r.notes?'<p>'+B.escape(r.notes)+'</p>':'')+'</div><div class="b-actions">'+
      B.button('Edit','wellbeing-edit','data-id="'+B.escape(r.id)+'"')+
      B.button('Delete','wellbeing-delete','data-id="'+B.escape(r.id)+'"')+'</div></div>').join('');
    if(rs.length>shown.length)html+=B.button('Show more','wellbeing-more');
    return B.card('History',html);
  }
  function stamp(rs,k,unit){
    const xs=rs.filter(r=>hasNumber(r[k]));
    if(!xs.length)return null;
    const numeric=xs.map(r=>r[k]);
    const first=xs[xs.length-1],last=xs[0];
    return {average:fmt(average(numeric),k==='sleep'?2:1),count:xs.length,latest:fmt(last[k],2),change:xs.length>1?last[k]-first[k]:null,unit};
  }
  function avgCard(B,k,label,rs,unit,change){
    const t=stamp(rs,k,unit);
    if(!t)return '<div class="b-row"><strong>'+label+'</strong><p class="b-muted">Not recorded in this period.</p></div>';
    const delta=t.change;
    return '<div class="b-row"><div><strong>'+label+'</strong><p class="b-muted">'+t.count+' recorded '+(t.count===1?'day':'days')+'</p></div>'+
      '<div><strong>'+B.escape(change?t.latest:t.average)+' '+unit+'</strong><p class="b-muted">'+(change?'Latest':'Average')+
      (change&&delta!==null?' · '+(delta>0?'+':'')+fmt(delta,2)+' '+unit+' from first recorded value':'')+'</p></div></div>';
  }
  function miniPlot(B,rs,k,label,unit,floor,ceil){
    const points=rs.filter(r=>hasNumber(r[k])).slice(0,14).reverse();
    if(points.length<2)return '';
    // Calendar-day x positions and dots only: unrecorded days are never interpolated.
    const serial=s=>Date.parse(s+'T00:00:00Z')/86400000;
    const start=serial(points[0].date),span=Math.max(1,serial(points[points.length-1].date)-start);
    const high=Math.max(ceil,...points.map(r=>r[k])),low=Math.min(floor,...points.map(r=>r[k]));
    const x=r=>30+250*(serial(r.date)-start)/span,y=r=>92-70*(r[k]-low)/(Math.max(1,high-low));
    const dots=points.map(r=>'<circle cx="'+x(r).toFixed(2)+'" cy="'+y(r).toFixed(2)+'" r="3" fill="currentColor"><title>'+B.escape(readable(r.date)+': '+fmt(r[k],2)+' '+unit)+'</title></circle>').join('');
    return '<div class="b-card"><strong>'+label+'</strong><p class="b-muted">Up to 14 most recent recorded days</p>'+
      '<svg viewBox="0 0 300 112" width="100%" role="img" aria-label="'+B.escape(label+' from '+readable(points[0].date)+' to '+readable(points[points.length-1].date))+'">'+
      '<g opacity=".3" stroke="currentColor"><path d="M30 22H280M30 57H280M30 92H280" fill="none"/></g>'+
      '<g fill="currentColor" font-size="9"><text x="2" y="25">'+fmt(high)+'</text><text x="2" y="95">'+fmt(low)+'</text>'+
      '<text x="30" y="106">'+B.escape(fromDate(points[0].date).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+'</text>'+
      '<text x="280" y="106" text-anchor="end">'+B.escape(fromDate(points[points.length-1].date).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+'</text></g>'+dots+'</svg></div>';
  }
  // Co-occurrence only: compare each person's observations on either side of their own median.
  function comparison(B,rs,a,b,aLabel,bLabel,unit){
    const pairs=rs.filter(r=>hasNumber(r[a])&&hasNumber(r[b]));
    if(pairs.length<7)return '<p class="b-muted">'+aLabel+' and '+bLabel.toLowerCase()+': record both on at least 7 days to compare observations.</p>';
    const sorted=pairs.map(r=>r[a]).sort((x,y)=>x-y),mid=Math.floor(sorted.length/2);
    const median=sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
    const low=pairs.filter(r=>r[a]<median),high=pairs.filter(r=>r[a]>median);
    if(low.length<3||high.length<3)return '<p class="b-muted">'+aLabel+' and '+bLabel.toLowerCase()+': not enough varied measurements for a comparison.</p>';
    return '<div class="b-row"><div><strong>'+aLabel+' &amp; '+bLabel.toLowerCase()+'</strong><p class="b-muted">Compared with your median of '+fmt(median,2)+' '+unit+'. Days at the median are excluded.</p>'+
      '<p>Below median: average '+bLabel.toLowerCase()+' '+fmt(average(low.map(r=>r[b])))+'/5 ('+low.length+' days).</p>'+
      '<p>Above median: average '+bLabel.toLowerCase()+' '+fmt(average(high.map(r=>r[b])))+'/5 ('+high.length+' days).</p></div></div>';
  }
  function trends(B){
    const range=B.state.range??30,rs=records(B).filter(r=>r.date<=B.today()&&(range===0||r.date>=shifted(B.today(),1-range)));
    const selector='<div class="b-actions" role="group" aria-label="Trend period">'+[[7,'7 days'],[30,'30 days'],[90,'90 days'],[0,'All time']].map(([n,label])=>B.button(label,'wellbeing-range','data-range="'+n+'" aria-pressed="'+(range===n)+'"')).join('')+'</div>';
    let html=selector+B.card('Wellbeing trends','<p class="b-muted">'+rs.length+' recorded '+(rs.length===1?'day':'days')+'. Missing measures are excluded, not treated as zero.</p>'+
      avgCard(B,'sleep','Sleep duration',rs,'h',false)+Object.keys(SCALES).map(k=>avgCard(B,k,LABELS[k],rs,'/5',false)).join('')+
      '<h3>Body measurements</h3>'+avgCard(B,'weight','Weight',rs,'kg',true)+avgCard(B,'waist','Waist',rs,'cm',true)+avgCard(B,'hips','Hips',rs,'cm',true));
    const plots=miniPlot(B,rs,'sleep','Sleep duration','h',0,24)+['mood','energy','stress'].map(k=>miniPlot(B,rs,k,LABELS[k],'/5',1,5)).join('');
    if(plots)html+=B.card('Recent measurements',plots);
    const groups=new Map();
    for(const r of rs)for(const m of Array.isArray(r.custom)?r.custom:[]){
      if(typeof m.name!=='string'||!hasNumber(m.value))continue;
      const unit=typeof m.unit==='string'?m.unit:'',key=m.name.toLowerCase()+'\0'+unit.toLowerCase();
      if(!groups.has(key))groups.set(key,{name:m.name,unit,values:[]});
      groups.get(key).values.push(m.value);
    }
    if(groups.size)html+=B.card('Your measurements',[...groups.values()].map(g=>'<div class="b-row"><div><strong>'+B.escape(g.name)+'</strong><p class="b-muted">'+g.values.length+' recorded days</p></div><div><strong>'+fmt(g.values[0],2)+' '+B.escape(g.unit)+'</strong><p class="b-muted">Latest'+(g.values.length>1?' · Average '+fmt(average(g.values),2):'')+'</p></div></div>').join(''));
    html+=B.card('Explore observations',comparison(B,rs,'sleep','energy','Sleep duration','Energy','h')+comparison(B,rs,'stress','energy','Stress','Energy','/5')+
      '<p class="b-muted">These are descriptions of your recorded days, not a diagnosis, prediction or proof that one factor caused another.</p>');
    return html;
  }
  function action(B,a,button){
    const data=button.dataset;
    if(a==='wellbeing-nav'){
      if((B.state.tab||'checkin')==='checkin'&&document.getElementById('bw-date'))B.state.draft=readDraft(B);
      B.state.tab=data.tab;B.refresh();return;
    }
    if(a==='wellbeing-range'){
      const r=Number(data.range);if([0,7,30,90].includes(r)){B.state.range=r;B.refresh()}return;
    }
    if(a==='wellbeing-more'){B.state.historyLimit=(B.state.historyLimit||30)+30;B.refresh();return}
    if(a==='wellbeing-edit'){
      const r=records(B).find(x=>x.id===data.id);
      if(!r)return;
      B.state.draft=clone(r);B.state.tab='checkin';B.state.bodyOpen=!!(r.custom?.length||r.weight!==undefined||r.waist!==undefined||r.hips!==undefined);B.refresh();return;
    }
    if(a==='wellbeing-delete'){
      if(B.remove(data.id)!==false&&B.state.draft?.id===data.id)delete B.state.draft;return;
    }
    if(a==='wellbeing-new'){
      B.state.draft=clone(records(B).find(r=>r.date===B.today())||blank(B.today()));
      B.state.bodyOpen=false;B.refresh();return;
    }
    if(a==='wellbeing-add-metric'||a==='wellbeing-remove-metric'){
      const d=readDraft(B);
      if(a==='wellbeing-add-metric'){
        if(d.custom.length>=24)return B.notice('This check-in already has 24 custom measurements.');
        d.custom.push({name:'',unit:'',value:''});
      }else{
        const i=Number(data.index);if(!Number.isInteger(i)||i<0||i>=d.custom.length)return;d.custom.splice(i,1);
      }
      B.state.draft=d;B.state.bodyOpen=true;B.refresh();return;
    }
    if(a==='wellbeing-save'){
      const d=readDraft(B),error=validation(B,d);
      if(error){B.notice(error);return;}
      B.state.bodyOpen=!!document.getElementById('bw-body')?.open;
      B.state.draft=clone(d);
      if(B.save(d)!==false){
        B.state.draft=clone(records(B).find(r=>r.date===d.date)||d);
        B.refresh();B.notice('Check-in saved.');
      }
    }
  }
  function validateRecord(r){
    if(!r||typeof r!=='object'||Array.isArray(r)||r.kind!=='checkin'||r.title!=='Daily check-in'||!validDate(r.date,'9999-12-31'))return false;
    if(r.notes!==undefined&&(typeof r.notes!=='string'||r.notes.length>1500))return false;
    for(const [k,,min,max] of NUMERIC)if(r[k]!==undefined&&(!hasNumber(r[k])||r[k]<min||r[k]>max))return false;
    for(const k of Object.keys(SCALES))if(r[k]!==undefined&&(!Number.isInteger(r[k])||r[k]<1||r[k]>5))return false;
    if(r.custom!==undefined){
      if(!Array.isArray(r.custom)||r.custom.length>24)return false;
      const used=new Set();
      for(const m of r.custom){
        if(!m||typeof m!=='object'||Array.isArray(m)||typeof m.name!=='string'||!m.name.trim()||m.name.length>60||
           typeof m.unit!=='string'||m.unit.length>24||!hasNumber(m.value))return false;
        const key=m.name.trim().toLowerCase()+'\0'+m.unit.trim().toLowerCase();
        if(used.has(key))return false;used.add(key);
      }
    }
    return !!(r.notes?.trim()||r.custom?.length||Object.keys(SCALES).some(k=>r[k]!==undefined)||NUMERIC.some(([k])=>r[k]!==undefined));
  }
  BECOMING_MODULES.wellbeing={
    title:'Health & Wellbeing',icon:'♡',description:'Sleep, mood, energy, stress and body measurements.',
    render(B){return nav(B)+(B.state.tab==='history'?history(B):B.state.tab==='trends'?trends(B):form(B))},
    action,validateRecord
  };
})();
