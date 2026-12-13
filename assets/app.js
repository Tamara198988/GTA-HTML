(function () {
      'use strict';

      /* ==================== 1. SAFE HELPERS ==================== */
      const bindClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };

      const SafeStore = (() => {
        const mem = {};
        return {
          get(k) {
            if (Object.prototype.hasOwnProperty.call(mem, k)) return mem[k];
            try { return window.localStorage.getItem(k); }
            catch (e) { return null; }
          },
          set(k, v) {
            mem[k] = String(v);
            try { window.localStorage.setItem(k, String(v)); } catch (e) {
              if (!document.getElementById('storage-warning')) {
                const warning = document.createElement('div');
                warning.id = 'storage-warning';
                warning.setAttribute('role', 'alert');
                warning.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:99999;padding:12px;background:#7a1626;color:white;text-align:center;font:16px sans-serif';
                warning.textContent = 'Progress could not be saved. / Не удалось сохранить прогресс.';
                document.body.appendChild(warning);
              }
            }
          }
        };
      })();

      function shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }


      /* ==================== 2. PORTAL AD SDK BRIDGE (CrazyGames / GamePix / Poki + QA Fallback) ==================== */
      const PortalAdSDK = (() => {
        let adRunning = false;
        // Public ad-unit IDs from the site owner's Yandex Advertising Network account.
        // Leave blank until approved Rewarded units exist for each platform.
        const yandexRewarded = { desktop: '', touch: '' };
        let yandexLoading = null;

        function loadYandex() {
          if (window.Ya && window.Ya.Context && window.Ya.Context.AdvManager) return Promise.resolve(window.Ya.Context.AdvManager);
          if (yandexLoading) return yandexLoading;
          yandexLoading = new Promise((resolve, reject) => {
            window.yaContextCb = window.yaContextCb || [];
            const existingScript = document.querySelector('script[src="https://yandex.ru/ads/system/context.js"]');
            const script = existingScript || document.createElement('script');
            let settled = false;
            const finishLoad = (error) => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              if (error) { if (!existingScript) script.remove(); reject(error); }
              else resolve(window.Ya.Context.AdvManager);
            };
            const timer = setTimeout(() => finishLoad(new Error('Ad loader timed out')), 12000);
            window.yaContextCb.push(() => {
              if (window.Ya && window.Ya.Context && window.Ya.Context.AdvManager) finishLoad(null);
              else finishLoad(new Error('Ad manager unavailable'));
            });
            script.addEventListener('error', () => finishLoad(new Error('Ad loader unavailable')), { once: true });
            if (!existingScript) {
              script.async = true;
              script.src = 'https://yandex.ru/ads/system/context.js';
              document.head.appendChild(script);
            }
          }).catch(error => { yandexLoading = null; throw error; });
          return yandexLoading;
        }

        function hasRewardedProvider() {
          return !!((window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) ||
            (window.GamePix && typeof window.GamePix.rewardAd === 'function') ||
            yandexRewarded.desktop || yandexRewarded.touch);
        }

        function notifyGameplayStart() {
          try {
            if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
              window.CrazyGames.SDK.game.gameplayStart();
            }
            if (window.PokiSDK && typeof window.PokiSDK.gameplayStart === 'function') {
              window.PokiSDK.gameplayStart();
            }
          } catch (e) {}
        }

        function notifyGameplayStop() {
          try {
            if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
              window.CrazyGames.SDK.game.gameplayStop();
            }
            if (window.PokiSDK && typeof window.PokiSDK.gameplayStop === 'function') {
              window.PokiSDK.gameplayStop();
            }
          } catch (e) {}
        }

        function runSimulatedAd(type, onFinished) {
          const ov = document.getElementById('ad-sim-overlay');
          const fill = document.getElementById('ad-sim-fill');
          const secEl = document.getElementById('ad-sim-sec');
          const badge = document.getElementById('ad-sim-badge');
          const title = document.getElementById('ad-sim-title');
          const sub = document.getElementById('ad-sim-sub');
          const isEn = State.lang === 'en';

          if (!ov) {
            if (onFinished) onFinished(true);
            return;
          }

          badge.textContent = type === 'rewarded'
            ? (isEn ? '🎬 REWARDED AD (PORTAL SDK)' : '🎬 РЕКЛАМА ЗА НАГРАДУ (SDK)')
            : (isEn ? '📺 CHAPTER BREAK (MIDGAME AD)' : '📺 ПАУЗА МЕЖДУ ГЛАВАМИ (MIDGAME AD)');
          title.textContent = type === 'rewarded'
            ? (isEn ? 'Unlocking Your Bonus...' : 'Открываем ваш бонус...')
            : (isEn ? 'Loading Next Chapter...' : 'Загружаем следующую главу...');
          sub.textContent = isEn
            ? 'Game audio is muted during ad playback and will resume automatically.'
            : 'Звук игры поставлен на паузу на время показа и вернётся автоматически.';

          fill.style.width = '0%';
          secEl.textContent = '3s';
          ov.classList.remove('hidden');

          let elapsed = 0;
          const totalMs = 3000;
          const stepMs = 100;
          const iv = setInterval(() => {
            elapsed += stepMs;
            const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
            fill.style.width = pct + '%';
            secEl.textContent = Math.max(0, Math.ceil((totalMs - elapsed) / 1000)) + 's';
            if (elapsed >= totalMs) {
              clearInterval(iv);
              ov.classList.add('hidden');
              if (onFinished) onFinished(true);
            }
          }, stepMs);
        }

        function requestAd(type, onRewardOrDone) {
          if (typeof AUTHOR_MODE !== 'undefined' && AUTHOR_MODE) { if (onRewardOrDone) onRewardOrDone(false); return; }
          if (adRunning) return;
          adRunning = true;
          notifyGameplayStop();
          AudioEngine.pauseForSystem();

          let finished = false;
          let renderTimeout = null;
          const finish = (success) => {
            if (finished) return;
            finished = true;
            if (renderTimeout) clearTimeout(renderTimeout);
            adRunning = false;
            AudioEngine.resumeFromSystem();
            notifyGameplayStart();
            if (onRewardOrDone) onRewardOrDone(!!success);
          };

          try {
            if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
              window.CrazyGames.SDK.ad.requestAd(type, {
                adStarted: () => {},
                adFinished: () => finish(true),
                adError: () => finish(false)
              });
              return;
            }
            if (window.GamePix && (type === 'rewarded' ? typeof window.GamePix.rewardAd === 'function' : typeof window.GamePix.interstitialAd === 'function')) {
              const call = type === 'rewarded' ? window.GamePix.rewardAd() : window.GamePix.interstitialAd();
              if (call && typeof call.then === 'function') {
                call.then(result => finish(type !== 'rewarded' || result === true || !!(result && result.success === true))).catch(() => finish(false));
                return;
              }
            }
          } catch (e) {}

          if (type === 'rewarded' && (yandexRewarded.desktop || yandexRewarded.touch)) {
            loadYandex().then(manager => {
              const platform = manager.getPlatform();
              const blockId = yandexRewarded[platform];
              if (!blockId) { finish(false); return; }
              renderTimeout = setTimeout(() => finish(false), 20000);
              manager.render({
                blockId, type: 'rewarded', platform,
                onRewarded: rewarded => finish(rewarded === true),
                onError: error => { if (!error || error.type === 'error') finish(false); },
                onRender: () => { clearTimeout(renderTimeout); renderTimeout = null; }
              });
            }).catch(() => finish(false));
            return;
          }
          finish(false);
        }

        return {
          isAdActive: () => adRunning,
          hasRewardedProvider,
          showRewarded: (cb) => requestAd('rewarded', cb),
          showMidgame: (cb) => requestAd('midgame', cb),
          gameplayStart: notifyGameplayStart,
          gameplayStop: notifyGameplayStop
        };
      })();


      /* ==================== 3. BILINGUAL DICTIONARY (EN DEFAULT / RU) ==================== */
      const I18N = {
        en: {
          radioBtn: '📻 RADIO',
          djOn: '🎙️ DJ: ON',
          djOff: '🎙️ DJ: OFF',
          radioOff: 'RADIO OFF',
          radioOffSub: 'Press ▶ or pick a station',
          quickRadioStart: '📻 TURN ON 106.5 PALM NEON FM',
          quickRadioOn: '🔊 ON AIR: ',
          hudCity: '🏎️ City',
          hudHome: '🏠 Home',
          heroTitle: 'NEON CODE CITY: <span>HTML &amp; CSS ARCADE</span>',
          lblRank: 'Rank:',
          lblDist: 'Districts:',
          lblAch: 'Trophies:',
          lblChase: 'Chase Best:',
          heroCityBtn: '🏎️ DRIVE IN 2D CITY',
          stripTitle: '🏎️ CRUISE TWO ISLANDS AND UNLOCK HTML & CSS CHAPTERS!',
          stripSub: 'Drive your tuned car through the streets, enter mission markers, spray graffiti walls, and open bridges to Neon-City CSS!',
          btnCity: '🏎️ Drive in City',
          btnGraffiti: 'Graffiti Wall',
          btnGarage: '🔧 HTML Customs Garage',
          m1Pill: '19 DISTRICTS • 86 MISSIONS',
          m1Title: '🗺️ HTML & CSS Chapters',
          m1Desc: 'Build real code from tiles step by step: 7 HTML districts + 4 CSS districts (colors, box model, Flexbox & animations)!',
          m1Btn: '▶ Continue Missions',
          m2Pill: '10 TASKS • HTML + CSS',
          m2Title: '💻 Bug Hack',
          m2Desc: 'Spot and fix broken tags, lists, table cells, src/href attributes, padding, and display: flex.',
          m2Prog: 'Solved:',
          m2Btn: '▶ Bug Hack',
          m3Pill: '60 SEC • 3 🛡️ • x4',
          m3Title: '🚓 Bug Chase',
          m3Desc: 'High-speed HTML & CSS quiz! Outrun the Bug Patrol, keep your streak alive, and boost combo up to x4!',
          m3Rec: 'Record:',
          m3Btn: '▶ Bug Chase',
          mapHeading: '🗺️ 19 Districts Map — NEON CODE CITY (Progressive)',
          wheelPill: 'Radio Wheel: R',
          ch1Title: '🏝️ HTML ISLAND — CHAPTER 1: STRUCTURE, TAGS & CASCADE',
          ch1Pill: '32 missions',
          ch2Title: '🌉 NEON-CITY CSS — CHAPTER 3: STYLES, FLEXBOX & ANIMATIONS (LEVELS 8–11)',
          ch2Pill: '12 missions • Unlocks after Chapter 2',
          resetBtn: '🗑️ Reset Progress',
          resetSure: '⚠️ Are you sure? Click again',
          resetDone: 'Progress cleared — ready for a fresh start!',
          captured: '✅ Captured',
          locked: '🔒 Locked',
          passPrev: '🔒 Complete Level ',
          replay: '🔄 Replay District',
          takeMissions: '▶ Start Missions',
          wallArtTag: '🎨 Your wall graffiti',
          ranks: [
            'HTML & CSS Legend 👑',
            'Neon-City CSS Star 🌟',
            'HTML Island Master 🚀',
            'Street Architect 🔥',
            'Junior Designer 🎨',
            'City Rookie 🌴'
          ],
          cityTopPill: '🏎️ OPEN 2D CITY • TOP-DOWN VIEW',
          cityKeysPill: 'WASD / Arrows • H — Horn • Enter — Enter Marker',
          padBrake: 'BRAKE',
          padGas: 'GAS ▲',
          cityLeg1: '🟡/🟢 <b>District Markers</b> (HTML & CSS) • 🟣 <b>Graffiti Walls</b> • 🔵 <b>HTML Customs Garage</b>',
          cityLeg2: '🌉 Two eastbound bridges lead to <b>Neon-City CSS</b> (Levels 8–11)',
          gateClosed: '🚧 Complete every Chapter 1 mission in writing mode to open the bridge.',
          enterMissionBtn: '🚀 ENTER MISSION (ENTER)',
          enterGraffitiBtn: '🎨 SPRAY WALL (ENTER)',
          enterGarageBtn: '🔧 ENTER GARAGE (ENTER)',
          briefDecoderCap: '🔍 CODE DECODER — WHERE THESE ENGLISH KEYWORDS COME FROM:',
          briefMapBtn: '🗺️ Districts Map',
          briefCityBtn: '🏎️ To 2D City',
          briefStartBtn: 'GOT IT, LET’S ROLL! 🚀',
          briefBackMission: '↩ Back to Mission',
          misBriefBtn: '📋 Briefing',
          misCityBtn: '🏎️ 2D City',
          bbTarget: '📺 BILLBOARD GOAL',
          bbSample: 'TARGET',
          bbLive: '📡 NEON BILLBOARD',
          dzCap: 'Your code (click a tile to remove it):',
          dzEmpty: '// Click code tiles below to assemble your solution...',
          poolCap: 'Pick code tiles in the right order:',
          btnCheck: '✅ Check Code',
          btnAdHint: '🎬 Watch Ad: Next Tile Hint',
          btnHint: '💡 Hint (-$50)',
          btnUndo: '⌫ Undo Last',
          btnClear: '🧹 Clear',
          winTitle: 'STAGE CLEARED!',
          winSub: 'Awesome coding in «{name}»!',
          winIsland: 'HTML Island cleared! The bridge is open. Visit the optional Code Post on the bridge to learn about GitHub, or keep driving.',
          winNextDist: 'District «{name}» cleared! Unlocked Level {lvl}: «{next}»!',
          winAll: 'Congratulations! All 19 districts are complete! You are an HTML & CSS Legend 👑!',
          nextMisBtn: '▶ Next Mission ({n}/{total})',
          nextLvlBtn: '🚀 Level {lvl}: {next}',
          backCityBtn: '🏎️ Back to 2D City',
          goGrafBtn: '🎨 Graffiti Wall',
          goMapBtn: '🗺️ Districts Map',
          errTitle: 'OOPS, BUG IN CODE!',
          errSub: 'CHECK TILE ORDER',
          errEmpty: 'Workspace is empty — pick tiles below.',
          errPos: 'Check tile #{pos} («{u}») and its position.',
          fixBtn: '🔄 Fix Code',
          noCashHint: '❌ You need $50 for a hint! Earn cash in missions or watch a short ad.',
          hintWrong: '💡 Hint: tile #{pos} («{tile}») is misplaced — click it to remove!',
          hintNext: '💡 Hint: the next needed tile is glowing green below!',
          adHintPlaced: '🎬 Rewarded Ad complete! Next code tile has been highlighted/placed for you!',
          adCashAwarded: '🎬 Rewarded Ad complete! +$500 Cash added to your garage balance!',
          bugTermCap: 'Corrupted city system code:',
          bugOptsCap: 'Pick the right patch to fix it:',
          bugFixed: '✅ BUG PATCHED! +$',
          bugRule: '💡 Rule: ',
          bugNext: 'Next Bug →',
          bugFinish: 'Finish 🏆',
          bugAllSub: 'All 10 HTML and CSS bugs have been patched!',
          bugWrong: '🚨 Wrong patch! Try another option.',
          chTime: 'Timer',
          chShields: 'Shields',
          chMult: 'Multiplier',
          chScore: 'Chase Cash',
          chPrompt: 'Pick the matching HTML tag or CSS property:',
          chEndTitle: 'CHASE OVER!',
          chEndSub: 'Correct answers: {ok}. Best record: ${best}.',
          chAgain: '🔄 Race Again',
          garTitle: '🔧 «HTML CUSTOMS» GARAGE',
          garCash: 'Your cash:',
          garAdCashBtn: '🎬 Watch Ad: +$500 Cash',
          garStageCap: 'Your sports car (drives in 2D City with this exact tuning!):',
          garRev: '🔥 REV ENGINE!',
          garDrive: '🏎️ Drive in City',
          garNoCash: '❌ Not enough cash! You need ${price}.',
          garEquipped: '✅ Equipped: ',
          garBought: '🔥 Purchased & equipped: ',
          grafTitle: 'GRAFFITI WALL • SPRAY CAN',
          grafDist: 'District wall:',
          toolSpray: '💨 Spray Can',
          toolMarker: '🖊️ Marker',
          toolStencil: '🔖 Stencil',
          grafSize: 'Size:',
          grafPalCap: 'Your colors:',
          grafStCap: 'Your stencils:',
          grafClear: '🧹 Clear Wall',
          grafSave: '📸 Save to District Card (+$250)',
          grafSavedNew: '🎨 Graffiti saved on «{name}» card! Bonus: +$250!',
          grafSavedUpd: '🎨 Artwork for «{name}» updated!',
          phoneTitle: '📱 iCode Phone — Cheat Sheet & Trophies',
          tabCheatsheet: '📖 Cheat Sheet',
          tabTrophies: '🏆 Trophies',
          achBadge: '🏆 ACHIEVEMENT UNLOCKED!',
          achHint: 'Click anywhere to continue',
          achOpen: '✅ Unlocked',
          achLocked: '🔒 Locked'
        },
        ru: {
          radioBtn: '📻 РАДИО',
          djOn: '🎙️ DJ: ВКЛ',
          djOff: '🎙️ DJ: ВЫКЛ',
          radioOff: 'РАДИО ВЫКЛ',
          radioOffSub: 'Нажми ▶ или выбери волну',
          quickRadioStart: '📻 ВКЛЮЧИТЬ 106.5 PALM NEON FM',
          quickRadioOn: '🔊 В ЭФИРЕ: ',
          hudCity: '🏎️ Город',
          hudHome: '🏠 Главная',
          heroTitle: 'NEON CODE CITY: <span>HTML &amp; CSS ARCADE</span>',
          lblRank: 'Ранг:',
          lblDist: 'Районы:',
          lblAch: 'Трофеи:',
          lblChase: 'Рекорд Погони:',
          heroCityBtn: '🏎️ ВЫЕХАТЬ В ГОРОД (2D КАРТА)',
          stripTitle: '🏎️ КАТАЙСЯ ПО ДВУМ ОСТРОВАМ И ОТКРЫВАЙ ГЛАВЫ HTML И CSS!',
          stripSub: 'Управляй своей прокачанной тачкой по улицам города, заезжай в маркеры миссий, рисуй граффити и открывай мосты в Неон-Сити CSS!',
          btnCity: '🏎️ Выехать в город',
          btnGraffiti: 'Стена граффити',
          btnGarage: '🔧 Гараж HTML Customs',
          m1Pill: '19 РАЙОНОВ • 86 МИССИЙ',
          m1Title: '🗺️ Главы HTML & CSS',
          m1Desc: 'Собирай код из плиток по нарастающей: 7 районов HTML + 4 района CSS (цвета, рамки, Flexbox и анимации)!',
          m1Btn: '▶ Продолжить миссии',
          m2Pill: '10 ЗАДАНИЙ • HTML + CSS',
          m2Title: '💻 Взлом багов',
          m2Desc: 'Находи и чини сломанные теги, списки, ячейки таблиц, src/href, отступы padding и display: flex.',
          m2Prog: 'Пройдено:',
          m2Btn: '▶ Взлом багов',
          m3Pill: '60 СЕК • 3 🛡️ • x4',
          m3Title: '🚓 Погоня от багов',
          m3Desc: 'Блиц-квиз на скорость по HTML и CSS! Отрывайся от Баг-Патруля, держи серию и разгоняй комбо до x4!',
          m3Rec: 'Рекорд:',
          m3Btn: '▶ Погоня от багов',
          mapHeading: '🗺️ Карта 19 районов NEON CODE CITY',
          wheelPill: 'Колесо Радио: R',
          ch1Title: '🏝️ ОСТРОВ HTML — ГЛАВА 1: ТЕГИ, СТРУКТУРА И КАСКАД',
          ch1Pill: '32 миссии',
          ch2Title: '🌉 НЕОН-СИТИ CSS — ГЛАВА 3: СТИЛИ, FLEXBOX И АНИМАЦИИ (УРОВНИ 8–11)',
          ch2Pill: '12 миссий • Открывается после главы 2',
          resetBtn: '🗑️ Сбросить прогресс',
          resetSure: '⚠️ Точно сбросить? Нажми ещё раз',
          resetDone: 'Прогресс сброшен — можно начинать заново!',
          captured: '✅ Захвачен',
          locked: '🔒 Закрыт',
          passPrev: '🔒 Пройди уровень ',
          replay: '🔄 Переиграть район',
          takeMissions: '▶ Взять миссии',
          wallArtTag: '🎨 Твой рисунок на стене',
          ranks: [
            'Легенда HTML & CSS 👑',
            'Звезда Неон-Сити CSS 🌟',
            'Мастер Острова HTML 🚀',
            'Архитектор улиц 🔥',
            'Юный дизайнер 🎨',
            'Новичок в городе 🌴'
          ],
          cityTopPill: '🏎️ ОТКРЫТЫЙ 2D-ГОРОД • ВИД СВЕРХУ',
          cityKeysPill: 'WASD / Стрелки • H — Гудок • Enter — Войти в маркер',
          padBrake: 'СТОП',
          padGas: 'ГАЗ ▲',
          cityLeg1: '🟡/🟢 <b>Маркеры районов</b> (HTML и CSS) • 🟣 <b>Стены граффити</b> • 🔵 <b>Гараж HTML Customs</b>',
          cityLeg2: '🌉 Два моста на восток ведут в <b>Неон-Сити CSS</b> (Уровни 8–11)',
          gateClosed: '🚧 Мост откроется, когда все задания главы 1 будут выполнены ручным вводом.',
          enterMissionBtn: '🚀 ВОЙТИ В МИССИЮ (ENTER)',
          enterGraffitiBtn: '🎨 РИСОВАТЬ (ENTER)',
          enterGarageBtn: '🔧 В ГАРАЖ (ENTER)',
          briefDecoderCap: '🔍 РАСШИФРОВКА КОДА — ОТ КАКИХ АНГЛИЙСКИХ СЛОВ ПРОИЗОШЛИ ЭТИ КОМАНДЫ:',
          briefMapBtn: '🗺️ На карту',
          briefCityBtn: '🏎️ В 2D-город',
          briefStartBtn: 'ВСЁ ПОНЯТНО, ВПЕРЁД! 🚀',
          briefBackMission: '↩ Вернуться к миссии',
          misBriefBtn: '📋 Брифинг',
          misCityBtn: '🏎️ 2D-город',
          bbTarget: '📺 ЦЕЛЬ НА БИЛБОРДЕ',
          bbSample: 'ОБРАЗЕЦ',
          bbLive: '📡 НЕОНОВЫЙ БИЛБОРД',
          dzCap: 'Твой код (нажми на плитку, чтобы убрать):',
          dzEmpty: '// Нажимай на плитки снизу, чтобы собрать код...',
          poolCap: 'Выбери плитки кода по порядку:',
          btnCheck: '✅ Проверить код',
          btnAdHint: '🎬 Реклама: Подсказка плитки',
          btnHint: '💡 Подсказка (-$50)',
          btnUndo: '⌫ Убрать последнюю',
          btnClear: '🧹 Очистить',
          winTitle: 'РАЙОН ПРОЙДЕН!',
          winSub: 'Отличная работа в районе «{name}»!',
          winIsland: 'Остров HTML пройден! Мост открыт. Загляни на необязательную код-почту на мосту, чтобы узнать о GitHub, или продолжай путь.',
          winNextDist: 'Район «{name}» пройден! Открыт Уровень {lvl}: «{next}»!',
          winAll: 'Поздравляем! Все 19 районов пройдены! Ты — Легенда HTML & CSS 👑!',
          nextMisBtn: '▶ Следующая миссия ({n}/{total})',
          nextLvlBtn: '🚀 Уровень {lvl}: {next}',
          backCityBtn: '🏎️ Вернуться в 2D-город',
          goGrafBtn: '🎨 Стена граффити',
          goMapBtn: '🗺️ На карту районов',
          errTitle: 'ОЙ, БАГ В КОДЕ!',
          errSub: 'ПРОВЕРЬ ПОРЯДОК ПЛИТОК',
          errEmpty: 'Поле кода пустое — выбери плитки снизу.',
          errPos: 'Проверь плитку #{pos} («{u}») и её положение.',
          fixBtn: '🔄 Поправить код',
          noCashHint: '❌ Нужно $50 для подсказки! Заработай кэш в миссиях или посмотри короткую рекламу.',
          hintWrong: '💡 Подсказка: плитка #{pos} («{tile}») лишняя или не на месте — кликни по ней!',
          hintNext: '💡 Подсказка: нужная плитка подсвечена зелёным внизу!',
          adHintPlaced: '🎬 Реклама просмотрена! Следующая нужная плитка установлена/подсвечена!',
          adCashAwarded: '🎬 Реклама просмотрена! На счёт начислено +$500!',
          bugTermCap: 'Повреждённый код городской системы:',
          bugOptsCap: 'Выбери верный патч для починки:',
          bugFixed: '✅ БАГ ПОЧИНЕН! +$',
          bugRule: '💡 Правило: ',
          bugNext: 'Следующий баг →',
          bugFinish: 'Финиш 🏆',
          bugAllSub: 'Все 10 багов по HTML и CSS успешно исправлены!',
          bugWrong: '🚨 Неверный патч! Попробуй другой вариант.',
          chTime: 'Таймер',
          chShields: 'Щиты',
          chMult: 'Множитель',
          chScore: 'Кэш погони',
          chPrompt: 'Выбери верный HTML-тег или CSS-свойство:',
          chEndTitle: 'ЗАЕЗД ОКОНЧЕН!',
          chEndSub: 'Верных ответов: {ok}. Лучший рекорд: ${best}.',
          chAgain: '🔄 Сыграть ещё раз',
          garTitle: '🔧 ГАРАЖ «HTML CUSTOMS»',
          garCash: 'Твой кэш:',
          garAdCashBtn: '🎬 Реклама: +$500 Кэша',
          garStageCap: 'Твой спорткар (поедет по 2D-городу в этом тюнинге!):',
          garRev: '🔥 ГАЗАНУТЬ!',
          garDrive: '🏎️ Выехать в город',
          garNoCash: '❌ Не хватает кэша! Нужно ${price}.',
          garEquipped: '✅ Установлено: ',
          garBought: '🔥 Куплено и установлено: ',
          grafTitle: 'СТЕНА ГРАФФИТИ • БАЛЛОНЧИК',
          grafDist: 'Район стены:',
          toolSpray: '💨 Баллончик',
          toolMarker: '🖊️ Маркер',
          toolStencil: '🔖 Трафарет',
          grafSize: 'Размер:',
          grafPalCap: 'Твои цвета:',
          grafStCap: 'Твои трафареты:',
          grafClear: '🧹 Очистить стену',
          grafSave: '📸 Сохранить на карту района (+$250)',
          grafSavedNew: '🎨 Граффити сохранено на карточке «{name}»! Награда: +$250!',
          grafSavedUpd: '🎨 Рисунок для района «{name}» обновлён!',
          phoneTitle: '📱 iCode Phone — Шпаргалка и Трофеи',
          tabCheatsheet: '📖 Шпаргалка',
          tabTrophies: '🏆 Трофеи',
          achBadge: '🏆 ДОСТИЖЕНИЕ ПОЛУЧЕНО!',
          achHint: 'Нажми в любое место, чтобы продолжить',
          achOpen: '✅ Открыто',
          achLocked: '🔒 Закрыто'
        }
      };

      function tr(key, vars) {
        const lang = State.lang === 'ru' ? 'ru' : 'en';
        let str = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
        if (vars && typeof str === 'string') {
          Object.keys(vars).forEach(k => {
            str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
          });
        }
        return str;
      }


      /* ==================== 4. 11 DISTRICTS DATA (33 MISSIONS) ==================== */
      const DISTRICTS = [
        {
          id: 0, level: 1, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Palm Beach', nameRu: 'Пальмовый Пляж',
          topicEn: 'Headings, paragraphs, links and images',
          topicRu: 'Заголовки, абзацы, ссылки и картинки',
          tags: '<h1>–<h3>, <p>, <a>, <img>',
          loreEn: 'Welcome to NEON CODE CITY! Websites are built with tags. Visit Code Burger near the Palm Beach starting point to learn how tags fit together.',
          loreRu: 'Добро пожаловать в NEON CODE CITY! Сайты строятся из тегов. Заезжай в бургерную «Код-Бургер» рядом со стартом на Пальмовом пляже: там узнаешь, как устроены теги.',
          cards: [
            { tag: '< >', origEn: 'Meet the tags 🍔', origRu: 'Знакомство с тегами 🍔', whyEn: 'A tag is an HTML instruction. The angle brackets <code>&lt;</code> and <code>&gt;</code> surround its name, like a bun around a filling. For example, <code>&lt;p&gt;</code> starts a paragraph.', whyRu: 'Тег — это команда HTML. Угловые скобки <code>&lt;</code> и <code>&gt;</code> окружают его название, как булочка начинку. Например, <code>&lt;p&gt;</code> начинает абзац.', ex: '<span>🍞 &lt; p &gt;</span>' },
            { tag: '<p> … </p>', origEn: 'Two matching buns', origRu: 'Две булочки бургера', whyEn: 'The opening tag starts an element; the closing tag has the same name and a slash <code>/</code> before it. The text is the filling between the buns. Some tags, such as <code>&lt;img&gt;</code> and <code>&lt;br&gt;</code>, are single tags and have no closing tag.', whyRu: 'Открывающий тег начинает элемент, а закрывающий повторяет его имя со слешем <code>/</code> перед ним. Текст между ними — начинка. Некоторые теги, например <code>&lt;img&gt;</code> и <code>&lt;br&gt;</code>, одиночные: закрывающий тег им не нужен.', ex: '<span>🍞 текст 🍞</span>' },
            { tag: '<h1>–<h3>', origEn: 'from Heading', origRu: 'Heading — заголовок', whyEn: '<strong>Heading</strong> sets a title. 1 is largest main heading, 3 is a smaller subheading.', whyRu: '<strong>Heading</strong> означает «шапка, заголовок». Цифра задаёт уровень: 1 — самый крупный, 3 — поменьше.', ex: '<h1>NEON CITY</h1>' },
            { tag: '<p>', origEn: 'from Paragraph', origRu: 'Paragraph — абзац', whyEn: 'First letter of <strong>Paragraph</strong>. Adds automatic spacing above and below text.', whyRu: 'Первая буква слова <strong>Paragraph</strong> (абзац). Браузер сам добавляет аккуратные отступы вокруг абзаца.', ex: '<p>Welcome!</p>' },
            { tag: '<a href="...">', origEn: 'Anchor + Hypertext Reference', origRu: 'Anchor — ссылка, href — адрес', whyEn: '<strong>a</strong> makes a link. <strong>href</strong> means hypertext reference: the address. <strong>=</strong> assigns the address in quotes. The link text goes before <code>&lt;/a&gt;</code>.', whyRu: '<strong>a</strong> создаёт ссылку. <strong>href</strong> (hypertext reference — адрес ссылки) указывает, куда она ведёт. Знак <strong>=</strong> присваивает адрес в кавычках. Текст ссылки пишем перед <code>&lt;/a&gt;</code>.', ex: '<span>🔗 Гараж</span>' },
            { tag: '<img src="..." alt="...">', origEn: 'Image + Source', origRu: 'Image — картинка, src — источник', whyEn: '<strong>img</strong> inserts an image; <strong>src</strong> (source) is its address. <strong>=</strong> assigns a quoted value. img has no closing tag.', whyRu: '<strong>img</strong> вставляет картинку, <strong>src</strong> (source — источник) хранит адрес файла. Знак <strong>=</strong> присваивает значение в кавычках. Закрывающий тег для img не нужен.', ex: '<span>🖼️ car.png</span>' },
            { tag: 'alt="..."', origEn: 'Alternative text', origRu: 'Alt — альтернативный текст', whyEn: '<strong>alt</strong> is an image attribute containing a short text alternative. Screen readers can read it aloud, and browsers may show it when the image cannot load. Write alt, an equals sign and a description in quotes. For a purely decorative image, use empty quotes.', whyRu: '<strong>alt</strong> — атрибут картинки с коротким текстовым описанием. Программа чтения с экрана может его озвучить, а браузер — показать, если картинка не загрузилась. После слова alt ставят знак равенства и описание в кавычках. Для чисто декоративной картинки используют пустые кавычки.', ex: '<span>alt="Красный мяч"</span>' }
          ],
          missions: [
            {
              id: '1.1', reward: 100,
              titleEn: 'Mission 1.1: Main Beach Billboard', titleRu: 'Миссия 1.1: Главный билборд пляжа',
              descEn: 'Build a main heading <h1>NEON CITY</h1> followed by paragraph <p>Welcome!</p>.',
              descRu: 'Собери главный заголовок <h1>NEON CITY</h1> и абзац <p>Добро пожаловать!</p>.',
              solEn: ['<h1>', 'NEON CITY', '</h1>', '<p>', 'Welcome!', '</p>'],
              solRu: ['<h1>', 'NEON CITY', '</h1>', '<p>', 'Добро пожаловать!', '</p>'],
              dist: ['<h3>', '</li>']
            },
            {
              id: '1.2', reward: 110,
              titleEn: 'Mission 1.2: H2 and H3 Headings', titleRu: 'Миссия 1.2: Заголовки H2 и H3',
              descEn: 'Create heading <h2>Palm Beach</h2> and subheading <h3>Night Drive</h3>.',
              descRu: 'Создай заголовок <h2>Пальмовый Пляж</h2> и подзаголовок <h3>Ночной заезд</h3>.',
              solEn: ['<h2>', 'Palm Beach', '</h2>', '<h3>', 'Night Drive', '</h3>'],
              solRu: ['<h2>', 'Пальмовый Пляж', '</h2>', '<h3>', 'Ночной заезд', '</h3>'],
              dist: ['<h1>', '</p>']
            },
            {
              id: '1.link', reward: 120,
              titleEn: 'Mission 1.3: Write a link', titleRu: 'Миссия 1.3: Напиши ссылку',
              descEn: 'Write a link with the text “Garage” and the destination #. Use the lesson if you need to remember how a link is structured.',
              descRu: 'Напиши ссылку с текстом «Гараж» и адресом #. Если забыл строение ссылки, загляни в брифинг.',
              solEn: ['<a ', 'href=', '"#"', '>', 'Garage', '</a>'], solRu: ['<a ', 'href=', '"#"', '>', 'Гараж', '</a>'], dist: ['src=', '</p>']
            },
            {
              id: '1.image', reward: 130,
              titleEn: 'Mission 1.4: Write an image tag', titleRu: 'Миссия 1.4: Напиши тег картинки',
              descEn: 'Write an image tag for the file car.png with the alternative text “Car”.',
              descRu: 'Напиши тег картинки для файла car.png. Добавь описание «Машина».',
              solEn: ['<img ', 'src=', '"car.png"', ' alt=', '"Car"', '>'], solRu: ['<img ', 'src=', '"car.png"', ' alt=', '"Машина"', '>'], dist: ['href=', '</img>']
            }
          ]
        },
        {
          id: 1, level: 2, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Neon Boulevard', nameRu: 'Неоновый Бульвар',
          topicEn: 'Bulleted/numbered lists and clickable links',
          topicRu: 'Маркированные и нумерованные списки и кликабельные ссылки',
          tags: '<ul>, <ol>, <li>, <a href="#">',
          loreEn: 'Cruising onto Neon Boulevard, partner! City menus, racer checklists, and garage links are built with lists and anchor tags.',
          loreRu: 'Выходим на Неоновый Бульвар, напарник! Меню кафе, чек-листы гонщиков и ссылки в гараж строятся из списков и ссылок.',
          cards: [
            { tag: '<ul> & <ol>', origEn: 'Unordered List & Ordered List', origRu: 'Unordered (маркеры) & Ordered (цифры)', whyEn: '<strong>ul</strong> creates bullet points; <strong>ol</strong> creates numbered steps 1, 2, 3.', whyRu: '<strong>ul</strong> создаёт список с точками, а <strong>ol</strong> — нумерованный список по порядку.', ex: '<ul><li>Turbo</li><li>Neon</li></ul>' },
            { tag: '<li>', origEn: 'from List Item', origRu: 'List Item — пункт списка', whyEn: 'Every item inside <code>&lt;ul&gt;</code> or <code>&lt;ol&gt;</code> is wrapped in <code>&lt;li&gt;</code>.', whyRu: 'Каждый отдельный пункт внутри списка заворачивается в тег <code>&lt;li&gt;</code>.', ex: '<li>Nitro Boost</li>' },
            { tag: '<a href="#">', origEn: 'Anchor + Hypertext Reference', origRu: 'Anchor + Hypertext Reference', whyEn: '<strong>Anchor</strong> creates a link, and <strong>href</strong> sets the target address.', whyRu: '<strong>Anchor</strong> («якорь») создаёт ссылку, а <strong>href</strong> указывает адрес перехода.', ex: '<a href="#">Garage</a>' }
          ],
          missions: [
            {
              id: '2.1', reward: 120,
              titleEn: 'Mission 2.1: Tuning Bullet List <ul>', titleRu: 'Миссия 2.1: Список тюнинга <ul>',
              descEn: 'Build an unordered list <ul> with two items: <li>Neon</li> and <li>Turbo</li>.',
              descRu: 'Собери маркированный список <ul> с двумя пунктами: <li>Неон</li> и <li>Турбо</li>.',
              solEn: ['<ul>', '<li>', 'Neon', '</li>', '<li>', 'Turbo', '</li>', '</ul>'],
              solRu: ['<ul>', '<li>', 'Неон', '</li>', '<li>', 'Турбо', '</li>', '</ul>'],
              dist: ['<ol>', '<b>']
            },
            {
              id: '2.2', reward: 130,
              titleEn: 'Mission 2.2: Top-2 Racers <ol>', titleRu: 'Миссия 2.2: Топ-2 гонщиков <ol>',
              descEn: 'Build a numbered list <ol> with <li>Alex</li> and <li>Mia</li>.',
              descRu: 'Создай нумерованный список <ol> с пунктами <li>Алекс</li> и <li>Мия</li>.',
              solEn: ['<ol>', '<li>', 'Alex', '</li>', '<li>', 'Mia', '</li>', '</ol>'],
              solRu: ['<ol>', '<li>', 'Алекс', '</li>', '<li>', 'Мия', '</li>', '</ol>'],
              dist: ['</ul>', '<p>']
            },
            {
              id: '2.3', reward: 140,
              titleEn: 'Mission 2.3: Garage Link', titleRu: 'Миссия 2.3: Ссылка в гараж',
              descEn: 'Build <p>Click the link:</p> and <a href="#">Open Garage</a>.',
              descRu: 'Собери абзац <p>Жми на ссылку:</p> и ссылку <a href="#">Открыть гараж</a>.',
              solEn: ['<p>', 'Click the link:', '</p>', '<a href="#">', 'Open Garage', '</a>'],
              solRu: ['<p>', 'Жми на ссылку:', '</p>', '<a href="#">', 'Открыть гараж', '</a>'],
              dist: ['<li>', '<b>']
            }
          ]
        },
        {
          id: 2, level: 3, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Bayside Port', nameRu: 'Порт Бэйсайд',
          topicEn: 'Line breaks, emphasis and image size',
          topicRu: 'Перенос строки, выделение текста и размеры картинок',
          tags: '<br>, <b>, <i>, width, height',
          loreEn: 'Welcome to Bayside Port! Learn to move text to a new line and give important words a bold or italic style.',
          loreRu: 'Добро пожаловать в Порт Бэйсайд! Научись переносить текст на новую строку и выделять важные слова жирным шрифтом или курсивом.',
          cards: [
            { tag: '<br>', origEn: 'Line break', origRu: 'Break — перенос', whyEn: '<strong>br</strong> moves the next text to a new line. It is a single tag, so it needs no closing tag.', whyRu: '<strong>br</strong> переносит следующий текст на новую строку. Это одиночный тег: закрывать его не нужно.', ex: '<p>One<br>Two</p>' },
            { tag: '<b>', origEn: 'Bold', origRu: 'Bold — жирный', whyEn: 'Put the important word between the opening and closing <strong>b</strong> tags to make it bold.', whyRu: 'Помести важное слово между открывающим и закрывающим тегами <strong>b</strong>, чтобы сделать его жирным.', ex: '<p><b>Turbo</b></p>' },
            { tag: '<i>', origEn: 'Italic', origRu: 'Italic — курсив', whyEn: 'Put text between the opening and closing <strong>i</strong> tags to make it italic.', whyRu: 'Помести текст между открывающим и закрывающим тегами <strong>i</strong>, чтобы написать его курсивом.', ex: '<p><i>Neon</i></p>' },
            { tag: 'width', origEn: 'Width', origRu: 'Ширина', whyEn: 'CSS width sets how wide an image is. For example, 80px means 80 CSS pixels. A percentage is relative to the containing block.', whyRu: 'CSS-свойство width задаёт ширину картинки. Например, 80px — это 80 CSS-пикселей. Процент задаёт ширину относительно содержащего блока.', ex: '<span>↔ width: 80px;</span>' },
            { tag: 'height', origEn: 'Height', origRu: 'Высота', whyEn: 'CSS height sets image height. Use px for CSS pixels. Set height to auto to preserve proportions when the width changes; forcing both sizes can stretch an image.', whyRu: 'CSS-свойство height задаёт высоту картинки. В px измеряют CSS-пиксели. Если указать height: auto, пропорции сохранятся при изменении ширины; два заданных размера могут растянуть картинку.', ex: '<span>↕ height: 50px;</span>' },
            { tag: 'style="…"', origEn: 'Size syntax', origRu: 'Как записать размеры', whyEn: 'Inside the image tag, put CSS in the style attribute. A colon separates property and value; a semicolon separates rules. HTML width and height attributes also exist and use numbers in pixels without px.', whyRu: 'Внутри тега картинки можно записать CSS в атрибуте style. Двоеточие отделяет свойство от значения, точка с запятой разделяет правила. Есть и HTML-атрибуты width и height: в них число пикселей пишут без px.', ex: '<span>width: 80px; height: auto;</span>' },
            { tag: 'alt="..."', origEn: 'Alternative text', origRu: 'Alt — описание картинки', whyEn: '<strong>alt</strong> is a short text alternative inside the image tag. Screen readers can read it, and it may appear if the image cannot load. Write the attribute name, an equals sign and a description in quotes.', whyRu: '<strong>alt</strong> — краткое текстовое описание внутри тега картинки. Его может озвучить программа чтения с экрана или показать браузер, если картинка не загрузилась. Запиши имя атрибута, знак равенства и описание в кавычках.', ex: '<span>alt="Красный мяч"</span>' }
          ],
          missions: [
            {
              id: '3.break', reward: 140,
              titleEn: 'Mission 3.1: Two lines', titleRu: 'Миссия 3.1: Две строки',
              descEn: 'Create a paragraph with “First line”, then put “Second line” on a new line.',
              descRu: 'Создай абзац: сначала «Первая строка», а под ней на новой строке — «Вторая строка».',
              solEn: ['<p>', 'First line', '<br>', 'Second line', '</p>'],
              solRu: ['<p>', 'Первая строка', '<br>', 'Вторая строка', '</p>'],
              dist: ['</br>', '<b>']
            },
            {
              id: '3.bold', reward: 150,
              titleEn: 'Mission 3.2: Bold discount', titleRu: 'Миссия 3.2: Жирная скидка',
              descEn: 'Create a paragraph with “Discount ” and make “50%” bold.',
              descRu: 'Создай абзац со словом «Скидка» и выдели «50%» жирным шрифтом.',
              solEn: ['<p>', 'Discount ', '<b>', '50%', '</b>', '</p>'],
              solRu: ['<p>', 'Скидка ', '<b>', '50%', '</b>', '</p>'],
              dist: ['<i>', '</h3>']
            },
            {
              id: '3.emphasis', reward: 160,
              titleEn: 'Mission 3.3: Bold and italic', titleRu: 'Миссия 3.3: Жирный текст и курсив',
              descEn: 'Create a paragraph: make “Turbo” bold and “neon” italic, with “ and ” between them.',
              descRu: 'Создай абзац: слово «Турбо» сделай жирным, слово «неон» — курсивом, а между ними напиши « и ».',
              solEn: ['<p>', '<b>', 'Turbo', '</b>', ' and ', '<i>', 'neon', '</i>', '</p>'],
              solRu: ['<p>', '<b>', 'Турбо', '</b>', ' и ', '<i>', 'неон', '</i>', '</p>'],
              dist: ['<br>', '</h2>']
            },
            {
              id: '3.image.width', reward: 170,
              titleEn: 'Mission 3.4: Image width', titleRu: 'Миссия 3.4: Ширина картинки',
              descEn: 'Add car.png with alternative text “Car”. Set its width to 80 CSS pixels and keep its height automatic.',
              descRu: 'Добавь car.png с описанием «Машина». Задай ширину 80 CSS-пикселей и автоматическую высоту.',
              solEn: ['<img ', 'src="car.png" ', 'alt="Car" ', 'style="width: 80px; height: auto;"', '>'],
              solRu: ['<img ', 'src="car.png" ', 'alt="Машина" ', 'style="width: 80px; height: auto;"', '>'],
              dist: ['style="height: 80px;"', '</img>']
            },
            {
              id: '3.image.size', reward: 180,
              titleEn: 'Mission 3.5: Image width and height', titleRu: 'Миссия 3.5: Ширина и высота',
              descEn: 'Add car.png with alternative text “Car”. Set its width to 100 CSS pixels and height to 60 CSS pixels.',
              descRu: 'Добавь car.png с описанием «Машина». Задай ширину 100 CSS-пикселей и высоту 60 CSS-пикселей.',
              solEn: ['<img ', 'src="car.png" ', 'alt="Car" ', 'style="width: 100px; height: 60px;"', '>'],
              solRu: ['<img ', 'src="car.png" ', 'alt="Машина" ', 'style="width: 100px; height: 60px;"', '>'],
              dist: ['style="width: 60px; height: 100px;"', '</img>']
            }
          ]
        },
        {
          id: 3, level: 4, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Downtown Neon', nameRu: 'Центр Неон-Сити',
          topicEn: 'Tables: rows, header cells & data cells',
          topicRu: 'Таблицы: строки, ячейки-заголовки и ячейки данных',
          tags: '<table>, <tr>, <th>, <td>',
          loreEn: 'Welcome to Downtown Neon, friends! Price lists and leaderboards use four core table tags.',
          loreRu: 'Добро пожаловать в Центр Неон-Сити, друзья! Прайс-листы и таблицы рекордов строятся из четырёх главных тегов.',
          cards: [
            { tag: '<table> & <tr>', origEn: 'Table & Table Row', origRu: 'Table (таблица) & Table Row (строка)', whyEn: '<strong>table</strong> creates the outer grid; <strong>tr</strong> defines one horizontal row.', whyRu: '<strong>table</strong> создаёт внешнюю сетку, а <strong>tr</strong> (Table Row) — один горизонтальный ряд.', ex: '<table><tr>...</tr></table>' },
            { tag: '<th>', origEn: 'from Table Header', origRu: 'Table Header — заголовок столбца', whyEn: 'Makes column titles bold and centered automatically.', whyRu: 'Делает заголовок столбца жирным и выравнивает по центру.', ex: '<tr><th>Part</th><th>Price</th></tr>' },
            { tag: '<td>', origEn: 'from Table Data', origRu: 'Table Data — ячейка данных', whyEn: 'Initials of <strong>T</strong>able <strong>D</strong>ata — a standard cell inside a row.', whyRu: 'Первые буквы <strong>T</strong>able <strong>D</strong>ata — обычная ячейка с данными.', ex: '<td>500$</td>' }
          ],
          missions: [
            {
              id: '4.1', reward: 160,
              titleEn: 'Mission 4.1: Table Header Row <th>', titleRu: 'Миссия 4.1: Шапка таблицы <th>',
              descEn: 'Create <table> with row <tr> and header cells <th>Part</th> and <th>Price</th>.',
              descRu: 'Создай <table> со строкой <tr> и заголовками <th>Деталь</th> и <th>Цена</th>.',
              solEn: ['<table>', '<tr>', '<th>', 'Part', '</th>', '<th>', 'Price', '</th>', '</tr>', '</table>'],
              solRu: ['<table>', '<tr>', '<th>', 'Деталь', '</th>', '<th>', 'Цена', '</th>', '</tr>', '</table>'],
              dist: ['<p>']
            },
            {
              id: '4.2', reward: 175,
              titleEn: 'Mission 4.2: 2×2 Tuning Price List', titleRu: 'Миссия 4.2: Прайс-лист тюнинга 2×2',
              descEn: 'Build a 2-row table: (Rims | 200$) and (Neon | 300$).',
              descRu: 'Собери таблицу из 2 строк: (Диски | 200$) и (Неон | 300$).',
              solEn: ['<table>', '<tr>', '<td>Rims</td>', '<td>200$</td>', '</tr>', '<tr>', '<td>Neon</td>', '<td>300$</td>', '</tr>', '</table>'],
              solRu: ['<table>', '<tr>', '<td>Диски</td>', '<td>200$</td>', '</tr>', '<tr>', '<td>Неон</td>', '<td>300$</td>', '</tr>', '</table>'],
              dist: ['<td>Empty</td>']
            },
            {
              id: '4.3', reward: 190,
              titleEn: 'Mission 4.3: Leaderboard with <th> & <td>', titleRu: 'Миссия 4.3: Таблица рекордов с <th> и <td>',
              descEn: 'Build 3 rows: header (Player | Score), then (Alex | 900) and (Mia | 950).',
              descRu: 'Собери 3 строки: шапка (Игрок | Очки), затем (Алекс | 900) и (Мия | 950).',
              solEn: ['<table>', '<tr>', '<th>Player</th>', '<th>Score</th>', '</tr>', '<tr>', '<td>Alex</td>', '<td>900</td>', '</tr>', '<tr>', '<td>Mia</td>', '<td>950</td>', '</tr>', '</table>'],
              solRu: ['<table>', '<tr>', '<th>Игрок</th>', '<th>Очки</th>', '</tr>', '<tr>', '<td>Алекс</td>', '<td>900</td>', '</tr>', '<tr>', '<td>Мия</td>', '<td>950</td>', '</tr>', '</table>'],
              dist: ['<td>0</td>']
            }
          ]
        },
        {
          id: 4, level: 5, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Business District', nameRu: 'Деловой Квартал',
          topicEn: 'Inline style attribute: color, background-color & border',
          topicRu: 'Атрибут style: цвет текста, цвет фона и рамка',
          tags: 'style="color; background-color; border"',
          loreEn: 'Everything shines in the Business District, junior designer! Add inline styles directly inside HTML tags via style="...".',
          loreRu: 'В Деловом Квартале всё сияет, юный дизайнер! Подключаем оформление прямо внутри HTML-тега через атрибут style="...".',
          cards: [
            { tag: 'background-color', origEn: 'Background + Color', origRu: 'Background (фон) + Color', whyEn: 'Fills the backdrop behind text or a container.', whyEn: 'Fills the backdrop behind text or a container.', whyRu: 'Заливает цветом фон за текстом или блоком.', ex: 'background-color: #1a1a2e;' },
            { tag: 'color', origEn: 'from Color', origRu: 'Color — цвет текста', whyEn: 'Sets the color of the text letters.', whyRu: 'Меняет цвет самих букв текста.', ex: 'color: yellow;' },
            { tag: 'border', origEn: 'from Border', origRu: 'Border — рамка', whyEn: 'Draws an outline around an element: thickness, line style, and color.', whyRu: 'Рисует рамку вокруг элемента: толщину, стиль линии и цвет.', ex: 'border: 2px solid cyan;' }
          ],
          missions: [
            {
              id: '5.1', reward: 185,
              titleEn: 'Mission 5.1: Neon Background & Color', titleRu: 'Миссия 5.1: Неоновый фон и цвет текста',
              descEn: 'Style <h2> with background-color: #1a1a2e; and color: yellow;.',
              descRu: 'Оформи заголовок <h2> с background-color: #1a1a2e; и color: yellow;.',
              solEn: ['<h2 ', 'style="background-color: #1a1a2e; color: yellow;"', '>', 'BUSINESS HQ', '</h2>'],
              solRu: ['<h2 ', 'style="background-color: #1a1a2e; color: yellow;"', '>', 'BUSINESS HQ', '</h2>'],
              dist: ['style="color: #1a1a2e;"']
            },
            {
              id: '5.2', reward: 200,
              titleEn: 'Mission 5.2: Cyber Border Frame', titleRu: 'Миссия 5.2: Кибер-рамка border',
              descEn: 'Add style="border: 2px solid cyan;" to paragraph "VIP Zone".',
              descRu: 'Добавь рамку style="border: 2px solid cyan;" к абзацу «VIP-зона».',
              solEn: ['<p ', 'style="border: 2px solid cyan;"', '>', 'VIP Zone', '</p>'],
              solRu: ['<p ', 'style="border: 2px solid cyan;"', '>', 'VIP-зона', '</p>'],
              dist: ['style="color: cyan;"']
            },
            {
              id: '5.3', reward: 225,
              titleEn: 'Mission 5.3: Triple Style Combo', titleRu: 'Миссия 5.3: Тройное комбо стилей',
              descEn: 'Style <p> with background-color: black, color: #4cd137, and border: 2px solid #ff2a85.',
              descRu: 'Сделай вывеску <p> сразу с background-color: black, color: #4cd137 и border: 2px solid #ff2a85.',
              solEn: ['<p ', 'style="background-color: black; color: #4cd137; border: 2px solid #ff2a85;"', '>', 'NEON CLUB', '</p>'],
              solRu: ['<p ', 'style="background-color: black; color: #4cd137; border: 2px solid #ff2a85;"', '>', 'NEON CLUB', '</p>'],
              dist: ['style="border: 1px solid black;"']
            }
          ]
        },
        {
          id: 5, level: 6, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Vine-Star Studio', nameRu: 'Студия Вайн-Стар',
          topicEn: 'Containers div & span + class attribute',
          topicRu: 'Контейнеры div и span + атрибут class',
          tags: '<div>, <span>, class="..."',
          loreEn: 'Welcome to Vine-Star Studio! Real web designers group elements into <div> cards and label them with class="..." names.',
          loreRu: 'Добро пожаловать в Студию Вайн-Стар! Настоящие веб-дизайнеры собирают блоки в контейнеры <div> и дают им имена через class="...".',
          cards: [
            { tag: '<div>', origEn: 'from Division', origRu: 'Division — раздел, блок', whyEn: 'A block container grouping headings, text, and images into one card.', whyRu: 'Большой блок-контейнер, объединяющий заголовок, текст и картинку в единую карточку.', ex: '<div class="card">...</div>' },
            { tag: '<span>', origEn: 'from Span', origRu: 'Span — отрезок текста', whyEn: 'Wraps a word inline inside a sentence without breaking the line.', whyRu: 'Аккуратно выделяет отдельное слово внутри строки без переноса на новую.', ex: '<h3>Rank: <span>PRO</span></h3>' },
            { tag: 'class="..."', origEn: 'from Class label', origRu: 'Class — имя стиля группы', whyEn: 'Gives an element a reusable role name like <code>class="vip-card"</code>.', whyRu: 'Присваивает элементу понятное имя роли, например <code>class="vip-card"</code>.', ex: '<div class="vip-card">...</div>' }
          ],
          missions: [
            {
              id: '6.1', reward: 215,
              titleEn: 'Mission 6.1: Card Container with class', titleRu: 'Миссия 6.1: Контейнер с атрибутом class',
              descEn: 'Wrap <h2>Studio Pass</h2> and <p>Stage 6</p> inside <div class="card">...</div>.',
              descRu: 'Оберни <h2>Пропуск в студию</h2> и <p>Этап 6</p> внутрь <div class="card">...</div>.',
              solEn: ['<div class="card">', '<h2>Studio Pass</h2>', '<p>Stage 6</p>', '</div>'],
              solRu: ['<div class="card">', '<h2>Пропуск в студию</h2>', '<p>Этап 6</p>', '</div>'],
              dist: ['<table>']
            },
            {
              id: '6.2', reward: 235,
              titleEn: 'Mission 6.2: Inline Highlight with <span>', titleRu: 'Миссия 6.2: Выделение слова тегом <span>',
              descEn: 'Inside <h3>, highlight <span style="color: #ffd166;">SUPERSTAR</span>.',
              descRu: 'Внутри заголовка <h3> выдели слово <span style="color: #ffd166;">СУПЕРЗВЕЗДА</span>.',
              solEn: ['<h3>', 'Status: ', '<span style="color: #ffd166;">', 'SUPERSTAR', '</span>', '</h3>'],
              solRu: ['<h3>', 'Статус: ', '<span style="color: #ffd166;">', 'СУПЕРЗВЕЗДА', '</span>', '</h3>'],
              dist: ['<div>']
            },
            {
              id: '6.3', reward: 255,
              titleEn: 'Mission 6.3: Styled Studio Card', titleRu: 'Миссия 6.3: Дизайнерская карточка студии',
              descEn: 'Build <div class="hero-box" style="background-color: #1a1a2e; border: 2px solid #00f0ff;"> with heading and car.png.',
              descRu: 'Собери <div class="hero-box" style="background-color: #1a1a2e; border: 2px solid #00f0ff;"> с заголовком и car.png.',
              solEn: [
                '<div class="hero-box" style="background-color: #1a1a2e; border: 2px solid #00f0ff;">',
                '<h2>My Garage</h2>',
                '<img src="car.png" alt="Sports Car">',
                '</div>'
              ],
              solRu: [
                '<div class="hero-box" style="background-color: #1a1a2e; border: 2px solid #00f0ff;">',
                '<h2>Мой гараж</h2>',
                '<img src="car.png" alt="Спорткар">',
                '</div>'
              ],
              dist: ['</table>']
            }
          ]
        },
        {
          id: 6, level: 7, chapter: 'html',
          islandEn: 'HTML Island', islandRu: 'Остров HTML',
          nameEn: 'Star Island', nameRu: 'Остров Звёзд',
          topicEn: 'HTML Island Finale: Complete Mini-Page Assembly',
          topicRu: 'Финал Острова HTML: сборка полноценной мини-страницы',
          tags: '<div> + <h2> + <ul> + <table> + <img>',
          loreEn: 'Final district of HTML Island, future legend! Combine containers, lists, tables, and images. Beat this level to lower the bridges to Neon-City CSS!',
          loreRu: 'Финальный район Острова HTML, будущая легенда! Объединяем контейнеры, списки, таблицы и картинки. Пройди этот уровень, чтобы открыть мосты в Неон-Сити CSS!',
          cards: [
            { tag: 'Full Mini-Site', origEn: 'Combining all HTML blocks', origRu: 'Объединяем все блоки HTML', whyEn: 'A real web page combines a wrapper <code>&lt;div&gt;</code>, headings, lists or tables, and images.', whyRu: 'Настоящая веб-страница объединяет контейнер <code>&lt;div&gt;</code>, заголовки, списки или таблицы и картинки.', ex: '<div><h2>Title</h2><ul><li>Item</li></ul></div>' },
            { tag: '<td></td>', origEn: 'Empty Table Spacer', origRu: 'Пустая ячейка-отступ', whyEn: 'An empty <code>&lt;td&gt;&lt;/td&gt;</code> keeps grid columns aligned cleanly.', whyRu: 'Пустая пара <code>&lt;td&gt;&lt;/td&gt;</code> сохраняет ровную сетку столбцов.', ex: '<tr><td></td><td><img src="crown.png" alt="Crown"></td></tr>' }
          ],
          missions: [
            {
              id: '7.1', reward: 250,
              titleEn: 'Mission 7.1: Mini-Profile with List', titleRu: 'Миссия 7.1: Мини-профиль со списком',
              descEn: 'Build a dark <div> card with <h2>Racer Profile</h2> and <ul> list of <li>Speed</li> and <li>Style</li>.',
              descRu: 'Собери тёмную карточку <div> с <h2>Профиль гонщика</h2> и списком <ul> из <li>Скорость</li> и <li>Стиль</li>.',
              solEn: [
                '<div style="background-color: #141a34; border: 2px solid #00f0ff;">',
                '<h2>Racer Profile</h2>',
                '<ul><li>Speed</li><li>Style</li></ul>',
                '</div>'
              ],
              solRu: [
                '<div style="background-color: #141a34; border: 2px solid #00f0ff;">',
                '<h2>Профиль гонщика</h2>',
                '<ul><li>Скорость</li><li>Стиль</li></ul>',
                '</div>'
              ],
              dist: ['<ol>']
            },
            {
              id: '7.2', reward: 280,
              titleEn: 'Mission 7.2: Trophy Grid with Blank Cell', titleRu: 'Миссия 7.2: Сетка трофеев с пустой ячейкой',
              descEn: 'Create <table> with empty <td></td> and <td><img src="crown.png" alt="Crown"></td>.',
              descRu: 'Создай таблицу <table> с пустой ячейкой <td></td> и <td><img src="crown.png" alt="Корона"></td>.',
              solEn: ['<table>', '<tr>', '<td></td>', '<td>', '<img src="crown.png" alt="Crown">', '</td>', '</tr>', '</table>'],
              solRu: ['<table>', '<tr>', '<td></td>', '<td>', '<img src="crown.png" alt="Корона">', '</td>', '</tr>', '</table>'],
              dist: ['<td>Empty</td>']
            },
            {
              id: '7.3', reward: 360,
              titleEn: 'Mission 7.3: Star Island Grand Card', titleRu: 'Миссия 7.3: Гранд-карточка Острова Звёзд',
              descEn: 'Assemble the HTML Island finale card with styled container, LEGEND span, and crown.png!',
              descRu: 'Собери финальную карточку Острова HTML со стилизованным блоком, словом ЛЕГЕНДА и короной crown.png!',
              solEn: [
                '<div style="background-color: #120d24; border: 2px solid #ff2a85; color: white;">',
                '<h3>Star: ',
                '<span style="color: #ffd166;">LEGEND</span>',
                '</h3>',
                '<img src="crown.png" alt="Crown">',
                '</div>'
              ],
              solRu: [
                '<div style="background-color: #120d24; border: 2px solid #ff2a85; color: white;">',
                '<h3>Звезда: ',
                '<span style="color: #ffd166;">ЛЕГЕНДА</span>',
                '</h3>',
                '<img src="crown.png" alt="Корона">',
                '</div>'
              ],
              dist: ['<td></td>']
            }
          ]
        },
        /* ==================== CHAPTER 2: NEON-CITY CSS (LEVELS 8–11) ==================== */
        {
          id: 7, level: 8, chapter: 'css',
          islandEn: 'Neon-City CSS', islandRu: 'Неон-Сити CSS',
          nameEn: 'Palette District', nameRu: 'Район Палитры',
          topicEn: 'CSS Basics: <style>, color, background-color, font-size & font-family',
          topicRu: 'CSS База: тег <style>, цвета, font-size и font-family',
          tags: '<style>, font-size, font-family',
          loreEn: 'Bridges are down — welcome to Neon-City CSS, code master! Inside <style> we define design rules for elements across the page.',
          loreRu: 'Мосты открыты — добро пожаловать в Неон-Сити CSS, мастер кода! Внутри тега <style> мы задаём общие правила красоты для элементов на странице.',
          cards: [
            { tag: '<style>', origEn: 'from Style sheet', origRu: 'Style sheet — таблица стилей', whyEn: 'Target a tag name (like <code>h2</code>) and list its visual rules inside curly braces <code>{ ... }</code>.', whyRu: 'Указываем имя тега (например, <code>h2</code>) и в скобках <code>{ ... }</code> пишем его оформление.', ex: '<style>h2 { color: #00f0ff; }</style>' },
            { tag: 'font-size', origEn: 'Font + Size', origRu: 'Font (шрифт) + Size (размер)', whyEn: 'Sets letter height in pixels (<code>px</code>).', whyRu: 'Задаёт высоту букв в пикселях (<code>px</code>).', ex: 'font-size: 28px;' },
            { tag: 'font-family', origEn: 'Font + Family', origRu: 'Font (шрифт) + Family (семейство)', whyEn: 'Chooses the typeface style, such as coder <code>monospace</code>.', whyRu: 'Выбирает стиль шрифта: например, компьютерный <code>monospace</code>.', ex: 'font-family: monospace;' }
          ],
          missions: [
            {
              id: '8.1', reward: 250,
              titleEn: 'Mission 8.1: CSS Rule for Heading', titleRu: 'Миссия 8.1: Правило стиля для заголовка',
              descEn: 'Use <style> to set h2 color: #00f0ff; and font-size: 28px;, then add <h2>NEON CSS</h2>.',
              descRu: 'Задай через <style> для h2 цвет #00f0ff и font-size: 28px;, а ниже добавь <h2>NEON CSS</h2>.',
              solEn: ['<style>', 'h2 { color: #00f0ff; font-size: 28px; }', '</style>', '<h2>NEON CSS</h2>'],
              solRu: ['<style>', 'h2 { color: #00f0ff; font-size: 28px; }', '</style>', '<h2>NEON CSS</h2>'],
              dist: ['font-size: 10px;']
            },
            {
              id: '8.2', reward: 270,
              titleEn: 'Mission 8.2: Coder Monospace Font', titleRu: 'Миссия 8.2: Компьютерный шрифт monospace',
              descEn: 'Style <p> with background #141a34, yellow text, and font-family: monospace;.',
              descRu: 'Сделай <p> с фоном #141a34, жёлтым текстом и шрифтом font-family: monospace;.',
              solEn: ['<p ', 'style="background-color: #141a34; color: #ffd166; font-family: monospace;"', '>', 'SYSTEM ONLINE', '</p>'],
              solRu: ['<p ', 'style="background-color: #141a34; color: #ffd166; font-family: monospace;"', '>', 'SYSTEM ONLINE', '</p>'],
              dist: ['style="font-size: 12px;"']
            },
            {
              id: '8.3', reward: 290,
              titleEn: 'Mission 8.3: Palette Sign via <style>', titleRu: 'Миссия 8.3: Вывеска Палитры в <style>',
              descEn: 'Style p in <style> (bg #1f1135, color #ff2a85, size 20px) and add <p>PALETTE DISTRICT</p>.',
              descRu: 'Оформи p через <style> (фон #1f1135, цвет #ff2a85, размер 20px) и выведи <p>PALETTE DISTRICT</p>.',
              solEn: ['<style>', 'p { background-color: #1f1135; color: #ff2a85; font-size: 20px; }', '</style>', '<p>PALETTE DISTRICT</p>'],
              solRu: ['<style>', 'p { background-color: #1f1135; color: #ff2a85; font-size: 20px; }', '</style>', '<p>PALETTE DISTRICT</p>'],
              dist: ['<div>']
            }
          ]
        },
        {
          id: 8, level: 9, chapter: 'css',
          islandEn: 'Neon-City CSS', islandRu: 'Неон-Сити CSS',
          nameEn: 'Box Model District', nameRu: 'Район Рамок',
          topicEn: 'CSS Box Model: padding, margin, border & border-radius',
          topicRu: 'CSS Box Model: padding, margin, border и border-radius',
          tags: 'padding, margin, border, border-radius',
          loreEn: 'In Box Model District we master the secret of sleek buttons and cards — inner/outer spacing and rounded corners!',
          loreRu: 'В Районе Рамок мы изучаем главный секрет красивых карточек и кнопок — внутренние и внешние отступы, напарник!',
          cards: [
            { tag: 'padding', origEn: 'from Padding', origRu: 'Padding — внутренний отступ', whyEn: 'Cushioning space <strong>inside</strong> the border so text never touches the edges.', whyRu: 'Отступ <strong>внутри</strong> рамки, чтобы текст не прилипал к краям карточки.', ex: 'padding: 16px;' },
            { tag: 'margin', origEn: 'from Margin', origRu: 'Margin — внешний отступ', whyEn: 'Outer space <strong>outside</strong> the border separating neighboring cards.', whyRu: 'Отступ <strong>снаружи</strong> рамки между соседними блоками.', ex: 'margin: 12px;' },
            { tag: 'border-radius', origEn: 'Border + Radius', origRu: 'Border + Radius — скругление', whyEn: 'Rounds sharp corners of a box or button.', whyRu: 'Скругляет острые углы рамки, делая карточку плавной.', ex: 'border-radius: 14px;' }
          ],
          missions: [
            {
              id: '9.1', reward: 280,
              titleEn: 'Mission 9.1: Roomy Card with Padding', titleRu: 'Миссия 9.1: Просторная карточка с padding',
              descEn: 'Build a <div> with padding: 16px; and border: 2px solid #00f0ff;.',
              descRu: 'Собери <div> с padding: 16px; и рамкой border: 2px solid #00f0ff;.',
              solEn: ['<div ', 'style="padding: 16px; border: 2px solid #00f0ff; background-color: #10162e;"', '>', 'Breathing room inside!', '</div>'],
              solRu: ['<div ', 'style="padding: 16px; border: 2px solid #00f0ff; background-color: #10162e;"', '>', 'Воздух внутри рамки!', '</div>'],
              dist: ['style="margin: 0px;"']
            },
            {
              id: '9.2', reward: 300,
              titleEn: 'Mission 9.2: Rounded Neon Button', titleRu: 'Миссия 9.2: Скруглённая неоновая кнопка',
              descEn: 'Create a <div> pill button with border-radius: 18px;, padding: 12px;, and pink background.',
              descRu: 'Создай блок <div> в виде кнопки с border-radius: 18px;, padding: 12px; и розовым фоном.',
              solEn: ['<div ', 'style="background-color: #ff2a85; color: white; padding: 12px; border-radius: 18px;"', '>', 'START RACE 🚀', '</div>'],
              solRu: ['<div ', 'style="background-color: #ff2a85; color: white; padding: 12px; border-radius: 18px;"', '>', 'СТАРТ ГОНКИ 🚀', '</div>'],
              dist: ['style="border-radius: 0px;"']
            },
            {
              id: '9.3', reward: 320,
              titleEn: 'Mission 9.3: Complete Box Model Card', titleRu: 'Миссия 9.3: Полный набор Box Model',
              descEn: 'Build a card with padding: 14px;, margin: 10px;, border, and border-radius: 14px;.',
              descRu: 'Собери карточку с padding: 14px;, margin: 10px;, рамкой и border-radius: 14px;.',
              solEn: [
                '<div style="background-color: #141b34; border: 2px solid #ffd166; border-radius: 14px; padding: 14px; margin: 10px;">',
                '<h3>BOX MODEL</h3>',
                '<p>Perfect geometry!</p>',
                '</div>'
              ],
              solRu: [
                '<div style="background-color: #141b34; border: 2px solid #ffd166; border-radius: 14px; padding: 14px; margin: 10px;">',
                '<h3>BOX MODEL</h3>',
                '<p>Идеальная геометрия!</p>',
                '</div>'
              ],
              dist: ['<table>']
            }
          ]
        },
        {
          id: 9, level: 10, chapter: 'css',
          islandEn: 'Neon-City CSS', islandRu: 'Неон-Сити CSS',
          nameEn: 'Flexbox Port', nameRu: 'Flexbox-Порт',
          topicEn: 'CSS Flexbox: display: flex, justify-content, align-items & gap',
          topicRu: 'CSS Flexbox: display: flex, justify-content, align-items и gap',
          tags: 'display: flex, justify-content, align-items, gap',
          loreEn: 'Welcome to Flexbox Port! Flexbox lines blocks up side by side like race cars on a starting grid!',
          loreRu: 'Добро пожаловать в Flexbox-Порт! Flexbox ставит блоки в ровный горизонтальный ряд, как спорткары на стартовой линии!',
          cards: [
            { tag: 'display: flex;', origEn: 'Flexible row layout', origRu: 'Flexible layout — гибкий ряд', whyEn: 'Switches a container into row mode so child elements sit side by side.', whyRu: 'Включает гибкий режим контейнера: дочерние блоки встают рядом друг с другом.', ex: 'display: flex;' },
            { tag: 'justify-content', origEn: 'Horizontal alignment', origRu: 'Justify — выравнивание в ряду', whyEn: '<code>center</code> centers items; <code>space-between</code> pushes them to opposite edges.', whyRu: '<code>center</code> собирает блоки в центре, а <code>space-between</code> раздвигает по краям.', ex: 'justify-content: center;' },
            { tag: 'align-items & gap', origEn: 'Vertical align & Gap', origRu: 'Align (по высоте) & Gap (зазор)', whyEn: '<code>align-items: center</code> centers vertically; <code>gap</code> adds clean spacing.', whyRu: '<code>align-items: center</code> выравнивает по вертикали, а <code>gap</code> задаёт промежуток.', ex: 'align-items: center; gap: 12px;' }
          ],
          missions: [
            {
              id: '10.1', reward: 310,
              titleEn: 'Mission 10.1: Two Badges in a Row', titleRu: 'Миссия 10.1: Два бейджа в ряд с gap',
              descEn: 'Enable display: flex; gap: 12px; on <div> so two badges sit side by side.',
              descRu: 'Включи display: flex; gap: 12px; у <div>, чтобы два бейджа встали рядом.',
              solEn: [
                '<div style="display: flex; gap: 12px;">',
                '<div style="background-color: #ff2a85; padding: 10px; border-radius: 8px;">HTML</div>',
                '<div style="background-color: #00f0ff; color: black; padding: 10px; border-radius: 8px;">CSS</div>',
                '</div>'
              ],
              solRu: [
                '<div style="display: flex; gap: 12px;">',
                '<div style="background-color: #ff2a85; padding: 10px; border-radius: 8px;">HTML</div>',
                '<div style="background-color: #00f0ff; color: black; padding: 10px; border-radius: 8px;">CSS</div>',
                '</div>'
              ],
              dist: ['<br>']
            },
            {
              id: '10.2', reward: 330,
              titleEn: 'Mission 10.2: Perfect Center Alignment', titleRu: 'Миссия 10.2: Выравнивание по центру',
              descEn: 'Build a banner with display: flex; justify-content: center; align-items: center; gap: 12px; and car.png.',
              descRu: 'Собери панель с display: flex; justify-content: center; align-items: center; gap: 12px; и car.png.',
              solEn: [
                '<div style="display: flex; justify-content: center; align-items: center; gap: 12px; background-color: #10162e; padding: 12px; border-radius: 12px;">',
                '<img src="car.png" alt="Car">',
                '<h3>TURBO FLEX</h3>',
                '</div>'
              ],
              solRu: [
                '<div style="display: flex; justify-content: center; align-items: center; gap: 12px; background-color: #10162e; padding: 12px; border-radius: 12px;">',
                '<img src="car.png" alt="Авто">',
                '<h3>TURBO FLEX</h3>',
                '</div>'
              ],
              dist: ['<td></td>']
            },
            {
              id: '10.3', reward: 350,
              titleEn: 'Mission 10.3: Navbar space-between', titleRu: 'Миссия 10.3: Шапка сайта space-between',
              descEn: 'Push logo and score to opposite edges with display: flex; justify-content: space-between; align-items: center;.',
              descRu: 'Разнеси логотип и счёт по краям с помощью display: flex; justify-content: space-between; align-items: center;.',
              solEn: [
                '<div style="display: flex; justify-content: space-between; align-items: center; background-color: #182040; padding: 12px; border: 2px solid #4cd137; border-radius: 10px;">',
                '<b>NEON CSS</b>',
                '<span style="color: #4cd137;">$9999</span>',
                '</div>'
              ],
              solRu: [
                '<div style="display: flex; justify-content: space-between; align-items: center; background-color: #182040; padding: 12px; border: 2px solid #4cd137; border-radius: 10px;">',
                '<b>NEON CSS</b>',
                '<span style="color: #4cd137;">$9999</span>',
                '</div>'
              ],
              dist: ['</table>']
            }
          ]
        },
        {
          id: 10, level: 11, chapter: 'css',
          islandEn: 'Neon-City CSS', islandRu: 'Неон-Сити CSS',
          nameEn: 'Animation Alley', nameRu: 'Аллея Анимаций',
          topicEn: 'CSS Effects: box-shadow, opacity, transform & transition',
          topicRu: 'CSS Эффекты: box-shadow, opacity, transform и transition',
          tags: 'box-shadow, opacity, transform, transition',
          loreEn: 'Grand finale of the metropolis — Animation Alley! Add neon glows, glass transparency, and smooth transitions!',
          loreRu: 'Финальный уровень мегаполиса — Аллея Анимаций! Добавим неоновое свечение, стеклянную прозрачность и плавные переходы!',
          cards: [
            { tag: 'box-shadow', origEn: 'Box + Shadow', origRu: 'Box + Shadow — неоновая тень', whyEn: 'Casts a drop shadow or vibrant neon glow around a card.', whyRu: 'Создаёт внешнюю тень или яркое неоновое свечение вокруг карточки.', ex: 'box-shadow: 0 0 18px #00f0ff;' },
            { tag: 'opacity', origEn: 'from Opacity', origRu: 'Opacity — непрозрачность', whyEn: 'Sets transparency from <code>0</code> to <code>1</code>. <code>0.85</code> creates frosted glass.', whyRu: 'Задаёт прозрачность от <code>0</code> (невидимый) до <code>1</code> (плотный). <code>0.85</code> создаёт эффект стекла.', ex: 'opacity: 0.85;' },
            { tag: 'transform & transition', origEn: 'Transform + Transition', origRu: 'Transform + Transition', whyEn: '<code>transform: scale(1.05)</code> scales a card; <code>transition: 0.3s</code> animates it smoothly.', whyRu: '<code>transform: scale(1.05)</code> масштабирует элемент, а <code>transition: 0.3s</code> делает переход плавным.', ex: 'transition: 0.3s; transform: scale(1.05);' }
          ],
          missions: [
            {
              id: '11.1', reward: 350,
              titleEn: 'Mission 11.1: Neon Glow box-shadow', titleRu: 'Миссия 11.1: Неоновое свечение box-shadow',
              descEn: 'Build a rounded <div> card glowing with box-shadow: 0 0 18px #00f0ff;.',
              descRu: 'Собери карточку <div> с подсветкой box-shadow: 0 0 18px #00f0ff; и скруглением.',
              solEn: [
                '<div style="background-color: #0e152c; border: 2px solid #00f0ff; box-shadow: 0 0 18px #00f0ff; padding: 14px; border-radius: 12px;">',
                '<h3>NEON GLOW</h3>',
                '</div>'
              ],
              solRu: [
                '<div style="background-color: #0e152c; border: 2px solid #00f0ff; box-shadow: 0 0 18px #00f0ff; padding: 14px; border-radius: 12px;">',
                '<h3>NEON GLOW</h3>',
                '</div>'
              ],
              dist: ['opacity: 0;']
            },
            {
              id: '11.2', reward: 380,
              titleEn: 'Mission 11.2: Glass Card with opacity', titleRu: 'Миссия 11.2: Стеклянный блок opacity',
              descEn: 'Create a translucent block with opacity: 0.85; and pink glow box-shadow: 0 0 16px #ff2a85;.',
              descRu: 'Создай полупрозрачный блок с opacity: 0.85; и розовой тенью box-shadow: 0 0 16px #ff2a85;.',
              solEn: [
                '<div style="background-color: #241038; opacity: 0.85; box-shadow: 0 0 16px #ff2a85; padding: 14px; border-radius: 12px;">',
                '<p>Frosted Glass CSS</p>',
                '</div>'
              ],
              solRu: [
                '<div style="background-color: #241038; opacity: 0.85; box-shadow: 0 0 16px #ff2a85; padding: 14px; border-radius: 12px;">',
                '<p>Стеклянный эффект CSS</p>',
                '</div>'
              ],
              dist: ['<br>']
            },
            {
              id: '11.3', reward: 500,
              titleEn: 'Mission 11.3: GRAND FINALE — Legend Trophy!', titleRu: 'Миссия 11.3: ГРАНД-ФИНАЛ — Кубок Легенды HTML & CSS!',
              descEn: 'Assemble the finale card with Flexbox, gold glow, transition: 0.3s, transform, and crown.png!',
              descRu: 'Собери финальную карточку с Flexbox, золотым свечением, transition: 0.3s, transform и короной crown.png!',
              solEn: [
                '<div style="display: flex; align-items: center; gap: 12px; background-color: #120d24; border: 2px solid #ffd700; box-shadow: 0 0 22px #ffd700; border-radius: 16px; padding: 14px; transition: 0.3s; transform: scale(1.02);">',
                '<img src="crown.png" alt="Crown">',
                '<h2>HTML & CSS LEGEND</h2>',
                '</div>'
              ],
              solRu: [
                '<div style="display: flex; align-items: center; gap: 12px; background-color: #120d24; border: 2px solid #ffd700; box-shadow: 0 0 22px #ffd700; border-radius: 16px; padding: 14px; transition: 0.3s; transform: scale(1.02);">',
                '<img src="crown.png" alt="Корона">',
                '<h2>ЛЕГЕНДА HTML & CSS</h2>',
                '</div>'
              ],
              dist: ['<td></td>']
            }
          ]
        }
      ];

      // Keep stable mission IDs for existing saves while changing the teaching order.
      [DISTRICTS[1], DISTRICTS[3]] = [DISTRICTS[3], DISTRICTS[1]];
      [1, 3].forEach(index => {
        const district = DISTRICTS[index];
        district.id = index;
        district.level = index + 1;
        district.missions.forEach((mission, i) => {
          mission.titleEn = mission.titleEn.replace(/^Mission \d+\.\d+/, 'Mission ' + district.level + '.' + (i + 1));
          mission.titleRu = mission.titleRu.replace(/^Миссия \d+\.\d+/, 'Миссия ' + district.level + '.' + (i + 1));
        });
      });

      DISTRICTS[3] = {
        id: 3, level: 4, chapter: 'html',
        islandEn: 'HTML Island', islandRu: 'Остров HTML',
        nameEn: 'Neon Boulevard', nameRu: 'Неоновый Бульвар',
        topicEn: 'Inline styles: background, text color and table borders',
        topicRu: 'Оформление: фон, цвет текста и границы таблицы',
        tags: 'style, background-color, color, border, border-collapse',
        loreEn: 'Time to decorate tables! The style attribute holds CSS rules for one element. Learn the punctuation, then try each property.',
        loreRu: 'Пора украшать таблицы! Атрибут style хранит CSS-правила для одного элемента. Разберём знаки, а затем попробуем свойства на практике.',
        cards: [
          { tag: 'style="..."', origEn: 'Inline CSS', origRu: 'Стиль внутри тега',
            whyEn: '<strong>style</strong> names an HTML attribute; <strong>=</strong> assigns its value, and quotes surround that value. Inside the quotes, a <strong>colon :</strong> separates a CSS property from its value; a <strong>semicolon ;</strong> separates rules. The last semicolon is optional. For example: <code>style="color: cyan;"</code>.',
            whyRu: '<strong>style</strong> — имя HTML-атрибута; знак <strong>=</strong> присваивает ему значение, а кавычки окружают его. Внутри кавычек <strong>двоеточие :</strong> отделяет CSS-свойство от значения; <strong>точка с запятой ;</strong> разделяет правила. После последнего правила она необязательна. Пример: <code>style="color: cyan;"</code>.', ex: '<span>🎨 style</span>' },
          { tag: '- #', origEn: 'CSS signs', origRu: 'Знаки в CSS',
            whyEn: 'A hyphen <code>-</code> joins words in CSS property names, such as background-color. A hash <code>#</code> starts a hexadecimal color code. A space after a colon is optional.',
            whyRu: 'Дефис <code>-</code> соединяет слова в названии CSS-свойства, например background-color. Решётка <code>#</code> начинает шестнадцатеричный код цвета. Пробел после двоеточия необязателен.', ex: '<span>#ff2a85</span>' },
          { tag: 'background-color', origEn: 'Background color', origRu: 'Цвет фона',
            whyEn: 'Sets the background color of an element. A color can be named or written as a hex code.', whyRu: 'Задаёт цвет фона элемента. Цвет можно записать словом или шестнадцатеричным кодом.', ex: '<span style="background-color:#254060;padding:4px;">Background</span>' },
          { tag: 'color', origEn: 'Text color', origRu: 'Цвет текста',
            whyEn: 'Sets the color of the text inside an element.', whyRu: 'Задаёт цвет текста внутри элемента.', ex: '<span style="color:cyan">Neon</span>' },
          { tag: 'border', origEn: 'Border', origRu: 'Рамка',
            whyEn: 'A border can combine a width, a line style and a color. For example, 3px is the width and solid means a solid line.', whyRu: 'Рамка может объединять толщину, тип линии и цвет. Например, 3px — толщина, а solid — сплошная линия.', ex: '<span style="border:3px solid #ff2a85;padding:3px">Border</span>' },
          { tag: 'border-collapse', origEn: 'Table borders', origRu: 'Общие границы ячеек',
            whyEn: 'For a table, the value collapse merges neighboring cell borders into a shared border.', whyRu: 'Для таблицы значение collapse объединяет соседние границы ячеек в одну общую линию.', ex: '<span>▦ → ▦</span>' }
        ],
        missions: [
          { id:'4.background', reward:160, titleEn:'Mission 4.1: Table background', titleRu:'Миссия 4.1: Фон таблицы',
            descEn:'Create a one-cell table containing “Garage” with background #141a34.',
            descRu:'Создай таблицу с одной ячейкой «Гараж» и фоном #141a34.',
            solEn:['<table ', 'style=', '"background-color: #141a34;"', '>', '<tr>', '<td>', 'Garage', '</td>', '</tr>', '</table>'],
            solRu:['<table ', 'style=', '"background-color: #141a34;"', '>', '<tr>', '<td>', 'Гараж', '</td>', '</tr>', '</table>'], dist:['"color: #141a34;"','</p>'] },
          { id:'4.color', reward:170, titleEn:'Mission 4.2: Text color', titleRu:'Миссия 4.2: Цвет текста',
            descEn:'Create a one-cell table with “Neon”. Make its text color #ffd166.',
            descRu:'Создай таблицу с одной ячейкой «Неон». Задай тексту цвет #ffd166.',
            solEn:['<table ', 'style=', '"color: #ffd166;"', '>', '<tr>', '<td>', 'Neon', '</td>', '</tr>', '</table>'],
            solRu:['<table ', 'style=', '"color: #ffd166;"', '>', '<tr>', '<td>', 'Неон', '</td>', '</tr>', '</table>'], dist:['"background-color: #ffd166;"','</p>'] },
          { id:'4.border', reward:180, titleEn:'Mission 4.3: Table border', titleRu:'Миссия 4.3: Рамка таблицы',
            descEn:'Create a table with the cell “Price” and a solid 2px cyan border (#00f0ff).',
            descRu:'Создай таблицу с ячейкой «Цена» и сплошной голубой рамкой #00f0ff толщиной 2px.',
            solEn:['<table ', 'style=', '"border: 2px solid #00f0ff;"', '>', '<tr>', '<td>', 'Price', '</td>', '</tr>', '</table>'],
            solRu:['<table ', 'style=', '"border: 2px solid #00f0ff;"', '>', '<tr>', '<td>', 'Цена', '</td>', '</tr>', '</table>'], dist:['"color: #00f0ff;"','</p>'] },
          { id:'4.collapse', reward:190, titleEn:'Mission 4.4: Shared borders', titleRu:'Миссия 4.4: Общие границы',
            descEn:'Create a table with one row and the cells “Part” and “Price”. Merge neighboring cell borders.',
            descRu:'Создай таблицу с одной строкой и ячейками «Деталь» и «Цена». Объедини соседние границы ячеек.',
            solEn:['<table ', 'style=', '"border-collapse: collapse;"', '>', '<tr>', '<td>', 'Part', '</td>', '<td>', 'Price', '</td>', '</tr>', '</table>'],
            solRu:['<table ', 'style=', '"border-collapse: collapse;"', '>', '<tr>', '<td>', 'Деталь', '</td>', '<td>', 'Цена', '</td>', '</tr>', '</table>'], dist:['"border-collapse: separate;"','</p>'] }
        ]
      };

      DISTRICTS[4] = {
        id: 4, level: 5, chapter: 'html',
        islandEn: 'HTML Island', islandRu: 'Остров HTML',
        nameEn: 'Business District', nameRu: 'Деловой Квартал',
        topicEn: 'Text alignment, size and font family',
        topicRu: 'Выравнивание текста, размер и семейство шрифта',
        tags: 'text-align, font-size, font-family',
        loreEn: 'Create city signs! Use CSS to position text, adjust its size and choose a font family.',
        loreRu: 'Создаём городские вывески! С помощью CSS будем выравнивать текст, менять его размер и выбирать семейство шрифта.',
        cards: [
          { tag: 'text-align', origEn: 'Text alignment', origRu: 'Выравнивание текста',
            whyEn: 'Aligns inline content inside a block: <strong>left</strong> is left, <strong>center</strong> is center, and <strong>right</strong> is right. The default depends on the writing direction.', 
            whyRu: 'Выравнивает строчное содержимое внутри блока: <strong>left</strong> — слева, <strong>center</strong> — по центру, <strong>right</strong> — справа. Выравнивание по умолчанию зависит от направления письма.', ex: '<p style="text-align:center">Centered text</p>' },
          { tag: 'font-size', origEn: 'Font size', origRu: 'Размер шрифта',
            whyEn: 'Sets the font size. <strong>px</strong> means CSS pixels: a larger number produces larger text. CSS also supports units such as em and rem.',
            whyRu: 'Задаёт размер шрифта. <strong>px</strong> означает CSS-пиксели: чем больше число, тем крупнее текст. Бывают и другие единицы, например em и rem.', ex: '<span style="font-size:20px">Neon text</span>' },
          { tag: 'font-family', origEn: 'Font family', origRu: 'Семейство шрифта',
            whyEn: 'Chooses the typeface or font family. <strong>sans-serif</strong> means a generic font without serifs; the browser chooses an available font.',
            whyRu: 'Выбирает шрифт или семейство шрифтов. <strong>sans-serif</strong> — общее семейство без засечек; браузер подберёт доступный шрифт.', ex: '<span style="font-family:sans-serif">ABC / АБВ</span>' },
          { tag: 'style="…"', origEn: 'Combining rules', origRu: 'Несколько правил',
            whyEn: 'Put several CSS rules inside the same style attribute. A colon separates each property and value; semicolons separate the rules. The last semicolon is optional.',
            whyRu: 'Несколько CSS-правил можно записать внутри одного атрибута style. Двоеточие отделяет свойство от значения, а точка с запятой разделяет правила. После последнего правила она необязательна.', ex: '<span>🎨 + 📐 + 🔤</span>' }
        ],
        missions: [
          { id:'5.align', reward:200, titleEn:'Mission 5.1: Center the sign', titleRu:'Миссия 5.1: Вывеска по центру',
            descEn:'Create a paragraph with “Welcome!” and center its text.',
            descRu:'Создай абзац «Добро пожаловать!» и выровняй текст по центру.',
            solEn:['<p ', 'style=', '"text-align: center;"', '>', 'Welcome!', '</p>'],
            solRu:['<p ', 'style=', '"text-align: center;"', '>', 'Добро пожаловать!', '</p>'], dist:['"text-align: right;"','</h2>'] },
          { id:'5.size', reward:210, titleEn:'Mission 5.2: Big text', titleRu:'Миссия 5.2: Крупный текст',
            descEn:'Create a paragraph with “NEON CITY” and set its text size to 24px.',
            descRu:'Создай абзац «NEON CITY» и задай тексту размер 24px.',
            solEn:['<p ', 'style=', '"font-size: 24px;"', '>', 'NEON CITY', '</p>'],
            solRu:['<p ', 'style=', '"font-size: 24px;"', '>', 'NEON CITY', '</p>'], dist:['"font-size: 14px;"','</h2>'] },
          { id:'5.font', reward:220, titleEn:'Mission 5.3: A font without serifs', titleRu:'Миссия 5.3: Шрифт без засечек',
            descEn:'Create a paragraph with “Code City” and choose the sans-serif font family.',
            descRu:'Создай абзац «Город кода» и выбери семейство шрифта sans-serif.',
            solEn:['<p ', 'style=', '"font-family: sans-serif;"', '>', 'Code City', '</p>'],
            solRu:['<p ', 'style=', '"font-family: sans-serif;"', '>', 'Город кода', '</p>'], dist:['"font-family: serif;"','</h2>'] },
          { id:'5.combine', reward:230, titleEn:'Mission 5.4: Complete sign', titleRu:'Миссия 5.4: Готовая вывеска',
            descEn:'Create a paragraph with “Night City”, align it to the right, set the size to 24px and use sans-serif.',
            descRu:'Создай абзац «Ночной город»: выровняй текст по правому краю, задай размер 24px и семейство sans-serif.',
            solEn:['<p ', 'style=', '"text-align: right; font-size: 24px; font-family: sans-serif;"', '>', 'Night City', '</p>'],
            solRu:['<p ', 'style=', '"text-align: right; font-size: 24px; font-family: sans-serif;"', '>', 'Ночной город', '</p>'], dist:['"text-align: center;"','</h2>'] }
        ]
      };

      DISTRICTS[5] = {
        id: 5, level: 6, chapter: 'html',
        islandEn: 'HTML Island', islandRu: 'Остров HTML',
        nameEn: 'Vine-Star Studio', nameRu: 'Студия Вайн-Стар',
        topicEn: 'Page structure: head, body, main, header, footer and title',
        topicRu: 'Структура страницы: head, body, main, header, footer и title',
        tags: '<head>, <body>, <main>, <header>, <footer>, <title>',
        loreEn: 'Build a page like a city building: first meet the document’s head, then the visible body, its header, main area and footer.',
        loreRu: 'Построим страницу как здание: сначала узнаем о служебной части head, затем о видимой части body, её верхней части header, главном содержимом main и нижней части footer.',
        cards: [
          { tag: '<head>', origEn: 'Head — information about the page', origRu: 'Head — сведения о странице',
            whyEn: '<strong>Head</strong> (pronounced “hed”) is the document’s information area. It contains settings and a <code>&lt;title&gt;</code> for the browser tab; its contents are usually not shown in the page itself. It goes before <code>&lt;body&gt;</code>. <strong>Head</strong> and <strong>header</strong> are different tags: header is an introduction shown within the page or a section. Close it with <code>&lt;/head&gt;</code>.',
            whyRu: '<strong>Head</strong> (читается «хэд») — служебная часть HTML-документа. В ней хранятся настройки страницы и <code>&lt;title&gt;</code> — название вкладки. Обычно содержимое head не показывается на самой странице. Head записывают перед <code>&lt;body&gt;</code>. Не путай с <strong>header</strong> («хэдер»): это видимая вводная часть страницы или раздела. Закрывающий тег — <code>&lt;/head&gt;</code>.', ex: '<span>⚙️ head → 📑 title</span>' },
          { tag: '<body>', origEn: 'Body — visible page', origRu: 'Body — тело страницы',
            whyEn: 'Contains the page content shown in the browser window. A document normally has one body. Close it with <code>&lt;/body&gt;</code>.', whyRu: 'Содержит то, что отображается на странице в окне браузера. Обычно у документа один body. Закрывающий тег — <code>&lt;/body&gt;</code>.', ex: '<p>Visible content</p>' },
          { tag: '<main>', origEn: 'Main content', origRu: 'Main — главное содержимое',
            whyEn: 'Marks the main content unique to the page. Normally one main is visible at a time. Close it with <code>&lt;/main&gt;</code>.', whyRu: 'Обозначает главное содержимое именно этой страницы. Обычно одновременно виден один main. Закрывающий тег — <code>&lt;/main&gt;</code>.', ex: '<span>⭐ Main content</span>' },
          { tag: '<header>', origEn: 'Header', origRu: 'Header — верхняя часть',
            whyEn: 'Introduces a page or section and can contain a heading, logo or navigation. It is visible page content, unlike the document head. Close it with <code>&lt;/header&gt;</code>.', whyRu: 'Видимая вводная часть страницы или раздела: здесь могут быть заголовок, логотип или навигация. Это не служебный head. Закрывающий тег — <code>&lt;/header&gt;</code>.', ex: '<span>🏠 Header</span>' },
          { tag: '<footer>', origEn: 'Footer', origRu: 'Footer — нижняя часть',
            whyEn: 'Concluding information for a page or section, such as author details or contacts. Close it with <code>&lt;/footer&gt;</code>.', whyRu: 'Заключительная часть страницы или раздела: например, сведения об авторе или контакты. Закрывающий тег — <code>&lt;/footer&gt;</code>.', ex: '<span>📬 Footer</span>' },
          { tag: '<title>', origEn: 'Browser tab title', origRu: 'Title — название вкладки',
            whyEn: 'Goes inside <code>&lt;head&gt;</code> and names the browser tab. It is metadata, not a visible page heading. Close it with <code>&lt;/title&gt;</code>.',
            whyRu: 'Находится внутри <code>&lt;head&gt;</code> и задаёт название вкладки браузера. Это служебные данные, а не видимый заголовок страницы. Закрывается тегом <code>&lt;/title&gt;</code>.', ex: '<span>📑 Browser tab</span>' }
        ],
        missions: [
          { id:'6.body', reward:220, titleEn:'Mission 6.1: Page body', titleRu:'Миссия 6.1: Тело страницы',
            descEn:'Create a page body containing a paragraph with “Welcome!”.',
            descRu:'Создай тело страницы и помести внутрь абзац «Добро пожаловать!».',
            solEn:['<body>', '<p>', 'Welcome!', '</p>', '</body>'], solRu:['<body>', '<p>', 'Добро пожаловать!', '</p>', '</body>'], dist:['<head>','</main>'] },
          { id:'6.main', reward:230, titleEn:'Mission 6.2: Main content', titleRu:'Миссия 6.2: Главное содержимое',
            descEn:'Mark the main content and place the h2 heading “Code City” inside.',
            descRu:'Обозначь главное содержимое страницы и помести внутрь заголовок h2 «Город кода».',
            solEn:['<main>', '<h2>', 'Code City', '</h2>', '</main>'], solRu:['<main>', '<h2>', 'Город кода', '</h2>', '</main>'], dist:['<footer>','</header>'] },
          { id:'6.header', reward:240, titleEn:'Mission 6.3: Page header', titleRu:'Миссия 6.3: Верхняя часть',
            descEn:'Create the top section of the page with the h2 heading “NEON CITY”.',
            descRu:'Создай верхнюю часть страницы и помести в неё заголовок h2 «NEON CITY».',
            solEn:['<header>', '<h2>', 'NEON CITY', '</h2>', '</header>'], solRu:['<header>', '<h2>', 'NEON CITY', '</h2>', '</header>'], dist:['<footer>','</main>'] },
          { id:'6.footer', reward:250, titleEn:'Mission 6.4: Page footer', titleRu:'Миссия 6.4: Нижняя часть',
            descEn:'Create the bottom section of the page with a paragraph saying “See you!”.',
            descRu:'Создай нижнюю часть страницы с абзацем «До встречи!».',
            solEn:['<footer>', '<p>', 'See you!', '</p>', '</footer>'], solRu:['<footer>', '<p>', 'До встречи!', '</p>', '</footer>'], dist:['<header>','</main>'] },
          { id:'6.title', reward:260, tabPreview:true, titleEn:'Mission 6.5: Browser tab', titleRu:'Миссия 6.5: Название вкладки',
            descEn:'Inside the document head, set the browser-tab title to “NEON CITY”.',
            descRu:'В служебной части документа задай название вкладки браузера «NEON CITY».',
            solEn:['<head>', '<title>', 'NEON CITY', '</title>', '</head>'], solRu:['<head>', '<title>', 'NEON CITY', '</title>', '</head>'], dist:['<body>','</main>'] },
          { id:'6.structure', reward:280, titleEn:'Mission 6.6: Build the page', titleRu:'Миссия 6.6: Собери страницу',
            descEn:'Inside the body, add a header with “NEON CITY” as an h2, main content with “Hello!” as a paragraph, and a footer with “See you!” as a paragraph.',
            descRu:'В теле страницы создай верхнюю часть с заголовком h2 «NEON CITY», главное содержимое с абзацем «Привет!» и нижнюю часть с абзацем «До встречи!».',
            solEn:['<body>', '<header>', '<h2>', 'NEON CITY', '</h2>', '</header>', '<main>', '<p>', 'Hello!', '</p>', '</main>', '<footer>', '<p>', 'See you!', '</p>', '</footer>', '</body>'],
            solRu:['<body>', '<header>', '<h2>', 'NEON CITY', '</h2>', '</header>', '<main>', '<p>', 'Привет!', '</p>', '</main>', '<footer>', '<p>', 'До встречи!', '</p>', '</footer>', '</body>'], dist:['<title>','</head>'] }
        ]
      };

      // The former list lesson still appears before the HTML finale.
      DISTRICTS[6].cards.unshift({
        tag: '<ul> · <ol> · <li>', origEn: 'Lists', origRu: 'Списки',
        whyEn: '<strong>ul</strong> creates a bulleted list, <strong>ol</strong> creates a numbered list, and each <strong>li</strong> is one item.',
        whyRu: '<strong>ul</strong> создаёт маркированный список, <strong>ol</strong> — нумерованный, а каждый <strong>li</strong> — отдельный пункт.',
        ex: '<ul><li>Neon</li><li>Turbo</li></ul>'
      });
      DISTRICTS[6].cards.push({
        tag: '<span>', origEn: 'Inline text container', origRu: 'Строчный контейнер для текста',
        whyEn: 'Wraps part of a line so you can style it separately without starting a new block.',
        whyRu: 'Оборачивает часть строки, чтобы оформить её отдельно и не начинать новый блок.',
        ex: '<p>Star: <span style="color:#ffd166">LEGEND</span></p>'
      });

      // Chapter 2 starts with border design; the former level remains above for later reuse.
      const borderPractice = [
        ['top', 'верхнюю', 'top', 'solid'], ['right', 'правую', 'right', 'solid'],
        ['bottom', 'нижнюю', 'bottom', 'solid'], ['left', 'левую', 'left', 'solid'],
        ['solid', 'сплошную', '', 'solid'], ['dashed', 'пунктирную', '', 'dashed'],
        ['dotted', 'точечную', '', 'dotted'], ['double', 'двойную', '', 'double'],
        ['groove', 'объёмную с канавкой', '', 'groove'], ['inset', 'вдавленную', '', 'inset']
      ];
      DISTRICTS[6] = {
        id: 6, level: 7, chapter: 'borders',
        islandEn: 'Chapter 2', islandRu: 'Глава 2',
        nameEn: 'Border Workshop', nameRu: 'Мастерская рамок',
        topicEn: 'CSS borders: four sides and six line styles',
        topicRu: 'CSS: четыре стороны рамки и шесть видов линий',
        tags: 'border-top, border-right, border-bottom, border-left',
        loreEn: 'Welcome to the border workshop! First open “What is CSS?”, then practise designing each side and line style.',
        loreRu: 'Добро пожаловать в мастерскую рамок! Сначала открой окно «Что такое CSS?», затем потренируйся оформлять стороны и виды линий.',
        cards: [
          {tag:'border-top · right · bottom · left', origEn:'Four sides', origRu:'Четыре стороны',
           whyEn:'Top is above, right is on the right, bottom is below and left is on the left. Each side can have its own border.',
           whyRu:'Top — сверху, right — справа, bottom — снизу, left — слева. Каждой стороне можно задать свою рамку.',
           ex:'<span style="display:inline-block;padding:12px;border-top:3px solid #4cd137;border-right:3px solid #9d4edd;border-bottom:3px solid #ff2a85;border-left:3px solid #00f0ff">TOP / RIGHT / BOTTOM / LEFT</span>'},
          {tag:'3px solid blue', origEn:'Width, style, color', origRu:'Толщина, вид и цвет',
           whyEn:'3px is the width, solid is the line style, blue is the color. A colon separates a property from its value; a semicolon ends the declaration.',
           whyRu:'3px — толщина, solid — вид линии, blue — цвет. Двоеточие отделяет свойство от значения, точка с запятой завершает правило.',
           ex:'<span style="border:3px solid blue;padding:4px">3px solid blue</span>'},
          ...[['solid','сплошная'],['dashed','пунктирная'],['dotted','точечная'],['double','двойная'],['groove','канавка'],['inset','вдавленная']].map(([style, ru]) => ({
            tag:style, origEn:style, origRu:ru, whyEn:'Border line style: ' + style + '.', whyRu:'Вид линии рамки: ' + ru + '.',
            ex:'<span style="display:inline-block;padding:8px;border:5px ' + style + ' #ff74b2">' + style + '</span>'
          }))
        ],
        missions: borderPractice.map(([key, ru, side, style], i) => {
          const property = side ? 'border-' + side : 'border';
          return { id:'ch2.border.' + key, reward:180 + i * 10,
            titleEn:'Chapter 2, task ' + (i + 1) + ': ' + key + ' border',
            titleRu:'Глава 2, задание ' + (i + 1) + ': ' + ru + ' граница',
            descEn:'Create an h2 heading “NEON” and add a 4px blue ' + (side || style) + ' border using a style rule.',
            descRu:'Создай заголовок h2 «NEON» и задай ему ' + ru + ' границу: толщина 4px, цвет blue' + (side ? ', линия сплошная' : '') + '. Используй правило в style.',
            solEn:['<style>', 'h2', ' { ', property, ': ', '4px ', style, ' blue', '; ', '}', '</style>', '<h2>', 'NEON', '</h2>'],
            solRu:['<style>', 'h2', ' { ', property, ': ', '4px ', style, ' blue', '; ', '}', '</style>', '<h2>', 'NEON', '</h2>'],
            dist:[side ? 'border-' + (side === 'left' ? 'right' : 'left') : 'border-top', style === 'dashed' ? 'solid' : 'dashed']
          };
        })
      };

      // Appended to preserve IDs and saved progress in the earlier chapters.
      DISTRICTS.push({
        id:11, level:2, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'List Market', nameRu:'Рынок списков', topicEn:'Unordered and ordered lists', topicRu:'Маркированные и нумерованные списки',
        tags:'<ul>, <ol>, <li>',
        loreEn:'Make a shopping list and a route plan. One list uses markers; the other shows steps in order.',
        loreRu:'Соберём список покупок и маршрут. В одном списке пункты отмечены маркерами, в другом — идут по порядку.',
        cards:[
          {tag:'<ul>', origEn:'Unordered list', origRu:'Unordered list — список без порядка', whyEn:'Wraps a list whose order is not important. Browsers normally show bullets.', whyRu:'Обрамляет список, в котором порядок пунктов не важен. Обычно браузер показывает точки-маркеры.', ex:'<ul><li>Яблоко</li><li>Груша</li></ul>'},
          {tag:'<ol>', origEn:'Ordered list', origRu:'Ordered list — упорядоченный список', whyEn:'Wraps a list of steps in order. Browsers normally number the items.', whyRu:'Обрамляет список, где важна последовательность: например, шаги рецепта. Обычно пункты нумеруются.', ex:'<ol><li>Первый шаг</li><li>Второй шаг</li></ol>'},
          {tag:'<li>', origEn:'List item', origRu:'List item — пункт списка', whyEn:'Each item is placed inside ul or ol and has an opening and closing tag.', whyRu:'Каждый отдельный пункт находится внутри ul или ol. У него есть открывающий и закрывающий теги.', ex:'<ul><li>Один пункт</li></ul>'}
        ],
        missions:[
          {id:'ch2.list.ul',reward:230,titleEn:'Chapter 2, level 2: Shopping list',titleRu:'Глава 2, уровень 2: Список покупок',descEn:'Create an unordered list with two items: Apple and Pear.',descRu:'Создай маркированный список из двух пунктов: «Яблоко» и «Груша».',
           solEn:['<ul>','<li>','Apple','</li>','<li>','Pear','</li>','</ul>'],solRu:['<ul>','<li>','Яблоко','</li>','<li>','Груша','</li>','</ul>'],dist:['<ol>','</ol>']},
          {id:'ch2.list.ol',reward:240,titleEn:'Chapter 2, level 2: Route steps',titleRu:'Глава 2, уровень 2: Порядок маршрута',descEn:'Create a numbered list with the steps Start and Finish.',descRu:'Создай нумерованный список с шагами «Старт» и «Финиш».',
           solEn:['<ol>','<li>','Start','</li>','<li>','Finish','</li>','</ol>'],solRu:['<ol>','<li>','Старт','</li>','<li>','Финиш','</li>','</ol>'],dist:['<ul>','</ul>']},
          {id:'ch2.list.three',reward:250,titleEn:'Chapter 2, level 2: Three items',titleRu:'Глава 2, уровень 2: Три пункта',descEn:'Create an unordered list: Map, Water, Flashlight.',descRu:'Создай маркированный список: «Карта», «Вода», «Фонарик».',
           solEn:['<ul>','<li>','Map','</li>','<li>','Water','</li>','<li>','Flashlight','</li>','</ul>'],solRu:['<ul>','<li>','Карта','</li>','<li>','Вода','</li>','<li>','Фонарик','</li>','</ul>'],dist:['<ol>','</ol>']}
        ]
      });
      const listStyleTasks = [
        ['disc','disc — закрашенный кружок','filled circle','list-style-type', 'disc'],
        ['circle','circle — пустой кружок','hollow circle','list-style-type','circle'],
        ['square','square — квадрат','square','list-style-type','square'],
        ['none','none — без маркера','no marker','list-style-type','none'],
        ['image','картинку marker.svg','the marker.svg image','list-style-image','url("marker.svg")']
      ];
      DISTRICTS.push({
        id:12, level:3, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'Marker Studio', nameRu:'Студия маркеров', topicEn:'Change list markers and use an image', topicRu:'Меняем маркеры списка и добавляем картинку',
        tags:'list-style-type, list-style-image, url()',
        loreEn:'Personalize the market signs: choose a marker or use a small image.',
        loreRu:'Украсим вывески рынка: выберем форму маркера или заменим его маленькой картинкой.',
        cards:[
          {tag:'list-style-type',origEn:'Marker shape',origRu:'Форма маркера',whyEn:'Set disc (filled circle), circle (hollow circle), square, or none. CSS is the modern way to style markers.',whyRu:'Задаёт форму: disc — закрашенный кружок, circle — пустой кружок, square — квадрат, none — без маркера. Для оформления списков используем CSS.',ex:'<ul style="list-style-type:square"><li>Квадрат</li></ul>'},
          {tag:'list-style-image',origEn:'Image marker',origRu:'Маркер-картинка',whyEn:'Uses an image for the marker. Put its file path inside url(...). Keep the image small and provide a list-style-type fallback.',whyRu:'Подставляет картинку вместо маркера. Внутри url(...) укажи путь к файлу. Картинку лучше сделать небольшой; list-style-type пригодится как запасной вариант.',ex:'<span>🖼️ marker.svg → ✓ пункт</span>'},
          {tag:'url("marker.svg")',origEn:'Image file path',origRu:'Путь к файлу',whyEn:'url means the address of a resource. The filename must match a real file. A relative path starts from the HTML page for a style tag, or from the CSS file for a separate stylesheet.',whyRu:'url указывает адрес ресурса. Имя должно совпадать с настоящим файлом. Для тега style относительный путь считается от HTML-страницы, а для отдельного CSS-файла — от него самого.',ex:'<span>📁 проект / marker.svg</span>'}
        ],
        missions:listStyleTasks.map(([key,ru,en,property,value],i)=>({
          id:'ch2.marker.'+key,reward:260+i*10,titleEn:'Chapter 2, level 3: '+en,titleRu:'Глава 2, уровень 3: '+ru,
          descEn:'Create an unordered list with one item “Map”. Set its marker to '+en+' using a CSS rule.',
          descRu:'Создай маркированный список с одним пунктом «Карта». Выбери '+ru+' с помощью CSS-правила.',
          solEn:['<style>','ul',' { ',property,': ',value,'; ','}','</style>','<ul>','<li>','Map','</li>','</ul>'],
          solRu:['<style>','ul',' { ',property,': ',value,'; ','}','</style>','<ul>','<li>','Карта','</li>','</ul>'],
          dist:[property==='list-style-image'?'list-style-type':'list-style-image',key==='square'?'circle':'square']
        }))
      });

      DISTRICTS.push({
        id:13, level:7, chapter:'html', islandEn:'HTML Island', islandRu:'Остров HTML',
        nameEn:'Cascade Station', nameRu:'Станция каскада',
        topicEn:'CSS cascade, selectors and inheritance', topicRu:'Каскад CSS, селекторы и наследование',
        tags:'селектор по тегу, контекстный селектор, наследование',
        loreEn:'At Cascade Station, discover how a browser chooses a style when rules meet. Then practise the rules.',
        loreRu:'На станции каскада разберёмся, как браузер выбирает оформление, если подходят несколько правил. Затем проверим это на практике.',
        cards:[
          {tag:'CSS',origEn:'A wardrobe for a page',origRu:'Одежда для страницы',whyEn:'HTML creates page elements; CSS dresses them up: changes colors, sizes and borders. A CSS rule says whom to change and how.',whyRu:'HTML создаёт элементы страницы, а CSS их наряжает: меняет цвет, размер и рамки. Правило CSS говорит, кого и как оформить.',ex:'<span>🎨 кому → какое оформление</span>'},
          {tag:'p',origEn:'All paragraphs',origRu:'Все абзацы',whyEn:'A selector is the part of a CSS rule that chooses elements. The selector p chooses every paragraph on the page.',whyRu:'Селектор — это часть правила, которая выбирает элементы. Селектор p выбирает все абзацы страницы.',ex:'<span style="color:#ffd166">🟡 Первый абзац<br>🟡 Второй абзац</span>'},
          {tag:'main p',origEn:'Paragraphs inside main',origRu:'Только внутри main',whyEn:'A space means “inside”: main p chooses paragraphs inside main, even when nested deeper. Paragraphs outside main do not match.',whyRu:'Пробел означает «внутри»: main p выбирает абзацы внутри main, даже если они лежат глубже. Абзацы снаружи не подходят.',ex:'<span style="color:#00efff">🏠 Внутри main ✓</span><br><span>Снаружи — нет</span>'},
          {tag:'color',origEn:'Color passed down',origRu:'Цвет по наследству',whyEn:'A parent contains another element; that element is its child. Text color can pass from parent to child when the child has no color of its own. A color set directly on the child overrides an inherited color.',whyRu:'Родитель — элемент, внутри которого лежит другой элемент. Вложенный элемент называют потомком. Цвет текста может перейти от родителя к потомку, если ему не задан свой цвет. Собственный цвет потомка заменяет унаследованный.',ex:'<span style="color:lime">📦 Родитель → 📝 потомок</span>'},
          {tag:'border · padding',origEn:'What does not pass down',origRu:'Рамка не передаётся',whyEn:'A border and inner spacing usually do not pass from parent to child. To give the child its own border or padding, set it separately.',whyRu:'Рамка и внутренний отступ обычно не передаются потомку. Чтобы у него была собственная рамка или отступ, задай их отдельно.',ex:'<span style="display:inline-block;border:2px solid cyan;padding:5px">📦 рамка родителя · потомок</span>'},
          {tag:'p и main p',origEn:'A more precise selector',origRu:'Кому подходит уточнение?',whyEn:'For ordinary rules of the same origin, importance and layer, main p wins over p for a paragraph inside main: it is more specific. A paragraph outside main only matches p.',whyRu:'Если обычные правила равны по происхождению, важности и слою, для абзаца внутри main победит main p: этот селектор точнее, чем просто p. Снаружи main подходит только p.',ex:'<span>p: все абзацы → main p: только внутри ✓</span>'},
          {tag:'каскад',origEn:'When rules meet',origRu:'Если правила спорят',whyEn:'The cascade is how the browser decides between competing rules. For ordinary rules with the same priority and specificity, the rule written later wins. Other factors, such as importance and layers, can change the result.',whyRu:'Каскад — это способ, которым браузер выбирает между правилами. Если у обычных правил одинаковые приоритет и точность, победит записанное позже. Есть и другие условия, например важность правила и слои.',ex:'<span>одинаковые условия: первое → последнее ✓</span>'}
        ],
        missions:[
          {id:'ch1.cascade.tag',reward:250,titleEn:'Cascade 1: Select paragraphs',titleRu:'Каскад 1: Селектор по тегу',descEn:'Create a paragraph saying “Neon” and use a tag selector to make its text yellow.',descRu:'Создай абзац «Неон» и с помощью селектора по тегу сделай его текст жёлтым.',
           solEn:['<style>','p',' { ','color: yellow;',' }','</style>','<p>','Neon','</p>'],solRu:['<style>','p',' { ','color: yellow;',' }','</style>','<p>','Неон','</p>'],dist:['h2','background-color: yellow;']},
          {id:'ch1.cascade.descendant',reward:260,titleEn:'Cascade 2: Inside main',titleRu:'Каскад 2: Абзац внутри main',descEn:'Create main with paragraph “Inside” and a paragraph “Outside” after it. Color only the inside paragraph cyan using a descendant selector.',descRu:'Создай main с абзацем «Внутри» и абзац «Снаружи» после него. Контекстным селектором сделай голубым только текст внутри main.',
           solEn:['<style>','main p',' { ','color: cyan;',' }','</style>','<main>','<p>','Inside','</p>','</main>','<p>','Outside','</p>'],solRu:['<style>','main p',' { ','color: cyan;',' }','</style>','<main>','<p>','Внутри','</p>','</main>','<p>','Снаружи','</p>'],dist:['p','main']},
          {id:'ch1.cascade.inherit',reward:270,titleEn:'Cascade 3: Inherit color',titleRu:'Каскад 3: Наследуем цвет',descEn:'Put the paragraph “Hello” inside main. Color main lime so the paragraph inherits it.',descRu:'Помести абзац «Привет» внутрь main. Задай main цвет lime, чтобы абзац его унаследовал.',
           solEn:['<style>','main',' { ','color: lime;',' }','</style>','<main>','<p>','Hello','</p>','</main>'],solRu:['<style>','main',' { ','color: lime;',' }','</style>','<main>','<p>','Привет','</p>','</main>'],dist:['p','background-color: lime;']},
          {id:'ch1.cascade.child',reward:280,titleEn:'Cascade 4: Child color',titleRu:'Каскад 4: Собственный цвет потомка',descEn:'Make main lime, but set its paragraph “Hello” to yellow with its own rule.',descRu:'Задай main цвет lime, а его абзацу «Привет» — собственный жёлтый цвет.',
           solEn:['<style>','main',' { ','color: lime;',' } ','p',' { ','color: yellow;',' }','</style>','<main>','<p>','Hello','</p>','</main>'],solRu:['<style>','main',' { ','color: lime;',' } ','p',' { ','color: yellow;',' }','</style>','<main>','<p>','Привет','</p>','</main>'],dist:['color: cyan;']},
          {id:'ch1.cascade.specific',reward:290,titleEn:'Cascade 5: Specificity',titleRu:'Каскад 5: Более точный селектор',descEn:'Color all paragraphs yellow, then color paragraphs inside main cyan. Add a paragraph “Inside” in main and “Outside” after it.',descRu:'Сделай все абзацы жёлтыми, а абзацы внутри main — голубыми. Добавь «Внутри» в main и «Снаружи» после него.',
           solEn:['<style>','p',' { ','color: yellow;',' } ','main p',' { ','color: cyan;',' }','</style>','<main>','<p>','Inside','</p>','</main>','<p>','Outside','</p>'],solRu:['<style>','p',' { ','color: yellow;',' } ','main p',' { ','color: cyan;',' }','</style>','<main>','<p>','Внутри','</p>','</main>','<p>','Снаружи','</p>'],dist:['main','color: lime;']},
          {id:'ch1.cascade.order',reward:300,titleEn:'Cascade 6: Last rule',titleRu:'Каскад 6: Последнее правило',descEn:'Create two rules for p: first yellow, then cyan. Add a paragraph “Neon” and observe which color wins.',descRu:'Создай два правила для p: сначала жёлтый цвет, затем голубой. Добавь абзац «Неон» и посмотри, какой цвет победит.',
           solEn:['<style>','p',' { ','color: yellow;',' } ','p',' { ','color: cyan;',' }','</style>','<p>','Neon','</p>'],solRu:['<style>','p',' { ','color: yellow;',' } ','p',' { ','color: cyan;',' }','</style>','<p>','Неон','</p>'],dist:['main','color: lime;']}
        ]
      });

      DISTRICTS.push({
        id:14, level:4, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'Container Pier', nameRu:'Причал контейнеров',
        topicEn:'Block and inline elements, div and float', topicRu:'Блочные и строчные элементы, div и float',
        tags:'div, span, display, float, clear',
        loreEn:'Welcome aboard! Imagine div as a shipping container on the deck: place headings, paragraphs, tables or pictures inside, then watch other content wrap around a floated container.',
        loreRu:'Добро пожаловать на причал! Представь div большим морским контейнером на палубе: внутрь можно погрузить заголовки, абзацы, таблицы и картинки. Затем посмотрим, как текст обтекает контейнер, сдвинутый к краю.',
        cards:[
          {tag:'Блочный элемент',origEn:'Block element',origRu:'Блочный элемент',whyEn:'A block normally starts on a new line and fills the available width when its width is auto. Examples include div, p and headings.',whyRu:'Блочный элемент обычно начинается с новой строки и при автоматической ширине занимает доступную ширину. Примеры: div, p и заголовки.',ex:'<div style="background:#27446a;padding:5px">Первый блок</div><div style="background:#4a285a;padding:5px">Второй блок</div>'},
          {tag:'Строчный элемент',origEn:'Inline element',origRu:'Строчный элемент',whyEn:'Inline content flows within a line with surrounding text. Examples include span, links and bold text. Elements may wrap to another line when needed.',whyRu:'Строчный элемент располагается в строке рядом с текстом. Примеры: span, ссылки и выделенный текст. При нехватке места строка может переноситься.',ex:'<span>Текст <span style="color:#ff2a85">рядом</span> в строке</span>'},
          {tag:'<div> и <span>',origEn:'Shipping container and label',origRu:'Морской контейнер и наклейка',whyEn:'Think of div as a shipping container: it can hold headings, paragraphs, tables and pictures. span is like a small label around words in a line. Neither has special semantic meaning by itself.',whyRu:'Представь div как большой металлический контейнер: внутрь можно сложить заголовки h1, абзацы p, таблицы table и картинки img. А span — как маленькая наклейка вокруг слов в строке. Сами по себе div и span не добавляют смыслового значения.',ex:'<div style="border:3px solid cyan;background:#243f58;padding:8px">📦 DIV<br>📄 p · ▦ table · 🖼️ img</div>'},
          {tag:'display',origEn:'Display mode',origRu:'Режим отображения',whyEn:'CSS display controls how an element participates in layout. For example, block and inline can change its outer display type.',whyRu:'Свойство CSS display управляет участием элемента в расположении. Например, block и inline могут изменить внешний тип отображения.',ex:'<span>display: block / inline</span>'},
          {tag:'float: left / right',origEn:'A container at the deck edge',origRu:'Контейнер у борта',whyEn:'Like moving a container to one side of a deck, float: left or right moves an element toward that side of its containing block. Text and other inline content can wrap beside it if there is room; float: none is the default.',whyRu:'Представь, что контейнер передвинули к борту корабля: float: left прижимает элемент влево, float: right — вправо внутри его родительского блока. Если рядом достаточно места, текст, ссылка или картинка могут обтекать его сбоку. По умолчанию float: none.',ex:'<div style="overflow:auto;background:#22314b;padding:8px"><span style="float:left;background:#cc4a6f;padding:8px;margin-right:8px">📦 DIV</span>Текст и ссылка могут разместиться рядом с контейнером.</div>'},
          {tag:'clear: both',origEn:'Stop wrapping',origRu:'Отмена обтекания',whyEn:'clear: both places an element below preceding left and right floats. For modern general layouts, Flexbox or Grid is usually more suitable than float.',whyRu:'clear: both размещает элемент ниже предшествующих плавающих элементов с обеих сторон. Для общей компоновки страницы сейчас чаще подходят Flexbox или Grid.',ex:'<span>🖼️ текст → новая строка ниже</span>'}
        ],
        missions:[
          {id:'ch2.layout.div',reward:300,titleEn:'Chapter 2, level 4: A block',titleRu:'Глава 2, уровень 4: Создай блок',descEn:'Create a div containing the paragraph “Garage”.',descRu:'Создай блок div и помести в него абзац «Гараж».',
           solEn:['<div>','<p>','Garage','</p>','</div>'],solRu:['<div>','<p>','Гараж','</p>','</div>'],dist:['<span>','</span>']},
          {id:'ch2.layout.span',reward:310,titleEn:'Chapter 2, level 4: Inline text',titleRu:'Глава 2, уровень 4: Фрагмент строки',descEn:'Create a paragraph “Neon City” and wrap only “City” in a span.',descRu:'Создай абзац «Неон Город» и оберни только слово «Город» в span.',
           solEn:['<p>','Neon ','<span>','City','</span>','</p>'],solRu:['<p>','Неон ','<span>','Город','</span>','</p>'],dist:['<div>','</div>']},
          {id:'ch2.layout.left',reward:320,titleEn:'Chapter 2, level 4: Image on the left',titleRu:'Глава 2, уровень 4: Картинка слева',descEn:'Place car.png with alternative text “Car” on the left so the paragraph “Neon road” wraps alongside it.',descRu:'Размести картинку car.png с описанием «Машина» слева, чтобы абзац «Неоновая дорога» обтекал её сбоку.',
           solEn:['<img ','src="car.png" ','alt="Car" ','style="float: left;"','>','<p>','Neon road','</p>'],solRu:['<img ','src="car.png" ','alt="Машина" ','style="float: left;"','>','<p>','Неоновая дорога','</p>'],dist:['style="float: right;"','</img>']},
          {id:'ch2.layout.right',reward:330,titleEn:'Chapter 2, level 4: Image on the right',titleRu:'Глава 2, уровень 4: Картинка справа',descEn:'Place car.png with alternative text “Car” on the right and add the paragraph “City route”.',descRu:'Размести картинку car.png с описанием «Машина» справа и добавь абзац «Городской маршрут».',
           solEn:['<img ','src="car.png" ','alt="Car" ','style="float: right;"','>','<p>','City route','</p>'],solRu:['<img ','src="car.png" ','alt="Машина" ','style="float: right;"','>','<p>','Городской маршрут','</p>'],dist:['style="float: left;"','</img>']},
          {id:'ch2.layout.clear',reward:340,titleEn:'Chapter 2, level 4: Below the image',titleRu:'Глава 2, уровень 4: Ниже картинки',descEn:'Float car.png left with alternative text “Car”, then place paragraph “Finish” below the float using clear on both sides.',descRu:'Размести car.png слева с описанием «Машина», а затем помести абзац «Финиш» ниже картинки с помощью clear для обеих сторон.',
           solEn:['<img ','src="car.png" ','alt="Car" ','style="float: left;"','>','<p ','style="clear: both;"','>','Finish','</p>'],solRu:['<img ','src="car.png" ','alt="Машина" ','style="float: left;"','>','<p ','style="clear: both;"','>','Финиш','</p>'],dist:['style="clear: none;"','style="float: right;"']}
        ]
      });

      DISTRICTS.push({
        id:15, level:5, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'Container Dockyard', nameRu:'Причал: покраска контейнеров',
        topicEn:'Size, border and background of a div', topicRu:'Размеры, рамка и цвет фона контейнера div',
        tags:'div, width, height, border, background-color',
        loreEn:'At the dockyard, give your metal container a width and height, paint its walls and outline its edges.',
        loreRu:'На причале подготовим морской контейнер: зададим его ширину и высоту, покрасим стенки и выделим края рамкой.',
        cards:[
          {tag:'<div>',origEn:'Shipping container',origRu:'Грузовой контейнер',whyEn:'div is like a metal shipping container: it groups headings, paragraphs, tables or images. CSS can resize and paint the box.',whyRu:'div похож на металлический морской контейнер: в нём можно объединить заголовки, абзацы, таблицы и картинки. С помощью CSS изменим размеры и покрасим его.',ex:'<div style="background:#294267;border:2px solid cyan;padding:8px">📦 DIV: p · h1 · table · img</div>'},
          {tag:'width · height',origEn:'Width and height',origRu:'Ширина и высота',whyEn:'width sets the width and height sets the height. CSS px denotes CSS pixels; percentages depend on the containing block.',whyRu:'width задаёт ширину, height — высоту. В CSS единица px означает CSS-пиксели; проценты зависят от содержащего блока.',ex:'<div style="width:120px;height:35px;background:#274b70">120 × 35</div>'},
          {tag:'border',origEn:'Container edges',origRu:'Края контейнера',whyEn:'A border outlines the container. 2px is thickness, solid is a solid line and cyan is a color.',whyRu:'border выделяет края контейнера. В записи рамки 2px — толщина, solid — сплошная линия, cyan — цвет.',ex:'<div style="border:2px solid cyan;padding:5px">Края контейнера</div>'},
          {tag:'background-color',origEn:'Paint the container',origRu:'Покраска контейнера',whyEn:'background-color paints the background. Text color is controlled separately with color.',whyRu:'background-color как краска: задаёт цвет фона контейнера. Цвет букв задаётся отдельно свойством color.',ex:'<div style="background-color:#833a77;padding:5px">Покрашенный контейнер</div>'},
          {tag:'style="…"',origEn:'Multiple CSS declarations',origRu:'Несколько свойств',whyEn:'Put multiple declarations in one style attribute. A colon separates property and value, semicolons separate declarations.',whyRu:'Несколько свойств записывают в одном атрибуте style. Двоеточие отделяет свойство от значения, точки с запятой разделяют правила.',ex:'<span>width: …; height: …;</span>'}
        ],
        missions:[
          {id:'ch2.box.width',reward:350,titleEn:'Chapter 2, level 5: Container width',titleRu:'Глава 2, уровень 5: Ширина контейнера',descEn:'Create a div with “Garage” and set its width to 140 CSS pixels.',descRu:'Создай div с текстом «Гараж» и задай ему ширину 140 CSS-пикселей.',
           solEn:['<div ','style="width: 140px;"','>','Garage','</div>'],solRu:['<div ','style="width: 140px;"','>','Гараж','</div>'],dist:['style="height: 140px;"','</span>']},
          {id:'ch2.box.size',reward:360,titleEn:'Chapter 2, level 5: Container dimensions',titleRu:'Глава 2, уровень 5: Ширина и высота',descEn:'Create a div with “Box”, width 140px and height 60px.',descRu:'Создай div с текстом «Коробка», шириной 140px и высотой 60px.',
           solEn:['<div ','style="width: 140px; height: 60px;"','>','Box','</div>'],solRu:['<div ','style="width: 140px; height: 60px;"','>','Коробка','</div>'],dist:['style="width: 60px; height: 140px;"','</span>']},
          {id:'ch2.box.border',reward:370,titleEn:'Chapter 2, level 5: Border',titleRu:'Глава 2, уровень 5: Рамка контейнера',descEn:'Create a div with “Neon” and a solid cyan border 2px thick.',descRu:'Создай div с текстом «Неон» и сплошной голубой рамкой cyan толщиной 2px.',
           solEn:['<div ','style="border: 2px solid cyan;"','>','Neon','</div>'],solRu:['<div ','style="border: 2px solid cyan;"','>','Неон','</div>'],dist:['style="background-color: cyan;"','</span>']},
          {id:'ch2.box.background',reward:380,titleEn:'Chapter 2, level 5: Background',titleRu:'Глава 2, уровень 5: Заливка контейнера',descEn:'Create a div with “City” and a navy background.',descRu:'Создай div с текстом «Город» и тёмно-синим фоном navy.',
           solEn:['<div ','style="background-color: navy;"','>','City','</div>'],solRu:['<div ','style="background-color: navy;"','>','Город','</div>'],dist:['style="color: navy;"','</span>']},
          {id:'ch2.box.combine',reward:400,titleEn:'Chapter 2, level 5: Complete container',titleRu:'Глава 2, уровень 5: Готовый контейнер',descEn:'Create a div with “Garage”, width 140px, height 60px, a solid cyan 2px border and navy background.',descRu:'Создай div «Гараж» шириной 140px и высотой 60px, со сплошной рамкой cyan толщиной 2px и фоном navy.',
           solEn:['<div ','style="width: 140px; height: 60px; border: 2px solid cyan; background-color: navy;"','>','Garage','</div>'],solRu:['<div ','style="width: 140px; height: 60px; border: 2px solid cyan; background-color: navy;"','>','Гараж','</div>'],dist:['style="color: cyan;"','</span>']}
        ]
      });
      DISTRICTS[14].missions.push({
        id:'ch2.layout.container-float', reward:350,
        titleEn:'Chapter 2, level 4: Container at the side', titleRu:'Глава 2, уровень 4: Контейнер у борта',
        descEn:'Place a div with “Cargo” at the left edge using float. Add a paragraph “Port” after it so text can wrap beside the container.',
        descRu:'Размести div с текстом «Груз» у левого края с помощью float. После контейнера добавь абзац «Причал», чтобы текст мог обтекать его сбоку.',
        solEn:['<div ','style="float: left;"','>','Cargo','</div>','<p>','Port','</p>'],
        solRu:['<div ','style="float: left;"','>','Груз','</div>','<p>','Причал','</p>'],
        dist:['style="float: right;"','</span>']
      });
      DISTRICTS.push({
        id:16, level:6, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'Cargo Sorting Pier', nameRu:'Причал смысловых контейнеров',
        topicEn:'Meaningful page sections: section, article, aside and span',
        topicRu:'Смысловые контейнеры: section, article, aside и span',
        tags:'<section>, <article>, <aside>, <span>',
        loreEn:'At the sorting pier, labels tell us what each cargo container carries. HTML elements can also tell the browser what kind of content they contain.',
        loreRu:'На сортировочном причале у контейнеров есть понятные назначения. Так и смысловые теги помогают браузеру и человеку понять, что находится внутри.',
        cards:[
          {tag:'<section>',origEn:'Thematic section',origRu:'Раздел по одной теме',whyEn:'Like a large area sorting related cargo, section groups content on one theme, usually with a heading. It can contain articles and other elements; it is not required to be physically larger.',whyRu:'Как большой отсек для груза одной темы, section объединяет связанное содержимое — обычно с заголовком. Внутри могут быть статьи и другие элементы; размер на экране не обязан быть большим.',ex:'<section style="border:2px solid cyan;padding:6px"><b>📦 Раздел: новости порта</b><p>Статьи об одном событии</p></section>'},
          {tag:'<article>',origEn:'Independent content',origRu:'Самостоятельный материал',whyEn:'Like a container that can travel on its own, article holds a self-contained item: a news story, blog post or product review. It may be inside a section or stand alone.',whyRu:'Как контейнер, который можно отправить отдельно, article содержит самостоятельный материал: новость, запись блога или отзыв. Он может находиться внутри section или отдельно.',ex:'<article style="border:2px solid #ffd166;padding:6px">🚢 Новость порта: корабль прибыл</article>'},
          {tag:'<aside>',origEn:'Related extra information',origRu:'Дополнительная информация',whyEn:'Like a small side container, aside holds related supplementary content, such as a tip, sidebar or relevant advertisement. Its appearance and size are set with CSS.',whyRu:'Как отдельный контейнер сбоку, aside хранит дополнительную информацию по теме: подсказку, боковой блок или подходящую рекламу. Размер и положение задаются через CSS.',ex:'<aside style="border:2px solid #ff2a85;padding:6px">📌 Совет: проверь маршрут</aside>'},
          {tag:'<div>',origEn:'General container',origRu:'Обычный контейнер',whyEn:'Use div to group content when no more meaningful structural element fits. Semantic elements express purpose, not importance to every visitor.',whyRu:'div пригодится для группировки, когда подходящего смыслового тега нет. Выбор смыслового тега зависит от назначения содержимого, а не от того, нужно ли оно каждому посетителю.',ex:'<div>📦 Обычный контейнер</div>'},
          {tag:'<span>',origEn:'Inline label',origRu:'Строчная метка',whyEn:'span wraps a fragment inside text without starting a new block. It has no special meaning by itself; use it to style part of a sentence.',whyRu:'span похож на маленькую наклейку: оборачивает часть текста внутри строки, не создавая новый блок. Сам по себе не добавляет смысла; его удобно использовать для оформления отдельных слов.',ex:'<p>Груз: <span style="color:#ffd166">срочный</span> рейс</p>'}
        ],
        missions:[
          {id:'ch2.semantic.section',reward:380,titleEn:'Chapter 2, level 6: A section',titleRu:'Глава 2, уровень 6: Раздел порта',descEn:'Create a thematic section with an h2 heading “Port news”.',descRu:'Создай тематический раздел с заголовком h2 «Новости порта».',
           solEn:['<section>','<h2>','Port news','</h2>','</section>'],solRu:['<section>','<h2>','Новости порта','</h2>','</section>'],dist:['<aside>','</article>']},
          {id:'ch2.semantic.article',reward:390,titleEn:'Chapter 2, level 6: A news story',titleRu:'Глава 2, уровень 6: Самостоятельная новость',descEn:'Create an independent article with an h2 heading “Ship arrived” and a paragraph “Cargo is here”.',descRu:'Создай самостоятельную новость с заголовком h2 «Корабль прибыл» и абзацем «Груз на месте».',
           solEn:['<article>','<h2>','Ship arrived','</h2>','<p>','Cargo is here','</p>','</article>'],solRu:['<article>','<h2>','Корабль прибыл','</h2>','<p>','Груз на месте','</p>','</article>'],dist:['<section>','</aside>']},
          {id:'ch2.semantic.aside',reward:400,titleEn:'Chapter 2, level 6: A side note',titleRu:'Глава 2, уровень 6: Подсказка сбоку',descEn:'Create a supplementary note containing the paragraph “Check the route”.',descRu:'Создай блок с дополнительной подсказкой и абзацем «Проверь маршрут».',
           solEn:['<aside>','<p>','Check the route','</p>','</aside>'],solRu:['<aside>','<p>','Проверь маршрут','</p>','</aside>'],dist:['<article>','</section>']},
          {id:'ch2.semantic.span',reward:410,titleEn:'Chapter 2, level 6: A label in a line',titleRu:'Глава 2, уровень 6: Наклейка в строке',descEn:'Create a paragraph “Cargo: urgent” and wrap only “urgent” in span.',descRu:'Создай абзац «Груз: срочный» и оберни только слово «срочный» в span.',
           solEn:['<p>','Cargo: ','<span>','urgent','</span>','</p>'],solRu:['<p>','Груз: ','<span>','срочный','</span>','</p>'],dist:['<div>','</div>']},
          {id:'ch2.semantic.span.color',reward:420,titleEn:'Chapter 2, level 6: Color the label',titleRu:'Глава 2, уровень 6: Цветная наклейка',descEn:'Create the paragraph “Cargo: urgent” and use span to make only “urgent” yellow.',descRu:'Создай абзац «Груз: срочный» и с помощью span сделай только слово «срочный» жёлтым.',
           solEn:['<p>','Cargo: ','<span ','style="color: yellow;"','>','urgent','</span>','</p>'],solRu:['<p>','Груз: ','<span ','style="color: yellow;"','>','срочный','</span>','</p>'],dist:['style="background-color: yellow;"','</div>']},
          {id:'ch2.semantic.nested',reward:430,titleEn:'Chapter 2, level 6: Sort cargo',titleRu:'Глава 2, уровень 6: Раздел и статья',descEn:'Create a thematic section with an h2 “News” and an independent article containing the paragraph “Ship arrived”.',descRu:'Создай тематический раздел с заголовком h2 «Новости» и самостоятельной статьёй с абзацем «Корабль прибыл».',
           solEn:['<section>','<h2>','News','</h2>','<article>','<p>','Ship arrived','</p>','</article>','</section>'],solRu:['<section>','<h2>','Новости','</h2>','<article>','<p>','Корабль прибыл','</p>','</article>','</section>'],dist:['<aside>','</div>']}
        ]
      });
      const flexPractice = [
        ['start','к началу главной оси','at the start of the main axis','flex-start'],
        ['center','по центру главной оси','at the center of the main axis','center'],
        ['end','к концу главной оси','at the end of the main axis','flex-end']
      ];
      DISTRICTS.push({
        id:17, level:7, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'Flex Loading Deck', nameRu:'Палуба Flex-контейнеров',
        topicEn:'Flex containers and main-axis alignment', topicRu:'Flex-контейнеры и выравнивание по главной оси',
        tags:'display: flex, justify-content, flex-start, center, flex-end',
        loreEn:'On the loading deck, line cargo up in a row and move the group to the start, center or end of the main axis.',
        loreRu:'На погрузочной палубе выстроим грузы в ряд и передвинем группу к началу, центру или концу главной оси.',
        cards:[
          {tag:'display: flex',origEn:'Flex container',origRu:'Flex-контейнер',whyEn:'Set display: flex on the parent container. Its direct children become flex items; by default they are arranged in a row along the main axis.',whyRu:'Задай display: flex родительскому контейнеру. Его непосредственные дочерние элементы станут flex-элементами и по умолчанию выстроятся в ряд вдоль главной оси.',ex:'<div style="display:flex;gap:5px"><span style="background:#a44177;padding:6px">📦 1</span><span style="background:#386a96;padding:6px">📦 2</span></div>'},
          {tag:'justify-content',origEn:'Main-axis alignment',origRu:'Выравнивание по главной оси',whyEn:'justify-content distributes free space along the main axis. Its direction depends on flex-direction and the writing direction: the start is not always the left edge.',whyRu:'justify-content распределяет свободное место вдоль главной оси. Направление оси зависит от flex-direction и направления письма: начало не всегда слева.',ex:'<span>начало ← главная ось → конец</span>'},
          {tag:'flex-start',origEn:'Start',origRu:'В начале оси',whyEn:'Items are packed at the start of the main axis. The default value is normal, which usually behaves like start in flex layout.',whyRu:'Элементы прижимаются к началу главной оси. Значение по умолчанию normal в обычной flex-разметке обычно ведёт себя как начало оси.',ex:'<div style="display:flex;justify-content:flex-start;background:#1d2b45"><span>📦 📦</span></div>'},
          {tag:'center',origEn:'Center',origRu:'По центру',whyEn:'Items are packed at the center of the main axis.',whyRu:'Элементы собираются по центру главной оси.',ex:'<div style="display:flex;justify-content:center;background:#1d2b45"><span>📦 📦</span></div>'},
          {tag:'flex-end',origEn:'End',origRu:'В конце оси',whyEn:'Items are packed at the end of the main axis.',whyRu:'Элементы прижимаются к концу главной оси.',ex:'<div style="display:flex;justify-content:flex-end;background:#1d2b45"><span>📦 📦</span></div>'}
        ],
        missions:[
          {id:'ch2.flex.display',reward:440,titleEn:'Chapter 2, level 7: Line up cargo',titleRu:'Глава 2, уровень 7: Грузы в ряд',descEn:'Create a div containing two span elements “A” and “B”. Make the parent a flex container.',descRu:'Создай div с двумя span «А» и «Б». Сделай родительский div flex-контейнером.',
           solEn:['<div ','style="display: flex;"','>','<span>','A','</span>','<span>','B','</span>','</div>'],solRu:['<div ','style="display: flex;"','>','<span>','А','</span>','<span>','Б','</span>','</div>'],dist:['style="display: block;"','</p>']},
          ...flexPractice.map(([id,ru,en,value],i)=>({
            id:'ch2.flex.'+id,reward:450+i*10,
            titleEn:'Chapter 2, level 7: '+en,titleRu:'Глава 2, уровень 7: '+ru,
            descEn:'Create a flex div containing two span elements “A” and “B”. Align the items '+en+'.',
            descRu:'Создай flex-контейнер div с двумя span «А» и «Б». Выровняй элементы '+ru+'.',
            solEn:['<div ','style="display: flex; justify-content: '+value+';"','>','<span>','A','</span>','<span>','B','</span>','</div>'],
            solRu:['<div ','style="display: flex; justify-content: '+value+';"','>','<span>','А','</span>','<span>','Б','</span>','</div>'],
            dist:['style="display: block;"','</p>']
          }))
        ]
      });
      DISTRICTS.push({
        id:18, level:8, chapter:'borders', islandEn:'Chapter 2', islandRu:'Глава 2',
        nameEn:'Flex Cargo Yard', nameRu:'Склад гибкой погрузки',
        topicEn:'Flex wrapping and space distribution', topicRu:'Перенос flex-элементов и распределение промежутков',
        tags:'flex-wrap: wrap, justify-content: space-between, space-around',
        loreEn:'When cargo does not fit on one row, allow it onto another. Then try two ways to distribute spare space.',
        loreRu:'Если грузы не помещаются в один ряд, разрешим перенос на следующий. Затем распределим свободное место двумя способами.',
        cards:[
          {tag:'flex-wrap: wrap',origEn:'Wrap items',origRu:'Перенос элементов',whyEn:'On a flex container, wrap allows items to form another line when they do not fit. The default nowrap keeps a single flex line; items may shrink or overflow.',whyRu:'У flex-контейнера wrap разрешает перенос элементов на новую строку, если они не помещаются. По умолчанию nowrap оставляет одну flex-строку: элементы могут сжиматься или выходить за край.',ex:'<div style="display:flex;flex-wrap:wrap;width:120px;gap:4px"><span style="background:#a44177;padding:5px">Груз 1</span><span style="background:#386a96;padding:5px">Груз 2</span><span style="background:#638549;padding:5px">Груз 3</span></div>'},
          {tag:'space-between',origEn:'Space between',origRu:'Промежутки между элементами',whyEn:'Distributes available free space evenly between items. With multiple items, the first and last sit at the axis edges when there is free space.',whyRu:'Распределяет свободное место равными промежутками между элементами. Если элементов несколько и есть свободное место, первый и последний стоят у краёв оси.',ex:'<div style="display:flex;justify-content:space-between;background:#1d2b45"><span>📦</span><span>📦</span><span>📦</span></div>'},
          {tag:'space-around',origEn:'Space around',origRu:'Промежутки вокруг элементов',whyEn:'Distributes free space around items. For equal-sized surrounding spaces, gaps between neighboring items are twice the edge spaces.',whyRu:'Распределяет свободное место вокруг элементов: промежуток между соседями получается вдвое больше отступа у каждого края.',ex:'<div style="display:flex;justify-content:space-around;background:#1d2b45"><span>📦</span><span>📦</span><span>📦</span></div>'},
          {tag:'Свободное место',origEn:'Free space',origRu:'Почему иногда разницы не видно',whyEn:'Space distribution is visible only when the container has free space on the main axis. Each wrapped flex line is distributed separately.',whyRu:'Распределение заметно, когда вдоль главной оси осталось свободное место. Если элементов несколько строк, свободное место распределяется в каждой строке отдельно.',ex:'<span>📦 ← свободное место → 📦</span>'}
        ],
        missions:[
          {id:'ch2.wrap.wrap',reward:480,titleEn:'Chapter 2, level 8: Wrap cargo',titleRu:'Глава 2, уровень 8: Перенос грузов',descEn:'Create a 120px-wide flex div with three spans: “Cargo 1”, “Cargo 2” and “Cargo 3”. Allow the items to wrap.',descRu:'Создай flex-контейнер div шириной 120px с тремя span: «Груз 1», «Груз 2», «Груз 3». Разреши перенос элементов.',
           solEn:['<div ','style="display: flex; width: 120px; flex-wrap: wrap;"','>','<span>','Cargo 1','</span>','<span>','Cargo 2','</span>','<span>','Cargo 3','</span>','</div>'],solRu:['<div ','style="display: flex; width: 120px; flex-wrap: wrap;"','>','<span>','Груз 1','</span>','<span>','Груз 2','</span>','<span>','Груз 3','</span>','</div>'],dist:['style="display: flex; flex-wrap: nowrap;"','</p>']},
          {id:'ch2.wrap.between',reward:490,titleEn:'Chapter 2, level 8: Between cargo',titleRu:'Глава 2, уровень 8: Между грузами',descEn:'Create a 180px-wide flex div with spans “A”, “B”, “C”. Distribute free space equally between them.',descRu:'Создай flex-контейнер div шириной 180px со span «А», «Б», «В». Равномерно распредели свободное место между ними.',
           solEn:['<div ','style="display: flex; width: 180px; justify-content: space-between;"','>','<span>','A','</span>','<span>','B','</span>','<span>','C','</span>','</div>'],solRu:['<div ','style="display: flex; width: 180px; justify-content: space-between;"','>','<span>','А','</span>','<span>','Б','</span>','<span>','В','</span>','</div>'],dist:['style="justify-content: space-around;"','</p>']},
          {id:'ch2.wrap.around',reward:500,titleEn:'Chapter 2, level 8: Around cargo',titleRu:'Глава 2, уровень 8: Вокруг грузов',descEn:'Create a 180px-wide flex div with spans “A”, “B”, “C”. Distribute free space around the items.',descRu:'Создай flex-контейнер div шириной 180px со span «А», «Б», «В». Распредели свободное место вокруг элементов.',
           solEn:['<div ','style="display: flex; width: 180px; justify-content: space-around;"','>','<span>','A','</span>','<span>','B','</span>','<span>','C','</span>','</div>'],solRu:['<div ','style="display: flex; width: 180px; justify-content: space-around;"','>','<span>','А','</span>','<span>','Б','</span>','<span>','В','</span>','</div>'],dist:['style="justify-content: space-between;"','</p>']}
        ]
      });


      /* ==================== 5. BUG HACK (10 TASKS) & BUG CHASE ==================== */
      const BUG_TASKS = [
        { topicEn: 'Level 1 • HTML', topicRu: 'Уровень 1 • HTML', titleEn: 'Unclosed Bold Tag <b>', titleRu: 'Незакрытый жирный тег <b>', descEn: 'The whole paragraph turned bold! Fix the closing tag.', descRu: 'Весь абзац стал жирным! Исправь закрывающий тег.', before: '<p>Palm Beach — <b>super', broken: '<b>', after: ' spot!</p>', opts: ['</b>', '<b/>', '</i>'], ans: '</b>', ruleEn: 'A closing tag uses a forward slash: </b>.', ruleRu: 'Закрывающий тег пишется со слэшем: </b>.', reward: 100 },
        { topicEn: 'Level 2 • HTML', topicRu: 'Уровень 2 • HTML', titleEn: 'Broken List Closing Tag', titleRu: 'Сломанный закрывающий тег списка', descEn: 'The closing tag for an unordered list <ul> is missing its slash.', descRu: 'Маркированный список <ul> закрыли без слэша.', before: '<ul><li>Turbo</li>', broken: '<ul>', after: '', opts: ['</ul>', '</ol>', '</li>'], ans: '</ul>', ruleEn: 'Close an unordered list with </ul>.', ruleRu: 'Маркированный список закрывается тегом </ul>.', reward: 110 },
        { topicEn: 'Level 3 • HTML', topicRu: 'Уровень 3 • HTML', titleEn: 'Wrong Image Attribute', titleRu: 'Сломанный атрибут картинки', descEn: 'The car image failed — wrong attribute on <img>.', descRu: 'Спорткар не отображается — в <img> перепутали атрибут.', before: '<img ', broken: 'href="car.png"', after: ' alt="Car">', opts: ['src="car.png"', 'img="car.png"', 'link="car.png"'], ans: 'src="car.png"', ruleEn: 'Image file paths in <img> always use src.', ruleRu: 'Путь к картинке в <img> всегда задаётся через src.', reward: 115 },
        { topicEn: 'Level 4 • HTML', topicRu: 'Уровень 4 • HTML', titleEn: 'Unclosed Table Row', titleRu: 'Забыли закрыть строку таблицы', descEn: 'The table row needs a closing tag. Choose the right one.', descRu: 'Строка таблицы не закрыта. Выбери подходящий закрывающий тег.', before: '<table><tr><td>Neon</td><td>300$</td>', broken: '<tr>', after: '</table>', opts: ['</tr>', '</td>', '</table>'], ans: '</tr>', ruleEn: 'Every table row <tr> ends with </tr>.', ruleRu: 'Строка таблицы <tr> закрывается тегом </tr>.', reward: 130 },
        { topicEn: 'Level 5 • CSS', topicRu: 'Уровень 5 • CSS', titleEn: 'Syntax Error in style', titleRu: 'Ошибка в синтаксисе style', descEn: 'Used = instead of a colon inside style!', descRu: 'Между свойством и значением поставили = вместо двоеточия!', before: '<h2 ', broken: 'style="color = yellow;"', after: '>NEON CITY</h2>', opts: ['style="color: yellow;"', 'style="color - yellow;"', 'color="yellow"'], ans: 'style="color: yellow;"', ruleEn: 'Separate CSS property and value with a colon: color: yellow;.', ruleRu: 'Свойство и значение в CSS разделяются двоеточием: color: yellow;.', reward: 145 },
        { topicEn: 'Level 6 • HTML', topicRu: 'Уровень 6 • HTML', titleEn: 'Unclosed Span Tag', titleRu: 'Незакрытый тег <span>', descEn: 'Highlight only the word PRO inside the heading.', descRu: 'Выдели только слово PRO внутри заголовка.', before: '<h3>Rank: <span>PRO', broken: '<span>', after: '</h3>', opts: ['</span>', '</div>', '</h3>'], ans: '</span>', ruleEn: 'Close inline wrappers with </span>.', ruleRu: 'Строчный тег <span> закрывается с помощью </span>.', reward: 155 },
        { topicEn: 'Level 8 • CSS', topicRu: 'Уровень 8 • CSS', titleEn: 'Missing Size Unit', titleRu: 'Потерялись единицы размера', descEn: 'The heading should be 28 pixels high. Choose the correct way to write its size.', descRu: 'Размер заголовка должен быть 28 пикселей. Выбери подходящую запись.', before: '<h2 style="font-size: ', broken: '28', after: ';">NEON CSS</h2>', opts: ['28px', '28kg', '28#'], ans: '28px', ruleEn: 'In this example, use pixels: font-size: 28px;. Other units such as rem and em also work.', ruleRu: 'В этом примере используем пиксели: font-size: 28px;. Также можно использовать rem и em.', reward: 165 },
        { topicEn: 'Level 9 • CSS', topicRu: 'Уровень 9 • CSS', titleEn: 'Wrong Corner Rounding Property', titleRu: 'Перепутали скругление углов', descEn: 'The card should have rounded corners. Choose the property that controls their shape.', descRu: 'У карточки должны быть скруглённые углы. Выбери свойство, которое отвечает за их форму.', before: '<div style="', broken: 'border-color: 16px;', after: '">Card</div>', opts: ['border-radius: 16px;', 'border-size: 16px;', 'round: 16px;'], ans: 'border-radius: 16px;', ruleEn: 'border-radius controls rounded corners.', ruleRu: 'За скругление углов отвечает свойство border-radius.', reward: 175 },
        { topicEn: 'Level 10 • CSS', topicRu: 'Уровень 10 • CSS', titleEn: 'Blocks Not in a Row', titleRu: 'Блоки не встают в ряд', descEn: 'The blocks should form a flexible row. Choose the correct display mode.', descRu: 'Блоки должны выстроиться гибким рядом. Выбери подходящий режим отображения.', before: '<div style="', broken: 'display: block;', after: ' gap: 12px;">...</div>', opts: ['display: flex;', 'display: table;', 'flex: row;'], ans: 'display: flex;', ruleEn: 'display: flex; aligns child items in a horizontal row.', ruleRu: 'Команда display: flex; выстраивает блоки в ряд.', reward: 185 },
        { topicEn: 'Level 11 • CSS', topicRu: 'Уровень 11 • CSS', titleEn: 'Invisible Opacity Value', titleRu: 'Неверное значение opacity', descEn: 'The block disappeared. Choose a value that makes it partially transparent.', descRu: 'Блок исчез. Выбери значение, при котором он будет полупрозрачным.', before: '<div style="background-color: #241038; ', broken: 'opacity: 0;', after: '">Glass</div>', opts: ['opacity: 0.85;', 'opacity: 85px;', 'opacity: #fff;'], ans: 'opacity: 0.85;', ruleEn: 'opacity ranges from 0 (invisible) to 1 (solid).', ruleRu: 'opacity принимает число от 0 до 1.', reward: 200 }
      ];

      // Match the updated lesson order.
      BUG_TASKS[1].topicEn = 'Level 7 • HTML';
      BUG_TASKS[1].topicRu = 'Уровень 7 • HTML';
      BUG_TASKS[3].topicEn = 'Level 2 • HTML';
      BUG_TASKS[3].topicRu = 'Уровень 2 • HTML';
      BUG_TASKS[0].topicEn = 'Level 3 • HTML';
      BUG_TASKS[0].topicRu = 'Уровень 3 • HTML';
      BUG_TASKS[2].topicEn = 'Level 1 • HTML';
      BUG_TASKS[2].topicRu = 'Уровень 1 • HTML';
      BUG_TASKS[4].topicEn = 'Level 4 • CSS';
      BUG_TASKS[4].topicRu = 'Уровень 4 • CSS';
      BUG_TASKS[5].topicEn = 'Level 7 • HTML';
      BUG_TASKS[5].topicRu = 'Уровень 7 • HTML';
      BUG_TASKS[6].topicEn = 'Level 5 • CSS';
      BUG_TASKS[6].topicRu = 'Уровень 5 • CSS';

      const CHASE_POOL = [
        { qEn: 'Largest main heading tag?', qRu: 'Самый крупный главный заголовок?', a: '<h1>', opts: ['<h1>', '<h3>', '<p>', '<div>'] },
        { qEn: 'Make text bold?', qRu: 'Сделать слово жирным?', a: '<b>', opts: ['<b>', '<i>', '<br>', '<td>'] },
        { qEn: 'Bulleted unordered list tag?', qRu: 'Тег маркированного списка?', a: '<ul>', opts: ['<ul>', '<ol>', '<li>', '<tr>'] },
        { qEn: 'Single item inside a list?', qRu: 'Один пункт внутри списка?', a: '<li>', opts: ['<li>', '<ul>', '<td>', '<span>'] },
        { qEn: 'Tag to insert an image?', qRu: 'Тег для вставки картинки?', a: '<img src="...">', opts: ['<img src="...">', '<a href="#">', '<td>', '<br>'] },
        { qEn: 'Tag for a clickable link?', qRu: 'Тег для кликабельной ссылки?', a: '<a href="#">', opts: ['<a href="#">', '<img src="...">', '<b>', '<span>'] },
        { qEn: 'Table column header cell?', qRu: 'Ячейка-заголовок столбца таблицы?', a: '<th>', opts: ['<th>', '<td>', '<tr>', '<h1>'] },
        { qEn: 'Single cell inside a table row?', qRu: 'Обычная ячейка в строке таблицы?', a: '<td>', opts: ['<td>', '<tr>', '<table>', '<span>'] },
        { qEn: 'Property for BACKGROUND color?', qRu: 'Свойство для цвета ФОНА?', a: 'background-color', opts: ['background-color', 'color', 'border', 'href'] },
        { qEn: 'Property for TEXT color?', qRu: 'Свойство для цвета ТЕКСТА?', a: 'color', opts: ['color', 'background-color', 'border', 'src'] },
        { qEn: 'Main block card container?', qRu: 'Главный блочный контейнер?', a: '<div>', opts: ['<div>', '<span>', '<br>', '<td>'] },
        { qEn: 'CSS property for font size?', qRu: 'CSS-свойство размера шрифта?', a: 'font-size', opts: ['font-size', 'font-family', 'padding', 'gap'] },
        { qEn: 'Inner space inside a border?', qRu: 'Внутренний отступ внутри рамки?', a: 'padding', opts: ['padding', 'margin', 'border-radius', 'opacity'] },
        { qEn: 'Outer space outside a border?', qRu: 'Внешний отступ снаружи рамки?', a: 'margin', opts: ['margin', 'padding', 'gap', 'box-shadow'] },
        { qEn: 'Round card corners?', qRu: 'Скругление углов рамки?', a: 'border-radius', opts: ['border-radius', 'border', 'box-shadow', 'transform'] },
        { qEn: 'Enable Flexbox row layout?', qRu: 'Включить гибкий ряд Flexbox?', a: 'display: flex;', opts: ['display: flex;', 'display: block;', 'justify-content', 'opacity: 1'] },
        { qEn: 'Spacing between Flexbox items?', qRu: 'Зазор между элементами во Flexbox?', a: 'gap', opts: ['gap', 'margin', 'padding', 'border'] },
        { qEn: 'Neon shadow around a box?', qRu: 'Неоновая тень вокруг блока?', a: 'box-shadow', opts: ['box-shadow', 'opacity', 'font-family', 'border'] }
      ];


      /* ==================== 6. EMBEDDED SVG ASSETS & CAR RENDERER ==================== */
      const SVG_IMAGES = {
        'marker.svg': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="6" fill="#4cd137"/><path d="M3.5 7l2.2 2.2L10.5 4.5" stroke="white" stroke-width="1.5" fill="none"/></svg>'),
        'car.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 95"><rect width="160" height="95" rx="10" fill="#1a0d2e"/><line x1="0" y1="78" x2="160" y2="78" stroke="#00f0ff" stroke-width="3"/><path d="M18,65 L36,44 L76,36 L116,44 L142,54 L145,68 L16,68 Z" fill="#ffd700" stroke="#050508" stroke-width="3.5"/><polygon points="46,46 74,40 100,46 100,53 42,53" fill="#00f0ff"/><circle cx="46" cy="68" r="12" fill="#18181b" stroke="#fff" stroke-width="3"/><circle cx="118" cy="68" r="12" fill="#18181b" stroke="#fff" stroke-width="3"/></svg>'),
        'cat.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 95"><rect width="120" height="95" rx="10" fill="#120d24"/><polygon points="28,40 34,12 52,30" fill="#ff2a85"/><polygon points="92,40 86,12 68,30" fill="#ff2a85"/><circle cx="60" cy="54" r="28" fill="#ffd700"/><rect x="38" y="44" width="44" height="13" rx="4" fill="#050508"/><rect x="41" y="47" width="17" height="7" rx="2" fill="#00f0ff"/><rect x="62" y="47" width="17" height="7" rx="2" fill="#00f0ff"/></svg>'),
        'palm.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 95"><rect width="120" height="95" rx="10" fill="#ff2a85"/><circle cx="60" cy="48" r="26" fill="#fff59d"/><path d="M56,82 Q60,55 66,34" stroke="#090710" stroke-width="7" fill="none"/><path d="M66,34 Q42,20 26,34 Q48,32 66,34 Z" fill="#090710"/><path d="M66,34 Q88,12 104,24 Q82,28 66,34 Z" fill="#090710"/></svg>'),
        'crown.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 95"><rect width="120" height="95" rx="10" fill="#141129"/><polygon points="22,72 16,32 42,50 60,20 78,50 104,32 98,72" fill="#ffd700" stroke="#050508" stroke-width="4"/><rect x="22" y="66" width="76" height="11" rx="4" fill="#ff2a85"/></svg>')
      };

      function buildCarSvg(cfg, flames) {
        const body = cfg.color || '#ffd166';
        const bodyPath = cfg.bodyStyle === 'sport' ? 'M44,144 L50,117 L98,100 L156,80 L230,80 L286,100 L341,110 L352,138 L342,148 L48,148 Z' : cfg.bodyStyle === 'classic' ? 'M44,144 L48,110 L88,100 L118,62 L226,62 L278,98 L338,108 L352,138 L342,148 L48,148 Z' : 'M44,144 L48,112 L78,100 L128,68 L228,68 L286,98 L342,108 L352,138 L342,148 L48,148 Z';
        const windowPoints = cfg.bodyStyle === 'sport' ? '160,87 225,87 258,99 126,99' : cfg.bodyStyle === 'classic' ? '124,70 220,70 260,98 102,98' : '134,76 222,76 268,99 102,99';
        const windowColor = cfg.windows === 'cyan' ? '#39cde4' : cfg.windows === 'purple' ? '#aa7de2' : '#0b152b';
        const bumper = cfg.bumper === 'sport' ? '<path d="M320,136 L357,136 L350,149 L316,149 Z" fill="#29374e" stroke="#05060b" stroke-width="3"/>' : cfg.bumper === 'chrome' ? '<rect x="325" y="138" width="29" height="8" rx="3" fill="#d8e4ef" stroke="#05060b" stroke-width="3"/>' : '';
        const glow = cfg.underglow && cfg.underglow !== 'none' ? cfg.underglow : null;
        const rim = cfg.rims === 'gold' ? '#ffd700' : cfg.rims === 'neon' ? '#00f0ff' : '#cbd5e1';
        const spoiler = cfg.spoiler === 'cyber'
          ? '<polygon points="28,54 84,60 78,68 24,62" fill="#00f0ff" stroke="#05060b" stroke-width="3"/>'
          : cfg.spoiler === 'sport'
            ? '<rect x="38" y="68" width="44" height="8" rx="3" fill="' + body + '" stroke="#05060b" stroke-width="3"/>'
            : '';
        const underglow = glow
          ? '<ellipse cx="198" cy="158" rx="145" ry="12" fill="' + glow + '" opacity="0.6"/>'
          : '<ellipse cx="198" cy="158" rx="140" ry="10" fill="#000" opacity="0.45"/>';
        const flameSvg = flames
          ? '<polygon points="40,136 4,126 18,138 0,145 40,145" fill="#ff7b00"/>'
          : '';
        return (
          '<svg viewBox="0 0 390 180" xmlns="http://www.w3.org/2000/svg">' +
            underglow + flameSvg + spoiler +
            '<path d="' + bodyPath + '" fill="' + body + '" stroke="#05060b" stroke-width="5" stroke-linejoin="round"/>' +
            '<polygon points="' + windowPoints + '" fill="' + windowColor + '" stroke="#05060b" stroke-width="3.5"/>' + bumper +
            '<rect x="332" y="114" width="16" height="9" rx="3" fill="#fffbeb"/>' +
            '<circle cx="110" cy="146" r="24" fill="#11131d" stroke="#05060b" stroke-width="4"/>' +
            '<circle cx="110" cy="146" r="13" fill="' + rim + '"/>' +
            '<circle cx="286" cy="146" r="24" fill="#11131d" stroke="#05060b" stroke-width="4"/>' +
            '<circle cx="286" cy="146" r="13" fill="' + rim + '"/>' +
          '</svg>'
        );
      }


      /* ==================== 7. GAME STATE & STORAGE ==================== */
      const AUTHOR_MODE = typeof window !== 'undefined' && !!window.location && /(?:^|[?&])author=1(?:&|$)/.test(window.location.search || '');
      const SAVE_KEY = AUTHOR_MODE ? 'neon_code_city_author_v1' : 'neon_code_city_portal_v1';

      function defaultGarage() {
        return {
          color: '#ffd166',
          underglow: 'none',
          spoiler: 'none',
          rims: 'classic',
          bodyStyle: 'standard', bumper: 'standard', windows: 'dark',
          owned: ['color:#ffd166', 'underglow:none', 'spoiler:none', 'rims:classic']
        };
      }

      const State = {
        lang: AUTHOR_MODE ? 'ru' : 'en',
        cash: 0,
        completedMissions: [],
        legacyUnlockedThrough: 0,
        manualCompletedMissions: [],
        completedBugs: [],
        chaseBest: 0,
        unlockedAchievements: [],
        visitedCityMarker: false,
        garage: defaultGarage(),
        graffiti: {},
        graffitiRewarded: [],
        graffitiColorsOwned: [],
        graffitiStencilsOwned: [],
        bankCompleted: false,

        view: 'menu',
        distIdx: 0,
        misIdx: 0,
        misEarned: 0,
        misPlaced: [],
        misPool: [],
        misSolved: false,
        misWriteMode: false,
        misDraft: '',
        briefFromMission: false,

        bugIdx: 0,
        bugEarned: 0,
        bugSolved: false,

        chTime: 60,
        chShields: 3,
        chScore: 0,
        chStreak: 0,
        chCorrect: 0,
        chTimer: null,
        chLocked: false,
        chLastIdx: -1,

        phoneTab: 'cheatsheet',
        resetArmed: false
      };

      function loadState() {
        try {
          const raw = SafeStore.get(SAVE_KEY);
          if (!raw) return;
          const d = JSON.parse(raw);
          if (d.lang === 'en' || d.lang === 'ru') State.lang = d.lang;
          if (typeof d.cash === 'number') State.cash = d.cash;
          if (Array.isArray(d.completedMissions)) State.completedMissions = d.completedMissions;
          if (Array.isArray(d.manualCompletedMissions)) State.manualCompletedMissions = d.manualCompletedMissions.filter(id => typeof id === 'string');
          if (d.districtOrderVersion === 2) {
            State.legacyUnlockedThrough = Math.max(0, Math.min(10, Number(d.legacyUnlockedThrough) || 0));
          } else {
            const done = State.completedMissions;
            const firstDone = ['1.1', '1.2'].every(id => done.includes(id)) &&
              (done.includes('1.3') || ['1.link', '1.image'].every(id => done.includes(id)));
            State.legacyUnlockedThrough = firstDone ? 1 : 0;
            for (let level = 2; level <= 10; level++) {
              if ([1, 2, 3].every(n => done.includes(level + '.' + n))) State.legacyUnlockedThrough = level;
            }
          }
          if (Array.isArray(d.completedBugs)) State.completedBugs = d.completedBugs;
          if (typeof d.chaseBest === 'number') State.chaseBest = d.chaseBest;
          if (Array.isArray(d.unlockedAchievements)) State.unlockedAchievements = d.unlockedAchievements;
          if (typeof d.visitedCityMarker === 'boolean') State.visitedCityMarker = d.visitedCityMarker;
          if (d.garage && typeof d.garage === 'object') {
            State.garage = Object.assign(defaultGarage(), d.garage);
          }
          if (d.graffiti && typeof d.graffiti === 'object') State.graffiti = d.graffiti;
          if (Array.isArray(d.graffitiRewarded)) State.graffitiRewarded = d.graffitiRewarded;
          if (Array.isArray(d.graffitiColorsOwned)) State.graffitiColorsOwned = d.graffitiColorsOwned.filter(item => typeof item === 'string');
          if (Array.isArray(d.graffitiStencilsOwned)) State.graffitiStencilsOwned = d.graffitiStencilsOwned.filter(item => typeof item === 'string');
          if (typeof d.bankCompleted === 'boolean') State.bankCompleted = d.bankCompleted;
        } catch (e) {}
      }

      function saveState() {
        try {
          SafeStore.set(SAVE_KEY, JSON.stringify({
            lang: State.lang,
            cash: State.cash,
            completedMissions: State.completedMissions,
            manualCompletedMissions: State.manualCompletedMissions,
            districtOrderVersion: 2,
            legacyUnlockedThrough: State.legacyUnlockedThrough,
            completedBugs: State.completedBugs,
            chaseBest: State.chaseBest,
            unlockedAchievements: State.unlockedAchievements,
            visitedCityMarker: State.visitedCityMarker,
            garage: State.garage,
            graffiti: State.graffiti,
            graffitiRewarded: State.graffitiRewarded,
            graffitiColorsOwned: State.graffitiColorsOwned,
            graffitiStencilsOwned: State.graffitiStencilsOwned,
            bankCompleted: State.bankCompleted
          }));
        } catch (e) {}
      }

      function isDistCompleted(idx) {
        const d = DISTRICTS[idx];
        return d && (d.missions.every(m => State.completedMissions.includes(m.id)) ||
          (idx === 0 && State.completedMissions.includes('1.3')) ||
          (idx === 2 && ['3.1', '3.2', '3.3'].every(id => State.completedMissions.includes(id))) ||
          (idx === 3 && ['2.1', '2.2', '2.3'].every(id => State.completedMissions.includes(id))) ||
          (idx === 4 && ['5.1', '5.2', '5.3'].every(id => State.completedMissions.includes(id))) ||
          (idx === 5 && ['6.1', '6.2', '6.3'].every(id => State.completedMissions.includes(id))));
      }

      function isDistUnlocked(idx) {
        if (AUTHOR_MODE) return !!DISTRICTS[idx];
        if (idx === 6) return firstChapterWrittenComplete();
        if (idx === 13) return isDistCompleted(5) || State.legacyUnlockedThrough >= 6;
        if (idx === 11) return firstChapterWrittenComplete() && isDistCompleted(6);
        if (idx === 12) return firstChapterWrittenComplete() && isDistCompleted(11);
        if (idx === 14) return firstChapterWrittenComplete() && isDistCompleted(12);
        if (idx === 15) return firstChapterWrittenComplete() && isDistCompleted(14);
        if (idx === 16) return firstChapterWrittenComplete() && isDistCompleted(15);
        if (idx === 17) return firstChapterWrittenComplete() && isDistCompleted(16);
        if (idx === 18) return firstChapterWrittenComplete() && isDistCompleted(17);
        if (idx === 0 || idx <= State.legacyUnlockedThrough) return true;
        if (idx === 7) return isDistCompleted(18);
        return isDistCompleted(idx - 1);
      }

      function firstChapterWrittenComplete() {
        if (AUTHOR_MODE) return true;
        return [...DISTRICTS.slice(0, 6), DISTRICTS[13]].every(d => d.missions.every(m => State.manualCompletedMissions.includes(m.id)));
      }

      function getCapturedCount() {
        return DISTRICTS.filter((_, i) => isDistCompleted(i)).length;
      }

      function getStarsCount() {
        const cap = getCapturedCount();
        if (cap >= 11) return 5;
        if (cap >= 8)  return 4;
        if (cap >= 5)  return 3;
        if (cap >= 2)  return 2;
        if (cap >= 1)  return 1;
        return 0;
      }

      function addCash(amount, skipAch) {
        State.cash = Math.max(0, State.cash + amount);
        saveState();
        updateAllUI();
        if (!skipAch && typeof AchievementSystem !== 'undefined') {
          AchievementSystem.checkAll();
        }
      }


      /* ==================== 8. AUTONOMOUS NEON FM RADIO + AUTO-MUTE ON BLUR/ADS ==================== */
      const AudioEngine = (() => {
        let ctx = null;
        let master = null;
        let radioGain = null;
        let sfxOn = true;
        let djOn = true;
        let playing = false;
        let pausedBySystem = false;
        let stIdx = 0;
        let trackIdx = 0;
        let step = 0;
        let timer = null;

        const STATIONS = [
          { id: 'palm', freq: '106.5 FM', name: 'PALM NEON FM', short: 'PALM NEON', genre: 'Synthwave', djEn: 'DJ Alice', djRu: 'DJ Алиса', icon: '🌴', off: false, notes: [349.23, 440, 523.25, 698.46], tracks: [{ title: 'Midnight Highway', bpm: 118, mode: 0 }, { title: 'Cyber Palm Sunset', bpm: 112, mode: 0 }], linesEn: ['You are tuned to 106.5 Palm Neon FM! Keep coding clean!', 'DJ Alice on air! Great synthwave rhythm for building tags!'], linesRu: ['Вы на волне сто шесть и пять Палм Неон Эф Эм! Пишем чистый код!', 'С вами Диджей Алиса! Отличный ритм для сборки тегов!'] },
          { id: 'sunset', freq: '98.4 FM', name: 'SUNSET BAY BEATS', short: 'SUNSET BAY', genre: 'G-Funk Beat', djEn: 'DJ Max', djRu: 'DJ Макс', icon: '🕶️', off: false, notes: [261.63, 311.13, 392, 523.25], tracks: [{ title: 'West Coast Cruiser', bpm: 94, mode: 1 }, { title: 'Neon Bay Groove', bpm: 90, mode: 1 }], linesEn: ['98.4 Sunset Bay Beats! Close every tag without a single bug!', 'DJ Max here! Master Flexbox and tune your ride in the garage!'], linesRu: ['Девяносто восемь и четыре, Сансет Бэй Битс! Закрываем каждый тег без багов!', 'У микрофона Диджей Макс! Прокачивай Флексбокс и тачку в гараже!'] },
          { id: 'ocean', freq: '101.1 FM', name: 'OCEAN LOUNGE FM', short: 'OCEAN FM', genre: 'Lo-Fi Lounge', djEn: 'DJ Nika', djRu: 'DJ Ника', icon: '🎧', off: false, notes: [440, 523.25, 659.25, 783.99], tracks: [{ title: 'Downtown Rain', bpm: 82, mode: 2 }, { title: 'Ocean Breeze', bpm: 78, mode: 2 }], linesEn: ['101.1 Ocean Lounge FM. Smooth lo-fi beats for styling with CSS.', 'DJ Nika with you. Check every bracket and semicolon — you got this!'], linesRu: ['Волна сто один и один, Оушен Лаунж Эф Эм. Уютный лоу-фай для стилей CSS.', 'С вами Диджей Ника. Проверь каждую скобку и точку с запятой!'] },
          { id: 'arcade', freq: '88.8 FM', name: 'RETRO ARCADE FM', short: 'ARCADE FM', genre: 'Chiptune Disco', djEn: 'DJ Bit', djRu: 'DJ Бит', icon: '🕹️', off: false, notes: [587.33, 739.99, 880, 1174.66], tracks: [{ title: 'Pixel Fever 105', bpm: 124, mode: 3 }, { title: 'Turbo Code Rush', bpm: 128, mode: 3 }], linesEn: ['88.8 Retro Arcade FM! Engaging 100% turbo boost!', 'DJ Bit on air! Eight bits of energy for hacking bugs!'], linesRu: ['Восемьдесят восемь и восемь, Ретро Аркада Эф Эм! Включаем турбо!', 'На связи Диджей Бит! Восемь бит энергии для взлома багов!'] },
          { id: 'codewave', freq: '92.3 FM', name: 'CODE WAVE RADIO', short: 'CODE WAVE', genre: 'HTML Talk', djEn: 'DJ Byte', djRu: 'Диджей Байт', icon: '💻', off: false, podcast: true, notes: [440, 523.25, 659.25, 783.99], tracks: [{ title: 'HTML Minute', bpm: 94, mode: 2 }], linesEn: ['Code Wave tip: the h1 tag gives your page its main heading.', 'Remember to close your tags. A paragraph starts with p and ends with slash p.', 'Every image needs alt text so visitors can understand what it shows.'], linesRu: ['На волне Код Вейв: тег аш один задаёт главный заголовок страницы.', 'Не забывай закрывать теги. Абзац начинается с пэ и заканчивается закрывающим пэ.', 'Добавляй картинкам описание alt, чтобы было понятно, что на них изображено.'] },
          { id: 'roadbeat', freq: '104.2 FM', name: 'ROAD BEAT RADIO', short: 'ROAD BEAT', genre: 'City Talk', djEn: 'DJ Lane', djRu: 'Диджей Лейн', icon: '🚦', off: false, podcast: true, notes: [261.63, 329.63, 392, 523.25], tracks: [{ title: 'City Drive', bpm: 104, mode: 1 }], linesEn: ['Road Beat update: slow down near a police patrol to avoid a speeding fine.', 'Keep an eye on pedestrians and leave room for them near the parks.', 'A collision brings a fine, and the police will chase you for a while.'], linesRu: ['Дорожная сводка: рядом с патрулём снижай скорость, чтобы избежать штрафа.', 'Будь внимателен к прохожим возле парков и оставляй им место.', 'За столкновение придётся заплатить штраф, а полиция ненадолго отправится в погоню.'] },
          { id: 'off', freq: 'OFF', name: 'OFF', short: 'OFF', genre: 'Silence', djEn: '—', djRu: '—', icon: '🔇', off: true, notes: [], tracks: [{ title: 'Off', bpm: 100, mode: 0 }], linesEn: [], linesRu: [] }
        ];

        async function wake() {
          try {
            if (!ctx) {
              const AC = window.AudioContext || window.webkitAudioContext;
              if (!AC) return null;
              ctx = new AC();
            }
            if (ctx.state === 'suspended') await ctx.resume();
            if (!master) {
              master = ctx.createGain();
              master.gain.value = 0.85;
              master.connect(ctx.destination);
            }
            if (!radioGain) {
              radioGain = ctx.createGain();
              radioGain.gain.value = 0.36;
              radioGain.connect(master);
            }
            return ctx;
          } catch (e) {
            return null;
          }
        }

        function synth(freq, dur, type, vol, targetGain) {
          if (!ctx || !targetGain || pausedBySystem) return;
          try {
            const t = ctx.currentTime + 0.01;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type || 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(vol || 0.1, t + 0.012);
            g.gain.exponentialRampToValueAtTime(0.001, t + dur);
            osc.connect(g);
            g.connect(targetGain);
            osc.start(t);
            osc.stop(t + dur + 0.02);
          } catch (e) {}
        }

        function tickStep(mode) {
          if (!ctx || !radioGain || pausedBySystem) return;
          const s = step % 16;
          const bar = Math.floor(step / 16) % 4;
          const bassRoots = mode === 0 ? [87.31, 69.3, 103.83, 77.78] : mode === 1 ? [65.41, 77.78, 87.31, 73.42] : mode === 2 ? [110, 87.31, 98, 82.41] : [130.81, 146.83, 164.81, 196];
          const leads = [
            [523.25, 0, 622.25, 698.46, 0, 830.61, 698.46, 0, 622.25, 523.25, 415.3, 0, 466.16, 0, 523.25, 0],
            [0, 0, 1046.5, 0, 932.33, 0, 783.99, 0, 0, 0, 1046.5, 1174.66, 1046.5, 0, 783.99, 0],
            [659.25, 0, 587.33, 523.25, 0, 440, 0, 392, 440, 0, 523.25, 0, 587.33, 0, 493.88, 0],
            [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 739.99, 880, 1174.66, 880, 739.99, 659.25, 783.99, 987.77, 1046.5]
          ];
          if (s % 2 === 0) synth(bassRoots[bar], 0.16, mode === 0 ? 'sawtooth' : 'sine', 0.14, radioGain);
          const lf = leads[mode][s];
          if (lf > 0) synth(lf, 0.2, mode === 3 ? 'square' : 'triangle', 0.08, radioGain);
          if (s % 4 === 0) synth(65, 0.14, 'sine', 0.28, radioGain);
          if (s === 4 || s === 12) synth(210, 0.09, 'triangle', 0.14, radioGain);
          step++;
          if (step % 128 === 0 && STATIONS[stIdx].podcast) speakDj(STATIONS[stIdx]);
        }

        function speakDj(st) {
          if (!djOn || !st || st.off || pausedBySystem) return;
          try {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const isEn = State.lang === 'en';
            const pool = isEn ? st.linesEn : st.linesRu;
            const line = pool[Math.floor(Math.random() * pool.length)];
            const u = new SpeechSynthesisUtterance(line);
            u.lang = isEn ? 'en-US' : 'ru-RU';
            u.rate = 1.04;
            window.speechSynthesis.speak(u);
          } catch (e) {}
        }

        async function startRadio(announce) {
          if (timer) { clearInterval(timer); timer = null; }
          const st = STATIONS[stIdx];
          if (st.off) {
            playing = false;
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
            updateRadioUI();
            return;
          }
          await wake();
          playing = true;
          step = 0;
          const trk = st.tracks[trackIdx % st.tracks.length];
          if (announce && !pausedBySystem) {
            st.notes.forEach((f, i) => setTimeout(() => synth(f, 0.18, 'triangle', 0.1, master), i * 65));
            speakDj(st);
          }
          const ms = Math.round((60 / trk.bpm / 4) * 1000);
          tickStep(trk.mode);
          timer = setInterval(() => tickStep(trk.mode), ms);
          updateRadioUI();
        }

        async function selectStation(idx, announce) {
          stIdx = ((idx % STATIONS.length) + STATIONS.length) % STATIONS.length;
          trackIdx = 0;
          await startRadio(announce !== false);
        }

        async function togglePlay() {
          if (playing) {
            if (timer) { clearInterval(timer); timer = null; }
            playing = false;
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
            updateRadioUI();
          } else {
            if (STATIONS[stIdx].off) stIdx = 0;
            await startRadio(true);
          }
        }

        function toggleDj() {
          djOn = !djOn;
          if (!djOn) {
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
          } else if (playing && !STATIONS[stIdx].off) {
            speakDj(STATIONS[stIdx]);
          }
          updateRadioUI();
        }

        function pauseForSystem() {
          pausedBySystem = true;
          try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
          if (ctx && ctx.state === 'running') {
            ctx.suspend().catch(() => {});
          }
        }

        function resumeFromSystem() {
          if (PortalAdSDK.isAdActive() || document.hidden) return;
          pausedBySystem = false;
          if (ctx && ctx.state === 'suspended' && (playing || sfxOn)) {
            ctx.resume().catch(() => {});
          }
        }

        async function sfx(freq, dur, type, vol, delay) {
          if (!sfxOn || pausedBySystem) return;
          const a = await wake();
          if (!a || !master) return;
          setTimeout(() => synth(freq, dur, type, vol, master), (delay || 0) * 1000);
        }

        document.addEventListener('visibilitychange', () => {
          if (document.hidden) pauseForSystem();
          else resumeFromSystem();
        });
        window.addEventListener('blur', pauseForSystem);
        window.addEventListener('focus', resumeFromSystem);

        return {
          STATIONS,
          getState: () => ({ playing, djOn, stIdx, st: STATIONS[stIdx], trk: STATIONS[stIdx].tracks[trackIdx % STATIONS[stIdx].tracks.length] }),
          selectStation,
          nextTrack: () => { trackIdx++; startRadio(false); },
          prevStation: () => selectStation(stIdx - 1, true),
          nextStation: () => selectStation(stIdx + 1, true),
          togglePlay,
          toggleDj,
          pauseForSystem,
          resumeFromSystem,
          toggleSfx() {
            sfxOn = !sfxOn;
            if (sfxOn) sfx(580, 0.08, 'sine', 0.12, 0);
            return sfxOn;
          },
          click: () => sfx(440, 0.05, 'triangle', 0.09, 0),
          tile:  () => sfx(640, 0.06, 'sine', 0.1, 0),
          ok:    () => { sfx(523.25, 0.12, 'triangle', 0.12, 0); sfx(659.25, 0.16, 'triangle', 0.12, 0.08); },
          error: () => { sfx(180, 0.15, 'sawtooth', 0.1, 0); sfx(135, 0.2, 'sawtooth', 0.1, 0.1); },
          horn:  () => { sfx(330, 0.18, 'sawtooth', 0.1, 0); sfx(415, 0.22, 'sawtooth', 0.1, 0.02); },
          collision: () => { sfx(130, 0.13, 'sawtooth', 0.12, 0); [650, 880, 650, 880].forEach((f, i) => sfx(f, 0.16, 'square', 0.06, 0.1 + i * 0.16)); },
          spray: () => sfx(1400, 0.08, 'sawtooth', 0.04, 0),
          rev:   () => { [80, 120, 175, 220, 130].forEach((f, i) => sfx(f, 0.22, 'sawtooth', 0.12, i * 0.14)); },
          fanfare: () => { [392, 493.88, 587.33, 783.99, 1046.5].forEach((f, i) => sfx(f, 0.35, 'triangle', 0.13, i * 0.08)); }
        };
      })();


      /* ==================== 9. CONFETTI FX ==================== */
      const Fireworks = (() => {
        const cvs = document.getElementById('fx-canvas');
        const ctx = cvs ? cvs.getContext('2d') : null;
        let parts = [];
        let raf = null;

        function resize() {
          if (!cvs) return;
          cvs.width = window.innerWidth;
          cvs.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        function boom(count) {
          if (!ctx || !cvs) return;
          const colors = ['#ffd166', '#ff2a85', '#4cd137', '#00f0ff', '#ffffff'];
          parts = [];
          for (let i = 0; i < (count || 110); i++) {
            parts.push({
              x: Math.random() * cvs.width,
              y: -20 - Math.random() * 100,
              w: 8 + Math.random() * 6,
              h: 5 + Math.random() * 5,
              vx: (Math.random() - 0.5) * 5,
              vy: 3 + Math.random() * 5,
              color: colors[i % colors.length]
            });
          }
          if (raf) cancelAnimationFrame(raf);
          loop();
        }

        function loop() {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          let alive = 0;
          parts.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            if (p.y < cvs.height + 20) {
              alive++;
              ctx.fillStyle = p.color;
              ctx.fillRect(p.x, p.y, p.w, p.h);
            }
          });
          if (alive > 0) raf = requestAnimationFrame(loop);
          else ctx.clearRect(0, 0, cvs.width, cvs.height);
        }

        return { boom };
      })();


      /* ==================== 10. 12 ACHIEVEMENTS WITH FULL-SCREEN CELEBRATION ==================== */
      const AchievementSystem = (() => {
        const DISPLAY_MS = 2700;

        function badgeSvg(c1, c2, inner) {
          return (
            '<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="g_' + c1.slice(1) + c2.slice(1) + '" x1="0" y1="0" x2="1" y2="1">' +
                '<stop offset="0%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/>' +
              '</linearGradient></defs>' +
              '<circle cx="70" cy="70" r="62" fill="url(#g_' + c1.slice(1) + c2.slice(1) + ')" stroke="#05060b" stroke-width="5"/>' +
              '<circle cx="70" cy="70" r="52" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4" opacity="0.5"/>' +
              inner +
            '</svg>'
          );
        }

        const LIST = [
          { id: 'first_step', titleEn: 'First Step', titleRu: 'Первый шаг', descEn: 'Completed District 1 (Palm Beach)!', descRu: 'Пройден 1-й район (Пальмовый Пляж)!', reward: 250, svg: badgeSvg('#ff2a85', '#ffd166', '<text x="70" y="84" text-anchor="middle" font-size="48">🌴</text>'), check: () => isDistCompleted(0) },
          { id: 'html_master', titleEn: 'HTML Master (Stage 1)', titleRu: 'Мастер HTML (Этап 1)', descEn: 'Completed all 7 districts of HTML Island!', descRu: 'Пройдены все 7 районов Острова HTML!', reward: 500, svg: badgeSvg('#00f0ff', '#1d4ed8', '<text x="70" y="78" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" fill="#ffd166">&lt;HTML&gt;</text>'), check: () => [0,1,2,3,4,5,6].every(i => isDistCompleted(i)) },
          { id: 'css_designer', titleEn: 'Neon-City Designer', titleRu: 'Дизайнер Неон-Сити', descEn: 'Completed District 8 (Palette District CSS)!', descRu: 'Пройден первый район CSS (Район Палитры)!', reward: 300, svg: badgeSvg('#9d4edd', '#ff2a85', '<text x="70" y="78" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="24" fill="#00f0ff">{CSS}</text>'), check: () => isDistCompleted(7) },
          { id: 'all_levels', titleEn: 'HTML & CSS Legend', titleRu: 'Легенда HTML & CSS', descEn: 'Completed all 19 districts!', descRu: 'Пройдены все 19 районов!', reward: 1000, svg: badgeSvg('#ffd700', '#ff7b00', '<text x="70" y="84" text-anchor="middle" font-size="50">👑</text>'), check: () => getCapturedCount() >= DISTRICTS.length },
          { id: 'millionaire', titleEn: 'Millionaire', titleRu: 'Миллионер', descEn: 'Accumulated $10,000 in game cash!', descRu: 'Накоплено $10,000 игрового кэша!', reward: 500, svg: badgeSvg('#4cd137', '#065f46', '<text x="70" y="85" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="48" fill="#ffd700">$</text>'), check: () => State.cash >= 10000 },
          { id: 'garage_king', titleEn: 'Garage King', titleRu: 'Король гаража', descEn: 'Bought all paints and neon underglows in HTML Customs!', descRu: 'Куплены все раскраски кузова и неон в HTML Customs!', reward: 500, svg: badgeSvg('#ffd166', '#ff2a85', '<text x="70" y="84" text-anchor="middle" font-size="48">🏎️</text>'), check: () => ['color:#ff2a85','color:#00f0ff','color:#4cd137','color:#9d4edd','color:#f59e0b','underglow:#00f0ff','underglow:#ff2a85','underglow:#4cd137','underglow:#ffd700'].every(t => State.garage.owned.includes(t)) },
          { id: 'five_stars', titleEn: 'Five Stars', titleRu: 'Пять звёзд', descEn: 'Reached the maximum ★★★★★ rating!', descRu: 'Получен максимальный рейтинг ★★★★★!', reward: 350, svg: badgeSvg('#1e1b4b', '#7c3aed', '<text x="70" y="84" text-anchor="middle" font-size="48">⭐</text>'), check: () => getStarsCount() >= 5 },
          { id: 'bug_hunter', titleEn: 'Bug Hunter', titleRu: 'Охотник за багами', descEn: 'Solved all 10 challenges in Bug Hack!', descRu: 'Решены все 10 заданий во «Взломе багов»!', reward: 400, svg: badgeSvg('#ff2a85', '#4c1d95', '<text x="70" y="84" text-anchor="middle" font-size="48">💻</text>'), check: () => State.completedBugs.length >= BUG_TASKS.length },
          { id: 'chase_ace', titleEn: 'Untouchable Racer', titleRu: 'Неуловимый гонщик', descEn: 'Scored $1,500+ in a single Bug Chase run!', descRu: 'Набрано $1,500+ за один заезд в Погоне!', reward: 400, svg: badgeSvg('#00f0ff', '#0f766e', '<text x="70" y="84" text-anchor="middle" font-size="48">🚓</text>'), check: () => Math.max(State.chaseBest, State.chScore) >= 1500 },
          { id: 'combo_x4', titleEn: 'Combo Master', titleRu: 'Мастер комбо', descEn: 'Reached x4 combo streak in Bug Chase!', descRu: 'Серия ответов в Погоне разогнана до x4!', reward: 300, svg: badgeSvg('#ff7b00', '#ef4444', '<text x="70" y="84" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="44" fill="#fff">x4</text>'), check: () => State.view === 'chase' && State.chStreak >= 9 },
          { id: 'street_artist', titleEn: 'Street Artist', titleRu: 'Уличный художник', descEn: 'Sprayed graffiti and saved it to a district card!', descRu: 'Нарисовано граффити баллончиком и сохранено на карту!', reward: 250, svg: badgeSvg('#ec4899', '#8b5cf6', '<text x="70" y="84" text-anchor="middle" font-size="48">🎨</text>'), check: () => Object.keys(State.graffiti || {}).length >= 1 },
          { id: 'city_explorer', titleEn: '2D City Explorer', titleRu: 'Исследователь 2D-города', descEn: 'Drove in the 2D city and entered a mission marker!', descRu: 'Выезд в 2D-город и вход в маркер миссии!', reward: 250, svg: badgeSvg('#4cd137', '#0284c7', '<text x="70" y="84" text-anchor="middle" font-size="48">🗺️</text>'), check: () => !!State.visitedCityMarker }
        ];

        const queue = [];
        let showing = false;
        let timer = null;

        function closeOverlay() {
          if (timer) { clearTimeout(timer); timer = null; }
          const ov = document.getElementById('ach-overlay');
          if (ov) ov.classList.add('hidden');
          showing = false;
          if (queue.length > 0) setTimeout(nextInQueue, 220);
        }

        function nextInQueue() {
          if (showing || queue.length === 0) return;
          const ach = queue.shift();
          showing = true;

          const ov = document.getElementById('ach-overlay');
          if (!ov) { showing = false; return; }
          const isEn = State.lang === 'en';
          document.getElementById('ach-badge').textContent = tr('achBadge');
          document.getElementById('ach-art').innerHTML = ach.svg;
          document.getElementById('ach-title').textContent = isEn ? ach.titleEn : ach.titleRu;
          document.getElementById('ach-desc').textContent = isEn ? ach.descEn : ach.descRu;
          document.getElementById('ach-reward').textContent = '+$' + ach.reward;
          document.getElementById('ach-hint').textContent = tr('achHint');

          const fill = document.getElementById('ach-fill');
          if (fill) {
            fill.style.transition = 'none';
            fill.style.transform = 'scaleX(1)';
            void fill.offsetWidth;
            fill.style.transition = 'transform ' + DISPLAY_MS + 'ms linear';
            fill.style.transform = 'scaleX(0)';
          }

          ov.classList.remove('hidden');
          AudioEngine.fanfare();
          Fireworks.boom(140);
          timer = setTimeout(closeOverlay, DISPLAY_MS);
        }

        function checkAll() {
          let added = false;
          LIST.forEach(a => {
            if (State.unlockedAchievements.includes(a.id)) return;
            if (a.check()) {
              State.unlockedAchievements.push(a.id);
              added = true;
              addCash(a.reward, true);
              queue.push(a);
            }
          });
          if (added) {
            saveState();
            updateAllUI();
            renderPhoneTabs();
            renderPhoneBody();
            nextInQueue();
          }
        }

        bindClick('ach-overlay', () => { AudioEngine.click(); closeOverlay(); });
        return { LIST, checkAll };
      })();


      /* ==================== 11. OPEN 2D TOP-DOWN CITY (1100x600 + NO roundRect) ==================== */
      const OpenCityGame = (() => {
        const W = 2800;
        const H = 1800;
        const cvs = document.getElementById('city-canvas');
        const ctx = cvs ? cvs.getContext('2d') : null;
        let running = false;
        let raf = null;
        let lastTs = 0;
        let clock = 0;
        let gateWarn = 0;
        let activeMarker = null;
        let policeAlertTime = 0;
        let policeCooldown = 0;
        let speedingTime = 0;
        let policeWarned = false;
        let crashAlertTime = 0, collisionCooldown = 0, chaseTime = 0, chasingPatrol = null;
        const touching = new Set();

        const keys = { up: false, down: false, left: false, right: false };
        const car = { x: 420, y: 340, vx: 0, vy: 0, angle: 0 };
        const patrols = [
          { x: 960, y: 760, angle: Math.PI, phase: 0 },
          { x: 1840, y: 1260, angle: 0, phase: 630 }
        ];
        const patrolRoutes = [
          [{ x: 960, y: 760 }, { x: 420, y: 760 }, { x: 420, y: 340 }, { x: 960, y: 340 }],
          [{ x: 1840, y: 1260 }, { x: 2420, y: 1260 }, { x: 2420, y: 420 }, { x: 1840, y: 420 }]
        ];

        function patrolPosition(path, distance) {
          const lengths = path.map((point, i) => {
            const next = path[(i + 1) % path.length];
            return Math.hypot(next.x - point.x, next.y - point.y);
          });
          let remaining = distance % lengths.reduce((sum, length) => sum + length, 0);
          for (let i = 0; i < path.length; i++) {
            const next = path[(i + 1) % path.length];
            if (remaining <= lengths[i]) {
              const fraction = remaining / lengths[i];
              return { x: path[i].x + (next.x - path[i].x) * fraction, y: path[i].y + (next.y - path[i].y) * fraction, angle: Math.atan2(next.y - path[i].y, next.x - path[i].x) };
            }
            remaining -= lengths[i];
          }
          return { x: path[0].x, y: path[0].y, angle: 0 };
        }

        function showPoliceAlert(ru, en, seconds) {
          const alert = document.getElementById('city-police-alert');
          alert.textContent = State.lang === 'en' ? en : ru;
          alert.classList.remove('hidden');
          policeAlertTime = seconds;
        }

        function updatePolice(dt, speed) {
          chaseTime = Math.max(0, chaseTime - dt);
          patrols.forEach((patrol, i) => {
            if (patrol === chasingPatrol && chaseTime > 0) {
              const dx = car.x - patrol.x, dy = car.y - patrol.y, distance = Math.hypot(dx, dy);
              if (distance > 32) {
                const move = Math.min(distance - 32, 135 * dt);
                const nx = patrol.x + dx / distance * move, ny = patrol.y + dy / distance * move;
                if (onLand(nx, patrol.y) && !hitBuilding(nx, patrol.y, 14)) patrol.x = nx;
                if (onLand(patrol.x, ny) && !hitBuilding(patrol.x, ny, 14)) patrol.y = ny;
                patrol.angle = Math.atan2(dy, dx);
              }
            } else Object.assign(patrol, patrolPosition(patrolRoutes[i], clock * 90 + patrol.phase));
          });
          if (policeAlertTime > 0) {
            policeAlertTime -= dt;
            if (policeAlertTime <= 0) document.getElementById('city-police-alert').classList.add('hidden');
          }
          policeCooldown = Math.max(0, policeCooldown - dt);
          const nearby = patrols.some(patrol => Math.hypot(car.x - patrol.x, car.y - patrol.y) < 210);
          if (!nearby || speed < 115 || policeCooldown > 0) {
            speedingTime = 0;
            policeWarned = false;
            return;
          }
          speedingTime += dt;
          if (!policeWarned && speedingTime >= 1) {
            policeWarned = true;
            showPoliceAlert('🚓 Снизь скорость рядом с патрулём!', '🚓 Slow down near the patrol!', 3);
          }
          if (speedingTime >= 3) {
            const fine = Math.min(100, Math.max(0, State.cash));
            if (fine) addCash(-fine, true);
            const moneySign = String.fromCharCode(36);
            const ruFine = fine ? '🚓 Штраф за опасную езду: −' + moneySign + fine : '🚓 Опасная езда: предупреждение';
            const enFine = fine ? '🚓 Dangerous driving fine: −' + moneySign + fine : '🚓 Dangerous driving: warning';
            showPoliceAlert(ruFine, enFine, 4);
            AudioEngine.error();
            policeCooldown = 30;
            speedingTime = 0;
            policeWarned = false;
          }
        }



        const MARKERS = [
          { kind: 'dist', idx: 0, x: 420, y: 340, r: 44 },
          { kind: 'dist', idx: 1, x: 960, y: 340, r: 44 },
          { kind: 'dist', idx: 2, x: 420, y: 760, r: 44 },
          { kind: 'dist', idx: 3, x: 960, y: 760, r: 44 },
          { kind: 'dist', idx: 4, x: 420, y: 1180, r: 44 },
          { kind: 'dist', idx: 5, x: 960, y: 1180, r: 44 },
          { kind: 'dist', idx: 13, x: 690, y: 1520, r: 44 },
          { kind: 'dist', idx: 6, x: 1630, y: 420, r: 42 },
          { kind: 'dist', idx: 11, x: 2130, y: 420, r: 42 },
          { kind: 'dist', idx: 12, x: 2130, y: 1260, r: 42 },
          { kind: 'dist', idx: 14, x: 2420, y: 840, r: 42 },
          { kind: 'dist', idx: 15, x: 2420, y: 1030, r: 42 },
          { kind: 'dist', idx: 16, x: 1840, y: 1180, r: 42 },
          { kind: 'dist', idx: 17, x: 2130, y: 1180, r: 42 },
          { kind: 'dist', idx: 18, x: 2130, y: 550, r: 42 },
          { kind: 'github', x: 1320, y: 420, r: 38 },
          { kind: 'github', x: 1320, y: 1260, r: 38 },
          { kind: 'dist', idx: 7, x: 1840, y: 420, r: 46 },
          { kind: 'dist', idx: 8, x: 2420, y: 420, r: 46 },
          { kind: 'dist', idx: 9, x: 1840, y: 1260, r: 46 },
          { kind: 'dist', idx: 10, x: 2420, y: 1260, r: 46 },
          { kind: 'burger', x: 550, y: 340, r: 35 },
          { kind: 'garage', x: 690, y: 550, r: 42 },
          { kind: 'bank', x: 690, y: 340, r: 40 },
          { kind: 'graffiti', idx: 1, x: 690, y: 970, r: 40 },
          { kind: 'graffiti', idx: 5, x: 260, y: 1460, r: 40 },
          { kind: 'graffiti', idx: 8, x: 2130, y: 840, r: 42 }
        ];

        const BUILDINGS = [
          { x: 180, y: 140, w: 170, h: 130, neon: '#ff2a85', name: 'PALM HOTEL' },
          { x: 510, y: 140, w: 360, h: 130, neon: '#ffd166', name: '🍔 CODE BURGER' },
          { x: 1040, y: 140, w: 150, h: 130, neon: '#ffd166', name: 'CLUB 106.5' },
          { x: 180, y: 440, w: 170, h: 240, neon: '#4cd137', name: 'BAY TOWER' },
          { x: 760, y: 410, w: 120, h: 260, neon: '#ff2a85', name: 'NEON BANK' },
          { x: 1040, y: 440, w: 150, h: 240, neon: '#00f0ff', name: 'DOWNTOWN' },
          { x: 180, y: 860, w: 170, h: 240, neon: '#9d4edd', name: 'STUDIO HQ' },
          { x: 840, y: 1280, w: 350, h: 320, neon: '#ffd700', name: 'STAR ISLAND' },
          { x: 1620, y: 160, w: 420, h: 170, neon: '#00f0ff', name: 'CSS PALETTE' },
          { x: 2220, y: 160, w: 400, h: 170, neon: '#ff2a85', name: 'BOX MODEL' },
          { x: 1620, y: 540, w: 420, h: 580, neon: '#9d4edd', name: 'FLEXBOX PORT' },
          { x: 2220, y: 540, w: 400, h: 220, neon: '#ffd166', name: '⚓ CONTAINER PIER', port: true },
          { x: 1620, y: 1400, w: 1000, h: 220, neon: '#ffd700', name: 'ANIMATION ALLEY' }
        ];

        // Parks and pedestrians are decorative: roads, missions and driving physics stay clear.
        const CITY_PARKS = [
          { x: 490, y: 432, w: 135, h: 235, trees: [[22, 25], [113, 26], [22, 203], [113, 204]], fountain: true },
          { x: 490, y: 858, w: 135, h: 225, trees: [[23, 24], [112, 26], [24, 195], [110, 195]], fountain: false },
          { x: 2225, y: 875, w: 140, h: 225, trees: [[24, 25], [116, 25], [24, 198], [116, 198]], fountain: true }
        ];
        const CITY_WALKERS = [
          { x: 485, y: 405, dx: 135, dy: 0, speed: 17, phase: 0, color: '#ff74b2' },
          { x: 485, y: 690, dx: 135, dy: 0, speed: 14, phase: 3, color: '#73e8ff' },
          { x: 485, y: 1110, dx: 135, dy: 0, speed: 16, phase: 7, color: '#ffd166' },
          { x: 2208, y: 1125, dx: 150, dy: 0, speed: 15, phase: 4, color: '#cda3ff' },
          { x: 2195, y: 790, dx: 145, dy: 0, speed: 13, phase: 9, color: '#ff8b7b' },
          { x: 495, y: 290, dx: 125, dy: 0, speed: 15, phase: 5, color: '#75e5b3' }
        ];

        function drawCityLife(camX, camY, cw, ch) {
          CITY_PARKS.forEach(p => {
            if (p.x + p.w < camX - 25 || p.x > camX + cw + 25 || p.y + p.h < camY - 25 || p.y > camY + ch + 25) return;
            ctx.fillStyle = '#24523e';
            ctx.fillRect(p.x, p.y, p.w, p.h);
            ctx.strokeStyle = '#70d99a';
            ctx.lineWidth = 3;
            ctx.strokeRect(p.x, p.y, p.w, p.h);
            ctx.fillStyle = '#76947a';
            ctx.fillRect(p.x + p.w / 2 - 10, p.y + 7, 20, p.h - 14);
            ctx.fillRect(p.x + 8, p.y + p.h / 2 - 8, p.w - 16, 16);
            p.trees.forEach(([tx, ty]) => {
              ctx.fillStyle = '#0b3026';
              ctx.beginPath(); ctx.arc(p.x + tx + 3, p.y + ty + 4, 16, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#38a66a';
              ctx.beginPath(); ctx.arc(p.x + tx, p.y + ty, 15, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#68ce85';
              ctx.beginPath(); ctx.arc(p.x + tx - 5, p.y + ty - 5, 6, 0, Math.PI * 2); ctx.fill();
            });
            ctx.fillStyle = '#a96743';
            ctx.fillRect(p.x + 21, p.y + p.h / 2 + 17, 27, 7);
            ctx.fillRect(p.x + p.w - 48, p.y + p.h / 2 - 24, 27, 7);
            if (p.fountain) {
              ctx.fillStyle = '#d3e5d6';
              ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 18, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#40cbe5';
              ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 13, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#e8ffff';
              ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 4 + Math.sin(clock * 3) * 1.5, 0, Math.PI * 2); ctx.fill();
            } else {
              ctx.fillStyle = '#ffcae3';
              [[31, 57], [100, 58], [30, 166], [105, 165]].forEach(([x, y]) => {
                ctx.beginPath(); ctx.arc(p.x + x, p.y + y, 4, 0, Math.PI * 2); ctx.fill();
              });
            }
          });
        }

        function walkerPosition(person) {
          const length = Math.hypot(person.dx, person.dy), progress = (clock * person.speed / length + person.phase) % 2;
          const t = progress <= 1 ? progress : 2 - progress;
          return { x: person.x + person.dx * t, y: person.y + person.dy * t };
        }

        function drawPedestrians(camX, camY, cw, ch) {
          CITY_WALKERS.forEach(person => {
            const { x, y } = walkerPosition(person);
            if (x < camX - 20 || x > camX + cw + 20 || y < camY - 20 || y > camY + ch + 20) return;
            const step = Math.sin(clock * 9 + person.phase) * 3;
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath(); ctx.ellipse(x, y + 7, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#101727';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x - 2, y + 3); ctx.lineTo(x - 3 + step, y + 9);
            ctx.moveTo(x + 2, y + 3); ctx.lineTo(x + 3 - step, y + 9);
            ctx.stroke();
            ctx.fillStyle = person.color;
            ctx.fillRect(x - 5, y - 5, 10, 10);
            ctx.fillStyle = '#f3c7a2';
            ctx.beginPath(); ctx.arc(x, y - 8, 5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#29334a';
            ctx.fillRect(x - 5, y - 12, 10, 3);
          });
        }

        function syncCanvasSize() {
          if (!cvs) return;
          const r = cvs.getBoundingClientRect();
          if (r.width > 120 && r.height > 80) {
            cvs.width = Math.round(r.width);
            cvs.height = Math.round(r.height);
          } else {
            cvs.width = 1100;
            cvs.height = 600;
          }
        }

        function onLand(x, y) {
          const leftIsl = x >= 110 && x <= 1250 && y >= 100 && y <= 1700;
          const rightIsl = x >= 1550 && x <= 2690 && y >= 100 && y <= 1700;
          const b1 = x >= 1245 && x <= 1555 && y >= 375 && y <= 465;
          const b2 = x >= 1245 && x <= 1555 && y >= 1215 && y <= 1305;
          return leftIsl || rightIsl || b1 || b2;
        }

        function hitBuilding(x, y, rad) {
          return BUILDINGS.some(b => x + rad > b.x && x - rad < b.x + b.w && y + rad > b.y && y - rad < b.y + b.h);
        }

        function checkCityCollisions(dt, speed) {
          collisionCooldown = Math.max(0, collisionCooldown - dt);
          if (crashAlertTime > 0) {
            crashAlertTime -= dt;
            if (crashAlertTime <= 0) document.getElementById('city-crash-alert').classList.add('hidden');
          }
          const targets = CITY_WALKERS.map(person => ({ key: person, pos: walkerPosition(person), radius: 25 }))
            .concat(patrols.map(patrol => ({ key: patrol, pos: patrol, radius: 38 })));
          targets.forEach(target => {
            const close = Math.hypot(car.x - target.pos.x, car.y - target.pos.y) < target.radius;
            if (!close) { touching.delete(target.key); return; }
            if (touching.has(target.key) || speed < 35) return;
            touching.add(target.key);
            if (collisionCooldown > 0) return;
            collisionCooldown = 3;
            car.vx *= 0.3; car.vy *= 0.3;
            const fine = Math.min(150, Math.max(0, State.cash));
            if (fine) addCash(-fine, true);
            const en = State.lang === 'en';
            document.getElementById('city-crash-title').textContent = en ? '🚨 POLICE ARE CHASING YOU!' : '🚨 ЗА ТОБОЙ ГОНИТСЯ ПОЛИЦИЯ!';
            document.getElementById('city-crash-fine').textContent = (en ? 'Fine: −$' : 'Штраф: −$') + fine;
            document.getElementById('city-crash-alert').classList.remove('hidden');
            crashAlertTime = 1;
            AudioEngine.collision();
            policeCooldown = 30; speedingTime = 0; policeWarned = false;
            const sameIsland = patrols.filter(patrol => (patrol.x > 1400) === (car.x > 1400));
            chasingPatrol = (sameIsland.length ? sameIsland : patrols).reduce((best, patrol) =>
              Math.hypot(patrol.x - car.x, patrol.y - car.y) < Math.hypot(best.x - car.x, best.y - car.y) ? patrol : best);
            chaseTime = 10;
          });
        }

        function stepPhysics(dt) {
          if (gateWarn > 0) {
            gateWarn -= dt;
            if (gateWarn <= 0) document.getElementById('city-gate-alert').classList.add('hidden');
          }

          const fx = Math.cos(car.angle);
          const fy = Math.sin(car.angle);
          if (keys.up) { car.vx += fx * 540 * dt; car.vy += fy * 540 * dt; }
          if (keys.down) { car.vx -= fx * 360 * dt; car.vy -= fy * 360 * dt; }

          const rx = -fy;
          const ry = fx;
          const fwd = Math.max(-210, Math.min(390, (car.vx * fx + car.vy * fy) * 0.94));
          const lat = (car.vx * rx + car.vy * ry) * 0.84;
          car.vx = fx * fwd + rx * lat;
          car.vy = fy * fwd + ry * lat;

          const spd = Math.hypot(car.vx, car.vy);
          if (spd > 12) {
            const sign = fwd >= 0 ? 1 : -1;
            const turn = 3.1 * Math.min(1, spd / 130);
            if (keys.left) car.angle -= turn * dt * sign;
            if (keys.right) car.angle += turn * dt * sign;
          }

          let nx = car.x + car.vx * dt;
          let ny = car.y + car.vy * dt;

          if (!firstChapterWrittenComplete() && nx > 1365 && car.x <= 1365) {
            nx = 1365;
            car.vx = -Math.abs(car.vx) * 0.4;
            AudioEngine.error();
            const gEl = document.getElementById('city-gate-alert');
            gEl.textContent = tr('gateClosed');
            gEl.classList.remove('hidden');
            gateWarn = 2.6;
          }

          if (onLand(nx, car.y) && !hitBuilding(nx, car.y, 18)) car.x = nx;
          else car.vx = -car.vx * 0.35;

          if (onLand(car.x, ny) && !hitBuilding(car.x, ny, 18)) car.y = ny;
          else car.vy = -car.vy * 0.35;

          activeMarker = MARKERS.find(m => Math.hypot(car.x - m.x, car.y - m.y) <= m.r + 14) || null;
          updatePolice(dt, spd);
          checkCityCollisions(dt, spd);
          updateHud();
        }

        function updateHud() {
          const isEn = State.lang === 'en';
          document.getElementById('city-hud-island').textContent = car.x > 1400
            ? (isEn ? '🌉 CSS City (Chapters 2–3)' : '🌉 Город CSS (Главы 2–3)')
            : (isEn ? '🏝️ HTML Island (Chapter 1)' : '🏝️ Остров HTML (Глава 1)');

          let near = DISTRICTS[0];
          let minD = Infinity;
          MARKERS.forEach(m => {
            if (m.kind === 'dist') {
              const dist = Math.hypot(car.x - m.x, car.y - m.y);
              if (dist < minD) { minD = dist; near = DISTRICTS[m.idx]; }
            }
          });
          document.getElementById('city-hud-dist').textContent = (isEn ? 'Lv.' : 'Ур.') + near.level + ': ' + (isEn ? near.nameEn : near.nameRu);
          document.getElementById('city-hud-tags').textContent = near.tags;

          const bar = document.getElementById('city-marker-bar');
          const lbl = document.getElementById('city-marker-label');
          const btn = document.getElementById('btn-city-enter');
          if (!activeMarker) { bar.classList.add('hidden'); return; }

          bar.classList.remove('hidden');
          if (activeMarker.kind === 'dist') {
            const d = DISTRICTS[activeMarker.idx];
            const unl = isDistUnlocked(activeMarker.idx);
            const name = isEn ? d.nameEn : d.nameRu;
            lbl.textContent = (unl ? '📍 ' : '🔒 ') + name + ' (' + (isEn ? 'Lv.' : 'Ур.') + d.level + ')';
            btn.textContent = unl ? tr('enterMissionBtn') : tr('locked');
            btn.disabled = !unl;
          } else if (activeMarker.kind === 'github') {
            lbl.textContent = isEn ? '📦 Code Post — optional GitHub stop' : '📦 Код-почта — бонус про GitHub';
            btn.textContent = isEn ? '📦 Visit Code Post' : '📦 Зайти на код-почту';
            btn.disabled = false;
          } else if (activeMarker.kind === 'burger') {
            lbl.textContent = isEn ? '🍔 Code Burger — learn HTML' : '🍔 Код-Бургер — узнай про теги';
            btn.textContent = isEn ? '🍔 Enter burger shop' : '🍔 Зайти в бургерную';
            btn.disabled = false;
          } else if (activeMarker.kind === 'bank') {
            lbl.textContent = isEn ? '🌆 Shadow City — bank mission' : '🌆 Теневой город — миссия в банке';
            btn.textContent = isEn ? '🚆 Travel to Shadow City' : '🚆 В Теневой город';
            btn.disabled = false;
          } else if (activeMarker.kind === 'graffiti') {
            lbl.textContent = isEn ? '🎨 Graffiti Wall — spray your art!' : '🎨 Стена граффити — рисуй баллончиком!';
            btn.textContent = tr('enterGraffitiBtn');
            btn.disabled = false;
          } else {
            lbl.textContent = isEn ? '🔧 HTML Customs Garage' : '🔧 Гараж HTML Customs';
            btn.textContent = tr('enterGarageBtn');
            btn.disabled = false;
          }
        }

        function enterMarker() {
          if (!activeMarker) return;
          if (activeMarker.kind === 'dist') {
            if (!isDistUnlocked(activeMarker.idx)) { AudioEngine.error(); return; }
            AudioEngine.ok();
            State.visitedCityMarker = true;
            saveState();
            AchievementSystem.checkAll();
            openBriefing(activeMarker.idx, false);
          } else if (activeMarker.kind === 'github') {
            AudioEngine.ok();
            openGithubLesson();
          } else if (activeMarker.kind === 'burger') {
            AudioEngine.ok();
            openBurgerLesson();
          } else if (activeMarker.kind === 'bank') {
            AudioEngine.ok();
            ShadowBank.open();
          } else if (activeMarker.kind === 'graffiti') {
            AudioEngine.ok();
            GraffitiWall.open(activeMarker.idx);
          } else {
            AudioEngine.ok();
            GarageCustoms.open();
          }
        }

        function openGithubLesson() {
          const en = State.lang === 'en';
          car.vx = 0; car.vy = 0;
          OpenCityGame.pause();
          document.getElementById('github-title').textContent = en ? '📦 Code Post: send your project to GitHub' : '📦 Код-почта: отправляем проект на GitHub';
          document.getElementById('github-content').innerHTML = en
            ? '<p>Welcome to Code Post! <strong>GitHub</strong> is a place where you can store your code online and share projects.</p><p>📦 A <strong>repository</strong> is like a labeled parcel for one project. It holds its files and their change history: HTML, CSS and images can travel together.</p><p>📝 Name the main page exactly <strong>index.html</strong> (lowercase, with the dot and no extra .txt). GitHub Pages looks for this entry page by default.</p><ol><li>Sign in to GitHub and create a new repository with a project name.</li><li>Open it and choose <strong>Add file → Upload files</strong>. Upload index.html and any CSS and images, keeping their folders and paths.</li><li>Choose <strong>Commit changes</strong> to save the files in the repository.</li><li>To publish, open <strong>Settings → Pages</strong>, select <strong>Deploy from a branch</strong>, choose the branch with your files (usually main) and / (root), then save. Wait for the site link.</li></ol><p>🔓 A public repository and its published site can be viewed by everyone. Never upload passwords or secret keys. Ask an adult for help creating an account.</p><p>🚗 This stop is optional: you can close it and continue across the bridge.</p>'
            : '<p>Добро пожаловать на код-почту! <strong>GitHub</strong> — это место, где можно хранить код в интернете и делиться проектами.</p><p>📦 <strong>Репозиторий</strong> — как подписанная посылка для одного проекта. Внутри лежат файлы и история их изменений: HTML, CSS и картинки можно хранить вместе.</p><p>📝 Главную страницу назови точно <strong>index.html</strong>: маленькими буквами, с точкой и без лишнего .txt. GitHub Pages обычно ищет такую стартовую страницу.</p><ol><li>Войди на GitHub и создай новый репозиторий с названием проекта.</li><li>Открой его и выбери <strong>Add file → Upload files</strong>. Загрузи index.html и нужные CSS и картинки, сохраняя папки и пути к файлам.</li><li>Нажми <strong>Commit changes</strong>, чтобы сохранить файлы в репозитории.</li><li>Чтобы сайт открылся по ссылке, зайди в <strong>Settings → Pages</strong>, выбери <strong>Deploy from a branch</strong>, ветку с файлами (обычно main) и папку / (root), затем сохрани. Подожди, пока появится ссылка.</li></ol><p>🔓 Публичный репозиторий и опубликованный сайт доступны всем. Никогда не загружай пароли и секретные ключи. Попроси взрослого помочь с созданием аккаунта.</p><p>🚗 Остановка необязательная: можно закрыть её и продолжить путь по мосту.</p>';
          document.getElementById('btn-github-close').textContent = en ? '🚗 Continue driving' : '🚗 Продолжить путь';
          document.getElementById('github-modal').classList.remove('hidden');
          document.getElementById('btn-github-close').focus();
        }
        function closeGithubLesson() {
          const modal = document.getElementById('github-modal');
          if (modal.classList.contains('hidden')) return;
          modal.classList.add('hidden');
          if (State.view === 'city') { OpenCityGame.resume(); document.getElementById('btn-city-enter').focus(); }
        }

        function openBurgerLesson() {
          const en = State.lang === 'en';
          car.vx = 0; car.vy = 0;
          OpenCityGame.pause();
          document.getElementById('burger-title').textContent = en ? 'A tag burger 🍔' : 'Бургер из тегов 🍔';
          document.getElementById('burger-intro').textContent = en
            ? 'Imagine a paragraph as a burger: the tags are the buns and the text is the filling.'
            : 'Представь абзац как бургер: теги — это булочки, а текст между ними — начинка.';
          document.getElementById('burger-filling').textContent = en ? 'Hello!' : 'Привет!';
          document.getElementById('burger-explanation').innerHTML = en
            ? '<p>🍞 <code>&lt;p&gt;</code> is the top bun: it starts a paragraph. <code>&lt;</code> and <code>&gt;</code> mark the beginning and end of a tag; <code>p</code> names it.</p><p>🥬 The text between the tags is the filling.</p><p>🍞 <code>&lt;/p&gt;</code> is the matching bottom bun. The slash <code>/</code> means the paragraph ends.</p><p>🖼️ An image is different: <code>&lt;img src="car.png" alt="Car"&gt;</code> is a single tag and needs no closing bun. The line break <code>&lt;br&gt;</code> is a single tag too.</p>'
            : '<p>🍞 <code>&lt;p&gt;</code> — верхняя булочка: она начинает абзац. Знаки <code>&lt;</code> и <code>&gt;</code> показывают, где начинается и заканчивается тег, а <code>p</code> — его название.</p><p>🥬 Текст между тегами — начинка бургера.</p><p>🍞 <code>&lt;/p&gt;</code> — нижняя булочка с тем же названием. Черта <code>/</code> означает, что абзац закончился.</p><p>🖼️ Картинка — исключение: <code>&lt;img src="car.png" alt="Машина"&gt;</code> записывается одним тегом, без нижней булочки. Перенос строки <code>&lt;br&gt;</code> тоже одиночный тег.</p>';
          document.getElementById('btn-burger-lesson').textContent = en ? '📖 First lesson' : '📖 К первому уроку';
          document.getElementById('btn-burger-close').textContent = en ? '🚗 Back to city' : '🚗 Вернуться в город';
          document.getElementById('burger-modal').classList.remove('hidden');
          document.getElementById('btn-burger-close').focus();
        }

        function closeBurgerLesson() {
          const modal = document.getElementById('burger-modal');
          if (modal.classList.contains('hidden')) return;
          modal.classList.add('hidden');
          if (State.view === 'city') { OpenCityGame.resume(); document.getElementById('btn-city-enter').focus(); }
        }

        function render() {
          if (!ctx || !cvs) return;
          try {
            const cw = cvs.width || 1100;
            const ch = cvs.height || 600;
            ctx.fillStyle = '#07122b';
            ctx.fillRect(0, 0, cw, ch);

            const camX = Math.max(0, Math.min(W - cw, car.x - cw / 2));
            const camY = Math.max(0, Math.min(H - ch, car.y - ch / 2));
            ctx.save();
            ctx.translate(-camX, -camY);

            /* Two Islands */
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(110, 100, 1140, 1600);
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 6;
            ctx.strokeRect(110, 100, 1140, 1600);

            ctx.fillStyle = '#1a1838';
            ctx.fillRect(1550, 100, 1140, 1600);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 6;
            ctx.strokeRect(1550, 100, 1140, 1600);

            /* Bridges */
            [375, 1215].forEach(by => {
              ctx.fillStyle = '#28324a';
              ctx.fillRect(1245, by, 310, 90);
              ctx.strokeStyle = '#ff2a85';
              ctx.lineWidth = 4;
              ctx.strokeRect(1245, by, 310, 90);
              if (!firstChapterWrittenComplete()) {
                ctx.fillStyle = '#ff4757';
                ctx.fillRect(1375, by + 4, 16, 82);
              }
            });

            /* Streets & Dashed Center Lines */
            ctx.fillStyle = '#0f1424';
            [340, 760, 1180, 1520].forEach(ry => ctx.fillRect(140, ry - 44, 1080, 88));
            [420, 690, 960].forEach(rx => ctx.fillRect(rx - 44, 140, 88, 1520));
            [420, 840, 1260].forEach(ry => ctx.fillRect(1580, ry - 46, 1080, 92));
            [1840, 2130, 2420].forEach(rx => ctx.fillRect(rx - 46, 140, 92, 1520));

            ctx.strokeStyle = 'rgba(255, 209, 102, 0.35)';
            ctx.lineWidth = 2;
            ctx.setLineDash([16, 16]);
            [340, 760, 1180, 1520].forEach(ry => { ctx.beginPath(); ctx.moveTo(150, ry); ctx.lineTo(1210, ry); ctx.stroke(); });
            [420, 840, 1260].forEach(ry => { ctx.beginPath(); ctx.moveTo(1590, ry); ctx.lineTo(2650, ry); ctx.stroke(); });
            ctx.setLineDash([]);

            drawCityLife(camX, camY, cw, ch);

            /* Neon Buildings */
            BUILDINGS.forEach(b => {
              ctx.fillStyle = '#141c38';
              ctx.fillRect(b.x, b.y, b.w, b.h);
              ctx.strokeStyle = b.neon;
              ctx.lineWidth = 3;
              ctx.strokeRect(b.x, b.y, b.w, b.h);
              if (b.port) {
                const crates = [[b.x + 25,b.y + 40,'#bc446d'],[b.x + 155,b.y + 40,'#3f7798'],[b.x + 285,b.y + 40,'#b97c36'],[b.x + 90,b.y + 105,'#5b8d6a'],[b.x + 220,b.y + 105,'#78599a']];
                crates.forEach(([x,y,color]) => {
                  ctx.fillStyle = color; ctx.fillRect(x,y,105,48);
                  ctx.strokeStyle = '#e2ebf5'; ctx.lineWidth = 2; ctx.strokeRect(x,y,105,48);
                  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                  for (let k = 12; k < 105; k += 13) { ctx.beginPath(); ctx.moveTo(x+k,y+3); ctx.lineTo(x+k,y+45); ctx.stroke(); }
                });
              }
              ctx.fillStyle = 'rgba(255,255,255,0.75)';
              ctx.font = '800 12px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(b.name, b.x + b.w / 2, b.port ? b.y + 190 : b.y + b.h / 2 + 4);
            });

            /* Glowing Checkpoints */
            const isEn = State.lang === 'en';
            const pulse = 0.88 + Math.sin(clock * 5) * 0.12;
            MARKERS.forEach(m => {
              let col = '#ffd166';
              let lbl = '';
              if (m.kind === 'dist') {
                const d = DISTRICTS[m.idx];
                const unl = isDistUnlocked(m.idx);
                const cap = isDistCompleted(m.idx);
                col = cap ? '#4cd137' : unl ? '#ffd166' : '#64748b';
                lbl = (isEn ? 'Lv.' : 'Ур.') + d.level + ': ' + (isEn ? d.nameEn : d.nameRu);
              } else if (m.kind === 'github') {
                col = '#b88cff';
                lbl = isEn ? '📦 Code Post (optional)' : '📦 Код-почта (бонус)';
              } else if (m.kind === 'burger') {
                col = '#ff9f43';
                lbl = isEn ? '🍔 Code Burger' : '🍔 Код-Бургер';
              } else if (m.kind === 'bank') {
                col = '#9d4edd';
                lbl = isEn ? '🚆 Shadow City' : '🚆 Теневой город';
              } else if (m.kind === 'graffiti') {
                col = '#ff2a85';
                lbl = isEn ? '🎨 Graffiti' : '🎨 Граффити';
              } else {
                col = '#00f0ff';
                lbl = isEn ? '🔧 Garage' : '🔧 Гараж';
              }

              ctx.beginPath();
              ctx.arc(m.x, m.y, m.r * pulse, 0, Math.PI * 2);
              ctx.fillStyle = col + '33';
              ctx.fill();
              ctx.lineWidth = 4;
              ctx.strokeStyle = col;
              ctx.stroke();

              ctx.font = '800 12px sans-serif';
              ctx.textAlign = 'center';
              const tw = ctx.measureText(lbl).width + 14;
              ctx.fillStyle = 'rgba(6,9,20,0.9)';
              ctx.fillRect(m.x - tw / 2, m.y - m.r - 24, tw, 19);
              ctx.fillStyle = '#fff';
              ctx.fillText(lbl, m.x, m.y - m.r - 10);
            });

            drawPedestrians(camX, camY, cw, ch);

            /* Patrol cars follow the roads and flash their lights. */
            patrols.forEach(patrol => {
              ctx.save();
              ctx.translate(patrol.x, patrol.y);
              ctx.rotate(patrol.angle);
              ctx.fillStyle = '#e8eef8';
              ctx.fillRect(-23, -12, 46, 24);
              ctx.strokeStyle = '#05060b';
              ctx.lineWidth = 2.5;
              ctx.strokeRect(-23, -12, 46, 24);
              ctx.fillStyle = '#14213e';
              ctx.fillRect(-3, -9, 15, 18);
              ctx.fillStyle = Math.floor(clock * 4) % 2 ? '#ff4757' : '#00f0ff';
              ctx.fillRect(-9, -7, 5, 7);
              ctx.fillStyle = Math.floor(clock * 4) % 2 ? '#00f0ff' : '#ff4757';
              ctx.fillRect(-9, 0, 5, 7);
              ctx.restore();
            });

            /* Player's Tuned Car (Standard fillRect/strokeRect only) */
            ctx.save();
            ctx.translate(car.x, car.y);
            ctx.rotate(car.angle);
            if (State.garage.underglow && State.garage.underglow !== 'none') {
              ctx.fillStyle = State.garage.underglow + '66';
              ctx.fillRect(-27, -16, 54, 32);
            }
            ctx.fillStyle = State.garage.color || '#ffd166';
            const bodyWidth = State.garage.bodyStyle === 'sport' ? 20 : State.garage.bodyStyle === 'classic' ? 26 : 24;
            ctx.fillRect(-23, -bodyWidth / 2, 46, bodyWidth);
            ctx.strokeStyle = '#05060b';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(-23, -bodyWidth / 2, 46, bodyWidth);
            ctx.fillStyle = State.garage.windows === 'cyan' ? '#39cde4' : State.garage.windows === 'purple' ? '#aa7de2' : '#0b152b';
            ctx.fillRect(2, -8, 10, 16);
            if (State.garage.bumper !== 'standard') {
              ctx.fillStyle = State.garage.bumper === 'chrome' ? '#d8e4ef' : '#29374e';
              ctx.fillRect(22, -10, State.garage.bumper === 'sport' ? 5 : 3, 20);
            }
            ctx.fillStyle = '#fffbeb';
            ctx.fillRect(20, -10, 3, 5);
            ctx.fillRect(20, 5, 3, 5);
            ctx.restore();
            ctx.restore();

            /* Radar Mini-Map */
            const mw = 160;
            const mh = 104;
            const mx = cw - mw - 12;
            const my = 12;
            ctx.fillStyle = 'rgba(6, 10, 22, 0.9)';
            ctx.fillRect(mx, my, mw, mh);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2;
            ctx.strokeRect(mx, my, mw, mh);
            ctx.fillStyle = '#28354f';
            ctx.fillRect(mx + 110 * (mw / W), my + 100 * (mh / H), 1140 * (mw / W), 1600 * (mh / H));
            ctx.fillStyle = '#26214d';
            ctx.fillRect(mx + 1550 * (mw / W), my + 100 * (mh / H), 1140 * (mw / W), 1600 * (mh / H));

            MARKERS.forEach(m => {
              ctx.fillStyle = m.kind === 'graffiti' ? '#ff2a85' : m.kind === 'garage' ? '#00f0ff' : m.kind === 'bank' ? '#9d4edd' : '#ffd166';
              ctx.fillRect(mx + m.x * (mw / W) - 1.5, my + m.y * (mh / H) - 1.5, 3, 3);
            });

            ctx.fillStyle = '#ff4757';
            patrols.forEach(patrol => ctx.fillRect(mx + patrol.x * (mw / W) - 2, my + patrol.y * (mh / H) - 2, 4, 4));
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(mx + car.x * (mw / W), my + car.y * (mh / H), 4, 0, Math.PI * 2);
            ctx.fill();
          } catch (e) {}
        }

        function loop(ts) {
          if (!running) return;
          const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
          lastTs = ts;
          clock += dt;
          stepPhysics(dt);
          render();
          raf = requestAnimationFrame(loop);
        }

        function bindPad(id, k) {
          const el = document.getElementById(id);
          if (!el) return;
          const set = (v) => { keys[k] = v; el.classList.toggle('pressed', v); };
          el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); set(true); });
          el.addEventListener('pointerup', () => set(false));
          el.addEventListener('lostpointercapture', () => set(false));
          el.addEventListener('pointercancel', () => set(false));
        }

        bindPad('pad-up', 'up');
        bindPad('pad-down', 'down');
        bindPad('pad-left', 'left');
        bindPad('pad-right', 'right');
        bindClick('pad-horn', () => AudioEngine.horn());
        bindClick('btn-city-enter', enterMarker);
        bindClick('btn-github-close', closeGithubLesson);
        bindClick('btn-burger-close', closeBurgerLesson);
        bindClick('btn-burger-lesson', () => {
          document.getElementById('burger-modal').classList.add('hidden');
          openBriefing(0, false);
        });
        bindClick('btn-city-home', () => { AudioEngine.click(); showView('menu'); });

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && !document.getElementById('github-modal').classList.contains('hidden')) { e.preventDefault(); closeGithubLesson(); return; }
          if (e.key === 'Escape' && !document.getElementById('burger-modal').classList.contains('hidden')) { e.preventDefault(); closeBurgerLesson(); return; }
          if (!running || PortalAdSDK.isAdActive()) return;
          const tag = document.activeElement ? document.activeElement.tagName : '';
          if (tag === 'INPUT' || tag === 'SELECT') return;
          const k = e.key.toLowerCase();
          if (k === 'w' || k === 'ц' || e.key === 'ArrowUp') { keys.up = true; e.preventDefault(); }
          if (k === 's' || k === 'ы' || e.key === 'ArrowDown') { keys.down = true; e.preventDefault(); }
          if (k === 'a' || k === 'ф' || e.key === 'ArrowLeft') { keys.left = true; e.preventDefault(); }
          if (k === 'd' || k === 'в' || e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
          if (k === 'h' || k === 'р') AudioEngine.horn();
          if ((e.key === 'Enter' || e.key === ' ') && activeMarker) { e.preventDefault(); enterMarker(); }
        });

        document.addEventListener('keyup', (e) => {
          const k = e.key.toLowerCase();
          if (k === 'w' || k === 'ц' || e.key === 'ArrowUp') keys.up = false;
          if (k === 's' || k === 'ы' || e.key === 'ArrowDown') keys.down = false;
          if (k === 'a' || k === 'ф' || e.key === 'ArrowLeft') keys.left = false;
          if (k === 'd' || k === 'в' || e.key === 'ArrowRight') keys.right = false;
        });

        window.addEventListener('resize', () => { if (running) { syncCanvasSize(); render(); } });

        return {
          open(focusIdx) {
            if (typeof focusIdx === 'number') {
              const m = MARKERS.find(x => x.kind === 'dist' && x.idx === focusIdx);
              if (m) { car.x = m.x; car.y = m.y + 66; car.vx = 0; car.vy = 0; car.angle = -Math.PI / 2; }
            }
            showView('city');
          },
          resume() {
            syncCanvasSize();
            render();
            if (!running) {
              showPoliceAlert('🚓 Рядом с патрулём сбрасывай скорость, иначе штраф до $100.', '🚓 Slow down near patrols or risk a fine up to $100.', 5);
              running = true;
              lastTs = performance.now();
              raf = requestAnimationFrame(loop);
            }
          },
          pause() {
            running = false; chaseTime = 0; crashAlertTime = 0; touching.clear();
            document.getElementById('city-crash-alert').classList.add('hidden');
            Object.keys(keys).forEach(key => { keys[key] = false; });
            document.querySelectorAll('.pad-btn.pressed').forEach(button => button.classList.remove('pressed'));
            if (raf) { cancelAnimationFrame(raf); raf = null; }
          }
        };
      })();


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
          'img{max-width:' + (State.distIdx === 2 ? '100%' : '105px') + ';max-height:' + (State.distIdx === 2 ? 'none' : '72px') + ';border-radius:8px;border:2px solid rgba(255,255,255,0.25);margin-top:4px;}' +
          'header{background:#182a4a;padding:8px;}main{padding:8px;background:#10162a;}footer{padding:8px;background:#263455;}' +
          'table{border-collapse:' + (State.distIdx === 3 ? 'separate;border-spacing:4px' : 'collapse') + ';width:100%;background:#10162a;}' +
          'th{border:2px solid #ffd166;padding:6px 8px;background:#1e1b4b;color:#ffd166;}' +
          'td{border:2px solid #00f0ff;padding:6px 8px;text-align:center;min-width:44px;min-height:28px;}' +
          'td:empty{background:rgba(255,42,133,0.16);}' +
          (State.distIdx === 17 || State.distIdx === 18 ? 'div>span{background:#754b88;padding:4px;}' : '') +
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

      function renderMissionPreview(iframeEl, code, mission, isTarget) {
        if (mission.tabPreview) {
          const expected = (State.lang === 'en' ? mission.solEn : mission.solRu).join('');
          const ready = isTarget || normaliseWrittenCode(code) === normaliseWrittenCode(expected);
          const label = State.lang === 'en' ? 'Browser tab title' : 'Название вкладки браузера';
          renderBillboardIframe(iframeEl, ready ? '<p>📑 ' + label + ': <b>NEON CITY</b></p>' : '');
        } else {
          renderBillboardIframe(iframeEl, code);
        }
      }

      function openBriefing(distIdx, fromMission) {
        State.distIdx = distIdx;
        State.briefFromMission = !!fromMission;
        const d = DISTRICTS[distIdx];
        const isEn = State.lang === 'en';

        const chapter2Level = distIdx === 6 ? 1 : distIdx === 11 ? 2 : distIdx === 12 ? 3 : distIdx === 14 ? 4 : distIdx === 15 ? 5 : distIdx === 16 ? 6 : distIdx === 17 ? 7 : distIdx === 18 ? 8 : 0;
        document.getElementById('brief-pill').textContent = chapter2Level ? (isEn ? 'CHAPTER 2 • LEVEL ' : 'ГЛАВА 2 • УРОВЕНЬ ') + chapter2Level : (isEn ? 'DISTRICT BRIEFING • LEVEL ' : 'БРИФИНГ РАЙОНА • УРОВЕНЬ ') + d.level + ' / 11';
        document.getElementById('brief-title').textContent = (chapter2Level ? (isEn ? 'LEVEL ' : 'УРОВЕНЬ ') + chapter2Level : (isEn ? 'DISTRICT ' : 'РАЙОН ') + d.level) + ': «' + (isEn ? d.nameEn : d.nameRu).toUpperCase() + '»';
        document.getElementById('brief-sub').textContent = (isEn ? d.islandEn : d.islandRu) + ' • ' + (isEn ? d.topicEn : d.topicRu);
        document.getElementById('brief-lore').textContent = isEn ? d.loreEn : d.loreRu;
        const cssIntroButton = document.getElementById('btn-css-intro');
        cssIntroButton.classList.toggle('hidden', distIdx !== 6);
        cssIntroButton.textContent = isEn ? '🎨 What is CSS?' : '🎨 Что такое CSS?';
        document.getElementById('brief-decoder-cap').textContent = tr('briefDecoderCap');

        const diagram = document.getElementById('page-structure-diagram');
        diagram.classList.toggle('hidden', distIdx !== 5 && distIdx !== 13);
        if (distIdx === 5) {
          diagram.innerHTML = isEn
            ? '<h3>🧭 A page from the outside and inside</h3><div class="page-diagram-layout"><div class="page-meta"><strong>&lt;head&gt; ⚙️</strong><p>Page information: normally hidden from the page itself.</p><span>&lt;title&gt; Neon City &lt;/title&gt;</span></div><div class="page-browser"><div class="page-tab">📑 Neon City <small>← title in the browser tab</small></div><div class="page-body"><div class="page-body-label">&lt;body&gt; · visible page</div><div class="page-header-block"><strong>&lt;header&gt; · page header</strong><br>🏠 Logo &nbsp; Menu</div><div class="page-main-block"><strong>&lt;main&gt; · main content</strong><br>Welcome to Neon City!</div><div class="page-footer-block"><strong>&lt;footer&gt; · footer</strong><br>Contacts · About us</div></div></div></div><p class="page-diagram-note">Tags have matching closing tags, for example &lt;header&gt; … &lt;/header&gt;.</p>'
            : '<h3>🧭 Как устроена страница</h3><div class="page-diagram-layout"><div class="page-meta"><strong>&lt;head&gt; ⚙️</strong><p>Сведения о странице: обычно не видны на самой странице.</p><span>&lt;title&gt; Неон-Сити &lt;/title&gt;</span></div><div class="page-browser"><div class="page-tab">📑 Неон-Сити <small>← title во вкладке браузера</small></div><div class="page-body"><div class="page-body-label">&lt;body&gt; · видимая страница</div><div class="page-header-block"><strong>&lt;header&gt; · шапка</strong><br>🏠 Логотип &nbsp; Меню</div><div class="page-main-block"><strong>&lt;main&gt; · главное содержимое</strong><br>Добро пожаловать в Неон-Сити!</div><div class="page-footer-block"><strong>&lt;footer&gt; · подвал</strong><br>Контакты · О нас</div></div></div></div><p class="page-diagram-note">У каждого из этих тегов есть пара: например, &lt;header&gt; … &lt;/header&gt;.</p>';
        }

        if (distIdx === 13) {
          diagram.innerHTML = isEn
            ? '<h3>🎨 CSS rules, one step at a time</h3><div class="cascade-steps"><div class="cascade-step"><strong>1. Who gets styled?</strong><p><code>p</code> selects every paragraph. <code>main p</code> selects only paragraphs inside main.</p><div class="cascade-box"><b>main</b><span class="cascade-cyan">Inside ✓</span></div><span>Outside</span></div><div class="cascade-step"><strong>2. Color can be inherited</strong><p>Text inside a parent takes its color when it has no color of its own.</p><div class="cascade-box cascade-green">Parent <span>→ child: green</span><span class="cascade-yellow">Child with its own color: yellow</span></div></div><div class="cascade-step"><strong>3. Which color wins?</strong><p>For ordinary rules of the same priority, a more specific selector wins. If selectors are equally specific, the later rule wins.</p><div class="cascade-rules"><span>p → yellow</span><span>main p → cyan ✓</span><span>p → yellow; p → cyan ✓</span></div></div></div><p class="page-diagram-note">A rule selects an element, then assigns its appearance. Other priorities may affect the cascade.</p>'
            : '<h3>🎨 Правила CSS по шагам</h3><div class="cascade-steps"><div class="cascade-step"><strong>1. Кого красим?</strong><p><code>p</code> выбирает все абзацы. <code>main p</code> — только абзацы внутри main.</p><div class="cascade-box"><b>main</b><span class="cascade-cyan">Внутри ✓</span></div><span>Снаружи</span></div><div class="cascade-step"><strong>2. Цвет по наследству</strong><p>Текст внутри родителя получает его цвет, если свой цвет не задан.</p><div class="cascade-box cascade-green">Родитель <span>→ потомок: зелёный</span><span class="cascade-yellow">Потомок со своим цветом: жёлтый</span></div></div><div class="cascade-step"><strong>3. Какой цвет победит?</strong><p>У обычных правил с одинаковым приоритетом выигрывает более точный селектор. Если точность одинакова — правило, записанное позже.</p><div class="cascade-rules"><span>p → жёлтый</span><span>main p → голубой ✓</span><span>p → жёлтый; p → голубой ✓</span></div></div></div><p class="page-diagram-note">Правило выбирает элемент, а затем задаёт его оформление. На каскад могут влиять и другие приоритеты.</p>';
        }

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
        const nextM = typeof AUTHOR_MODE !== 'undefined' && AUTHOR_MODE ? 0 : d.missions.findIndex(m => !State.completedMissions.includes(m.id));
        State.misIdx = nextM >= 0 ? nextM : 0;
        State.misEarned = 0;
        showView('missions');
        loadMission();
      }

      // Describe the visual goal and necessary values without giving away the code.
      const MISSION_GOALS = {
        '5.1': ['Оформи заголовок h2: тёмный фон #1a1a2e и жёлтый текст.', 'Style the h2 heading with background #1a1a2e and yellow text.'],
        '5.2': ['Добавь абзацу «VIP-зона» сплошную голубую рамку толщиной 2px.', 'Give the “VIP Zone” paragraph a solid cyan 2px border.'],
        '5.3': ['Сделай вывеску: чёрный фон, зелёный текст #4cd137 и сплошная розовая рамка #ff2a85 толщиной 2px.', 'Make a sign with a black background, green text #4cd137 and a solid pink #ff2a85 border, 2px wide.'],
        '6.1': ['Помести заголовок «Пропуск в студию» и абзац «Этап 6» в контейнер с классом card.', 'Put the heading “Studio Pass” and paragraph “Stage 6” in a container with the class card.'],
        '6.2': ['В заголовке h3 выдели слово «СУПЕРЗВЕЗДА» цветом #ffd166.', 'Highlight “SUPERSTAR” in an h3 heading using color #ffd166.'],
        '6.3': ['Создай карточку класса hero-box с фоном #1a1a2e, сплошной рамкой #00f0ff толщиной 2px, заголовком и изображением car.png.', 'Make a hero-box card with background #1a1a2e, a solid 2px #00f0ff border, a heading and car.png.'],
        '7.1': ['Собери тёмную карточку с заголовком «Профиль гонщика» и списком «Скорость», «Стиль».', 'Build a dark card with the heading “Racer Profile” and the list items “Speed” and “Style”.'],
        '7.2': ['Создай таблицу с пустой ячейкой и ячейкой с картинкой crown.png и описанием «Корона».', 'Create a table with one empty cell and another containing crown.png with the alternative text “Crown”.'],
        '7.3': ['Собери финальную карточку Острова HTML со стилизованным блоком, словом ЛЕГЕНДА и короной crown.png.', 'Create the HTML Island finale card with a styled block, LEGEND text and crown.png.'],
        '8.1': ['Задай для заголовков h2 цвет #00f0ff и размер 28px в таблице стилей. Ниже добавь заголовок NEON CSS.', 'Use a stylesheet to make h2 headings #00f0ff and 28px, then add the heading NEON CSS.'],
        '8.2': ['Оформи абзац: фон #141a34, жёлтый текст и моноширинный шрифт.', 'Style a paragraph with background #141a34, yellow text and a monospace font.'],
        '8.3': ['Настрой абзацы через таблицу стилей: фон #1f1135, цвет #ff2a85 и размер 20px. Выведи PALETTE DISTRICT.', 'Style paragraphs in a stylesheet: background #1f1135, color #ff2a85, size 20px. Display PALETTE DISTRICT.'],
        '9.1': ['Собери карточку с внутренним отступом 16px и сплошной рамкой #00f0ff толщиной 2px.', 'Build a card with 16px inner spacing and a solid 2px #00f0ff border.'],
        '9.2': ['Создай блок-кнопку с округлением 18px, внутренним отступом 12px и розовым фоном.', 'Create a button-shaped block with 18px rounded corners, 12px inner spacing and a pink background.'],
        '9.3': ['Собери карточку с внутренним отступом 14px, внешним отступом 10px, рамкой и скруглением 14px.', 'Build a card with 14px inner spacing, 10px outer spacing, a border and 14px rounded corners.'],
        '10.1': ['Расположи два бейджа в гибком ряду с промежутком 12px.', 'Place two badges in a flexible row with a 12px gap.'],
        '10.2': ['Собери гибкую панель с картинкой car.png: выровняй содержимое по центру и добавь промежуток 12px.', 'Build a flexible panel with car.png, centered contents and a 12px gap.'],
        '10.3': ['Разнеси логотип и счёт по краям гибкой панели и выровняй элементы по вертикали.', 'Place the logo and score at opposite edges of a flexible panel and center them vertically.'],
        '11.1': ['Собери карточку со скруглением и голубым свечением #00f0ff радиусом 18px.', 'Create a rounded card with a #00f0ff glow of 18px.'],
        '11.2': ['Создай полупрозрачный блок с непрозрачностью 0.85 и розовым свечением #ff2a85 радиусом 16px.', 'Create a translucent block with opacity 0.85 and a pink #ff2a85 glow of 16px.'],
        '11.3': ['Собери финальную карточку с гибким расположением, золотым свечением, переходом 0.3 секунды, увеличением и короной crown.png.', 'Create the final card with flexible layout, golden glow, a 0.3-second transition, scaling and crown.png.']
      };
      function missionGoal(description, isEn, mission) {
        const goal = mission && MISSION_GOALS[mission.id];
        if (goal) return goal[isEn ? 1 : 0];
        let text = description
          .replace(/<\/\s*[a-z][\w-]*\s*>/gi, ' ')
          .replace(/<([a-z][\w-]*)(\s[^<>]*?)?\s*\/?\s*>/gi, (whole, name, rawAttrs) => {
            const attrs = [];
            const attrPattern = /([\w-]+)\s*=\s*["']([^"']*)["']/g;
            let match;
            while ((match = attrPattern.exec(rawAttrs || ''))) attrs.push(match[1] + ': ' + match[2]);
            return ' ' + name + (attrs.length ? ' (' + attrs.join(', ') + ')' : '') + ' ';
          })
          .replace(/\s*\.\.\.\s*/g, ' ')
          .replace(/\s{2,}/g, ' ')
          .replace(/\s+([.,!?;:])/g, '$1')
          .trim();
        text = text.replace(/style\s*=\s*"([^"]*)"/gi, '$1');
        const names = isEn ? {
          'background-color': 'background', 'color': 'text color', 'font-size': 'text size',
          'font-family': 'font', 'border-radius': 'corner radius', 'border': 'border',
          'padding': 'inner spacing', 'margin': 'outer spacing', 'gap': 'space between items',
          'box-shadow': 'shadow', 'opacity': 'opacity', 'transition': 'transition duration'
        } : {
          'background-color': 'фон', 'color': 'цвет текста', 'font-size': 'размер текста',
          'font-family': 'шрифт', 'border-radius': 'скругление', 'border': 'рамка',
          'padding': 'внутренний отступ', 'margin': 'внешний отступ', 'gap': 'промежуток',
          'box-shadow': 'тень', 'opacity': 'непрозрачность', 'transition': 'длительность перехода'
        };
        text = text.replace(/display\s*:\s*flex\s*;?/gi, isEn ? 'Flexbox layout' : 'расположение Flexbox')
          .replace(/justify-content\s*:\s*space-between\s*;?/gi, isEn ? 'spread to the edges' : 'распределение по краям')
          .replace(/justify-content\s*:\s*center\s*;?/gi, isEn ? 'center horizontally' : 'выравнивание по горизонтали в центре')
          .replace(/align-items\s*:\s*center\s*;?/gi, isEn ? 'center vertically' : 'выравнивание по вертикали в центре')
          .replace(/\b(background-color|font-size|font-family|border-radius|box-shadow|padding|margin|border|color|gap|opacity|transition)\s*:\s*([^;,)]+)\s*;?/gi,
            (whole, property, value) => names[property.toLowerCase()] + ' ' + value.trim());
        return text.replace(/\s{2,}/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
      }

      function loadMission() {
        const d = DISTRICTS[State.distIdx];
        const m = d.missions[State.misIdx];
        const isEn = State.lang === 'en';
        const sol = isEn ? m.solEn : m.solRu;
        if (typeof AUTHOR_MODE !== 'undefined' && AUTHOR_MODE) {
          const picker = document.getElementById('author-mission-picker');
          const select = document.getElementById('author-mission-select');
          picker.classList.remove('hidden');
          document.getElementById('author-mission-label').textContent = isEn ? '🛠️ Choose a mission to review:' : '🛠️ Выбрать задание для проверки:';
          select.innerHTML = '';
          d.missions.forEach((mission, index) => {
            const option = document.createElement('option');
            option.value = String(index);
            option.textContent = (index + 1) + '. ' + (isEn ? mission.titleEn : mission.titleRu);
            select.appendChild(option);
          });
          select.value = String(State.misIdx);
        }

        State.misPlaced = [];
        State.misSolved = false;
        State.misDraft = '';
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
        document.getElementById('mis-desc').textContent = missionGoal(isEn ? m.descEn : m.descRu, isEn, m);
        const altHelp = document.getElementById('mis-alt-help');
        altHelp.hidden = !/\balt\s*=/.test(sol.join(''));
        altHelp.open = false;
        document.getElementById('mis-alt-help-title').textContent = isEn ? '❔ What is alt?' : '❔ Что такое alt?';
        document.getElementById('mis-alt-help-text').textContent = isEn
          ? 'alt is a short text alternative for an image. A screen reader can read it aloud, and it may appear when the image cannot load. Write the word alt, an equals sign and a description in quotes. Example: alt="Red ball".'
          : 'alt — короткое текстовое описание картинки. Его может озвучить программа чтения с экрана или показать браузер, если картинка не загрузилась. Напиши alt, знак равенства и описание в кавычках. Например: alt="Красный мяч".';

        renderMissionPreview(document.getElementById('frame-target'), sol.join(''), m, true);
        const fb = document.getElementById('mis-feedback');
        fb.className = 'hidden';
        fb.textContent = '';

        ['btn-mis-check', 'btn-mis-ad-hint', 'btn-mis-hint', 'btn-mis-undo', 'btn-mis-clear'].forEach(id => {
          const b = document.getElementById(id);
          if (b) b.disabled = false;
        });

        renderMissionEditor();
      }

      function renderMissionEditor() {
        const isEn = State.lang === 'en';
        const writing = State.misWriteMode;
        const mode = document.getElementById('btn-mis-mode');
        mode.textContent = writing ? (isEn ? '🧩 Switch to tiles' : '🧩 Режим плиток') : (isEn ? '⌨️ Challenge: write code' : '⌨️ Сложнее: написать код');
        mode.setAttribute('aria-pressed', String(writing));
        mode.disabled = State.misSolved;
        document.getElementById('mis-dz-cap').textContent = writing
          ? (isEn ? 'Your code: write it yourself' : 'Твой код: напиши самостоятельно')
          : tr('dzCap');
        document.getElementById('mission-desktop-guide').textContent = writing
          ? (isEn ? 'Look at the goal, write your code, then check it.' : 'Посмотри на цель, напиши код и проверь его.')
          : (isEn ? '1. Study the example on the left.  2. Select the code tiles below.  3. Compare your result on the right and check your code.' : '1. Посмотри на образец слева.  2. Выбери плитки кода ниже.  3. Сравни результат справа с образцом и проверь код.');
        ['btn-mis-ad-hint','btn-mis-undo','btn-mis-clear'].forEach(id => { const b = document.getElementById(id); if (b) b.disabled = writing || State.misSolved; });
        const hint = document.getElementById('btn-mis-hint');
        if (hint) hint.disabled = State.misSolved;
        if (writing) {
          const dz = document.getElementById('mis-dropzone');
          dz.innerHTML = '';
          const input = document.createElement('textarea');
          input.id = 'mis-typed-code';
          input.setAttribute('aria-label', isEn ? 'Type your HTML code' : 'Напиши свой HTML-код');
          input.placeholder = isEn ? 'Type the code here...' : 'Напиши код здесь...';
          input.spellcheck = false;
          input.value = State.misDraft;
          input.addEventListener('input', () => { State.misDraft = input.value; });
          input.style.cssText = 'width:100%;min-height:110px;resize:vertical;background:#070914;color:#fff;border:0;padding:12px;font:1rem monospace;box-sizing:border-box';
          dz.appendChild(input);
          document.getElementById('mis-pool').innerHTML = '';
          document.getElementById('mis-pool-cap').textContent = isEn ? 'Write your code above, then check it.' : 'Напиши код выше и проверь его.';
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

        const mission = DISTRICTS[State.distIdx].missions[State.misIdx];
        renderMissionPreview(document.getElementById('frame-live'), State.misPlaced.map(x => x.text).join(''), mission, false);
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

      function normaliseWrittenCode(code) {
        const sortRules = rules => rules.split(';').map(rule => rule.trim()).filter(Boolean).sort().join(';');
        return code.trim().replace(/[“”']/g, '"')
          .replace(/>\s+</g, '><')
          .replace(/\s*=\s*/g, '=')
          .replace(/\s*([:;{}])\s*/g, '$1')
          .replace(/\s*\/?>/g, '>')
          .replace(/\s+/g, ' ')
          .replace(/style="([^"]*)"/gi, (whole, rules) => 'style="' + sortRules(rules) + '"')
          .replace(/\{([^{}]*)\}/g, (whole, rules) => '{' + sortRules(rules) + '}')
          .replace(/<([a-z][\w-]*)(\s+[^<>]+)>/gi, (whole, name, rawAttrs) => {
            const pattern = /[\w-]+="[^"]*"/g;
            const attrs = rawAttrs.match(pattern) || [];
            if (!attrs.length || rawAttrs.replace(pattern, '').trim()) return whole;
            return '<' + name.toLowerCase() + ' ' + attrs.sort().join(' ') + '>';
          });
      }

      // Hints can reveal the values needed by a challenge, never a complete tag.
      function writingHintData(mission, isEn) {
        const code = (isEn ? mission.solEn : mission.solRu).join('');
        const values = new Set();
        const add = value => { value = value.trim(); if (value && value.length <= 45) values.add(value); };
        for (const match of code.matchAll(/\b(?:src|alt|href|class)\s*=\s*["']([^"']+)["']/gi)) add(match[1]);
        const styles = [...code.matchAll(/\bstyle\s*=\s*["']([^"']*)["']/gi)].map(m => m[1]);
        for (const match of code.matchAll(/<style>([\s\S]*?)<\/style>/gi)) styles.push(match[1]);
        styles.forEach(style => { for (const match of style.matchAll(/:\s*([^;{}]+)\s*(?:;|$)/g)) add(match[1]); });
        const withoutStyles = code.replace(/<style>[\s\S]*?<\/style>/gi, '');
        for (const match of withoutStyles.matchAll(/>([^<>]+)</g)) add(match[1]);
        return [...values].sort((a, b) => a.localeCompare(b)).slice(0, 24).join(' · ');
      }

      function checkMission() {
        if (State.misSolved) return;
        const d = DISTRICTS[State.distIdx];
        const m = d.missions[State.misIdx];
        const isEn = State.lang === 'en';
        const sol = isEn ? m.solEn : m.solRu;
        const typedInput = State.misWriteMode ? document.getElementById('mis-typed-code') : null;
        const userCode = typedInput ? typedInput.value.trim() : State.misPlaced.map(x => x.text).join('');

        if (typedInput ? normaliseWrittenCode(userCode) === normaliseWrittenCode(sol.join('')) : userCode === sol.join('')) {
          State.misSolved = true;
          State.misEarned += m.reward;
          if (!State.completedMissions.includes(m.id)) State.completedMissions.push(m.id);
          if (typedInput && !State.manualCompletedMissions.includes(m.id)) State.manualCompletedMissions.push(m.id);
          addCash(m.reward);
          document.getElementById('mis-earned').textContent = State.misEarned;
          document.getElementById('mis-prog').style.width = (((State.misIdx + 1) / d.missions.length) * 100) + '%';
          document.getElementById('btn-mis-mode').disabled = true;
          if (typedInput) { typedInput.disabled = true; renderMissionPreview(document.getElementById('frame-live'), sol.join(''), m, false); }
          else renderTiles(null, null);

          const distName = isEn ? d.nameEn : d.nameRu;
          let sub = tr('winSub', { name: distName });
          const btns = [];

          if (State.misIdx < d.missions.length - 1) {
            btns.push({ label: tr('nextMisBtn', { n: State.misIdx + 2, total: d.missions.length }), cls: 'btn-green', fn: () => { State.misIdx++; loadMission(); } });
          } else if (State.distIdx !== 10) {
            const nextIdx = State.distIdx === 5 ? 13 : State.distIdx === 13 ? 6 : State.distIdx === 6 ? 11 : State.distIdx === 11 ? 12 : State.distIdx === 12 ? 14 : State.distIdx === 14 ? 15 : State.distIdx === 15 ? 16 : State.distIdx === 16 ? 17 : State.distIdx === 17 ? 18 : State.distIdx === 18 ? 7 : State.distIdx + 1;
            const nxt = DISTRICTS[nextIdx];
            const nxtName = isEn ? nxt.nameEn : nxt.nameRu;
            const triggerMidgame = (d.level === 3 || d.level === 6);
            sub = State.distIdx === 13
              ? tr('winIsland', { next: nxtName })
              : tr('winNextDist', { name: distName, lvl: nxt.level, next: nxtName });
            if (isDistUnlocked(nextIdx)) btns.push({
              label: tr('nextLvlBtn', { lvl: nxt.level, next: nxtName }),
              cls: 'btn-green',
              fn: () => {
                const goNext = () => openBriefing(nextIdx, false);
                if (triggerMidgame) PortalAdSDK.showMidgame(goNext);
                else goNext();
              }
            });
            else if (State.distIdx === 13) sub = isEn ? 'Complete every Chapter 1 mission in writing mode to open the bridge.' : 'Чтобы открыть мост, пройди все задания главы 1 в режиме самостоятельного написания кода.';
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
          let detail = tr('errEmpty');
          if (typedInput) {
            const actual = normaliseWrittenCode(userCode);
            const expected = normaliseWrittenCode(sol.join(''));
            let pos = 0;
            while (pos < actual.length && pos < expected.length && actual[pos] === expected[pos]) pos++;
            detail = actual ? (isEn ? 'Check the code near character ' + (pos + 1) + '. Try again or use a hint.' : 'Проверь код рядом с символом №' + (pos + 1) + '. Попробуй ещё раз или воспользуйся подсказкой.')
              : (isEn ? 'Write your code first, then check it.' : 'Сначала напиши код, затем проверь его.');
          }
          if (!typedInput && State.misPlaced.length > 0) {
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
        const mission = DISTRICTS[State.distIdx].missions[State.misIdx];
        if (State.misWriteMode) {
          const en = State.lang === 'en';
          fb.className = 'feedback-box fb-info';
          const guidance = mission.id === '1.link'
            ? (en ? 'A link needs an address attribute, link text and a closing tag.' : 'У ссылки есть атрибут с адресом, видимый текст и закрывающий тег.')
            : mission.id === '1.image'
              ? (en ? 'An image needs a source attribute and alternative text. It has no closing tag.' : 'Картинке нужны атрибут источника и описание. Закрывающий тег не нужен.')
              : (en ? 'Look at the target and check the lesson: build the structure first, then add its contents and attributes.' : 'Посмотри на цель и вспомни брифинг: сначала построй структуру, затем добавь содержимое и атрибуты.');
          const values = writingHintData(mission, en);
          fb.textContent = guidance + (values ? (en ? ' Values to use: ' : ' Данные для задания: ') + values : '');
          return;
        }
        applyNextTileHint(false);
      }


      /* ==================== 13. BUG HACK & BUG CHASE ==================== */
      function startBugs() {
        State.bugIdx = 0;
        State.bugEarned = 0;
        showView('bugs');
        loadBug();
      }

      function loadBug() {
        const b = BUG_TASKS[State.bugIdx];
        const isEn = State.lang === 'en';
        State.bugSolved = false;

        document.getElementById('bug-badge').textContent = (isEn ? '💻 HACK ' : '💻 ВЗЛОМ ') + (State.bugIdx + 1) + ' / 10';
        document.getElementById('bug-prog').style.width = ((State.bugIdx / BUG_TASKS.length) * 100) + '%';
        document.getElementById('bug-earned').textContent = State.bugEarned;
        document.getElementById('bug-topic').textContent = '🚨 ' + (isEn ? b.topicEn : b.topicRu);
        document.getElementById('bug-title').textContent = isEn ? b.titleEn : b.titleRu;
        document.getElementById('bug-desc').textContent = isEn ? b.descEn : b.descRu;

        const term = document.getElementById('bug-terminal');
        term.innerHTML = '';
        term.appendChild(document.createTextNode(b.before));
        const bad = document.createElement('span');
        bad.className = 'bug-bad';
        bad.id = 'bug-bad-span';
        bad.textContent = b.broken;
        term.appendChild(bad);
        term.appendChild(document.createTextNode(b.after));

        const opts = document.getElementById('bug-options');
        opts.innerHTML = '';
        shuffle(b.opts).forEach(opt => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arc-btn btn-dark';
          btn.style.fontFamily = 'var(--font-mono)';
          btn.style.textTransform = 'none';
          btn.textContent = opt;
          btn.addEventListener('click', () => pickBugOption(opt, btn));
          opts.appendChild(btn);
        });

        const fb = document.getElementById('bug-feedback');
        fb.className = 'hidden';
        fb.innerHTML = '';
      }

      function pickBugOption(val, btn) {
        if (State.bugSolved) return;
        const b = BUG_TASKS[State.bugIdx];
        const isEn = State.lang === 'en';
        const fb = document.getElementById('bug-feedback');

        if (val === b.ans) {
          State.bugSolved = true;
          AudioEngine.ok();
          State.bugEarned += b.reward;
          if (!State.completedBugs.includes(State.bugIdx)) State.completedBugs.push(State.bugIdx);
          addCash(b.reward);
          document.getElementById('bug-earned').textContent = State.bugEarned;
          document.getElementById('bug-prog').style.width = (((State.bugIdx + 1) / BUG_TASKS.length) * 100) + '%';

          const sp = document.getElementById('bug-bad-span');
          if (sp) { sp.textContent = b.ans; sp.classList.add('fixed'); }
          document.querySelectorAll('#bug-options button').forEach(x => { x.disabled = true; });
          btn.style.background = 'var(--green)';
          btn.style.color = 'var(--ink)';

          const isLast = State.bugIdx === BUG_TASKS.length - 1;
          fb.className = 'feedback-box fb-ok';
          fb.innerHTML = '<div><div>' + tr('bugFixed') + b.reward + '</div><div style="font-size:0.86rem;margin-top:3px;">' + tr('bugRule') + (isEn ? b.ruleEn : b.ruleRu) + '</div></div>';

          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'arc-btn btn-sm';
          nextBtn.textContent = isLast ? tr('bugFinish') : tr('bugNext');
          nextBtn.addEventListener('click', () => {
            AudioEngine.click();
            if (!isLast) { State.bugIdx++; loadBug(); }
            else {
              openBanner({
                wasted: false,
                title: tr('winTitle'),
                reward: '+$' + State.bugEarned,
                sub: tr('bugAllSub'),
                btns: [{ label: tr('hudHome'), cls: 'btn-cyan', fn: () => showView('menu') }]
              });
            }
          });
          fb.appendChild(nextBtn);
        } else {
          AudioEngine.error();
          btn.disabled = true;
          btn.style.background = 'var(--red)';
          fb.className = 'feedback-box fb-err';
          fb.textContent = tr('bugWrong');
        }
      }

      function stopChaseTimer() {
        if (State.chTimer) { clearInterval(State.chTimer); State.chTimer = null; }
      }

      function startChase() {
        stopChaseTimer();
        State.chTime = 60;
        State.chShields = 3;
        State.chScore = 0;
        State.chStreak = 0;
        State.chCorrect = 0;
        State.chLocked = false;
        State.chLastIdx = -1;
        showView('chase');
        updateChaseHud();
        nextChaseQ();

        State.chTimer = setInterval(() => {
          if (PortalAdSDK.isAdActive() || document.hidden) return;
          State.chTime--;
          updateChaseHud();
          if (State.chTime <= 0) finishChase();
        }, 1000);
      }

      function getChaseMult() {
        if (State.chStreak >= 9) return 4;
        if (State.chStreak >= 6) return 3;
        if (State.chStreak >= 3) return 2;
        return 1;
      }

      function updateChaseHud() {
        document.getElementById('ch-time').textContent = State.chTime + (State.lang === 'en' ? 's' : 'с');
        document.getElementById('chase-timer-card').classList.toggle('urgent', State.chTime <= 10);
        document.getElementById('ch-shields').textContent = '🛡️'.repeat(Math.max(0, State.chShields)) + '✖️'.repeat(Math.max(0, 3 - State.chShields));
        const mult = getChaseMult();
        document.getElementById('ch-mult').textContent = 'x' + mult;
        document.getElementById('ch-score').textContent = State.chScore;
        const pill = document.getElementById('ch-combo-pill');
        if (mult > 1) { pill.textContent = '🔥 COMBO x' + mult + '!'; pill.classList.remove('hidden'); }
        else pill.classList.add('hidden');
      }

      function nextChaseQ() {
        State.chLocked = false;
        let idx = Math.floor(Math.random() * CHASE_POOL.length);
        if (idx === State.chLastIdx) idx = (idx + 1) % CHASE_POOL.length;
        State.chLastIdx = idx;
        const item = CHASE_POOL[idx];
        document.getElementById('ch-question').textContent = State.lang === 'en' ? item.qEn : item.qRu;
        const grid = document.getElementById('ch-choices');
        grid.innerHTML = '';
        shuffle(item.opts).forEach(opt => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'chase-btn';
          btn.textContent = opt;
          btn.addEventListener('click', () => answerChase(opt, item.a, btn));
          grid.appendChild(btn);
        });
      }

      function answerChase(val, ans, btn) {
        if (State.chLocked) return;
        State.chLocked = true;
        const all = document.querySelectorAll('#ch-choices button');
        all.forEach(b => { b.disabled = true; });

        if (val === ans) {
          btn.classList.add('ok');
          State.chStreak++;
          State.chCorrect++;
          const gain = 25 * getChaseMult();
          State.chScore += gain;
          addCash(gain);
          AudioEngine.ok();
          updateChaseHud();
          AchievementSystem.checkAll();
          setTimeout(() => { if (State.view === 'chase' && State.chTimer) nextChaseQ(); }, 340);
        } else {
          btn.classList.add('bad');
          State.chStreak = 0;
          State.chShields--;
          AudioEngine.error();
          updateChaseHud();
          if (State.chShields <= 0) setTimeout(finishChase, 450);
          else setTimeout(() => { if (State.view === 'chase' && State.chTimer) nextChaseQ(); }, 600);
        }
      }

      function finishChase() {
        stopChaseTimer();
        if (State.chScore > State.chaseBest) { State.chaseBest = State.chScore; saveState(); }
        AchievementSystem.checkAll();
        updateAllUI();
        openBanner({
          wasted: true,
          title: tr('chEndTitle'),
          reward: '+$' + State.chScore,
          sub: tr('chEndSub', { ok: State.chCorrect, best: State.chaseBest }),
          btns: [
            { label: tr('chAgain'), cls: 'btn-cyan', fn: startChase },
            { label: tr('hudHome'), cls: 'btn-dark', fn: () => showView('menu') }
          ]
        });
      }


      /* Tag Match: a short, replayable memory game. */
      const MemoryGame = (() => {
        const pairs = [
          { tag:'<h1>', ru:'Заголовок', en:'Heading' },
          { tag:'<p>', ru:'Абзац', en:'Paragraph' },
          { tag:'<img>', ru:'Картинка', en:'Image' },
          { tag:'<a>', ru:'Ссылка', en:'Link' },
          { tag:'<ul>', ru:'Список', en:'List' },
          { tag:'<button>', ru:'Кнопка', en:'Button' }
        ];
        let cards = [], selected = [], matched = 0, moves = 0, timer = null, complete = false;
        function text(ru, en) { return State.lang === 'en' ? en : ru; }
        function render() {
          const grid = document.getElementById('memory-grid');
          if (!grid) return;
          document.getElementById('memory-card-badge').textContent = text('4 ПАРЫ • HTML', '4 PAIRS • HTML');
          document.getElementById('memory-card-title').textContent = text('🃏 Найди пару', '🃏 Tag Match');
          document.getElementById('memory-card-desc').textContent = text('Соедини теги с их значением и получи $100.', 'Match tags with their meanings and earn $100.');
          document.getElementById('btn-memory-open').textContent = text('▶ Играть', '▶ Play');
          document.getElementById('memory-title').textContent = text('🃏 Найди пару', '🃏 Tag Match');
          document.getElementById('memory-instructions').textContent = text('Открывай по две карточки и найди тег и его значение.', 'Turn over two cards and match each tag to its meaning.');
          document.getElementById('memory-progress').textContent = text('Пары: ', 'Pairs: ') + matched + '/4 · ' + text('Ходы: ', 'Moves: ') + moves;
          document.getElementById('memory-feedback').textContent = complete ? text('🎉 Все пары найдены! +$100', '🎉 All pairs found! +$100') : '';
          document.getElementById('btn-memory-home').textContent = text('🏠 Главная', '🏠 Home');
          document.getElementById('btn-memory-restart').textContent = text('↻ Новая игра', '↻ New game');
          grid.innerHTML = '';
          cards.forEach((card, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            const open = card.matched || selected.includes(i);
            b.className = 'memory-card' + (open ? ' is-open' : '') + (card.matched ? ' is-matched' : '');
            b.textContent = open ? (card.kind === 'tag' ? card.pair.tag : card.pair[State.lang === 'en' ? 'en' : 'ru']) : '?';
            b.setAttribute('aria-label', open ? b.textContent : text('Закрытая карточка ', 'Hidden card ') + (i + 1));
            b.disabled = card.matched;
            b.addEventListener('click', () => choose(i));
            grid.appendChild(b);
          });
        }
        function choose(i) {
          if (complete || timer || cards[i].matched || selected.includes(i)) return;
          selected.push(i); AudioEngine.tile();
          if (selected.length === 2) {
            moves++;
            const [a, b] = selected;
            if (cards[a].pair === cards[b].pair) {
              cards[a].matched = cards[b].matched = true; matched++; selected = []; AudioEngine.ok();
              if (matched === 4) { complete = true; addCash(100, true); }
            } else {
              timer = setTimeout(() => { timer = null; selected = []; render(); }, 800);
            }
          }
          render();
        }
        function start() {
          if (timer) clearTimeout(timer);
          timer = null; selected = []; matched = 0; moves = 0; complete = false;
          cards = shuffle(shuffle(pairs).slice(0,4).flatMap(pair => [{pair,kind:'tag',matched:false},{pair,kind:'meaning',matched:false}]));
          showView('memory'); render();
        }
        function leave() {
          if (timer) clearTimeout(timer);
          timer = null; selected = [];
        }
        return { start, render, leave };
      })();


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


      /* ==================== 16. iCode Phone (2 Clean Portal Tabs) ==================== */
      function renderPhoneTabs() {
        const tabs = document.getElementById('phone-tabs');
        if (!tabs) return;
        tabs.innerHTML = '';

        const list = [
          { id: 'cheatsheet', label: tr('tabCheatsheet') },
          { id: 'trophies', label: tr('tabTrophies') + ' (' + State.unlockedAchievements.length + '/12)' }
        ];

        list.forEach(tItem => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'phone-tab' + (State.phoneTab === tItem.id ? ' active' : '');
          b.textContent = tItem.label;
          b.addEventListener('click', () => { AudioEngine.click(); State.phoneTab = tItem.id; renderPhoneTabs(); renderPhoneBody(); });
          tabs.appendChild(b);
        });
      }

      function renderPhoneBody() {
        const body = document.getElementById('phone-body');
        if (!body) return;
        body.innerHTML = '';
        const isEn = State.lang === 'en';

        if (State.phoneTab === 'trophies') {
          AchievementSystem.LIST.forEach(a => {
            const open = State.unlockedAchievements.includes(a.id);
            const row = document.createElement('div');
            row.className = 'trophy-row' + (open ? '' : ' locked');
            row.innerHTML =
              '<div class="trophy-icon-sm">' + a.svg + '</div>' +
              '<div style="flex:1;">' +
                '<div style="display:flex;justify-content:space-between;gap:6px;font-weight:900;font-size:0.86rem;color:' + (open ? 'var(--yellow)' : 'var(--muted)') + ';">' +
                  '<span>' + (isEn ? a.titleEn : a.titleRu) + '</span>' +
                  '<span style="color:' + (open ? 'var(--green)' : 'var(--muted)') + ';font-size:0.74rem;">' + (open ? tr('achOpen') + ' (+$' + a.reward + ')' : tr('achLocked')) + '</span>' +
                '</div>' +
                '<div style="font-size:0.78rem;color:var(--muted);margin-top:2px;">' + (isEn ? a.descEn : a.descRu) + '</div>' +
              '</div>';
            body.appendChild(row);
          });
          return;
        }

        DISTRICTS.forEach(d => {
          const card = document.createElement('div');
          card.className = 'phone-item';
          card.innerHTML =
            '<div style="font-weight:900;font-size:0.84rem;color:var(--yellow);">' + (isEn ? 'Lv.' : 'Ур.') + d.level + ' — ' + (isEn ? d.nameEn : d.nameRu) + '</div>' +
            '<div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--cyan);margin:4px 0;">' + d.tags.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>' +
            '<div style="font-size:0.78rem;color:var(--muted);">' + (isEn ? d.topicEn : d.topicRu) + '</div>';
          body.appendChild(card);
        });
      }


      /* ==================== SHADOW CITY BANK ==================== */
      const ShadowBank = (() => {
        const levels = [
          {ru:'Собери абзац со словом «Неон».', en:'Build a paragraph with the word “Neon”.', hintRu:'Абзац начинается тегом p и заканчивается таким же тегом со слешем.', hintEn:'A paragraph starts with p and ends with the same tag and a slash.', tiles:['<p>', 'Неон', '</p>']},
          {ru:'Собери заголовок с текстом «Банк».', en:'Build a heading with the text “Bank”.', hintRu:'Заголовок h1 окружает текст с двух сторон.', hintEn:'An h1 heading surrounds the text.', tiles:['<h1>', 'Банк', '</h1>']},
          {ru:'Создай список с одним пунктом «Ключ».', en:'Create a list with one item “Key”.', hintRu:'Пункт li находится внутри списка ul. Закрывай сначала внутренний тег.', hintEn:'The li item is inside ul. Close the inner tag first.', tiles:['<ul>', '<li>', 'Ключ', '</li>', '</ul>']}
        ];
        let stage=0, slots=[], queue=[], current=null, column=0, row=0, timer=null, finished=false, initialized=false;
        const el=id=>document.getElementById(id);
        const en=()=>State.lang==='en';
        function translate(tile){return en()?({'Неон':'Neon','Банк':'Bank','Ключ':'Key'}[tile]||tile):tile;}
        function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
        function stop(){if(timer){clearInterval(timer);timer=null;}}
        function startLevel(){stop(); const level=levels[stage]; slots=Array(level.tiles.length).fill(null);queue=shuffle(level.tiles);current=queue.shift();column=0;row=0;el('bank-feedback').textContent='';render();timer=setInterval(tick,900);}
        function tick(){if(State.view!=='bank'||document.hidden||finished)return; if(row<3){row++;renderBoard();}else drop();}
        function move(delta){if(!current||finished)return;column=(column+delta+slots.length)%slots.length;renderBoard();}
        function drop(){if(!current||finished)return;if(slots[column]!==null){row=3;el('bank-feedback').textContent=en()?'That column is occupied. Move to an empty one.':'Эта колонка занята. Выбери свободную стрелками.';renderBoard();return;}
          slots[column]=current;current=queue.shift()||null;row=0;el('bank-feedback').textContent='';
          if(!current){stop();const correct=slots.every((t,i)=>t===levels[stage].tiles[i]);if(correct){AudioEngine.ok();if(stage<levels.length-1){stage++;el('bank-feedback').textContent=en()?'Correct! Next stage.':'Верно! Следующий этап.';setTimeout(()=>{if(State.view==='bank'&&!finished)startLevel();},1000);}else{finished=true;if(!State.bankCompleted){State.bankCompleted=true;addCash(1000);el('bank-feedback').textContent=en()?'Vault opened! First run: +$1000.':'Хранилище открыто! Первое прохождение: +$1000.';}else el('bank-feedback').textContent=en()?'Vault opened!':'Хранилище открыто!';}}else{AudioEngine.error();el('bank-feedback').textContent=en()?'The order is incorrect. Try this stage again.':'Порядок не совпал с заданием. Попробуй этот этап ещё раз.';}}
          render();}
        function renderBoard(){const board=el('bank-board');board.style.setProperty('--tag-columns',slots.length);board.replaceChildren();for(let r=0;r<5;r++){for(let c=0;c<slots.length;c++){let cell=document.createElement('div');cell.className='tag-cell';if(r===4&&slots[c]!==null){cell.classList.add('tag-placed');cell.textContent=translate(slots[c]);}else if(current&&r===row&&c===column){cell.classList.add('tag-falling');cell.textContent=translate(current);}board.appendChild(cell);}}el('bank-current').textContent=current?(en()?'Falling: ':'Падает: ')+translate(current)+(en()?' · pieces left: ':' · осталось фигур: ')+(queue.length+1):'';}
        function render(){const english=en(),level=levels[stage];el('bank-district').textContent=english?'🌆 Shadow City · Tag blocks':'🌆 Теневой город · Блоки тегов';el('bank-title').textContent=english?'HTML Bank: Tag Blocks':'HTML-банк: блоки тегов';el('btn-bank-home').textContent=english?'🏠 Home':'🏠 На главную';el('btn-bank-city').textContent=english?'🏎️ City':'🏎️ В город';el('bank-step').textContent=finished?(english?'VAULT OPEN':'ХРАНИЛИЩЕ ОТКРЫТО'):(english?'STAGE ':'ЭТАП ')+(stage+1)+' / '+levels.length;el('bank-task-title').textContent=finished?(english?'Mission complete!':'Миссия пройдена!'):(english?'Arrange the tags':'Расставь теги по порядку');el('bank-task').textContent=finished?(english?'You opened the vault!':'Ты открыл хранилище!'):(english?level.en:level.ru);el('bank-intro').textContent=english?'Move the falling block left or right and drop it into an empty column. Read the code from left to right.':'Передвигай падающий блок стрелками и опускай в свободную колонку. Код читается слева направо.';el('bank-code-title').textContent=english?'Your code':'Твой код';el('bank-code-help').textContent=english?'Arrange all the blocks to test the code.':'Когда все блоки окажутся внизу, порядок проверится автоматически.';el('bank-code-preview').textContent=slots.map(t=>t===null?'▢':translate(t)).join(' ');el('bank-left').textContent='◀';el('bank-right').textContent='▶';el('bank-drop').textContent=english?'▼ Drop':'▼ Опустить';el('bank-left').setAttribute('aria-label',english?'Move left':'Влево');el('bank-right').setAttribute('aria-label',english?'Move right':'Вправо');el('btn-bank-hint').textContent=english?'💡 Hint':'💡 Подсказка';el('btn-bank-retry').textContent=finished?(english?'↻ Play again':'↻ Сыграть ещё раз'):(english?'↻ Restart stage':'↻ Начать этап заново');renderBoard();}
        function reset(){stage=0;finished=false;initialized=true;startLevel();}
        function open(){showView('bank');if(!initialized||finished)reset();else if(!current)startLevel();else{stop();timer=setInterval(tick,900);render();}}
        bindClick('btn-bank-open',()=>{AudioEngine.click();open();});bindClick('btn-bank-city',()=>{stop();AudioEngine.click();OpenCityGame.open();});bindClick('btn-bank-home',()=>{stop();AudioEngine.click();showView('menu');});bindClick('bank-left',()=>move(-1));bindClick('bank-right',()=>move(1));bindClick('bank-drop',drop);bindClick('btn-bank-hint',()=>{el('bank-feedback').textContent=en()?levels[stage].hintEn:levels[stage].hintRu;});bindClick('btn-bank-retry',()=>{if(finished)reset();else startLevel();});
        document.addEventListener('keydown',e=>{if(State.view!=='bank'||!current||e.repeat)return;if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}else if(e.key==='ArrowRight'){e.preventDefault();move(1);}else if(e.key==='ArrowDown'||e.key===' '){e.preventDefault();drop();}});
        return {open,refresh:render};
      })();


      /* ==================== 17. NAVIGATION, BANNERS & UI REFRESH ==================== */
      function showView(name) {
        State.view = name;
        document.body.classList.toggle('lesson-active', name === 'briefing' || name === 'missions');
        document.body.classList.remove('lesson-hud-open');
        document.body.classList.toggle('city-active', name === 'city');
        document.body.classList.toggle('graffiti-active', name === 'graffiti');
        document.body.classList.toggle('bank-active', name === 'bank');
        if (name !== 'memory') MemoryGame.leave();
        if (name !== 'chase') stopChaseTimer();
        if (name !== 'city') OpenCityGame.pause();
        if (name !== 'graffiti') GraffitiWall.stopDrawing();
        closeBanner();

        ['menu', 'city', 'briefing', 'missions', 'bugs', 'chase', 'garage', 'graffiti', 'bank', 'memory'].forEach(v => {
          const el = document.getElementById('view-' + v);
          if (el) el.classList.toggle('hidden', v !== name);
        });

        if (name === 'city') OpenCityGame.resume();
        updateAllUI();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function openBanner(opts) {
        const modal = document.getElementById('banner-modal');
        const card = document.getElementById('banner-card');
        card.classList.toggle('wasted', !!opts.wasted);
        document.getElementById('banner-title').textContent = opts.title;
        document.getElementById('banner-reward').textContent = opts.reward || '';
        document.getElementById('banner-sub').textContent = opts.sub || '';
        const box = document.getElementById('banner-btns');
        box.innerHTML = '';
        (opts.btns || []).forEach(b => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'arc-btn ' + (b.cls || '');
          btn.textContent = b.label;
          btn.addEventListener('click', () => { AudioEngine.click(); closeBanner(); if (b.fn) b.fn(); });
          box.appendChild(btn);
        });
        if (opts.wasted) AudioEngine.error();
        else { AudioEngine.ok(); Fireworks.boom(120); }
        modal.classList.remove('hidden');
      }

      function closeBanner() {
        const modal = document.getElementById('banner-modal');
        if (modal) modal.classList.add('hidden');
      }

      function updateRadioUI() {
        const info = AudioEngine.getState();
        const st = info.st;
        const isEn = State.lang === 'en';

        document.getElementById('btn-radio-wheel').textContent = tr('radioBtn');
        document.getElementById('hud-freq').textContent = st.freq;
        document.getElementById('btn-radio-toggle').textContent = info.playing ? '⏸' : '▶';
        document.getElementById('btn-wheel-play').textContent = info.playing ? '⏸' : '▶';
        document.getElementById('hud-eq').classList.toggle('active', info.playing && !st.off);
        document.getElementById('hud-st-name').textContent = st.off ? tr('radioOff') : st.freq + ' ' + st.name;
        document.getElementById('hud-st-track').textContent = st.off ? tr('radioOffSub') : '♪ ' + info.trk.title;
        document.getElementById('btn-radio-dj').textContent = info.djOn ? tr('djOn') : tr('djOff');

        const qBtn = document.getElementById('btn-quick-radio');
        if (qBtn) {
          qBtn.textContent = info.playing && !st.off ? tr('quickRadioOn') + st.freq + ' ' + st.short : tr('quickRadioStart');
        }

        document.getElementById('rw-freq').textContent = st.freq;
        document.getElementById('rw-name').textContent = st.off ? tr('radioOff') : st.name;
        document.getElementById('rw-genre').textContent = st.genre;
        document.getElementById('rw-dj').textContent = st.off ? '' : (isEn ? st.djEn : st.djRu);
        document.querySelectorAll('#wheel-stage .rw-node').forEach(n => n.classList.toggle('active', Number(n.dataset.idx) === info.stIdx));
      }

      function buildRadioWheel() {
        const stage = document.getElementById('wheel-stage');
        if (!stage) return;
        const total = AudioEngine.STATIONS.length;
        AudioEngine.STATIONS.forEach((st, idx) => {
          const ang = ((-90 + (360 / total) * idx) * Math.PI) / 180;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'rw-node';
          btn.dataset.idx = String(idx);
          btn.style.left = (50 + 39 * Math.cos(ang)).toFixed(1) + '%';
          btn.style.top = (50 + 39 * Math.sin(ang)).toFixed(1) + '%';
          btn.innerHTML = '<span>' + st.icon + '</span><span style="font-size:0.68rem;color:var(--cyan);font-family:var(--font-mono);font-weight:800;">' + st.freq + '</span><span style="font-size:0.65rem;font-weight:800;">' + st.short + '</span>';
          btn.addEventListener('click', () => AudioEngine.selectStation(idx, true));
          stage.appendChild(btn);
        });
      }

      function renderDistrictCards() {
        const gHtml = document.getElementById('grid-html');
        const gCss = document.getElementById('grid-css');
        const gBorders = document.getElementById('grid-borders');
        if (!gHtml || !gCss || !gBorders) return;
        gHtml.innerHTML = '';
        gCss.innerHTML = '';
        gBorders.innerHTML = '';
        const isEn = State.lang === 'en';
        const chapterOne = [...DISTRICTS.slice(0, 6), DISTRICTS[13]].flatMap(d => d.missions);
        const written = chapterOne.filter(m => State.manualCompletedMissions.includes(m.id)).length;
        document.getElementById('ch2-new-title').textContent = isEn ? '🌉 CHAPTER 2 — BORDERS AND LISTS' : '🌉 ГЛАВА 2 — РАМКИ И СПИСКИ';
        document.getElementById('ch2-new-status').textContent = AUTHOR_MODE ? (isEn ? 'Author mode: all levels unlocked' : 'Режим автора: все уровни открыты') : isEn ? 'Chapter 1 written: ' + written + '/' + chapterOne.length : 'Написано вручную в главе 1: ' + written + '/' + chapterOne.length;

        DISTRICTS.forEach((d, idx) => {
          const unl = isDistUnlocked(idx);
          const cap = isDistCompleted(idx);
          const done = d.missions.filter(m => State.completedMissions.includes(m.id)).length;

          const card = document.createElement('article');
          card.className = 'district-card' + (d.chapter === 'css' ? ' css-card' : '') + (cap ? ' captured' : '') + (!unl ? ' locked' : '');

          const stTxt = cap ? tr('captured') : unl ? '⚡ ' + done + '/' + d.missions.length : tr('locked');
          const art = State.graffiti[d.id];
          const artHtml = art
            ? '<div class="dist-art-row"><img class="dist-art-thumb" src="' + art + '" alt="Art"><span style="font-size:0.74rem;font-weight:800;color:var(--yellow);">' + tr('wallArtTag') + '</span></div>'
            : '';

          card.innerHTML =
            '<div>' +
              '<div class="dist-top">' +
                '<span class="dist-badge">' + (d.chapter === 'css' || d.chapter === 'borders' ? 'CSS • ' : 'HTML • ') + (isEn ? 'LVL ' : 'УР. ') + (idx === 6 ? 1 : d.level) + '</span>' +
                '<span style="font-weight:800;font-size:0.8rem;color:' + (cap ? 'var(--green)' : 'var(--yellow)') + ';">' + stTxt + '</span>' +
              '</div>' +
              '<div class="dist-name">' + (isEn ? d.nameEn : d.nameRu) + '</div>' +
              '<div class="dist-topic">' + (isEn ? d.topicEn : d.topicRu) + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="dist-tags">' + d.tags.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>' +
              artHtml +
              '<button type="button" class="arc-btn btn-sm ' + (cap ? 'btn-green' : unl ? (d.chapter === 'css' ? 'btn-cyan' : '') : 'btn-dark') + '" style="width:100%;" ' + (!unl ? 'disabled' : '') + '>' +
                (!unl ? (idx === 6 ? (isEn ? '🔒 WRITE ALL CHAPTER 1 MISSIONS' : '🔒 НАПИШИ ВСЕ ЗАДАНИЯ ГЛАВЫ 1') : (d.chapter === 'borders' || idx === 7) ? (isEn ? '🔒 COMPLETE THE PREVIOUS LEVEL' : '🔒 ПРОЙДИ ПРЕДЫДУЩИЙ УРОВЕНЬ') : tr('passPrev') + (d.level - 1)) : cap ? tr('replay') : tr('takeMissions')) +
              '</button>' +
            '</div>';

          const btn = card.querySelector('button');
          if (btn && unl) btn.addEventListener('click', () => { AudioEngine.click(); openBriefing(idx, false); });
          if (d.chapter === 'borders') gBorders.appendChild(card);
          else if (d.chapter === 'css') gCss.appendChild(card);
          else gHtml.appendChild(card);
        });
      }

      function updateAllUI() {
        MemoryGame.render();
        const isEn = State.lang === 'en';
        document.getElementById('modes-toggle-label').textContent = isEn ? '🎮 Game modes & missions' : '🎮 Игры и миссии';
        document.documentElement.lang = State.lang;
        document.getElementById('mission-desktop-guide').textContent = State.misWriteMode
          ? (isEn ? 'Look at the goal, write your code, then check it.' : 'Посмотри на цель, напиши код и проверь его.')
          : (isEn ? '1. Study the example on the left.  2. Select the code tiles below.  3. Compare your result on the right and check your code.' : '1. Посмотри на образец слева.  2. Выбери плитки кода ниже.  3. Сравни результат справа с образцом и проверь код.');
        const lessonHudButton = document.getElementById('lesson-hud-toggle');
        const lessonHudOpen = document.body.classList.contains('lesson-hud-open');
        lessonHudButton.setAttribute('aria-expanded', String(lessonHudOpen));
        lessonHudButton.textContent = lessonHudOpen
          ? (isEn ? '✕ Hide menu' : '✕ Скрыть меню')
          : (isEn ? '☰ Menu & radio' : '☰ Меню и радио');
        document.getElementById('btn-hud-home').classList.toggle('hidden', State.view === 'menu');
        document.getElementById('btn-lang-en').classList.toggle('active', isEn);
        document.getElementById('btn-lang-ru').classList.toggle('active', !isEn);

        document.getElementById('hud-cash').textContent = '$' + String(Math.floor(State.cash)).padStart(6, '0');
        const stars = getStarsCount();
        document.querySelectorAll('#hud-stars .hud-star').forEach((s, i) => s.classList.toggle('lit', i < stars));

        const cap = getCapturedCount();
        const ranks = tr('ranks');
        const rankName = cap >= 11 ? ranks[0] : cap >= 9 ? ranks[1] : cap >= 7 ? ranks[2] : cap >= 4 ? ranks[3] : cap >= 1 ? ranks[4] : ranks[5];

        document.getElementById('val-ach').textContent = State.unlockedAchievements.length;
        document.getElementById('val-rank').textContent = rankName;
        document.getElementById('val-dist').textContent = cap;
        document.getElementById('val-chase').textContent = State.chaseBest;
        document.getElementById('val-chase-2').textContent = State.chaseBest;
        document.getElementById('val-bugs').textContent = State.completedBugs.length + ' / 10';
        document.getElementById('gar-cash').textContent = '$' + String(Math.floor(State.cash)).padStart(6, '0');

        const setTxt = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = tr(key); };
        const setHtml = (id, key) => { const el = document.getElementById(id); if (el) el.innerHTML = tr(key); };

        document.getElementById('btn-tour-open').textContent = isEn ? '❔ Guide' : '❔ Знакомство';
        document.getElementById('btn-menu-details').textContent = isEn ? '📊 Progress & City' : '📊 Прогресс и город';
        document.getElementById('menu-details-title').textContent = isEn ? 'Your progress' : 'Твой прогресс';
        document.getElementById('btn-menu-details-close').setAttribute('aria-label', isEn ? 'Close' : 'Закрыть');
        document.getElementById('bank-card-badge').textContent = isEn ? 'ADVANCED • HTML' : 'СЛОЖНО • HTML';
        document.getElementById('bank-card-title').textContent = isEn ? '🌆 Shadow City: Bank' : '🌆 Теневой город: банк';
        document.getElementById('bank-card-desc').textContent = isEn ? 'Arrange falling tag blocks to open the vault.' : 'Расставляй падающие теги по порядку и открой хранилище.';
        document.getElementById('btn-bank-open').textContent = isEn ? '▶ Visit Shadow City' : '▶ Поехать в Теневой город';
        setTxt('btn-hud-city', 'hudCity');
        setTxt('btn-hud-home', 'hudHome');
        setHtml('hero-title', 'heroTitle');
        setTxt('lbl-rank', 'lblRank');
        setTxt('lbl-dist', 'lblDist');
        setTxt('lbl-ach', 'lblAch');
        setTxt('lbl-chase', 'lblChase');
        setTxt('btn-hero-city', 'heroCityBtn');
        setTxt('strip-title', 'stripTitle');
        setTxt('strip-sub', 'stripSub');
        setTxt('btn-strip-city', 'btnCity');
        setTxt('btn-strip-graffiti', 'btnGraffiti');
        setTxt('btn-strip-garage', 'btnGarage');
        setTxt('m1-pill', 'm1Pill');
        setTxt('m1-title', 'm1Title');
        setTxt('m1-desc', 'm1Desc');
        setTxt('btn-mode-missions', 'm1Btn');
        setTxt('m2-pill', 'm2Pill');
        setTxt('m2-title', 'm2Title');
        setTxt('m2-desc', 'm2Desc');
        setTxt('m2-prog', 'm2Prog');
        setTxt('btn-mode-bugs', 'm2Btn');
        setTxt('m3-pill', 'm3Pill');
        setTxt('m3-title', 'm3Title');
        setTxt('m3-desc', 'm3Desc');
        setTxt('m3-rec', 'm3Rec');
        setTxt('btn-mode-chase', 'm3Btn');
        setTxt('map-heading', 'mapHeading');
        setTxt('wheel-hint-pill', 'wheelPill');
        setTxt('ch1-title', 'ch1Title');
        setTxt('ch1-pill', 'ch1Pill');
        setTxt('ch2-title', 'ch2Title');
        setTxt('ch2-pill', 'ch2Pill');
        if (!State.resetArmed) setTxt('btn-reset', 'resetBtn');
        document.getElementById('btn-export').textContent = isEn ? '💾 Export save' : '💾 Сохранить в файл';
        document.getElementById('btn-import').textContent = isEn ? '📂 Import save' : '📂 Загрузить из файла';

        setTxt('city-pill-top', 'cityTopPill');
        setTxt('city-pill-keys', 'cityKeysPill');
        setTxt('btn-city-home', 'hudHome');
        setTxt('pad-down', 'padBrake');
        setTxt('pad-up', 'padGas');
        setHtml('city-leg-1', 'cityLeg1');
        setHtml('city-leg-2', 'cityLeg2');

        setTxt('btn-mis-brief', 'misBriefBtn');
        setTxt('btn-mis-city', 'misCityBtn');
        setTxt('bb-target-lbl', 'bbTarget');
        setTxt('bb-sample-lbl', 'bbSample');
        setTxt('bb-live-lbl', 'bbLive');
        setTxt('mis-dz-cap', 'dzCap');
        setTxt('mis-pool-cap', 'poolCap');
        if (State.view === 'missions' && State.misWriteMode) {
          document.getElementById('mis-dz-cap').textContent = isEn ? 'Your code: write it yourself' : 'Твой код: напиши самостоятельно';
          document.getElementById('mis-pool-cap').textContent = isEn ? 'Write your code above, then check it.' : 'Напиши код выше и проверь его.';
        }
        setTxt('btn-mis-check', 'btnCheck');
        setTxt('btn-mis-ad-hint', 'btnAdHint');
        if (!PortalAdSDK.hasRewardedProvider()) document.getElementById('btn-mis-ad-hint').textContent = isEn ? '🎬 Ad temporarily unavailable' : '🎬 Реклама пока недоступна';
        setTxt('btn-mis-hint', 'btnHint');
        setTxt('btn-mis-undo', 'btnUndo');
        setTxt('btn-mis-clear', 'btnClear');

        setTxt('bug-term-cap', 'bugTermCap');
        setTxt('bug-opts-cap', 'bugOptsCap');
        setTxt('ch-lbl-time', 'chTime');
        setTxt('ch-lbl-shields', 'chShields');
        setTxt('ch-lbl-mult', 'chMult');
        setTxt('ch-lbl-score', 'chScore');
        setTxt('ch-prompt', 'chPrompt');

        setTxt('gar-pill-title', 'garTitle');
        setTxt('gar-cash-lbl', 'garCash');
        setTxt('btn-gar-ad-cash', 'garAdCashBtn');
        if (!PortalAdSDK.hasRewardedProvider()) document.getElementById('btn-gar-ad-cash').textContent = isEn ? '🎬 Ad temporarily unavailable' : '🎬 Реклама пока недоступна';
        setTxt('gar-stage-cap', 'garStageCap');
        setTxt('btn-gar-rev', 'garRev');
        setTxt('btn-gar-drive', 'garDrive');
        setTxt('btn-gar-city', 'backCityBtn');
        setTxt('btn-gar-home', 'hudHome');

        setTxt('btn-graf-radio', 'radioBtn');
        document.getElementById('graf-police-notice').textContent = isEn ? '🚓 Saving new graffiti can incur a fine up to $50, at most once per minute.' : '🚓 За новый рисунок возможен штраф до $50, не чаще раза в минуту.';
        setTxt('graf-pill-title', 'grafTitle');
        setTxt('graf-dist-lbl', 'grafDist');
        setTxt('btn-tool-spray', 'toolSpray');
        setTxt('btn-tool-marker', 'toolMarker');
        setTxt('btn-tool-stencil', 'toolStencil');
        setTxt('graf-size-lbl', 'grafSize');
        setTxt('graf-pal-cap', 'grafPalCap');
        setTxt('graf-st-cap', 'grafStCap');
        setTxt('btn-graf-clear', 'grafClear');
        setTxt('btn-graf-save', 'grafSave');
        setTxt('btn-graf-city', 'backCityBtn');
        setTxt('btn-graf-home', 'hudHome');

        setTxt('phone-title', 'phoneTitle');

        const carMini = document.getElementById('menu-car-box');
        if (carMini) carMini.innerHTML = buildCarSvg(State.garage, false);

        updateRadioUI();
        renderDistrictCards();
      }


      function initTour() {
        const storageKey = AUTHOR_MODE ? 'neon_code_city_author_intro_v1' : 'neon_code_city_intro_v1';
        const overlay = document.getElementById('tour-overlay');
        const spotlight = document.getElementById('tour-spotlight');
        const shade = document.getElementById('tour-shade');
        const dialog = overlay.querySelector('.tour-dialog');
        const steps = [
          { target: null, ru: ['Привет! Я твой проводник', 'Добро пожаловать в Neon Code City! Покажу, где найти самое важное. Выбери язык и нажми «Дальше».'], en: ['Hi! I’m your guide', 'Welcome to Neon Code City! I’ll show you around. Choose a language and tap Next.'] },
          { target: 'btn-radio-wheel', ru: ['Радио', 'Включай радио и выбирай станции, чтобы кататься под музыку.'], en: ['Radio', 'Turn on the radio and choose a station for your drive.'] },
          { target: 'btn-hero-city', ru: ['Город', 'Здесь можно ездить по улицам. Подъезжай к маркерам, чтобы открывать задания и места.'], en: ['City', 'Drive around the streets and visit markers to discover missions and places.'] },
          { target: 'btn-strip-graffiti', ru: ['Граффити', 'Здесь можно рисовать на стенах и сохранять свои работы.'], en: ['Graffiti', 'Make your own art on the walls and save it here.'] },
          { target: 'btn-mode-missions', ru: ['Миссии', 'Собирай код из плиток и изучай HTML и CSS. Начни с первого района!'], en: ['Missions', 'Build code from tiles and learn HTML and CSS. Start with the first district!'] }
        ];
        let step = 0;
        let lastFocused = null;

        function positionSpotlight() {
          const target = steps[step].target && document.getElementById(steps[step].target);
          if (!target) return;
          const rect = target.getBoundingClientRect();
          const pad = 5;
          spotlight.style.left = (rect.left - pad) + 'px';
          spotlight.style.top = (rect.top - pad) + 'px';
          spotlight.style.width = (rect.width + pad * 2) + 'px';
          spotlight.style.height = (rect.height + pad * 2) + 'px';
        }
        function renderTour() {
          const isEn = State.lang === 'en';
          const entry = steps[step];
          const words = isEn ? entry.en : entry.ru;
          document.getElementById('tour-name').textContent = isEn ? 'Your guide' : 'Твой проводник';
          document.getElementById('tour-title').textContent = words[0];
          document.getElementById('tour-copy').textContent = words[1];
          document.getElementById('tour-count').textContent = (step + 1) + ' / ' + steps.length;
          document.getElementById('tour-skip').textContent = isEn ? 'Skip' : 'Пропустить';
          document.getElementById('tour-back').textContent = isEn ? 'Back' : 'Назад';
          document.getElementById('tour-back').classList.toggle('hidden', step === 0);
          document.getElementById('tour-next').textContent = step === steps.length - 1 ? (isEn ? 'Let’s play!' : 'В игру!') : (isEn ? 'Next' : 'Дальше');
          document.getElementById('tour-languages').classList.toggle('hidden', step !== 0);
          document.getElementById('tour-lang-ru').setAttribute('aria-pressed', String(!isEn));
          document.getElementById('tour-lang-en').setAttribute('aria-pressed', String(isEn));
          shade.classList.toggle('hidden', !!entry.target);
          spotlight.classList.toggle('hidden', !entry.target);
          if (entry.target) {
            document.getElementById(entry.target).scrollIntoView({ behavior: 'instant', block: 'start' });
            positionSpotlight();
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        }
        function closeTour() {
          overlay.classList.add('hidden');
          SafeStore.set(storageKey, '1');
          window.scrollTo({ top: 0, behavior: 'instant' });
          if (lastFocused && lastFocused.isConnected) lastFocused.focus({ preventScroll: true });
        }
        function openTour() {
          if (State.view !== 'menu') showView('menu');
          lastFocused = document.activeElement;
          step = 0;
          overlay.classList.remove('hidden');
          renderTour();
          document.getElementById('tour-next').focus({ preventScroll: true });
        }
        bindClick('btn-tour-open', openTour);
        bindClick('tour-skip', closeTour);
        bindClick('tour-back', () => { if (step > 0) { step--; renderTour(); } });
        bindClick('tour-next', () => { if (step === steps.length - 1) closeTour(); else { step++; renderTour(); } });
        ['ru', 'en'].forEach(lang => bindClick('tour-lang-' + lang, () => {
          State.lang = lang;
          saveState();
          renderPhoneTabs();
          renderPhoneBody();
          updateAllUI();
          renderTour();
        }));
        window.addEventListener('resize', () => { if (!overlay.classList.contains('hidden')) positionSpotlight(); });
        window.addEventListener('scroll', () => { if (!overlay.classList.contains('hidden')) positionSpotlight(); }, { passive: true });
        document.addEventListener('keydown', event => {
          if (overlay.classList.contains('hidden')) return;
          if (event.key === 'Escape') { event.preventDefault(); closeTour(); return; }
          if (event.key !== 'Tab') return;
          const buttons = Array.from(dialog.querySelectorAll('button')).filter(button => button.offsetParent !== null && !button.disabled);
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }, true);
        if (!AUTHOR_MODE && !SafeStore.get(storageKey)) openTour();
      }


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

    })();
