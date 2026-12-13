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


