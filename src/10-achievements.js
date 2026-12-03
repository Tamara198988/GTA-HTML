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
          { id: 'all_levels', titleEn: 'HTML & CSS Legend', titleRu: 'Легенда HTML & CSS', descEn: 'Completed all 11 districts and all 34 missions!', descRu: 'Пройдены все 11 районов и все 34 миссии!', reward: 1000, svg: badgeSvg('#ffd700', '#ff7b00', '<text x="70" y="84" text-anchor="middle" font-size="50">👑</text>'), check: () => getCapturedCount() >= DISTRICTS.length },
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



