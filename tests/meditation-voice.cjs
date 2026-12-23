const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('app.js','utf8');
const match=app.match(/\/\* BEGIN OFFLINE MEDITATION AUDIO \*\/\nvar PRAXIS_MEDITATION_VOICE=(.*);\n\/\* END OFFLINE MEDITATION AUDIO \*\//);
assert(match,'Bundled audio pack must exist');
const pack=JSON.parse(match[1]);
const scripts=JSON.parse(fs.readFileSync('assets/meditation-script.json','utf8'));
assert.equal(Object.keys(pack).length,24);
const ctx=vm.createContext({BECOMING_MODULES:{},PRAXIS_MEDITATION_VOICE:pack});
vm.runInContext(fs.readFileSync('becoming/meditation.js','utf8'),ctx);
for (const p of scripts){
 const clips=pack[p.id];assert.equal(clips.length,p.cues.length);
 clips.forEach((c,i)=>{assert.equal(c.text,p.cues[i]);assert(c.duration>0&&c.duration<60);const b=Buffer.from(c.audio,'base64');assert(b.length>500);assert(b.subarray(0,3).toString()==='ID3'||b[0]===255)});
 for (const mins of [1,2,3,5,10,30,180]){
  const plan=ctx.BECOMING_MODULES.meditation.voicePlan({practice:p.id,duration:mins,bell:true});
  assert(plan.length>=2,p.id+' '+mins+' '+JSON.stringify(plan.map(c=>c.at)));
  assert(plan[0].at<=2);assert(plan[1].at<=plan[0].at+plan[0].duration+8.001||mins===1&&plan.length===2);
  plan.forEach((c,i)=>{assert(c.at+c.duration<=mins*60);if(i)assert(c.at>=plan[i-1].at+plan[i-1].duration)});
 }
}
console.log('PASS: all 24 spoken practices, audio format, early cues, timing and no overlap');
