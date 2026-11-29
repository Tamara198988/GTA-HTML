      /* ==================== 2. PORTAL AD SDK BRIDGE (CrazyGames / GamePix / Poki + QA Fallback) ==================== */
      const PortalAdSDK = (() => {
        let adRunning = false;

        function notifyGameplayStart() {
          try {
            if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
              window.CrazyGames.SDK.game.gameplayStart();
            }
            if (window.PokiSDK && typeof window.PokiSDK.gameplayStart === 'function') {
              window.PokiSDK.gameplayStart();
            }
          } catch (e) {}
        }

        function notifyGameplayStop() {
          try {
            if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) {
              window.CrazyGames.SDK.game.gameplayStop();
            }
            if (window.PokiSDK && typeof window.PokiSDK.gameplayStop === 'function') {
              window.PokiSDK.gameplayStop();
            }
          } catch (e) {}
        }

        function runSimulatedAd(type, onFinished) {
          const ov = document.getElementById('ad-sim-overlay');
          const fill = document.getElementById('ad-sim-fill');
          const secEl = document.getElementById('ad-sim-sec');
          const badge = document.getElementById('ad-sim-badge');
          const title = document.getElementById('ad-sim-title');
          const sub = document.getElementById('ad-sim-sub');
          const isEn = State.lang === 'en';

          if (!ov) {
            if (onFinished) onFinished(true);
            return;
          }

          badge.textContent = type === 'rewarded'
            ? (isEn ? '🎬 REWARDED AD (PORTAL SDK)' : '🎬 РЕКЛАМА ЗА НАГРАДУ (SDK)')
            : (isEn ? '📺 CHAPTER BREAK (MIDGAME AD)' : '📺 ПАУЗА МЕЖДУ ГЛАВАМИ (MIDGAME AD)');
          title.textContent = type === 'rewarded'
            ? (isEn ? 'Unlocking Your Bonus...' : 'Открываем ваш бонус...')
            : (isEn ? 'Loading Next Chapter...' : 'Загружаем следующую главу...');
          sub.textContent = isEn
            ? 'Game audio is muted during ad playback and will resume automatically.'
            : 'Звук игры поставлен на паузу на время показа и вернётся автоматически.';

          fill.style.width = '0%';
          secEl.textContent = '3s';
          ov.classList.remove('hidden');

          let elapsed = 0;
          const totalMs = 3000;
          const stepMs = 100;
          const iv = setInterval(() => {
            elapsed += stepMs;
            const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
            fill.style.width = pct + '%';
            secEl.textContent = Math.max(0, Math.ceil((totalMs - elapsed) / 1000)) + 's';
            if (elapsed >= totalMs) {
              clearInterval(iv);
              ov.classList.add('hidden');
              if (onFinished) onFinished(true);
            }
          }, stepMs);
        }

        function requestAd(type, onRewardOrDone) {
          if (adRunning) return;
          adRunning = true;
          notifyGameplayStop();
          AudioEngine.pauseForSystem();

          const finish = (success) => {
            adRunning = false;
            AudioEngine.resumeFromSystem();
            notifyGameplayStart();
            if (onRewardOrDone) onRewardOrDone(!!success);
          };

          try {
            if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
              window.CrazyGames.SDK.ad.requestAd(type, {
                adStarted: () => {},
                adFinished: () => finish(true),
                adError: () => finish(false)
              });
              return;
            }
            if (window.GamePix && typeof window.GamePix.interstitialAd === 'function') {
              const call = type === 'rewarded' && typeof window.GamePix.rewardAd === 'function'
                ? window.GamePix.rewardAd()
                : window.GamePix.interstitialAd();
              if (call && typeof call.then === 'function') {
                call.then(() => finish(true)).catch(() => finish(false));
                return;
              }
            }
          } catch (e) {}

          runSimulatedAd(type, finish);
        }

        return {
          isAdActive: () => adRunning,
          showRewarded: (cb) => requestAd('rewarded', cb),
          showMidgame: (cb) => requestAd('midgame', cb),
          gameplayStart: notifyGameplayStart,
          gameplayStop: notifyGameplayStop
        };
      })();

