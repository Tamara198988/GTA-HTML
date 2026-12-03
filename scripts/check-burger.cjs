const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const nodes = {};
function element(id) {
  return nodes[id] ||= {id, textContent:'', innerHTML:'', style:{}, disabled:false, hidden:true,
    classList:{contains:()=>nodes[id].hidden, add:()=>nodes[id].hidden=true, remove:()=>nodes[id].hidden=false, toggle(){}},
    focus(){}, addEventListener(){}, getBoundingClientRect(){return {width:0,height:0}}};
}
const events = {};
const document = {getElementById:id=>id==='city-canvas'?null:element(id), querySelectorAll:()=>[],addEventListener(){}};
const context = {document, window:{addEventListener(){}}, State:{lang:'ru',view:'city'}, performance:{now:()=>0},
 requestAnimationFrame:()=>1, cancelAnimationFrame(){}, AudioEngine:{ok(){},horn(){}}, PortalAdSDK:{},
 DISTRICTS:[{level:1,nameRu:'Пляж',nameEn:'Beach',tags:''}], isDistUnlocked:()=>true, isDistCompleted:()=>false,
 bindClick:(id,fn)=>{events[id]=fn}, openBriefing:()=>{}, showView:()=>{}, tr:()=>'', console};
vm.createContext(context);
const code=fs.readFileSync('src/11-city.js','utf8').replace('        return {\n          open(focusIdx)', '        return { testOpen: openBurgerLesson, testMarkers: MARKERS,\n          open(focusIdx)');
vm.runInContext(code+'\nthis.city=OpenCityGame;',context);
assert(context.city.testMarkers.some(m=>m.kind==='burger'&&m.x===550));
context.city.testOpen();
assert.equal(element('burger-modal').hidden,false);
assert.match(element('burger-explanation').innerHTML,/&lt;\/p&gt;/);
assert.match(element('burger-explanation').innerHTML,/&lt;img/);
events['btn-burger-close']();
assert.equal(element('burger-modal').hidden,true);
context.State.lang='en';
context.city.testOpen();
assert.match(element('burger-title').textContent,/burger/i);
console.log('Burger location, lesson and return passed.');
