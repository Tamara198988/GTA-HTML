const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const lessons = fs.readFileSync('src/04-districts.js', 'utf8');
const missions = fs.readFileSync('src/12-missions.js', 'utf8');
const nodes = {};
function node(id) { return nodes[id] ||= { id, style:{}, className:'', textContent:'', innerHTML:'', disabled:false, appendChild(child){nodes[child.id]=child;}, setAttribute(){}, addEventListener(){} }; }
const ctx = { document:{getElementById:node,createElement:()=>node('created')}, console, shuffle:a=>a, tr:(key,vars)=>key==='nextMisBtn' ? String(vars.total) : key, AudioEngine:{}, SVG_IMAGES:{}, State:{distIdx:0,misIdx:0,lang:'ru',misEarned:0,completedMissions:[],manualCompletedMissions:[],misWriteMode:true}, isDistUnlocked:()=>true, addCash:()=>{}, openBanner:()=>{}, OpenCityGame:{}, GraffitiWall:{}, showView:()=>{} };
vm.createContext(ctx);
vm.runInContext(lessons+'\n'+missions+'\nthis.DISTRICTS=DISTRICTS; this.loadMission=loadMission; this.checkMission=checkMission;',ctx);
assert.equal(ctx.DISTRICTS[0].missions.length,4);
for (const [i, expected] of [[2,'<a href="#">Гараж</a>'],[3,'<img src="car.png" alt="Машина">']]) {
 ctx.State.misIdx=i;
 ctx.loadMission();
 assert.equal(node('mis-badge').textContent.endsWith((i+1)+'/4'),true);
 const input=node('mis-typed-code');
 input.value='wrong'; ctx.checkMission();
 assert.equal(ctx.State.misSolved,false);
 input.value=expected; ctx.checkMission();
 assert.equal(ctx.State.misSolved,true);
}
assert.deepEqual([...ctx.State.completedMissions],['1.link','1.image']);
console.log('First-level typing missions passed.');
