      /* ==================== 8. AUTONOMOUS NEON FM RADIO + AUTO-MUTE ON BLUR/ADS ==================== */
      const AudioEngine = (() => {
        let ctx = null;
        let master = null;
        let radioGain = null;
        let sfxOn = true;
        let djOn = true;
        let playing = false;
        let pausedBySystem = false;
        let stIdx = 0;
        let trackIdx = 0;
        let step = 0;
        let timer = null;

        const STATIONS = [
          { id: 'palm', freq: '106.5 FM', name: 'PALM NEON FM', short: 'PALM NEON', genre: 'Synthwave', djEn: 'DJ Alice', djRu: 'DJ Алиса', icon: '🌴', off: false, notes: [349.23, 440, 523.25, 698.46], tracks: [{ title: 'Midnight Highway', bpm: 118, mode: 0 }, { title: 'Cyber Palm Sunset', bpm: 112, mode: 0 }], linesEn: ['You are tuned to 106.5 Palm Neon FM! Keep coding clean!', 'DJ Alice on air! Great synthwave rhythm for building tags!'], linesRu: ['Вы на волне сто шесть и пять Палм Неон Эф Эм! Пишем чистый код!', 'С вами Диджей Алиса! Отличный ритм для сборки тегов!'] },
          { id: 'sunset', freq: '98.4 FM', name: 'SUNSET BAY BEATS', short: 'SUNSET BAY', genre: 'G-Funk Beat', djEn: 'DJ Max', djRu: 'DJ Макс', icon: '🕶️', off: false, notes: [261.63, 311.13, 392, 523.25], tracks: [{ title: 'West Coast Cruiser', bpm: 94, mode: 1 }, { title: 'Neon Bay Groove', bpm: 90, mode: 1 }], linesEn: ['98.4 Sunset Bay Beats! Close every tag without a single bug!', 'DJ Max here! Master Flexbox and tune your ride in the garage!'], linesRu: ['Девяносто восемь и четыре, Сансет Бэй Битс! Закрываем каждый тег без багов!', 'У микрофона Диджей Макс! Прокачивай Флексбокс и тачку в гараже!'] },
          { id: 'ocean', freq: '101.1 FM', name: 'OCEAN LOUNGE FM', short: 'OCEAN FM', genre: 'Lo-Fi Lounge', djEn: 'DJ Nika', djRu: 'DJ Ника', icon: '🎧', off: false, notes: [440, 523.25, 659.25, 783.99], tracks: [{ title: 'Downtown Rain', bpm: 82, mode: 2 }, { title: 'Ocean Breeze', bpm: 78, mode: 2 }], linesEn: ['101.1 Ocean Lounge FM. Smooth lo-fi beats for styling with CSS.', 'DJ Nika with you. Check every bracket and semicolon — you got this!'], linesRu: ['Волна сто один и один, Оушен Лаунж Эф Эм. Уютный лоу-фай для стилей CSS.', 'С вами Диджей Ника. Проверь каждую скобку и точку с запятой!'] },
          { id: 'arcade', freq: '88.8 FM', name: 'RETRO ARCADE FM', short: 'ARCADE FM', genre: 'Chiptune Disco', djEn: 'DJ Bit', djRu: 'DJ Бит', icon: '🕹️', off: false, notes: [587.33, 739.99, 880, 1174.66], tracks: [{ title: 'Pixel Fever 105', bpm: 124, mode: 3 }, { title: 'Turbo Code Rush', bpm: 128, mode: 3 }], linesEn: ['88.8 Retro Arcade FM! Engaging 100% turbo boost!', 'DJ Bit on air! Eight bits of energy for hacking bugs!'], linesRu: ['Восемьдесят восемь и восемь, Ретро Аркада Эф Эм! Включаем турбо!', 'На связи Диджей Бит! Восемь бит энергии для взлома багов!'] },
          { id: 'codewave', freq: '92.3 FM', name: 'CODE WAVE RADIO', short: 'CODE WAVE', genre: 'HTML Talk', djEn: 'DJ Byte', djRu: 'Диджей Байт', icon: '💻', off: false, podcast: true, notes: [440, 523.25, 659.25, 783.99], tracks: [{ title: 'HTML Minute', bpm: 94, mode: 2 }], linesEn: ['Code Wave tip: the h1 tag gives your page its main heading.', 'Remember to close your tags. A paragraph starts with p and ends with slash p.', 'Every image needs alt text so visitors can understand what it shows.'], linesRu: ['На волне Код Вейв: тег аш один задаёт главный заголовок страницы.', 'Не забывай закрывать теги. Абзац начинается с пэ и заканчивается закрывающим пэ.', 'Добавляй картинкам описание alt, чтобы было понятно, что на них изображено.'] },
          { id: 'roadbeat', freq: '104.2 FM', name: 'ROAD BEAT RADIO', short: 'ROAD BEAT', genre: 'City Talk', djEn: 'DJ Lane', djRu: 'Диджей Лейн', icon: '🚦', off: false, podcast: true, notes: [261.63, 329.63, 392, 523.25], tracks: [{ title: 'City Drive', bpm: 104, mode: 1 }], linesEn: ['Road Beat update: slow down near a police patrol to avoid a speeding fine.', 'Keep an eye on pedestrians and leave room for them near the parks.', 'A collision brings a fine, and the police will chase you for a while.'], linesRu: ['Дорожная сводка: рядом с патрулём снижай скорость, чтобы избежать штрафа.', 'Будь внимателен к прохожим возле парков и оставляй им место.', 'За столкновение придётся заплатить штраф, а полиция ненадолго отправится в погоню.'] },
          { id: 'off', freq: 'OFF', name: 'OFF', short: 'OFF', genre: 'Silence', djEn: '—', djRu: '—', icon: '🔇', off: true, notes: [], tracks: [{ title: 'Off', bpm: 100, mode: 0 }], linesEn: [], linesRu: [] }
        ];

        async function wake() {
          try {
            if (!ctx) {
              const AC = window.AudioContext || window.webkitAudioContext;
              if (!AC) return null;
              ctx = new AC();
            }
            if (ctx.state === 'suspended') await ctx.resume();
            if (!master) {
              master = ctx.createGain();
              master.gain.value = 0.85;
              master.connect(ctx.destination);
            }
            if (!radioGain) {
              radioGain = ctx.createGain();
              radioGain.gain.value = 0.36;
              radioGain.connect(master);
            }
            return ctx;
          } catch (e) {
            return null;
          }
        }

        function synth(freq, dur, type, vol, targetGain) {
          if (!ctx || !targetGain || pausedBySystem) return;
          try {
            const t = ctx.currentTime + 0.01;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type || 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(vol || 0.1, t + 0.012);
            g.gain.exponentialRampToValueAtTime(0.001, t + dur);
            osc.connect(g);
            g.connect(targetGain);
            osc.start(t);
            osc.stop(t + dur + 0.02);
          } catch (e) {}
        }

        function tickStep(mode) {
          if (!ctx || !radioGain || pausedBySystem) return;
          const s = step % 16;
          const bar = Math.floor(step / 16) % 4;
          const bassRoots = mode === 0 ? [87.31, 69.3, 103.83, 77.78] : mode === 1 ? [65.41, 77.78, 87.31, 73.42] : mode === 2 ? [110, 87.31, 98, 82.41] : [130.81, 146.83, 164.81, 196];
          const leads = [
            [523.25, 0, 622.25, 698.46, 0, 830.61, 698.46, 0, 622.25, 523.25, 415.3, 0, 466.16, 0, 523.25, 0],
            [0, 0, 1046.5, 0, 932.33, 0, 783.99, 0, 0, 0, 1046.5, 1174.66, 1046.5, 0, 783.99, 0],
            [659.25, 0, 587.33, 523.25, 0, 440, 0, 392, 440, 0, 523.25, 0, 587.33, 0, 493.88, 0],
            [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 739.99, 880, 1174.66, 880, 739.99, 659.25, 783.99, 987.77, 1046.5]
          ];
          if (s % 2 === 0) synth(bassRoots[bar], 0.16, mode === 0 ? 'sawtooth' : 'sine', 0.14, radioGain);
          const lf = leads[mode][s];
          if (lf > 0) synth(lf, 0.2, mode === 3 ? 'square' : 'triangle', 0.08, radioGain);
          if (s % 4 === 0) synth(65, 0.14, 'sine', 0.28, radioGain);
          if (s === 4 || s === 12) synth(210, 0.09, 'triangle', 0.14, radioGain);
          step++;
          if (step % 128 === 0 && STATIONS[stIdx].podcast) speakDj(STATIONS[stIdx]);
        }

        function speakDj(st) {
          if (!djOn || !st || st.off || pausedBySystem) return;
          try {
            if (!('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const isEn = State.lang === 'en';
            const pool = isEn ? st.linesEn : st.linesRu;
            const line = pool[Math.floor(Math.random() * pool.length)];
            const u = new SpeechSynthesisUtterance(line);
            u.lang = isEn ? 'en-US' : 'ru-RU';
            u.rate = 1.04;
            window.speechSynthesis.speak(u);
          } catch (e) {}
        }

        async function startRadio(announce) {
          if (timer) { clearInterval(timer); timer = null; }
          const st = STATIONS[stIdx];
          if (st.off) {
            playing = false;
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
            updateRadioUI();
            return;
          }
          await wake();
          playing = true;
          step = 0;
          const trk = st.tracks[trackIdx % st.tracks.length];
          if (announce && !pausedBySystem) {
            st.notes.forEach((f, i) => setTimeout(() => synth(f, 0.18, 'triangle', 0.1, master), i * 65));
            speakDj(st);
          }
          const ms = Math.round((60 / trk.bpm / 4) * 1000);
          tickStep(trk.mode);
          timer = setInterval(() => tickStep(trk.mode), ms);
          updateRadioUI();
        }

        async function selectStation(idx, announce) {
          stIdx = ((idx % STATIONS.length) + STATIONS.length) % STATIONS.length;
          trackIdx = 0;
          await startRadio(announce !== false);
        }

        async function togglePlay() {
          if (playing) {
            if (timer) { clearInterval(timer); timer = null; }
            playing = false;
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
            updateRadioUI();
          } else {
            if (STATIONS[stIdx].off) stIdx = 0;
            await startRadio(true);
          }
        }

        function toggleDj() {
          djOn = !djOn;
          if (!djOn) {
            try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
          } else if (playing && !STATIONS[stIdx].off) {
            speakDj(STATIONS[stIdx]);
          }
          updateRadioUI();
        }

        function pauseForSystem() {
          pausedBySystem = true;
          try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
          if (ctx && ctx.state === 'running') {
            ctx.suspend().catch(() => {});
          }
        }

        function resumeFromSystem() {
          if (PortalAdSDK.isAdActive() || document.hidden) return;
          pausedBySystem = false;
          if (ctx && ctx.state === 'suspended' && (playing || sfxOn)) {
            ctx.resume().catch(() => {});
          }
        }

        async function sfx(freq, dur, type, vol, delay) {
          if (!sfxOn || pausedBySystem) return;
          const a = await wake();
          if (!a || !master) return;
          setTimeout(() => synth(freq, dur, type, vol, master), (delay || 0) * 1000);
        }

        document.addEventListener('visibilitychange', () => {
          if (document.hidden) pauseForSystem();
          else resumeFromSystem();
        });
        window.addEventListener('blur', pauseForSystem);
        window.addEventListener('focus', resumeFromSystem);

        return {
          STATIONS,
          getState: () => ({ playing, djOn, stIdx, st: STATIONS[stIdx], trk: STATIONS[stIdx].tracks[trackIdx % STATIONS[stIdx].tracks.length] }),
          selectStation,
          nextTrack: () => { trackIdx++; startRadio(false); },
          prevStation: () => selectStation(stIdx - 1, true),
          nextStation: () => selectStation(stIdx + 1, true),
          togglePlay,
          toggleDj,
          pauseForSystem,
          resumeFromSystem,
          toggleSfx() {
            sfxOn = !sfxOn;
            if (sfxOn) sfx(580, 0.08, 'sine', 0.12, 0);
            return sfxOn;
          },
          click: () => sfx(440, 0.05, 'triangle', 0.09, 0),
          tile:  () => sfx(640, 0.06, 'sine', 0.1, 0),
          ok:    () => { sfx(523.25, 0.12, 'triangle', 0.12, 0); sfx(659.25, 0.16, 'triangle', 0.12, 0.08); },
          error: () => { sfx(180, 0.15, 'sawtooth', 0.1, 0); sfx(135, 0.2, 'sawtooth', 0.1, 0.1); },
          horn:  () => { sfx(330, 0.18, 'sawtooth', 0.1, 0); sfx(415, 0.22, 'sawtooth', 0.1, 0.02); },
          collision: () => { sfx(130, 0.13, 'sawtooth', 0.12, 0); [650, 880, 650, 880].forEach((f, i) => sfx(f, 0.16, 'square', 0.06, 0.1 + i * 0.16)); },
          spray: () => sfx(1400, 0.08, 'sawtooth', 0.04, 0),
          rev:   () => { [80, 120, 175, 220, 130].forEach((f, i) => sfx(f, 0.22, 'sawtooth', 0.12, i * 0.14)); },
          fanfare: () => { [392, 493.88, 587.33, 783.99, 1046.5].forEach((f, i) => sfx(f, 0.35, 'triangle', 0.13, i * 0.08)); }
        };
      })();

