/* Copyright (c) 2026 Salim El Khoury. All Rights Reserved for proprietary material. Third-party rights and the applicable terms in LICENSE and legal/THIRD-PARTY.md prevail. */
// Regenerate the release's embedded Becoming modules without changing the existing app shell.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), file=path.join(root,'app.js');
const names=['core','meditation','fitness','nutrition','wellbeing','development','relationships','cognition','journal','daily-dashboard'];
const begin='/* BEGIN GENERATED BECOMING MODULES: edit becoming/*.js, then run node scripts/bundle-becoming.cjs */', end='/* END GENERATED BECOMING MODULES */';
const block=begin+'\n'+names.map(x=>fs.readFileSync(path.join(root,'becoming',x+'.js'),'utf8').trimEnd()).join('\n;\n')+'\n'+end+'\n';
let app=fs.readFileSync(file,'utf8');
if(app.startsWith(begin)){const pos=app.indexOf(end);if(pos<0)throw Error('Unclosed generated block');app=app.slice(pos+end.length).replace(/^\n/,'')}
if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==block+app)throw Error('Becoming bundle out of date');console.log('Becoming bundle current');}
else fs.writeFileSync(file,block+app);
