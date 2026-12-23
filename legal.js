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
    const register = () => navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(() => {});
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
