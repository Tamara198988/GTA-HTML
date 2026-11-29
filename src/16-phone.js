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
        const starter = '<main id="bank">\n  <section id="lobby" data-door="closed">\n    <section id="hall" data-camera="on">\n      <section id="vault" data-code="000"></section>\n    </section>\n  </section>\n</main>';
        const editor = document.getElementById('bank-code');
        const feedback = document.getElementById('bank-feedback');
        let stage = 0;
        let alarms = 0;
        let finished = false;
        let initialized = false;

        const tasks = [
          {
            titleRu: 'Открой вход', titleEn: 'Open the entrance',
            taskRu: 'В секции lobby измени data-door с closed на open. Нажми «Проверить маршрут».',
            taskEn: 'In the lobby section, change data-door from closed to open. Tap Test route.',
            hintRu: 'Найди строку с id="lobby" и напиши data-door="open".',
            hintEn: 'Find the line with id="lobby" and write data-door="open".'
          },
          {
            titleRu: 'Отключи камеру', titleEn: 'Disable the camera',
            taskRu: 'В секции hall измени data-camera с on на off. Сохрани открытый вход.',
            taskEn: 'In the hall section, change data-camera from on to off. Keep the entrance open.',
            hintRu: 'В строке с id="hall" замени data-camera="on" на data-camera="off".',
            hintEn: 'On the line with id="hall", replace data-camera="on" with data-camera="off".'
          },
          {
            titleRu: 'Открой хранилище', titleEn: 'Open the vault',
            taskRu: 'В секции vault замени data-code="000" на код 314. Сохрани предыдущие изменения.',
            taskEn: 'In the vault section, replace data-code="000" with code 314. Keep your previous changes.',
            hintRu: 'Последняя строка секции должна содержать id="vault" и data-code="314".',
            hintEn: 'The vault section must contain id="vault" and data-code="314".'
          }
        ];

        function inspectCode() {
          const text = editor.value;
          if (text.length > 10000 || /<!|<\?/i.test(text)) return null;
          const doc = new DOMParser().parseFromString(text, 'application/xml');
          if (doc.querySelector('parsererror')) return null;
          const root = doc.documentElement;
          if (!root || root.tagName !== 'main' || root.getAttribute('id') !== 'bank') return null;
          const child = (parent, id) => parent && Array.from(parent.children).find(el => el.tagName === 'section' && el.getAttribute('id') === id);
          const lobby = child(root, 'lobby');
          const hall = child(lobby, 'hall');
          const vault = child(hall, 'vault');
          return [
            !!lobby && lobby.getAttribute('data-door') === 'open',
            !!hall && hall.getAttribute('data-camera') === 'off',
            !!vault && vault.getAttribute('data-code') === '314'
          ];
        }

        function render() {
          const en = State.lang === 'en';
          const checks = inspectCode();
          const reachable = [
            !!checks && checks[0],
            !!checks && checks[0] && checks[1],
            !!checks && checks[0] && checks[1] && checks[2]
          ];
          const ids = ['lobby', 'hall', 'vault'];
          const ruNames = ['Вход', 'Охрана', 'Хранилище'];
          const enNames = ['Lobby', 'Security', 'Vault'];
          ids.forEach((id, i) => {
            const room = document.getElementById('bank-room-' + id);
            room.classList.toggle('open', reachable[i]);
            room.classList.toggle('blocked', !reachable[i]);
            document.getElementById('bank-label-' + id).textContent = en ? enNames[i] : ruNames[i];
            document.getElementById('bank-state-' + id).textContent = reachable[i] ? (en ? 'OPEN' : 'ОТКРЫТО') : (en ? 'LOCKED' : 'ЗАКРЫТО');
          });
          document.getElementById('bank-district').textContent = en ? '🌆 Shadow City · Advanced mission' : '🌆 Теневой город · Сложная миссия';
          document.getElementById('bank-title').textContent = en ? 'The HTML Bank' : 'Ограбление HTML-банка';
          document.getElementById('btn-bank-home').textContent = en ? '🏠 Home' : '🏠 На главную';
          document.getElementById('btn-bank-city').textContent = en ? '🏎️ City' : '🏎️ В город';
          document.getElementById('bank-plan-title').textContent = en ? 'Bank map' : 'План банка';
          document.getElementById('bank-intro').textContent = en ? 'Edit the HTML to create a route to the vault. The map reacts as you type.' : 'Измени HTML-код, чтобы проложить путь к хранилищу. План меняется сразу.';
          document.getElementById('bank-alarm').textContent = (en ? 'Alarm triggers: ' : 'Срабатываний сигнализации: ') + alarms;
          document.getElementById('bank-step').textContent = finished ? (en ? 'MISSION COMPLETE' : 'МИССИЯ ПРОЙДЕНА') : (en ? 'STAGE ' : 'ЭТАП ') + (stage + 1) + ' / 3';
          document.getElementById('bank-task-title').textContent = finished ? (en ? 'Vault unlocked!' : 'Хранилище открыто!') : (en ? tasks[stage].titleEn : tasks[stage].titleRu);
          document.getElementById('bank-task').textContent = finished ? (en ? 'The route is clear. Play again to practice.' : 'Маршрут открыт. Можно пройти миссию ещё раз для тренировки.') : (en ? tasks[stage].taskEn : tasks[stage].taskRu);
          document.getElementById('btn-bank-check').textContent = en ? '▶ Test route' : '▶ Проверить маршрут';
          document.getElementById('btn-bank-hint').textContent = en ? '💡 Hint' : '💡 Подсказка';
          document.getElementById('btn-bank-retry').textContent = en ? '↻ Play again' : '↻ Сыграть ещё раз';
          document.getElementById('btn-bank-check').classList.toggle('hidden', finished);
          document.getElementById('btn-bank-hint').classList.toggle('hidden', finished);
          document.getElementById('btn-bank-retry').classList.toggle('hidden', !finished);
          editor.readOnly = finished;
        }

        function reset() {
          editor.value = starter;
          stage = 0;
          alarms = 0;
          finished = false;
          feedback.textContent = '';
          initialized = true;
          render();
        }

        function check() {
          if (finished) return;
          const en = State.lang === 'en';
          const checks = inspectCode();
          if (!checks) {
            alarms++;
            feedback.textContent = en ? 'Alarm! Check the tags and quotation marks. Keep the main bank element.' : 'Тревога! Проверь теги и кавычки. Сохрани главный элемент bank.';
            AudioEngine.error();
            render();
            return;
          }
          const missing = checks.slice(0, stage + 1).findIndex(value => !value);
          if (missing !== -1) {
            alarms++;
            stage = missing;
            feedback.textContent = en ? 'Alarm! Check this stage and try again. The map shows which doors are open.' : 'Тревога! Проверь этот этап и попробуй снова. План покажет, какие двери открыты.';
            AudioEngine.error();
            render();
            return;
          }
          if (stage < tasks.length - 1) {
            stage++;
            feedback.textContent = en ? 'Route updated. Continue to the next stage.' : 'Маршрут обновлён. Переходи к следующему этапу.';
            AudioEngine.ok();
          } else {
            finished = true;
            if (!State.bankCompleted) {
              State.bankCompleted = true;
              addCash(1000);
              feedback.textContent = en ? 'First successful run: +$1000!' : 'Первое прохождение: +$1000!';
            } else {
              feedback.textContent = en ? 'Mission complete! First-run reward was already collected.' : 'Миссия пройдена! Награда за первое прохождение уже получена.';
            }
            AudioEngine.ok();
          }
          render();
        }

        function open() { showView('bank'); if (!initialized) reset(); else render(); }
        bindClick('btn-bank-open', () => { AudioEngine.click(); open(); });
        bindClick('btn-bank-city', () => { AudioEngine.click(); OpenCityGame.open(); });
        bindClick('btn-bank-home', () => { AudioEngine.click(); showView('menu'); });
        bindClick('btn-bank-check', check);
        bindClick('btn-bank-hint', () => { feedback.textContent = State.lang === 'en' ? tasks[stage].hintEn : tasks[stage].hintRu; });
        bindClick('btn-bank-retry', reset);
        editor.addEventListener('input', () => { if (!finished) render(); });
        return { open, refresh: render };
      })();

