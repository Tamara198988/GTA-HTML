      /* ==================== 14. GARAGE «HTML CUSTOMS» ==================== */
      const GarageCustoms = (() => {
        const ITEMS = [
          { key: 'color', titleEn: '1. Body Paint (8 colors)', titleRu: '1. Цвет кузова (8 вариантов)', list: [
            { id: '#ffd166', en: 'Yellow GT', ru: 'Жёлтый GT', price: 0, dot: '#ffd166' },
            { id: '#ff2a85', en: 'Neon Pink', ru: 'Неон Розовый', price: 100, dot: '#ff2a85' },
            { id: '#00f0ff', en: 'Cyber Cyan', ru: 'Кибер Циан', price: 100, dot: '#00f0ff' },
            { id: '#4cd137', en: 'Respect Lime', ru: 'Респект Лайм', price: 150, dot: '#4cd137' },
            { id: '#9d4edd', en: 'Ultraviolet', ru: 'Ультрафиолет', price: 200, dot: '#9d4edd' },
            { id: '#ff7b00', en: 'Sunset Orange', ru: 'Закатный Оранж', price: 220, dot: '#ff7b00' },
            { id: '#ffffff', en: 'Ghost White', ru: 'Белый Призрак', price: 260, dot: '#ffffff' },
            { id: '#f59e0b', en: 'Boss Gold', ru: 'Золотой Босс', price: 400, dot: '#f59e0b' }
          ]},
          { key: 'bodyStyle', titleEn: 'Body shape', titleRu: 'Форма кузова', list: [
            { id: 'standard', en: 'Standard', ru: 'Стандарт', price: 0 }, { id: 'sport', en: 'Sport', ru: 'Спорт', price: 0 }, { id: 'classic', en: 'Classic', ru: 'Классика', price: 0 }
          ]},
          { key: 'bumper', titleEn: 'Front bumper', titleRu: 'Передний бампер', list: [
            { id: 'standard', en: 'Standard', ru: 'Стандарт', price: 0 }, { id: 'sport', en: 'Sport', ru: 'Спорт', price: 0 }, { id: 'chrome', en: 'Chrome', ru: 'Хром', price: 0 }
          ]},
          { key: 'windows', titleEn: 'Windows', titleRu: 'Стёкла', list: [
            { id: 'dark', en: 'Dark', ru: 'Тёмные', price: 0 }, { id: 'cyan', en: 'Cyan', ru: 'Голубые', price: 0, dot: '#39cde4' }, { id: 'purple', en: 'Purple', ru: 'Фиолетовые', price: 0, dot: '#aa7de2' }
          ]},
          { key: 'underglow', titleEn: '2. Neon Underglow (6 options)', titleRu: '2. Неоновая подсветка днища (6 вариантов)', list: [
            { id: 'none', en: 'Off', ru: 'Выкл', price: 0 },
            { id: '#00f0ff', en: 'Cyan', ru: 'Циан', price: 150, dot: '#00f0ff' },
            { id: '#ff2a85', en: 'Pink', ru: 'Розовый', price: 150, dot: '#ff2a85' },
            { id: '#4cd137', en: 'Lime', ru: 'Лайм', price: 150, dot: '#4cd137' },
            { id: '#9d4edd', en: 'Purple', ru: 'Фиолет', price: 180, dot: '#9d4edd' },
            { id: '#ffd700', en: 'Gold', ru: 'Золото', price: 200, dot: '#ffd700' }
          ]},
          { key: 'spoiler', titleEn: '3. Spoiler Wing', titleRu: '3. Спойлер', list: [
            { id: 'none', en: 'Stock', ru: 'Стандарт', price: 0 },
            { id: 'sport', en: 'Sport Wing', ru: 'Спорт-крыло', price: 180 },
            { id: 'cyber', en: 'Cyber Wing', ru: 'Кибер-крыло', price: 300 }
          ]},
          { key: 'rims', titleEn: '4. Wheel Rims', titleRu: '4. Диски колёс', list: [
            { id: 'classic', en: 'Classic', ru: 'Классика', price: 0 },
            { id: 'neon', en: 'Neon Cyan', ru: 'Неон Циан', price: 150, dot: '#00f0ff' },
            { id: 'gold', en: 'Gold Rims', ru: 'Золотые', price: 250, dot: '#ffd700' }
          ]}
        ];

        function renderStage(flames) {
          const st = document.getElementById('garage-stage');
          if (!st) return;
          st.innerHTML = buildCarSvg(State.garage, !!flames);
          st.classList.toggle('revving', !!flames);
        }

        function renderShop() {
          const box = document.getElementById('garage-shop');
          if (!box) return;
          const isEn = State.lang === 'en';
          box.innerHTML = '';

          ITEMS.forEach(grp => {
            const wrap = document.createElement('div');
            wrap.className = 'shop-group';
            const h = document.createElement('div');
            h.style.fontWeight = '800';
            h.style.fontSize = '0.84rem';
            h.style.color = 'var(--yellow)';
            h.style.marginBottom = '6px';
            h.textContent = isEn ? grp.titleEn : grp.titleRu;
            wrap.appendChild(h);

            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.flexWrap = 'wrap';
            row.style.gap = '6px';

            grp.list.forEach(item => {
              const tok = grp.key + ':' + item.id;
              const owned = item.price === 0 || State.garage.owned.includes(tok);
              const eq = State.garage[grp.key] === item.id;
              const lbl = isEn ? item.en : item.ru;

              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'shop-item-btn' + (eq ? ' equipped' : owned ? ' owned' : '');
              if (item.dot) {
                const dot = document.createElement('span');
                dot.className = 'color-dot';
                dot.style.background = item.dot;
                btn.appendChild(dot);
              }
              const sp = document.createElement('span');
              sp.textContent = lbl + (eq ? ' ✓' : owned ? '' : ' ($' + item.price + ')');
              btn.appendChild(sp);

              btn.addEventListener('click', () => {
                const fb = document.getElementById('gar-feedback');
                if (eq) { AudioEngine.click(); return; }
                if (owned) {
                  State.garage[grp.key] = item.id;
                  saveState();
                  AudioEngine.tile();
                  renderStage(false);
                  renderShop();
                  updateAllUI();
                  fb.className = 'feedback-box fb-ok';
                  fb.textContent = tr('garEquipped') + lbl;
                } else if (State.cash >= item.price) {
                  State.cash -= item.price;
                  State.garage.owned.push(tok);
                  State.garage[grp.key] = item.id;
                  saveState();
                  AudioEngine.ok();
                  renderStage(false);
                  renderShop();
                  updateAllUI();
                  AchievementSystem.checkAll();
                  fb.className = 'feedback-box fb-ok';
                  fb.textContent = tr('garBought') + lbl + ' (-$' + item.price + ')';
                } else {
                  AudioEngine.error();
                  fb.className = 'feedback-box fb-err';
                  fb.textContent = tr('garNoCash', { price: item.price });
                }
              });

              row.appendChild(btn);
            });

            wrap.appendChild(row);
            box.appendChild(wrap);
          });
        }

        bindClick('btn-gar-ad-cash', () => {
          AudioEngine.click();
          PortalAdSDK.showRewarded((ok) => {
            if (ok) {
              addCash(500);
              AudioEngine.ok();
              Fireworks.boom(70);
              const fb = document.getElementById('gar-feedback');
              fb.className = 'feedback-box fb-ok';
              fb.textContent = tr('adCashAwarded');
            } else {
              const fb = document.getElementById('gar-feedback');
              fb.className = 'feedback-box fb-info';
              fb.textContent = State.lang === 'en' ? 'An ad is not available right now. Please try again later.' : 'Реклама сейчас недоступна. Попробуй позже.';
            }
          });
        });

        bindClick('btn-gar-rev', () => {
          AudioEngine.rev();
          renderStage(true);
          setTimeout(() => renderStage(false), 950);
        });
        bindClick('btn-gar-drive', () => { AudioEngine.click(); OpenCityGame.open(); });
        bindClick('btn-gar-city', () => { AudioEngine.click(); OpenCityGame.open(); });
        bindClick('btn-gar-home', () => { AudioEngine.click(); showView('menu'); });

        return {
          open() {
            showView('garage');
            document.getElementById('gar-feedback').className = 'hidden';
            renderStage(false);
            renderShop();
          },
          refresh: renderShop
        };
      })();


