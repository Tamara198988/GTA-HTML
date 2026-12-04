const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const nodes = {};
let created = 0;
function node(id) { return nodes[id] ||= {id,style:{},className:'',textContent:'',innerHTML:'',disabled:false,
  appendChild(child){if(child.id)nodes[child.id]=child;},setAttribute(){},addEventListener(){}}; }
const ctx = {document:{getElementById:node,createElement:()=>node('element'+(++created))},console,shuffle:a=>a,
 tr:(key,vars)=>key==='nextMisBtn'?String(vars.total):key, AudioEngine:{},SVG_IMAGES:{},
 State:{distIdx:0,misIdx:0,lang:'ru',misEarned:0,completedMissions:[],manualCompletedMissions:[],misWriteMode:false},isDistUnlocked:()=>true,
 addCash:()=>{},openBanner:()=>{},OpenCityGame:{},GraffitiWall:{},showView:()=>{}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/04-districts.js','utf8')+'\n'+fs.readFileSync('src/12-missions.js','utf8')+
 '\nthis.DISTRICTS=DISTRICTS;this.loadMission=loadMission;this.checkMission=checkMission;this.missionGoal=missionGoal;this.renderMissionEditor=renderMissionEditor;this.normaliseWrittenCode=normaliseWrittenCode;this.writingHintData=writingHintData;',ctx);
assert.equal(ctx.DISTRICTS[1].level,2);
assert.match(ctx.DISTRICTS[1].topicRu,/Таблицы/);
assert.equal(ctx.DISTRICTS[1].missions[0].titleRu.startsWith('Миссия 2.1'),true);
assert.match(ctx.DISTRICTS[3].topicRu,/Оформление/);
assert.match(ctx.DISTRICTS[2].topicRu,/размеры картинок/);
assert.match(ctx.DISTRICTS[4].topicRu,/Выравнивание текста/);
assert.match(ctx.DISTRICTS[5].topicRu,/Структура страницы/);
assert.equal(ctx.DISTRICTS.reduce((sum,d)=>sum+d.missions.length,0),72);
assert.equal(ctx.normaliseWrittenCode("<img alt='Car' src='car.png' />"),ctx.normaliseWrittenCode('<img src="car.png" alt="Car">'));
assert.equal(ctx.normaliseWrittenCode('<p style="color: red; text-align: center">x</p>'),ctx.normaliseWrittenCode('<p style="text-align:center;color:red;">x</p>'));
Object.assign(ctx.State,{distIdx:0,misIdx:0,lang:'ru',misWriteMode:true,misEarned:0,completedMissions:[]});
ctx.loadMission();
ctx.State.misDraft='<p>draft</p>';
ctx.State.misWriteMode=false; ctx.renderMissionEditor();
ctx.State.misWriteMode=true; ctx.renderMissionEditor();
assert.equal(node('mis-typed-code').value,'<p>draft</p>');
assert.deepEqual([...ctx.DISTRICTS[2].missions.map(m=>m.id)],['3.break','3.bold','3.emphasis','3.image.width','3.image.size']);
for (const lang of ['ru','en']) for(let di=0;di<ctx.DISTRICTS.length;di++) {
 for(let mi=0;mi<ctx.DISTRICTS[di].missions.length;mi++) {
  const m=ctx.DISTRICTS[di].missions[mi], sol=lang==='ru'?m.solRu:m.solEn;
  assert(!ctx.writingHintData(m,lang==='en').includes(sol.join('')),m.id+' hint contains complete solution');
  for(const writing of [false,true]) {
   Object.assign(ctx.State,{distIdx:di,misIdx:mi,lang,misWriteMode:writing,misEarned:0,completedMissions:[]});
   ctx.loadMission();
   assert(!/<\/?[a-z][^>]*>/i.test(node('mis-desc').textContent),m.id+' goal exposes markup');
   if(writing) node('mis-typed-code').value=sol.join('');
   else ctx.State.misPlaced=sol.map(text=>({text}));
   ctx.checkMission();
   assert.equal(ctx.State.misSolved,true,m.id+' '+lang+' '+(writing?'typing':'tiles'));
  }
 }
}
console.log('All missions pass in both modes and languages; goals hide markup.');
