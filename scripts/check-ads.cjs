const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const source = fs.readFileSync('src/02-ads.js','utf8');
function make(config, manager) {
  const window = {};
  if (manager) window.Ya = {Context:{AdvManager:manager}};
  const ctx = {window, document:{}, State:{lang:'ru'}, AudioEngine:{pauseForSystem(){},resumeFromSystem(){}},
    setTimeout, clearTimeout, setInterval, clearInterval};
  vm.createContext(ctx);
  vm.runInContext(source.replace("desktop: '', touch: ''", config) + '\nthis.ads=PortalAdSDK;', ctx);
  return ctx.ads;
}
(async () => {
  const absent = make("desktop: '', touch: ''");
  assert.equal(absent.hasRewardedProvider(), false);
  let result;
  absent.showRewarded(ok => { result = ok; });
  assert.equal(result, false, 'no provider must never simulate a reward');
  let options;
  const ads = make("desktop: 'R-A-123-4', touch: ''", {
    getPlatform:()=> 'desktop', render: value => { options = value; }
  });
  ads.showRewarded(ok => { result = ok; });
  await Promise.resolve();
  assert.equal(options.type, 'rewarded');
  assert.equal(options.blockId, 'R-A-123-4');
  options.onRender();
  options.onRewarded(false);
  assert.equal(result, false);
  options.onRewarded(true);
  assert.equal(result, false, 'reward callback must only resolve once');
  ads.showRewarded(ok => { result = ok; });
  await Promise.resolve();
  options.onRender();
  options.onRewarded(true);
  assert.equal(result, true, 'only confirmed completion grants a reward');
  console.log('Ad fallback and rewarded callbacks passed.');
})().catch(error => { console.error(error); process.exitCode=1; });
