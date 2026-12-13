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


