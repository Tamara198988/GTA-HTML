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


