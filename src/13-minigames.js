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

