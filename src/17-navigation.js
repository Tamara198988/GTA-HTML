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
        document.getElementById('bank-card-desc').textContent = isEn ? 'Edit the bank’s HTML and find a route to the vault.' : 'Меняй HTML-код банка и прокладывай путь к хранилищу.';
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


