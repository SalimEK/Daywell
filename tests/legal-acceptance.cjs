'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const read = f => readFileSync(join(__dirname,'..',f),'utf8');
const key = 'praxis_legal_acceptance_v1';
const preview=JSON.parse(read('legal.js').match(/const PraxisLegalPreview=(.+);/)[1]);
assert.equal(preview.pages.length,17);
assert.equal(preview.sha256,require('node:crypto').createHash('sha256').update(readFileSync(join(__dirname,'..','assets','Praxis-Legal-Package.pdf'))).digest('hex'));
assert(preview.pages.every(p=>p.startsWith('data:image/png;base64,iVBOR')));
class Elem {
  constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.dataset = {}; }
  append(...values){ this.children.push(...values); }
  replaceChildren(...values){ this.children = values; }
  addEventListener(name, handler){ this.events[name]=handler; }
  setAttribute(name,value){ this[name]=value; }
  showModal(){ this.open=true; }
  click(){ this.events.click?.(); }
  remove() {}
}
function boot(store, { changed=false, blocked=false } = {}) {
  const operations=[],downloads=[];
  const app=new Elem('app'),body=new Elem('body'),controller=new Elem('script');
  controller.dataset.appSrc='./app.js?v=72';
  const listeners={};
  const document={ currentScript:controller, body, getElementById:()=>app,
    createElement:t=>new Elem(t),createTextNode:t=>t, addEventListener:(n,f)=>listeners[n]=f };
  const window={};
  const env={window, document, navigator:{}, Blob: class { constructor(parts) { this.parts=parts; } },
    URL:{ createObjectURL(blob){ downloads.push(JSON.parse(blob.parts[0])); return 'blob:fixture'; }, revokeObjectURL(){} }, URLSearchParams, location:{search:''}, setTimeout() {},
    localStorage:{ get length(){return store.size}, key:n=>[...store.keys()][n]??null, getItem:n=>(operations.push(['read',n]),store.get(n)??null),
      setItem:(n,v)=>{operations.push(['write',n]);if(blocked)throw Error('blocked');store.set(n,v);} }};
  vm.createContext(env);
  vm.runInContext(read('legal-texts.js'),env);
  if(changed)window.PraxisLegalTexts.fingerprint='new-version-fixture';
  vm.runInContext(read('legal.js'),env);
  const accept=()=>{const panel=app.children[0];const label=panel.children.find(x=>x.tag==='label');
    const button=panel.children.find(x=>x.textContent==='Accept and open Praxis');assert.equal(button.disabled,true);
    button.click();assert.equal(body.children.length,0);assert.equal(button.disabled,true);
    label.children[0].checked=true;label.children[0].events.change();assert.equal(button.disabled,false);button.click();};
  return {operations,downloads,app,body,listeners,accept,window};
}
const recoveryState={v:1,cats:[],habits:[],log:{},lists:{}};
const recoveryStore=new Map([['daywell_v4',JSON.stringify(recoveryState)]]);
const recoveryRun=boot(recoveryStore);
recoveryRun.app.children[0].children.find(x=>x.textContent==='Download existing data recovery copy').click();
const [copy]=recoveryRun.downloads;
assert.deepEqual(copy.data,recoveryState);
assert.equal(copy.app,'Daywell');
assert.equal(copy.schemaVersion,4);
assert.equal(recoveryStore.has(key),false);
assert.equal(recoveryStore.get('daywell_v4'),JSON.stringify(recoveryState));
assert.ok(recoveryRun.operations.every(([action])=>action==='read'));
const initial = new Map([['daywell_v4','private-data-fixture'],['daywell_v4_backup_copy','backup-fixture']]);
let run = boot(initial);
assert.equal(run.window.__praxisWaitingForAcceptance,true);
assert.equal(run.body.children.length,0);
assert.equal(run.app.children[0].children.filter(x=>x.className==='praxis-legal-document').length,4);
assert.ok(run.app.children[0].children.some(x=>x.tag==='button'&&x.textContent==='Open legal package (PDF)'));
assert.ok(!run.app.children[0].children.some(x=>x.href==='./assets/Praxis-Legal-Package.pdf'));
const brandNew=boot(new Map());assert.ok(!brandNew.app.children[0].children.some(x=>x.textContent==='Download existing data recovery copy'));
assert.ok(run.operations.every(([,k])=>k===key));
run.accept();
assert.equal(run.body.children[0].id,'praxis-app-script');
const [receipt]=JSON.parse(initial.get(key));
assert.equal(receipt.accepted,true);
assert.ok(Number.isFinite(Date.parse(receipt.acceptedAt)));
assert.match(receipt.fingerprint,/^[a-f0-9]{64}$/);
assert.equal(receipt.version,'1.1');
run=boot(initial);
assert.equal(run.body.children[0].id,'praxis-app-script');
run.listeners.click({target:{closest:()=>true}});
assert.equal(run.body.children.at(-1).open,true);
const history=run.body.children.at(-1).children.find(x=>x.className==='praxis-acceptance-history');
assert.ok(history);assert.equal(history.children[0].textContent,'Acceptance history');
assert.equal(history.children[1].children[0].textContent,'Version 1.1 · Current terms');
assert(!history.children.some(x=>x.tag==='button'));
assert.equal(run.downloads.length,0);
run=boot(initial,{changed:true});
assert.equal(run.body.children.length,0);
run.accept();
assert.equal(JSON.parse(initial.get(key)).length,2);
run=boot(initial);
assert.equal(run.body.children.length,0,'rolled-back version must be accepted again');
run=boot(initial,{blocked:true});
run.accept();
assert.equal(run.body.children.length,0);
assert.equal(initial.get('daywell_v4'),'private-data-fixture');
assert.equal(initial.get('daywell_v4_backup_copy'),'backup-fixture');
console.log('PASS: mandatory receipt gate, changed-document reacceptance, local-only writes, and Settings legal panel');
