const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const ctx = {console, SafeStore:{get:()=>null,set:()=>{}}, State:null};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/04-districts.js','utf8') + '\n' +
  fs.readFileSync('src/07-state.js','utf8') +
  '\nthis.state=State; this.districts=DISTRICTS; this.unlocked=isDistUnlocked; this.gate=firstChapterWrittenComplete;', ctx);
const ids = [...ctx.districts.slice(0,6), ctx.districts[13]].flatMap(d=>d.missions.map(m=>m.id));
ctx.state.completedMissions = [...ids];
ctx.state.legacyUnlockedThrough = 10;
assert.equal(ctx.gate(), false, 'tile completions and legacy unlocks must not open bridge');
assert.equal(ctx.unlocked(6), false);
ctx.state.manualCompletedMissions = ids.slice(0,-1);
assert.equal(ctx.gate(), false, 'one missing written mission must keep the bridge closed');
ctx.state.manualCompletedMissions.push(ids.at(-1));
assert.equal(ctx.gate(), true);
assert.equal(ctx.unlocked(6), true);
ctx.state.legacyUnlockedThrough = 0;
assert.equal(ctx.unlocked(11), false);
ctx.state.completedMissions.push(...ctx.districts[6].missions.map(m=>m.id));
assert.equal(ctx.unlocked(11), true);
assert.equal(ctx.unlocked(12), false);
ctx.state.completedMissions.push(...ctx.districts[11].missions.map(m=>m.id));
assert.equal(ctx.unlocked(12), true);
assert.equal(ctx.unlocked(7), false);
ctx.state.completedMissions.push(...ctx.districts[12].missions.map(m=>m.id));
assert.equal(ctx.unlocked(7), true);
console.log('Chapter 2 gate requires every first chapter mission in writing mode.');
