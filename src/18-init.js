      /* ==================== 18. INITIALIZATION ==================== */
      function init() {
        try {
          loadState();
          buildRadioWheel();
          renderPhoneTabs();
          renderPhoneBody();
          updateAllUI();
          if (AUTHOR_MODE) {
            document.getElementById('author-mode-notice').classList.remove('hidden');
            document.getElementById('author-mission-select').addEventListener('change', event => {
              const index = Number(event.target.value);
              const missions = DISTRICTS[State.distIdx].missions;
              if (Number.isInteger(index) && index >= 0 && index < missions.length) {
                State.misIdx = index;
                loadMission();
              }
            });
          }
          // Telegram's SDK is optional: the ordinary website also works without it.
          const telegramApp = window.Telegram && window.Telegram.WebApp;
          if (telegramApp && telegramApp.initData) {
            try {
              telegramApp.ready();
              telegramApp.expand();
              if (typeof telegramApp.setHeaderColor === 'function') telegramApp.setHeaderColor('#060916');
              if (typeof telegramApp.setBackgroundColor === 'function') telegramApp.setBackgroundColor('#060916');
            } catch (e) {}
          }
          PortalAdSDK.gameplayStart();

          const switchLang = (l) => {
            AudioEngine.click();
            State.lang = l;
            saveState();
            renderPhoneTabs();
            renderPhoneBody();
            if (State.view === 'garage') GarageCustoms.refresh();
            if (State.view === 'graffiti') GraffitiWall.refresh();
            if (State.view === 'briefing') openBriefing(State.distIdx, State.briefFromMission);
            if (State.view === 'missions') loadMission();
            if (State.view === 'bugs') loadBug();
            if (State.view === 'bank') ShadowBank.refresh();
            updateAllUI();
          };
          bindClick('btn-lang-en', () => switchLang('en'));
          bindClick('btn-lang-ru', () => switchLang('ru'));

          bindClick('lesson-hud-toggle', () => {
            document.body.classList.toggle('lesson-hud-open');
            updateAllUI();
          });
          bindClick('btn-hud-home', () => { AudioEngine.click(); showView('menu'); });
          bindClick('btn-hud-city', () => { AudioEngine.click(); OpenCityGame.open(); });
          bindClick('btn-hero-city', () => { AudioEngine.click(); OpenCityGame.open(); });
          bindClick('btn-strip-city', () => { AudioEngine.click(); OpenCityGame.open(); });
          bindClick('btn-strip-graffiti', () => { AudioEngine.click(); GraffitiWall.open(); });
          bindClick('btn-strip-garage', () => { AudioEngine.click(); GarageCustoms.open(); });
          bindClick('menu-car-box', () => { document.getElementById('menu-details-modal').classList.add('hidden'); AudioEngine.click(); GarageCustoms.open(); });
          const menuDetailsModal = document.getElementById('menu-details-modal');
          const closeMenuDetails = () => { menuDetailsModal.classList.add('hidden'); document.getElementById('btn-menu-details').focus(); };
          bindClick('btn-menu-details', () => { menuDetailsModal.classList.remove('hidden'); document.getElementById('btn-menu-details-close').focus(); });
          bindClick('btn-menu-details-close', closeMenuDetails);
          menuDetailsModal.addEventListener('click', event => { if (event.target === menuDetailsModal) closeMenuDetails(); });

          bindClick('btn-mode-missions', () => {
            AudioEngine.click();
            let idx = [0,1,2,3,4,5,13,6,11,12,14,15,16,17,18,7,8,9,10].find(i => isDistUnlocked(i) && !isDistCompleted(i));
            if (idx === undefined) idx = -1;
            if (idx < 0) idx = 0;
            openBriefing(idx, false);
          });
          bindClick('btn-memory-open', () => { AudioEngine.click(); MemoryGame.start(); });
          bindClick('btn-memory-restart', () => { AudioEngine.click(); MemoryGame.start(); });
          bindClick('btn-memory-home', () => { AudioEngine.click(); showView('menu'); });
          bindClick('btn-mode-bugs', () => { AudioEngine.click(); startBugs(); });
          bindClick('btn-mode-chase', () => { AudioEngine.click(); startChase(); });

          bindClick('btn-brief-map', () => { AudioEngine.click(); showView('menu'); });
          bindClick('btn-css-intro', () => {
            const en = State.lang === 'en';
            document.getElementById('css-intro-title').textContent = en ? 'What is CSS?' : 'Что такое CSS?';
            document.getElementById('css-intro-content').innerHTML = en
              ? '<p><strong>CSS</strong> means Cascading Style Sheets. HTML creates the content; CSS dresses it up with colors, sizes and borders.</p><p>A style rule has a selector such as <code>h2</code>, then curly braces <code>{ }</code>. Inside, a property and value are separated by <code>:</code>, and declarations by <code>;</code>.</p><p>In this lesson CSS goes inside the HTML <code>&lt;style&gt;</code> tag. A rule can style all headings matching its selector. CSS can also live in a separate .css file.</p>'
              : '<p><strong>CSS</strong> (Cascading Style Sheets) — каскадные таблицы стилей. HTML создаёт содержимое страницы, а CSS помогает оформить его: выбрать цвета, размеры и рамки.</p><p>У CSS-правила есть селектор, например <code>h2</code>: он выбирает заголовки. Затем идут фигурные скобки <code>{ }</code>. Внутри двоеточие <code>:</code> отделяет свойство от значения, а точка с запятой <code>;</code> разделяет правила.</p><p>В этом уроке CSS находится внутри HTML-тега <code>&lt;style&gt;</code>. Одно правило может оформить все подходящие заголовки. CSS также можно хранить в отдельном файле .css.</p>';
            document.getElementById('btn-css-intro-close').textContent = en ? 'Got it!' : 'Понятно!';
            document.getElementById('css-intro-modal').classList.remove('hidden');
            document.getElementById('btn-css-intro-close').focus();
          });
          bindClick('btn-css-intro-close', () => {
            document.getElementById('css-intro-modal').classList.add('hidden');
            document.getElementById('btn-css-intro').focus();
          });
          bindClick('btn-brief-city', () => { AudioEngine.click(); OpenCityGame.open(State.distIdx); });
          bindClick('btn-brief-start', () => {
            AudioEngine.click();
            if (State.briefFromMission) showView('missions');
            else startDistrictMissions(State.distIdx);
          });

          bindClick('btn-mis-brief', () => { AudioEngine.click(); openBriefing(State.distIdx, true); });
          bindClick('btn-mis-city', () => { AudioEngine.click(); OpenCityGame.open(State.distIdx); });
          bindClick('btn-mis-check', checkMission);
          bindClick('btn-mis-hint', useHint);
          bindClick('btn-mis-mode', () => {
            if (State.misSolved) return;
            State.misWriteMode = !State.misWriteMode;
            document.getElementById('mis-feedback').className = 'hidden';
            renderMissionEditor();
          });

          bindClick('btn-mis-ad-hint', () => {
            if (State.misSolved) return;
            AudioEngine.click();
            PortalAdSDK.showRewarded((ok) => {
              if (ok && !State.misSolved) applyNextTileHint(true);
              else if (!ok) {
                const fb = document.getElementById('mis-feedback');
                fb.className = 'feedback-box fb-info';
                fb.textContent = State.lang === 'en' ? 'An ad is not available right now. Please try again later.' : 'Реклама сейчас недоступна. Попробуй позже.';
              }
            });
          });

          bindClick('btn-mis-undo', () => {
            if (State.misSolved || State.misPlaced.length === 0) return;
            AudioEngine.click();
            const last = State.misPlaced.pop();
            const orig = State.misPool.find(x => x.id === last.id);
            if (orig) orig.used = false;
            renderTiles(null, null);
          });
          bindClick('btn-mis-clear', () => {
            if (State.misSolved) return;
            AudioEngine.click();
            State.misPlaced = [];
            State.misPool.forEach(x => { x.used = false; });
            document.getElementById('mis-feedback').className = 'hidden';
            renderTiles(null, null);
          });

          const wheelModal = document.getElementById('wheel-modal');
          const toggleWheel = () => {
            AudioEngine.click();
            updateRadioUI();
            wheelModal.classList.toggle('hidden');
          };
          bindClick('btn-radio-wheel', toggleWheel);
          bindClick('btn-graf-radio', toggleWheel);
          bindClick('btn-wheel-play', () => AudioEngine.togglePlay());
          bindClick('hud-radio-click', toggleWheel);
          bindClick('btn-wheel-close', () => wheelModal.classList.add('hidden'));
          bindClick('btn-wheel-next', () => AudioEngine.nextTrack());
          bindClick('btn-radio-prev', () => AudioEngine.prevStation());
          bindClick('btn-radio-toggle', () => AudioEngine.togglePlay());
          bindClick('btn-radio-next', () => AudioEngine.nextStation());
          bindClick('btn-radio-dj', () => AudioEngine.toggleDj());
          bindClick('btn-quick-radio', () => {
            const info = AudioEngine.getState();
            if (info.playing && !info.st.off) toggleWheel();
            else AudioEngine.selectStation(0, true);
          });
          bindClick('btn-hud-sfx', () => {
            const on = AudioEngine.toggleSfx();
            document.getElementById('btn-hud-sfx').textContent = on ? '🔊 SFX' : '🔇 SFX';
          });

          const phoneModal = document.getElementById('phone-modal');
          const openPhone = (tab) => {
            AudioEngine.click();
            if (tab) State.phoneTab = tab;
            renderPhoneTabs();
            renderPhoneBody();
            phoneModal.classList.remove('hidden');
          };
          bindClick('btn-hud-phone', () => openPhone('cheatsheet'));
          bindClick('pill-trophies', () => { menuDetailsModal.classList.add('hidden'); openPhone('trophies'); });
          bindClick('btn-phone-close', () => phoneModal.classList.add('hidden'));

          document.addEventListener('keydown', (e) => {
            if (PortalAdSDK.isAdActive()) return;
            const tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'SELECT') return;
            if (e.key === 'Escape') {
              if (!menuDetailsModal.classList.contains('hidden')) closeMenuDetails();
              phoneModal.classList.add('hidden');
              wheelModal.classList.add('hidden');
              return;
            }
            if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
              toggleWheel();
            }
          });

          
          bindClick('btn-export', () => {
            saveState();
            const raw = SafeStore.get(SAVE_KEY);
            if (!raw) {
              document.getElementById('reset-msg').textContent = State.lang === 'en' ? 'Could not export progress.' : 'Не удалось выгрузить прогресс.';
              return;
            }
            const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'neon-code-city-save.json';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          });
          const saveFile = document.getElementById('save-file');
          bindClick('btn-import', () => saveFile.click());
          saveFile.addEventListener('change', async () => {
            const file = saveFile.files[0];
            if (!file) return;
            const msg = document.getElementById('reset-msg');
            try {
              if (file.size > 5000000) throw new Error('File too large');
              const raw = await file.text();
              const data = JSON.parse(raw);
              if (!data || typeof data !== 'object' || Array.isArray(data) ||
                  !Array.isArray(data.completedMissions) || !Array.isArray(data.completedBugs) ||
                  typeof data.cash !== 'number' || !Number.isFinite(data.cash) || data.cash < 0 ||
                  (data.garage != null && (typeof data.garage !== 'object' || Array.isArray(data.garage) ||
                    (data.garage.owned != null && !Array.isArray(data.garage.owned)))) ||
                  (data.graffiti != null && (typeof data.graffiti !== 'object' || Array.isArray(data.graffiti))) ||
                  (data.unlockedAchievements != null && !Array.isArray(data.unlockedAchievements)) ||
                  (data.graffitiRewarded != null && !Array.isArray(data.graffitiRewarded)) ||
                  (data.graffitiColorsOwned != null && !Array.isArray(data.graffitiColorsOwned)) ||
                  (data.graffitiStencilsOwned != null && !Array.isArray(data.graffitiStencilsOwned))) {
                throw new Error('Invalid save');
              }
              if (!confirm(State.lang === 'en' ? 'Replace current progress with this save?' : 'Заменить текущий прогресс данными из файла?')) return;
              window.localStorage.setItem(SAVE_KEY, raw);
              window.location.reload();
            } catch (error) {
              msg.textContent = State.lang === 'en' ? 'Could not import this save.' : 'Не удалось загрузить это сохранение.';
            } finally {
              saveFile.value = '';
            }
          });
          let resetTimer = null;
          bindClick('btn-reset', () => {
            const btn = document.getElementById('btn-reset');
            const msg = document.getElementById('reset-msg');
            AudioEngine.click();
            if (!State.resetArmed) {
              State.resetArmed = true;
              btn.classList.remove('btn-dark');
              btn.classList.add('btn-danger');
              btn.textContent = tr('resetSure');
              resetTimer = setTimeout(() => {
                State.resetArmed = false;
                btn.classList.remove('btn-danger');
                btn.classList.add('btn-dark');
                btn.textContent = tr('resetBtn');
              }, 4000);
            } else {
              clearTimeout(resetTimer);
              State.resetArmed = false;
              State.cash = 0;
              State.completedMissions = [];
              State.manualCompletedMissions = [];
              State.legacyUnlockedThrough = 0;
              State.completedBugs = [];
              State.chaseBest = 0;
              State.unlockedAchievements = [];
              State.visitedCityMarker = false;
              State.garage = defaultGarage();
              State.graffiti = {};
              State.graffitiRewarded = [];
              State.graffitiColorsOwned = [];
              State.graffitiStencilsOwned = [];
              State.bankCompleted = false;
              saveState();
              renderPhoneTabs();
              renderPhoneBody();
              updateAllUI();
              btn.classList.remove('btn-danger');
              btn.classList.add('btn-dark');
              btn.textContent = tr('resetBtn');
              msg.textContent = tr('resetDone');
              setTimeout(() => { msg.textContent = ''; }, 3000);
            }
          });
          initTour();
        } catch (err) {
          console.error('Init error:', err);
          renderDistrictCards();
        }
      }

      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
      else init();
