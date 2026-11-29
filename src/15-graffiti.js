      /* ==================== 15. GRAFFITI WALL MODE ==================== */
      const GraffitiWall = (() => {
        const PALETTE = ['#000000', '#ffffff', '#ff2a85', '#00f0ff', '#4cd137', '#ffd166', '#ff7b00', '#9d4edd', '#ff4757', '#38bdf8', '#ffd700'];
        const STENCILS = ['<h1>', '<p>', '<img>', '<table>', '<div>', 'flex', '★', 'NEON CODE CITY'];
        const SHOP_COLORS = [
          { id: '#a3ff12', ru: 'Кислотный', en: 'Acid', price: 150 },
          { id: '#ff77cc', ru: 'Жвачка', en: 'Bubblegum', price: 150 },
          { id: '#00ffbc', ru: 'Мята', en: 'Mint', price: 180 },
          { id: '#6c7cff', ru: 'Индиго', en: 'Indigo', price: 180 },
          { id: '#ffbb66', ru: 'Персик', en: 'Peach', price: 200 },
          { id: '#b9fffa', ru: 'Ледяной', en: 'Ice', price: 220 }
        ];
        const SHOP_STENCILS = [
          { id: '♥', price: 150 },
          { id: '⚡', price: 180 },
          { id: '☀', price: 180 },
          { id: '</>', price: 200 },
          { id: '#CODE', price: 220 },
          { id: '∞', price: 250 }
        ];

        const cvs = document.getElementById('graffiti-canvas');
        const ctx = cvs ? cvs.getContext('2d') : null;
        let distIdx = 0;
        let tool = 'spray';
        let color = '#ff2a85';
        let size = 26;
        let stencil = '<h1>';
        let stencilAngle = 0;
        let stencilFlipped = false;
        let stencilPointer = null;
        let drawing = false;
        let lastPt = null;
        let sprayTimer = null;
        let hasArtwork = false;
        let artworkChanged = false;
        let lastGraffitiFine = 0;

        function setArtworkPresent(present) {
          hasArtwork = present;
          artworkChanged = present;
          const button = document.getElementById('btn-graf-save');
          button.disabled = !present;
          button.classList.toggle('btn-dark', !present);
          button.classList.toggle('btn-green', present);
        }

        function stopDrawing() {
          if (sprayTimer !== null) clearInterval(sprayTimer);
          sprayTimer = null;
          stencilPointer = null;
          drawing = false;
          lastPt = null;
          document.getElementById('graf-ghost').classList.add('hidden');
        }

        function drawWall() {
          if (!ctx || !cvs) return;
          stopDrawing();
          setArtworkPresent(false);
          const w = cvs.width;
          const h = cvs.height;
          ctx.fillStyle = '#1b142e';
          ctx.fillRect(0, 0, w, h);

          for (let r = 0; r * 26 < h; r++) {
            const off = (r % 2) * 32;
            for (let c = -1; c * 64 < w + 64; c++) {
              ctx.fillStyle = 'rgba(46, 28, 66, 0.75)';
              ctx.fillRect(c * 64 + off + 2, r * 26 + 2, 60, 22);
            }
          }

          const glow = ctx.createRadialGradient(180, 40, 10, 180, 90, 320);
          glow.addColorStop(0, 'rgba(255, 209, 102, 0.24)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);
        }

        function getPt(e) {
          const r = cvs.getBoundingClientRect();
          return { x: (e.clientX - r.left) * (cvs.width / r.width), y: (e.clientY - r.top) * (cvs.height / r.height) };
        }

        function spray(x, y) {
          if (!ctx) return;
          setArtworkPresent(true);
          ctx.save();
          ctx.fillStyle = color;
          for (let i = 0; i < size * 1.5; i++) {
            const a = Math.random() * Math.PI * 2;
            const rad = Math.random() * size;
            ctx.globalAlpha = (1 - rad / size) * 0.45;
            ctx.fillRect(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 2, 2);
          }
          ctx.restore();
        }

        function line(a, b) {
          if (!ctx) return;
          setArtworkPresent(true);
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.max(4, size * 0.35);
          ctx.lineCap = 'round';
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.restore();
        }

        function stamp(x, y) {
          if (!ctx) return;
          setArtworkPresent(true);
          ctx.save();
          const fs = size === 14 ? 32 : size === 26 ? 48 : 66;
          ctx.font = '900 ' + fs + 'px Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const ink = stencil === '⚡' ? '#ffffff' : color;
          ctx.shadowColor = ink;
          ctx.shadowBlur = 18;
          ctx.fillStyle = ink;
          ctx.translate(x, y);
          ctx.rotate(stencilAngle * Math.PI / 180);
          ctx.scale(stencilFlipped ? -1 : 1, 1);
          if (stencil === '⚡') {
            ctx.beginPath();
            ctx.moveTo(0.05 * fs, -0.5 * fs);
            ctx.lineTo(0.4 * fs, -0.5 * fs);
            ctx.lineTo(0.14 * fs, -0.1 * fs);
            ctx.lineTo(0.35 * fs, -0.1 * fs);
            ctx.lineTo(-0.32 * fs, 0.5 * fs);
            ctx.lineTo(-0.15 * fs, 0.08 * fs);
            ctx.lineTo(-0.38 * fs, 0.08 * fs);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillText(stencil, 0, 0);
          }
          ctx.restore();
          AudioEngine.spray();
        }

        function renderControls() {
          const sel = document.getElementById('graf-dist-select');
          const isEn = State.lang === 'en';
          if (sel) {
            sel.innerHTML = '';
            DISTRICTS.forEach((d, i) => {
              const opt = document.createElement('option');
              opt.value = String(i);
              opt.textContent = (isEn ? 'Lv.' : 'Ур.') + d.level + ' — ' + (isEn ? d.nameEn : d.nameRu);
              if (i === distIdx) opt.selected = true;
              sel.appendChild(opt);
            });
          }


          if (!PALETTE.includes(color) && !State.graffitiColorsOwned.includes(color)) color = '#ff2a85';
          if (!STENCILS.includes(stencil) && !State.graffitiStencilsOwned.includes(stencil)) stencil = STENCILS[0];

          const pal = document.getElementById('graf-palette');
          pal.innerHTML = '';
          PALETTE.concat(SHOP_COLORS.filter(item => State.graffitiColorsOwned.includes(item.id)).map(item => item.id)).forEach(hex => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'swatch-btn' + (hex === color ? ' active' : '');
            b.style.background = hex;
            if (hex === '#000000') b.style.borderColor = '#cbd5e1';
            const colorName = hex === '#000000' ? (isEn ? 'Black' : 'Чёрный') : hex === '#ffffff' ? (isEn ? 'White' : 'Белый') : hex;
            b.setAttribute('aria-label', (isEn ? 'Color ' : 'Цвет ') + colorName);
            b.setAttribute('aria-pressed', String(hex === color));
            b.addEventListener('click', () => { AudioEngine.click(); color = hex; renderControls(); });
            pal.appendChild(b);
          });

          const stBox = document.getElementById('graf-stencils');
          stBox.innerHTML = '';
          STENCILS.concat(SHOP_STENCILS.filter(item => State.graffitiStencilsOwned.includes(item.id)).map(item => item.id)).forEach(st => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'arc-btn btn-xs btn-dark' + (st === stencil && tool === 'stencil' ? ' tool-active' : '');
            b.style.fontFamily = 'var(--font-mono)';
            b.style.textTransform = 'none';
            if (st === '⚡') {
              const bolt = document.createElement('span');
              bolt.className = 'graf-bolt';
              bolt.style.width = '10px';
              bolt.style.height = '16px';
              b.appendChild(bolt);
              b.setAttribute('aria-label', isEn ? 'Lightning stencil' : 'Трафарет молнии');
            } else b.textContent = st;
            b.setAttribute('aria-pressed', String(st === stencil && tool === 'stencil'));
            b.addEventListener('click', () => { AudioEngine.click(); stencil = st; tool = 'stencil'; renderControls(); });
            stBox.appendChild(b);
          });

          document.getElementById('graf-stencil-controls').classList.toggle('hidden', tool !== 'stencil');
          const sample = document.getElementById('graf-stencil-sample');
          sample.textContent = stencil === '⚡' ? '' : stencil;
          sample.classList.toggle('graf-bolt', stencil === '⚡');
          sample.style.color = stencil === '⚡' ? '#ffffff' : color;
          sample.style.transform = 'rotate(' + stencilAngle + 'deg) scaleX(' + (stencilFlipped ? -1 : 1) + ')';
          document.getElementById('graf-rotate-left').setAttribute('aria-label', isEn ? 'Rotate left 45 degrees' : 'Повернуть влево на 45 градусов');
          document.getElementById('graf-rotate-right').setAttribute('aria-label', isEn ? 'Rotate right 45 degrees' : 'Повернуть вправо на 45 градусов');
          document.getElementById('graf-flip').textContent = isEn ? '⇋ Flip' : '⇋ Отразить';
          document.getElementById('graf-flip').setAttribute('aria-pressed', String(stencilFlipped));
          document.getElementById('graf-transform-hint').textContent = isEn ? 'Drag on the wall to position, release to stamp.' : 'Перетащи по стене и отпусти, чтобы нанести.';
          document.getElementById('graf-shop-title').textContent = isEn ? '🎨 Art shop' : '🎨 Магазин граффити';
          document.getElementById('graf-cash-label').textContent = isEn ? 'Cash:' : 'Деньги:';
          document.getElementById('graf-cash').textContent = State.cash;
          document.getElementById('graf-shop-colors-title').textContent = isEn ? 'New colors' : 'Новые цвета';
          document.getElementById('graf-shop-stencils-title').textContent = isEn ? 'New stencils' : 'Новые трафареты';

          function renderShopItems(containerId, items, owned, isColor) {
            const box = document.getElementById(containerId);
            box.innerHTML = '';
            items.forEach(item => {
              const purchased = owned.includes(item.id);
              const button = document.createElement('button');
              button.type = 'button';
              button.className = 'shop-item-btn' + (purchased ? ' owned' : '');
              if (isColor) {
                const dot = document.createElement('span');
                dot.className = 'color-dot';
                dot.style.background = item.id;
                button.appendChild(dot);
              }
              const label = isColor ? (isEn ? item.en : item.ru) : item.id === '⚡' ? (isEn ? 'Lightning' : 'Молния') : item.id;
              if (!isColor && item.id === '⚡') {
                const bolt = document.createElement('span');
                bolt.className = 'graf-bolt';
                bolt.style.width = '10px';
                bolt.style.height = '16px';
                button.appendChild(bolt);
              }
              const text = document.createElement('span');
              text.textContent = label + (purchased ? (isEn ? ' ✓ Owned' : ' ✓ Куплено') : ' · $' + item.price);
              button.appendChild(text);
              button.disabled = purchased;
              button.addEventListener('click', () => {
                const message = document.getElementById('graf-shop-feedback');
                if (State.cash < item.price) {
                  message.textContent = isEn ? 'Not enough cash for this item.' : 'Недостаточно денег для покупки.';
                  AudioEngine.error();
                  return;
                }
                if (owned.includes(item.id)) return;
                State.cash -= item.price;
                owned.push(item.id);
                saveState();
                updateAllUI();
                if (isColor) color = item.id;
                else { stencil = item.id; tool = 'stencil'; }
                message.textContent = isEn ? 'Purchased and selected!' : 'Куплено и выбрано!';
                AudioEngine.ok();
                renderControls();
              });
              box.appendChild(button);
            });
          }
          renderShopItems('graf-shop-colors', SHOP_COLORS, State.graffitiColorsOwned, true);
          renderShopItems('graf-shop-stencils', SHOP_STENCILS, State.graffitiStencilsOwned, false);

          document.querySelectorAll('.graf-tool').forEach(b => b.classList.toggle('tool-active', b.dataset.tool === tool));
          document.querySelectorAll('.graf-size').forEach(b => b.classList.toggle('tool-active', Number(b.dataset.size) === size));
        }


        const ghost = document.getElementById('graf-ghost');
        function moveGhost(event) {
          const rect = cvs.getBoundingClientRect();
          const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
          const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
          const fontSize = size === 14 ? 32 : size === 26 ? 48 : 66;
          ghost.textContent = stencil === '⚡' ? '' : stencil;
          ghost.classList.toggle('graf-bolt', stencil === '⚡');
          const displaySize = fontSize * rect.width / cvs.width;
          ghost.style.width = stencil === '⚡' ? (displaySize * 0.7) + 'px' : '';
          ghost.style.height = stencil === '⚡' ? displaySize + 'px' : '';
          ghost.style.left = x + 'px';
          ghost.style.top = y + 'px';
          ghost.style.color = stencil === '⚡' ? '#ffffff' : color;
          ghost.style.fontSize = (fontSize * rect.width / cvs.width) + 'px';
          ghost.style.transform = 'translate(-50%, -50%) rotate(' + stencilAngle + 'deg) scaleX(' + (stencilFlipped ? -1 : 1) + ')';
          ghost.classList.remove('hidden');
        }

        if (cvs) {
          drawWall();
          cvs.addEventListener('pointerdown', event => {
            if (stencilPointer !== null || drawing) return;
            event.preventDefault();
            cvs.setPointerCapture(event.pointerId);
            const p = getPt(event);
            if (tool === 'stencil') {
              stencilPointer = event.pointerId;
              moveGhost(event);
              return;
            }
            drawing = true;
            lastPt = p;
            if (tool === 'spray') {
              spray(p.x, p.y);
              AudioEngine.spray();
              let soundTick = 0;
              sprayTimer = setInterval(() => {
                if (!drawing || !lastPt || tool !== 'spray') return;
                spray(lastPt.x, lastPt.y);
                soundTick++;
                if (soundTick % 4 === 0) AudioEngine.spray();
              }, 75);
            } else line(p, { x: p.x + 1, y: p.y + 1 });
          });
          cvs.addEventListener('pointermove', event => {
            if (stencilPointer === event.pointerId) { moveGhost(event); return; }
            if (!drawing) return;
            const p = getPt(event);
            if (tool === 'spray') spray(p.x, p.y);
            else line(lastPt, p);
            lastPt = p;
          });
          cvs.addEventListener('pointerup', event => {
            if (stencilPointer === event.pointerId) {
              const rect = cvs.getBoundingClientRect();
              const p = getPt(event);
              if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) stamp(p.x, p.y);
              stencilPointer = null;
              ghost.classList.add('hidden');
            }
            stopDrawing();
          });
          cvs.addEventListener('pointercancel', stopDrawing);
          cvs.addEventListener('lostpointercapture', stopDrawing);
        }

        window.addEventListener('blur', stopDrawing);
        bindClick('graf-rotate-left', () => { stencilAngle = (stencilAngle + 315) % 360; renderControls(); });
        bindClick('graf-rotate-right', () => { stencilAngle = (stencilAngle + 45) % 360; renderControls(); });
        bindClick('graf-flip', () => { stencilFlipped = !stencilFlipped; renderControls(); });

        document.querySelectorAll('.graf-tool').forEach(b => b.addEventListener('click', () => { stopDrawing(); AudioEngine.click(); tool = b.dataset.tool; renderControls(); }));
        document.querySelectorAll('.graf-size').forEach(b => b.addEventListener('click', () => { AudioEngine.click(); size = Number(b.dataset.size); renderControls(); }));
        const selEl = document.getElementById('graf-dist-select');
        if (selEl) selEl.addEventListener('change', (e) => { distIdx = Number(e.target.value) || 0; drawWall(); });

        bindClick('btn-graf-clear', () => { AudioEngine.click(); drawWall(); });
        bindClick('btn-graf-city', () => { AudioEngine.click(); OpenCityGame.open(); });
        bindClick('btn-graf-home', () => { AudioEngine.click(); showView('menu'); });
        bindClick('btn-graf-save', () => {
          if (!cvs || !hasArtwork) return;
          const d = DISTRICTS[distIdx];
          const name = State.lang === 'en' ? d.nameEn : d.nameRu;
          const fb = document.getElementById('graf-feedback');
          try {
            const tc = document.createElement('canvas');
            tc.width = 220;
            tc.height = 105;
            const thumbCtx = tc.getContext('2d');
            thumbCtx.fillStyle = '#1b142e';
            thumbCtx.fillRect(0, 0, tc.width, tc.height);
            const scale = Math.min(tc.width / cvs.width, tc.height / cvs.height);
            const width = cvs.width * scale;
            const height = cvs.height * scale;
            thumbCtx.drawImage(cvs, (tc.width - width) / 2, (tc.height - height) / 2, width, height);
            State.graffiti[d.id] = tc.toDataURL('image/jpeg', 0.72);
          } catch (e) {
            fb.className = 'feedback-box fb-err';
            fb.textContent = State.lang === 'en' ? 'Could not save the drawing. Please try again.' : 'Не удалось сохранить рисунок. Попробуй ещё раз.';
            return;
          }

          if (!State.graffitiRewarded.includes(d.id)) {
            State.graffitiRewarded.push(d.id);
            addCash(250);
            AudioEngine.ok();
            Fireworks.boom(80);
            fb.className = 'feedback-box fb-ok';
            fb.textContent = tr('grafSavedNew', { name: name });
          } else {
            saveState();
            updateAllUI();
            AchievementSystem.checkAll();
            AudioEngine.ok();
            fb.className = 'feedback-box fb-ok';
            fb.textContent = tr('grafSavedUpd', { name: name });
          }
          if (artworkChanged && Date.now() - lastGraffitiFine >= 60000) {
            const fine = Math.min(50, Math.max(0, State.cash));
            if (fine > 0) {
              addCash(-fine, true);
              const moneySign = String.fromCharCode(36);
              fb.textContent += State.lang === 'en' ? ' 🚓 Police fine: −' + moneySign + fine + '.' : ' 🚓 Штраф полиции: −' + moneySign + fine + '.';
            }
            lastGraffitiFine = Date.now();
          }
          artworkChanged = false;
          renderControls();
        });

        return {
          open(idx) {
            if (typeof idx === 'number') distIdx = idx;
            showView('graffiti');
            document.getElementById('graf-feedback').className = 'hidden';
            renderControls();
            if (cvs) cvs.height = window.matchMedia('(max-width: 900px)').matches ? 720 : 430;
            drawWall();
          },
          refresh: renderControls,
          stopDrawing
        };
      })();

