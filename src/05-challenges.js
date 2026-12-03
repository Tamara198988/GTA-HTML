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


