/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
'use strict';
(() => {
  const entry = document.currentScript;
  const mount = document.getElementById('app');
  const bundle = window.PraxisLegalTexts;
  const key = 'praxis_legal_acceptance_v1';
  const isCurrent = receipt => receipt?.accepted === true && receipt.version === bundle.version &&
    receipt.fingerprint === bundle.fingerprint && Number.isFinite(Date.parse(receipt.acceptedAt));
  const read = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed.filter(x => x && typeof x === 'object') : [];
    } catch (_) { return []; }
  };
  const el = (tag, message) => {
    const node = document.createElement(tag);
    if (message) node.textContent = message;
    return node;
  };
  function saveFile(data, filename) {
    const link = el('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
    link.href = url; link.download = filename;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  if ('serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg => window.PraxisUpdates?.connect(reg)).catch(() => window.PraxisUpdates?.registrationFailed());
    if (document.readyState === 'complete') register();
    else window.addEventListener('load',register,{once:true});
  }
  let began = false;
  function start() {
    if (began) return;
    began = true;
    window.__praxisWaitingForAcceptance = false;
    mount.replaceChildren(el('p', 'Starting Praxis…'));
    const script = el('script');
    script.id = 'praxis-app-script';
    script.src = entry.dataset.appSrc;
    document.body.append(script);
    setTimeout(() => {
      if (!window.__praxisStarted) mount.replaceChildren(el('h1','Praxis could not start'),el('p','Reopen Praxis without clearing browser data.'));
    },12000);
  }
  function display(required) {
    const panel = el(required ? 'main' : 'dialog');
    panel.className = 'praxis-legal';
    const title = el('h1', required ? 'Review the Praxis terms' : 'Legal documents & receipts');
    title.id = 'praxis-legal-title'; panel.setAttribute('aria-labelledby',title.id);
    panel.append(title,el('p','Version ' + bundle.version + ' · Effective ' + bundle.effectiveDate),
      el('p','Your acceptance receipt stays in this browser. It is not uploaded or included with your app records.'));
    if (required && read().length) panel.append(el('p','The legal documents have changed. Please review and accept the current version.'));
    bundle.documents.forEach(doc => {
      const details = el('details');
      details.append(el('summary',doc.title),el('pre',doc.text));
      panel.append(details);
    });
    const pdf = el('a','Open legal package (PDF)');
    pdf.href = './assets/Praxis-Legal-Package.pdf'; pdf.target='_blank'; pdf.rel='noopener';
    panel.append(pdf);
    if (!required) {
      const receipts = el('section');
      receipts.append(el('h2','Acceptance receipts'));
      read().slice().reverse().forEach(receipt => {
        if (!receipt.accepted || !Number.isFinite(Date.parse(receipt.acceptedAt))) return;
        const row = el('div');
        const button = el('button','Download receipt');
        button.type='button'; button.addEventListener('click', () => saveFile(receipt,'praxis-terms-receipt-' + receipt.acceptedAt.slice(0,10) + '.json'));
        row.append(el('p','Version ' + receipt.version + ' · ' + receipt.acceptedAt),button);
        receipts.append(row);
      });
      const close = el('button','Close');
      close.type='button'; close.addEventListener('click',() => panel.close());
      panel.append(receipts,close);
      panel.addEventListener('close',() => panel.remove(),{once:true});
      document.body.append(panel); panel.showModal(); return;
    }
    panel.append(el('p','If you do not agree, close Praxis. Your existing records and backup files are not deleted or changed.'));
    const label = el('label');
    const check = el('input'); check.type='checkbox'; check.id='praxis-accept-terms';
    label.append(check,el('span','I have read and agree to the End User License Agreement and acknowledge the Privacy Notice, IP and Brand Notice, and Third-Party Notices.'));
    const accept = el('button','Accept and open Praxis'); accept.type='button'; accept.disabled=true;
    const status = el('p'); status.setAttribute('role','status');
    check.addEventListener('change',() => { accept.disabled=!check.checked; });
    accept.addEventListener('click',() => {
      if (!check.checked) return;
      try {
        const receipt = {accepted:true,version:bundle.version,effectiveDate:bundle.effectiveDate,fingerprint:bundle.fingerprint,acceptedAt:new Date().toISOString()};
        const previous = read();
        localStorage.setItem(key,JSON.stringify([...previous,receipt]));
        if (!isCurrent(read().at(-1))) throw Error('Receipt unavailable');
      } catch (_) {
        status.textContent='Praxis could not save your acceptance on this device. Check browser storage and try again.'; return;
      }
      start();
    });
    const recover = el('button','Download existing data recovery copy'); recover.type='button';
    recover.addEventListener('click',() => {
      try {
        for (const storageKey of ['daywell_v4','daywell_v3','daywell_v2']) {
          const raw = localStorage.getItem(storageKey);
          if (raw === null) continue;
          let data;
          try { data=JSON.parse(raw); } catch (_) {}
          const schemaVersion=Number(storageKey.slice(-1));
          const createdAt=new Date().toISOString();
          const exportData=data && typeof data==='object' && !Array.isArray(data)
            ? {app:'Daywell',schemaVersion,createdAt,data}
            : {app:'Daywell recovery snapshot',storageKey,raw};
          saveFile(exportData,'praxis-recovery-' + createdAt.slice(0,10) + '.json');
          status.textContent='Recovery file offered for download. Keep it private.';
          return;
        }
        status.textContent='No saved records were found in this browser.';
      } catch (_) { status.textContent='Praxis could not read or download saved data from this browser.'; }
    });
    if (!new URLSearchParams(location.search).has('demo')) {
      panel.append(recover,el('p','This recovery copy is not validated and can contain private records. Praxis only reads them when you request the download.'));
    }
    panel.append(label,accept,status);
    mount.replaceChildren(panel);
  }
  if (!bundle?.fingerprint || !bundle.documents?.length) {
    mount.replaceChildren(el('h1','Legal documents could not load'),el('p','Reopen Praxis online once. Do not clear browser data.'));
    window.__praxisWaitingForAcceptance = true;
    return;
  }
  document.addEventListener('click', event => {
    if (event.target.closest?.('[data-praxis-legal]')) display(false);
  });
  if (isCurrent(read().at(-1))) start();
  else { window.__praxisWaitingForAcceptance = true; display(true); }
})();

