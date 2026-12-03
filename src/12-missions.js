      /* ==================== 12. MENTOR BRIEFING & MISSION BUILDER ==================== */
      function renderBillboardIframe(iframeEl, rawCode) {
        if (!iframeEl) return;
        let html = rawCode || '';
        Object.keys(SVG_IMAGES).forEach(fname => {
          html = html.split(fname).join(SVG_IMAGES[fname]);
        });
        const docHtml =
          '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
          'body{margin:0;padding:12px;background:#070914;color:#fff;font-family:system-ui,sans-serif;}' +
          'h1{font-size:1.35rem;color:#ffd166;margin:0 0 4px;}' +
          'h2{font-size:1.15rem;color:#00f0ff;margin:0 0 4px;}' +
          'h3{font-size:1rem;color:#ff2a85;margin:0 0 4px;}' +
          'p{font-size:0.9rem;margin:0 0 6px;line-height:1.4;}' +
          'ul,ol{margin:0 0 6px;padding-left:20px;color:#ffd166;font-weight:700;}' +
          'a{color:#00f0ff;font-weight:700;}' +
          'img{max-width:105px;max-height:72px;border-radius:8px;border:2px solid rgba(255,255,255,0.25);margin-top:4px;}' +
          'table{border-collapse:collapse;width:100%;background:#10162a;}' +
          'th{border:2px solid #ffd166;padding:6px 8px;background:#1e1b4b;color:#ffd166;}' +
          'td{border:2px solid #00f0ff;padding:6px 8px;text-align:center;min-width:44px;min-height:28px;}' +
          'td:empty{background:rgba(255,42,133,0.16);}' +
          '<\/style><\/head><body>' + html + '<\/body><\/html>';
        iframeEl.onload = () => {
          const preview = iframeEl.contentDocument;
          if (!preview) return;
          preview.addEventListener('click', event => {
            const target = event.target;
            if (target && target.nodeType === 1 && target.closest('a')) event.preventDefault();
          });
          preview.addEventListener('submit', event => event.preventDefault());
        };
        iframeEl.srcdoc = docHtml;
      }

      function openBriefing(distIdx, fromMission) {
        State.distIdx = distIdx;
        State.briefFromMission = !!fromMission;
        const d = DISTRICTS[distIdx];
        const isEn = State.lang === 'en';

        document.getElementById('brief-pill').textContent = (isEn ? 'DISTRICT BRIEFING • LEVEL ' : 'БРИФИНГ РАЙОНА • УРОВЕНЬ ') + d.level + ' / 11';
        document.getElementById('brief-title').textContent = (isEn ? 'DISTRICT ' : 'РАЙОН ') + d.level + ': «' + (isEn ? d.nameEn : d.nameRu).toUpperCase() + '»';
        document.getElementById('brief-sub').textContent = (isEn ? d.islandEn : d.islandRu) + ' • ' + (isEn ? d.topicEn : d.topicRu);
        document.getElementById('brief-lore').textContent = isEn ? d.loreEn : d.loreRu;
        document.getElementById('brief-decoder-cap').textContent = tr('briefDecoderCap');

        const grid = document.getElementById('brief-cards');
        grid.innerHTML = '';
        d.cards.forEach(c => {
          const card = document.createElement('div');
          card.className = 'decoder-card';
          card.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="decoder-tag">' + c.tag.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>' +
              '<span class="decoder-origin">' + (isEn ? c.origEn : c.origRu) + '</span>' +
            '</div>' +
            '<div class="decoder-why">' + (isEn ? c.whyEn : c.whyRu) + '</div>' +
            '<div class="decoder-ex">' + c.ex + '</div>';
          grid.appendChild(card);
        });

        document.getElementById('btn-brief-map').textContent = tr('briefMapBtn');
        document.getElementById('btn-brief-city').textContent = tr('briefCityBtn');
        document.getElementById('btn-brief-start').textContent = fromMission ? tr('briefBackMission') : tr('briefStartBtn');
        showView('briefing');
      }

      function startDistrictMissions(distIdx) {
        State.distIdx = distIdx;
        const d = DISTRICTS[distIdx];
        const nextM = d.missions.findIndex(m => !State.completedMissions.includes(m.id));
        State.misIdx = nextM >= 0 ? nextM : 0;
        State.misEarned = 0;
        showView('missions');
        loadMission();
      }

      function loadMission() {
        const d = DISTRICTS[State.distIdx];
        const m = d.missions[State.misIdx];
        const isEn = State.lang === 'en';
        const sol = isEn ? m.solEn : m.solRu;

        State.misPlaced = [];
        State.misSolved = false;
        const all = sol.concat(m.dist || []);
        State.misPool = shuffle(all.map((txt, i) => ({
          id: 't_' + m.id + '_' + i,
          text: txt,
          kind: txt.startsWith('style=') || txt.startsWith('<img') || txt.startsWith('<div ') || txt.startsWith('<span ') || txt.includes('{')
            ? 'style'
            : txt.startsWith('<') ? 'tag' : 'text',
          used: false
        })));

        document.getElementById('mis-badge').textContent = (isEn ? 'LEVEL ' : 'УРОВЕНЬ ') + d.level + (isEn ? ' • MISSION ' : ' • МИССИЯ ') + (State.misIdx + 1) + '/' + d.missions.length;
        document.getElementById('mis-prog').style.width = ((State.misIdx / d.missions.length) * 100) + '%';
        document.getElementById('mis-earned').textContent = State.misEarned;
        document.getElementById('mis-dist-label').textContent = '📍 ' + (isEn ? d.nameEn : d.nameRu).toUpperCase();
        document.getElementById('mis-title').textContent = isEn ? m.titleEn : m.titleRu;
        document.getElementById('mis-desc').textContent = isEn ? m.descEn : m.descRu;

        renderBillboardIframe(document.getElementById('frame-target'), sol.join(''));
        const fb = document.getElementById('mis-feedback');
        fb.className = 'hidden';
        fb.textContent = '';

        ['btn-mis-check', 'btn-mis-ad-hint', 'btn-mis-hint', 'btn-mis-undo', 'btn-mis-clear'].forEach(id => {
          const b = document.getElementById(id);
          if (b) b.disabled = false;
        });

        if (m.typed) {
          const dz = document.getElementById('mis-dropzone');
          dz.innerHTML = '';
          const input = document.createElement('textarea');
          input.id = 'mis-typed-code';
          input.setAttribute('aria-label', isEn ? 'Type your HTML code' : 'Напиши свой HTML-код');
          input.placeholder = isEn ? 'Type the code here...' : 'Напиши код здесь...';
          input.spellcheck = false;
          input.style.cssText = 'width:100%;min-height:110px;resize:vertical;background:#070914;color:#fff;border:0;padding:12px;font:1rem monospace;box-sizing:border-box';
          dz.appendChild(input);
          document.getElementById('mis-pool').innerHTML = '';
          document.getElementById('mis-pool-cap').textContent = isEn ? 'Type the example above, then check your code.' : 'Напечатай пример выше и нажми «Проверить код».';
          ['btn-mis-ad-hint','btn-mis-hint','btn-mis-undo','btn-mis-clear'].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = true; });
          renderBillboardIframe(document.getElementById('frame-live'), '');
        } else {
          document.getElementById('mis-pool-cap').textContent = tr('poolCap');
          renderTiles(null, null);
        }
      }

      function renderTiles(hintId, wrongIdx) {
        const dz = document.getElementById('mis-dropzone');
        const pool = document.getElementById('mis-pool');
        dz.innerHTML = '';
        pool.innerHTML = '';

        if (State.misPlaced.length === 0) {
          const sp = document.createElement('span');
          sp.style.color = '#7c89a8';
          sp.style.fontFamily = 'var(--font-mono)';
          sp.style.fontSize = '0.84rem';
          sp.textContent = tr('dzEmpty');
          dz.appendChild(sp);
        } else {
          State.misPlaced.forEach((item, idx) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'code-tile tile-placed' + (idx === wrongIdx ? ' tile-err' : '');
            b.textContent = item.text;
            b.disabled = State.misSolved;
            b.addEventListener('click', () => {
              if (State.misSolved) return;
              AudioEngine.click();
              const orig = State.misPool.find(x => x.id === item.id);
              if (orig) orig.used = false;
              State.misPlaced.splice(idx, 1);
              renderTiles(null, null);
            });
            dz.appendChild(b);
          });
        }

        State.misPool.forEach(item => {
          if (item.used) return;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'code-tile tile-' + item.kind + (item.id === hintId ? ' tile-hint' : '');
          b.textContent = item.text;
          b.disabled = State.misSolved;
          b.addEventListener('click', () => {
            if (State.misSolved) return;
            AudioEngine.tile();
            item.used = true;
            State.misPlaced.push(item);
            renderTiles(null, null);
          });
          pool.appendChild(b);
        });

        renderBillboardIframe(document.getElementById('frame-live'), State.misPlaced.map(x => x.text).join(''));
      }

      function applyNextTileHint(autoPlace) {
        const m = DISTRICTS[State.distIdx].missions[State.misIdx];
        const sol = State.lang === 'en' ? m.solEn : m.solRu;
        const fb = document.getElementById('mis-feedback');

        for (let i = 0; i < State.misPlaced.length; i++) {
          if (State.misPlaced[i].text !== sol[i]) {
            if (autoPlace) {
              const removed = State.misPlaced.splice(i);
              removed.forEach(r => {
                const o = State.misPool.find(x => x.id === r.id);
                if (o) o.used = false;
              });
            } else {
              renderTiles(null, i);
              fb.className = 'feedback-box fb-info';
              fb.textContent = tr('hintWrong', { pos: i + 1, tile: State.misPlaced[i].text });
              return;
            }
            break;
          }
        }

        const need = sol[State.misPlaced.length];
        const tile = State.misPool.find(x => !x.used && x.text === need);
        if (tile) {
          if (autoPlace) {
            tile.used = true;
            State.misPlaced.push(tile);
            AudioEngine.ok();
            renderTiles(null, null);
            fb.className = 'feedback-box fb-ok';
            fb.textContent = tr('adHintPlaced');
          } else {
            renderTiles(tile.id, null);
            fb.className = 'feedback-box fb-info';
            fb.textContent = tr('hintNext');
          }
        }
      }

      function checkMission() {
        if (State.misSolved) return;
        const d = DISTRICTS[State.distIdx];
        const m = d.missions[State.misIdx];
        const isEn = State.lang === 'en';
        const sol = isEn ? m.solEn : m.solRu;
        const typedInput = m.typed ? document.getElementById('mis-typed-code') : null;
        const userCode = typedInput ? typedInput.value.trim() : State.misPlaced.map(x => x.text).join('');

        if (userCode === sol.join('')) {
          State.misSolved = true;
          State.misEarned += m.reward;
          if (!State.completedMissions.includes(m.id)) State.completedMissions.push(m.id);
          addCash(m.reward);
          document.getElementById('mis-earned').textContent = State.misEarned;
          document.getElementById('mis-prog').style.width = (((State.misIdx + 1) / d.missions.length) * 100) + '%';
          if (typedInput) { typedInput.disabled = true; renderBillboardIframe(document.getElementById('frame-live'), sol.join('')); }
          else renderTiles(null, null);

          const distName = isEn ? d.nameEn : d.nameRu;
          let sub = tr('winSub', { name: distName });
          const btns = [];

          if (State.misIdx < d.missions.length - 1) {
            btns.push({ label: tr('nextMisBtn', { n: State.misIdx + 2, total: d.missions.length }), cls: 'btn-green', fn: () => { State.misIdx++; loadMission(); } });
          } else if (State.distIdx < DISTRICTS.length - 1) {
            const nxt = DISTRICTS[State.distIdx + 1];
            const nxtName = isEn ? nxt.nameEn : nxt.nameRu;
            const triggerMidgame = (d.level === 3 || d.level === 7);
            sub = d.level === 7
              ? tr('winIsland', { next: nxtName })
              : tr('winNextDist', { name: distName, lvl: d.level + 1, next: nxtName });
            btns.push({
              label: tr('nextLvlBtn', { lvl: d.level + 1, next: nxtName }),
              cls: 'btn-green',
              fn: () => {
                const goNext = () => openBriefing(State.distIdx + 1, false);
                if (triggerMidgame) PortalAdSDK.showMidgame(goNext);
                else goNext();
              }
            });
          } else {
            sub = tr('winAll');
          }

          btns.push({ label: tr('backCityBtn'), cls: 'btn-cyan', fn: () => OpenCityGame.open(State.distIdx) });
          btns.push({ label: tr('goGrafBtn'), cls: 'btn-pink', fn: () => GraffitiWall.open(State.distIdx) });
          btns.push({ label: tr('goMapBtn'), cls: 'btn-dark', fn: () => showView('menu') });

          openBanner({
            wasted: false,
            title: tr('winTitle'),
            reward: '+$' + m.reward,
            sub: sub,
            btns: btns
          });
        } else {
          let detail = typedInput ? (isEn ? 'Compare with the example: spaces, = and quotes matter.' : 'Сравни с примером: проверь пробелы, знак = и кавычки.') : tr('errEmpty');
          if (State.misPlaced.length > 0) {
            for (let i = 0; i < Math.max(State.misPlaced.length, sol.length); i++) {
              const u = State.misPlaced[i] ? State.misPlaced[i].text : '—';
              const s = sol[i] || '—';
              if (u !== s) {
                detail = tr('errPos', { pos: i + 1, u: u, s: s });
                break;
              }
            }
          }
          openBanner({
            wasted: true,
            title: tr('errTitle'),
            reward: tr('errSub'),
            sub: detail,
            btns: [{ label: tr('fixBtn'), cls: 'btn-cyan', fn: () => {} }]
          });
        }
      }

      function useHint() {
        if (State.misSolved) return;
        const fb = document.getElementById('mis-feedback');
        if (State.cash < 50) {
          AudioEngine.error();
          fb.className = 'feedback-box fb-err';
          fb.textContent = tr('noCashHint');
          return;
        }
        addCash(-50);
        AudioEngine.click();
        applyNextTileHint(false);
      }



