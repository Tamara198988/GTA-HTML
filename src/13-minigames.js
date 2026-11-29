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
          all.forEach(b => { if (b.textContent === ans) b.classList.add('ok'); });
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

