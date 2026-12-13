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