// Release updates. No storage or personal records are read or modified here.
// Detection stages a complete new worker cache; activation is always user initiated
// while a Praxis window remains open.
(() => {
  'use strict';
  if(typeof document.querySelector!=='function'||typeof window.addEventListener!=='function')return;
  const sw = navigator.serviceWorker;
  const build = document.querySelector('meta[name="praxis-build"]')?.content || '95';
  let reg = null, watched = null, checking = false, failure = false, readyReload = false;
  let applying = false, applyTimeout = null, overlay = null, lastCheck = 0;
  let status = '', hadController = Boolean(sw?.controller), activationToken = 0;
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if(text) node.textContent = text;
    return node;
  };
  const safe = () => typeof praxisUpdateBlockReason === 'function' ? praxisUpdateBlockReason() : 'Wait for Praxis to finish starting.';
  const ready = () => !!(sw?.controller && reg?.waiting) || readyReload;
  const label = () => readyReload ? 'Restart to finish update' : 'Update now';
  function syncPanel(panel) {
    if(!panel) return;
    const signature = [build,ready(),readyReload,checking,applying,status,!!reg,!!sw].join('|');
    if(panel.dataset.updateSignature === signature) return;
    panel.dataset.updateSignature = signature;
    const head=el('h3','Application updates'), buildLine=el('p','Build '+build);
    buildLine.className='praxis-build-number';
    const check=el('button',checking?'Checking…':'Check for updates');
    check.type='button';check.className='settings-action';check.disabled=checking||applying||!sw;
    check.dataset.praxisCheckUpdate='1';
    const state=el('p',status || (ready()?'A newer version is ready.':'Praxis checks when opened online.'));
    state.className='hp';state.setAttribute('role','status');
    panel.replaceChildren(head,buildLine,check,state);
    if(ready()) {
      const update=el('button',label());update.type='button';
      update.className='settings-action settings-action-primary';
      update.dataset.praxisApplyUpdate='1';update.disabled=applying;
      panel.insertBefore(update,state);
    }
  }
  function refresh() {
    syncPanel(document.querySelector('[data-praxis-update-settings]'));
    let banner = document.querySelector('.praxis-update-notice');
    const home = document.querySelector('#app.fit');
    if(!home || !ready() || !window.__praxisStarted){
      banner?.remove();home?.classList.remove('praxis-update-ready');return;
    }
    home.classList.add('praxis-update-ready');
    if(!banner){
      banner=el('div');banner.className='praxis-update-notice';banner.setAttribute('role','status');
      const text=el('div');text.className='praxis-update-copy';
      text.append(el('strong','Update available'),el('span','Your saved records stay on this device.'));
      const button=el('button',label());button.type='button';button.dataset.praxisApplyUpdate='1';
      banner.append(text,button);
      const hdr=home.querySelector('.hdr');
      if(hdr)hdr.insertAdjacentElement('afterend',banner);else home.prepend(banner);
    }
    const button=banner.querySelector('button');
    if(button){button.textContent=label();button.disabled=applying}
    const sub=banner.querySelector('span');
    if(sub)sub.textContent=status || 'Your saved records stay on this device.';
  }
  function observeWorker(worker) {
    if(!worker || watched===worker)return;
    watched=worker;
    const changed = () => {
      if(worker.state==='installed' && sw?.controller){failure=false;status='A new version is ready.';}
      if(worker.state==='redundant' && !reg?.waiting && !applying){failure=true;if(checking||status)status='Update could not be prepared. Try again.';}
      if(worker.state==='installed'||worker.state==='redundant'||worker.state==='activated')checking=false;
      refresh();
    };
    worker.addEventListener('statechange',changed);changed();
  }
  function connect(registration) {
    if(!registration)return;
    if(reg!==registration){
      reg=registration;reg.addEventListener('updatefound',()=>{
        status='Preparing the new version…';checking=true;failure=false;observeWorker(reg.installing);refresh();
      });
    }
    observeWorker(reg.installing);
    if(reg.waiting&&sw?.controller){status='A new version is ready.';checking=false;}
    refresh();
    autoCheck();
  }
  async function check(manual=false) {
    if(checking||applying)return;
    if(!sw){if(manual){status='This browser does not support offline application updates.';refresh()}return;}
    if(navigator.onLine===false){if(manual){status='You are offline. Try again when connected.';refresh()}return;}
    if(ready()){status='A new version is ready.';refresh();return;}
    if(!manual && Date.now()-lastCheck<5*60*1000)return;
    lastCheck=Date.now(); checking=true;failure=false;
    if(manual){status='Checking for updates…';refresh();}
    try {
      if(!reg){const found=await sw.getRegistration('./');if(found)connect(found);}
      if(!reg)throw Error('Application registration not ready');
      await reg.update();
      if(reg.installing){observeWorker(reg.installing);status='Preparing the new version…';return;}
      if(reg.waiting&&sw.controller)status='A new version is ready.';
      else if(failure)status='Update could not be prepared. Try again.';
      else if(manual)status=sw.controller?'You have the latest available version.':'Offline files are being prepared. Reopen Praxis when ready.';
    } catch (_) {if(manual)status='Could not check for updates. Try again when online.';}
    finally {if(!reg?.installing)checking=false;refresh();}
  }
  function autoCheck(){if(document.visibilityState==='visible')void check(false);}
  function lock() {
    applying=true;
    const old=document.getElementById('app');
    if(old)old.inert=true;
    overlay=el('div');overlay.className='praxis-update-overlay';
    overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
    overlay.append(el('strong','Applying update…'),el('p','Keep Praxis open. Your saved records are untouched.'));
    document.body.append(overlay);refresh();
  }
  function unlock(message) {
    activationToken++;
    clearTimeout(applyTimeout);applyTimeout=null;applying=false;
    overlay?.remove();overlay=null;
    const old=document.getElementById('app');if(old)old.inert=false;
    status=message;refresh();
  }
  function apply() {
    if(applying||!ready())return;
    const blocked=safe();
    if(blocked){status=blocked;refresh();return;}
    lock();
    if(readyReload){window.location.reload();return;}
    const worker=reg?.waiting;
    if(!worker){unlock('The update is no longer waiting. Check again.');return;}
    if(typeof MessageChannel!=='function'){unlock('Close all Praxis windows, then reopen online to apply the update.');return;}
    const channel=new MessageChannel();
    const token=++activationToken;
    channel.port1.onmessage=e=>{
      if(token!==activationToken || e.data?.type!=='PRAXIS_UPDATE_RESULT')return;
      if(e.data.result==='other-windows')unlock('Close other Praxis tabs or windows, then tap Update again.');
      else if(e.data.result!=='activating')unlock('Could not activate the update. Try again or reopen Praxis.');
    };
    applyTimeout=setTimeout(()=>unlock('The update may need a restart. Close and reopen Praxis when your work is saved.'),15000);
    try{worker.postMessage({type:'PRAXIS_APPLY_UPDATE'},[channel.port2]);}
    catch(_){unlock('Could not activate the update. Try again.');}
  }
  sw?.addEventListener('controllerchange',()=>{
    const before=hadController;
    hadController=!!sw.controller;
    if(applying){clearTimeout(applyTimeout);window.location.reload();return;}
    if(before && hadController){readyReload=true;status='The new release is ready. Restart when your work is saved.';}
    refresh();
  });
  document.addEventListener('visibilitychange',autoCheck);
  window.addEventListener('focus',autoCheck);
  window.addEventListener('online',autoCheck);
  document.addEventListener('click',e=>{
    if(e.target.closest?.('[data-praxis-check-update]')){e.preventDefault();void check(true);}
    if(e.target.closest?.('[data-praxis-apply-update]')){e.preventDefault();apply();}
  });
  window.PraxisUpdates={connect,refresh,registrationFailed(){refresh()}};
})();
