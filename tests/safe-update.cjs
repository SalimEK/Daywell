/* Copyright (c) 2026 Salim El Khoury. All rights reserved for proprietary material. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const worker=fs.readFileSync('sw.js','utf8'),handlers={};
const release=worker.match(/const RELEASE = '([^']+)'/)[1];
let skip=0,windows=[],replies=[],deleted=[];
const self={registration:{scope:'https://example.test/Praxis/'},clients:{matchAll:async()=>windows},skipWaiting:async()=>{skip++},addEventListener:(k,f)=>handlers[k]=f};
vm.runInNewContext(worker,{self,URL,Set,Promise,Date,Request,Response,caches:{keys:async()=>['daywell-shell:https://example.test/Praxis/:94','daywell-shell:https://example.test/Praxis/:'+release,'praxis-calendar-local-v1','daywell-shell:https://example.test/Pipe-Curator/:1'],delete:async k=>deleted.push(k)}});
const owner={type:'window',id:'1',url:'https://example.test/Praxis/'},other={type:'window',id:'2',url:'https://example.test/Praxis/index.html'};
async function send(type,source,clients){
  windows=clients;replies=[];let pending;
  handlers.message({data:{type},source,ports:[{postMessage:x=>replies.push(x.result)}],waitUntil:p=>{pending=p}});
  if(pending)await pending;return replies;
}
(async()=>{
  assert.equal(skip,0,'worker does not automatically skip waiting');
  assert.deepEqual(await send('UNRELATED',owner,[owner]),[]);
  assert.deepEqual(await send('PRAXIS_APPLY_UPDATE',{...owner,url:'https://example.test/Pipe-Curator/'},[owner]),['denied']);
  assert.deepEqual(await send('PRAXIS_APPLY_UPDATE',owner,[owner,other]),['other-windows']);
  assert.equal(skip,0,'other windows must not be interrupted');
  assert.deepEqual(await send('PRAXIS_APPLY_UPDATE',owner,[owner,{...other,url:'https://example.test/Pipe-Curator/'}]),['activating']);
  assert.equal(skip,1);
  assert.deepEqual(deleted,[],'no cache removal before activation');
  let pending;handlers.activate({waitUntil:p=>pending=p});await pending;
  assert.deepEqual(deleted,['daywell-shell:https://example.test/Praxis/:94'],'only old Praxis shell removed, never calendar or other apps');
  const app=fs.readFileSync('app.js','utf8'),start=app.indexOf('function praxisUpdateBlockReason(){'),end=app.indexOf('\nfunction render(){',start);
  const appCtx={view:'home',demoMode:false,listEditorOpen:false,hbad:false,storageIssue:'',bStates:{},document:{querySelector:()=>null}};
  vm.createContext(appCtx);vm.runInContext(app.slice(start,end),appCtx);const block=()=>vm.runInContext('praxisUpdateBlockReason()',appCtx);
  assert.equal(block(),'');
  for(const v of ['wiz','Habits','Becoming','Medicine','Custom lists']){appCtx.view=v;assert.notEqual(block(),'');}appCtx.view='Settings';
  appCtx.bStates={meditation:{timer:{running:false}}};assert.match(block(),/meditation/);
  appCtx.bStates={fitness:{draft:{kind:'session'}}};assert.match(block(),/workout/);
  appCtx.bStates={cognition:{focus:{running:false}}};assert.match(block(),/cognitive/);
  appCtx.bStates={development:{draft:{}}};assert.notEqual(block(),'');appCtx.bStates={};
  appCtx.storageIssue='failed';assert.notEqual(block(),'');appCtx.storageIssue='';
  appCtx.document.querySelector=()=>({});assert.notEqual(block(),'');appCtx.document.querySelector=()=>null;
  appCtx.demoMode=true;assert.notEqual(block(),'');appCtx.demoMode=false;assert.equal(block(),'');
  console.log('PASS: explicit activation, multi-window guard, scoped caches, unfinished draft and timer protection');
})().catch(e=>{console.error(e);process.exit(1)});
