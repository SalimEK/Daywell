const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
const block = source.slice(source.indexOf('// This flag is independent'), source.indexOf('function settingsAct'));
assert.ok(block.includes('checkStorageProtection'));
function boot({standalone=true, granted=false, grant=false, records=new Map(), failFlag=false, paper=false}={}){
  let attempts = 0;
  const manager = paper ? undefined : {persisted:async()=>granted, persist:async()=>{attempts++; if(grant)granted=true; return grant}};
  const status={textContent:''}, button={hidden:false};
  const env={navigator:{standalone,storage:manager},window:{matchMedia:()=>({matches:false})},localStorage:{getItem:k=>records.get(k)??null,setItem:(k,v)=>{if(failFlag)throw Error('blocked');records.set(k,v)}},document:{getElementById:id=>id.endsWith('status')?status:button}};
  vm.createContext(env);vm.runInContext(block,env);
  return {env, records, attempts:()=>attempts, status,button};
}
(async()=>{
  const raw='{"unchanged":"sample records"}';
  const records=new Map([['daywell_v4',raw],['daywell_v4_backup_copy','backup marker']]);
  const browser=boot({standalone:false,records,grant:true});
  await browser.env.checkStorageProtection();
  assert.equal(browser.attempts(),0);
  assert.equal(records.has('praxis_persistence_auto_requested_v1'),false);
  assert.equal(browser.status.textContent,'Storage Protection Status: Off');

  const first=boot({records});
  await first.env.checkStorageProtection();
  assert.equal(first.attempts(),1);
  assert.equal(first.status.textContent,'Storage Protection Status: Off');

  const reopen=boot({records,grant:true});
  await reopen.env.checkStorageProtection();
  assert.equal(reopen.attempts(),0);
  assert.equal(reopen.status.textContent,'Storage Protection Status: Off');

  const accepted=boot({grant:true});
  await accepted.env.checkStorageProtection();
  assert.equal(accepted.attempts(),1);
  assert.equal(accepted.status.textContent,'Storage Protection Status: On');
  await accepted.env.checkStorageProtection();
  assert.equal(accepted.attempts(),1);

  const already=boot({granted:true});
  await already.env.checkStorageProtection();
  assert.equal(already.attempts(),0);
  assert.equal(already.status.textContent,'Storage Protection Status: On');

  const cannotRecord=boot({failFlag:true});
  await cannotRecord.env.checkStorageProtection();
  assert.equal(cannotRecord.attempts(),0);
  assert.equal(cannotRecord.status.textContent,'Storage Protection Status: Off');

  const unsupported=boot({paper:true});
  await unsupported.env.checkStorageProtection();
  assert.equal(unsupported.attempts(),0);
  assert.equal(unsupported.status.textContent,'Storage Protection Status: Unavailable');

  assert.equal(records.get('daywell_v4'),raw);
  assert.equal(records.get('daywell_v4_backup_copy'),'backup marker');
  console.log('PASS: one installed-app auto request; no browser-tab request; status-only Settings; existing records and backup unchanged');
})().catch(e=>{console.error(e);process.exitCode=1});
