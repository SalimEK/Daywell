const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),ctx=vm.createContext({BECOMING_MODULES:{}});
vm.runInContext(fs.readFileSync(path.join(root,'assets/praxis-classics.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(root,'becoming/development.js'),'utf8'),ctx);
const books=ctx.PRAXIS_CLASSICS,v=ctx.BECOMING_MODULES.development.validateRecord;
for (const [k,chapters,days,words] of [['marcus',12,77,45350],['seneca',124,355,208233]]) {
 const b=books[k];assert.equal(b.days.length,days);
 assert.equal(new Set(b.days.flatMap(d=>d.blocks.map(p=>p[0]))).size,chapters);
 assert.equal(b.days.reduce((n,d)=>n+d.words,0),words);
 assert.equal(b.days.every(d=>d.words<=750&&d.words===d.blocks.flatMap(p=>p[1].split(/\s+/)).length),true);
 assert(v({kind:'classic-day',id:'bd-classic-'+k+'-'+days,title:b.title,bookId:k,day:days,date:'2026-12-26',notes:'Reflection',next:'Act'}));
 assert(!v({kind:'classic-day',id:'bd-classic-'+k+'-'+(days+1),title:b.title,bookId:k,day:days+1,date:'2026-12-26'}));
}
assert(v({kind:'insight',id:'bd-insight-control',title:'What is yours to choose?',lessonId:'control',date:'2026-12-26'}));
assert(!v({kind:'insight',id:'bd-insight-nonexistent',title:'Unknown',lessonId:'nonexistent',date:'2026-12-26'}));
assert(v({kind:'insight-review',id:'bd-review-control-2026-12-26',title:'Recall',lessonId:'control',date:'2026-12-26',interval:3,recall:'known'}));
assert(!v({kind:'insight-review',id:'bd-review-control-2026-12-26',title:'Recall',lessonId:'control',date:'2026-12-26',interval:0,recall:'known'}));
assert(v({kind:'book',id:'old-book',title:'Old book',status:'Reading',totalPages:100,startPage:10}));
console.log('PASS: complete digital classics, exact day counts and word totals, valid new/legacy records, bad schedule rejected');
