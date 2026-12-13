      /* ==================== 2. PORTAL AD SDK BRIDGE (CrazyGames / GamePix / Poki + QA Fallback) ==================== */
      const PortalAdSDK = (() => {
        let adRunning = false;
        // Public ad-unit IDs from the site owner's Yandex Advertising Network account.
        // Leave blank until approved Rewarded units exist for each platform.
        const yandexRewarded = { desktop: '', touch: '' };
        let yandexLoading = null;

        function loadYandex() {
          if (window.Ya && window.Ya.Context && window.Ya.Context.AdvManager) return Promise.resolve(window.Ya.Context.AdvManager);
          if (yandexLoading) return yandexLoading;
          yandexLoading = new Promise((resolve, reject) => {
            window.yaContextCb = window.yaContextCb || [];
            const existingScript = document.querySelector('script[src="https://yandex.ru/ads/system/context.js"]');
            const script = existingScript || document.createElement('script');
            let settled = false;
            const finishLoad = (error) => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              if (error) { if (!existingScript) script.remove(); reject(error); }
              else resolve(window.Ya.Context.AdvManager);
            };
            const timer = setTimeout(() => finishLoad(new Error('Ad loader timed out')), 12000);
            window.yaContextCb.push(() => {
              if (window.Ya && window.Ya.Context && window.Ya.Context.AdvManager) finishLoad(null);
              else finishLoad(new Error('Ad manager unavailable'));
            });
            script.addEventListener('error', () => finishLoad(new Error('Ad loader unavailable')), { once: true });
            if (!existingScript) {
              script.async = true;
              script.src = 'https://yandex.ru/ads/system/context.js';
              document.head.appendChild(script);
            }
          }).catch(error => { yandexLoading = null; throw error; });
          return yandexLoading;
        }

        function hasRewardedProvider() {
          return !!((window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) ||
            (window.GamePix && typeof window.GamePix.rewardAd === 'function') ||
            yandexRewarded.desktop || yandexRewarded.touch);
        }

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
          if (typeof AUTHOR_MODE !== 'undefined' && AUTHOR_MODE) { if (onRewardOrDone) onRewardOrDone(false); return; }
          if (adRunning) return;
          adRunning = true;
          notifyGameplayStop();
          AudioEngine.pauseForSystem();

          let finished = false;
          let renderTimeout = null;
          const finish = (success) => {
            if (finished) return;
            finished = true;
            if (renderTimeout) clearTimeout(renderTimeout);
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
            if (window.GamePix && (type === 'rewarded' ? typeof window.GamePix.rewardAd === 'function' : typeof window.GamePix.interstitialAd === 'function')) {
              const call = type === 'rewarded' ? window.GamePix.rewardAd() : window.GamePix.interstitialAd();
              if (call && typeof call.then === 'function') {
                call.then(result => finish(type !== 'rewarded' || result === true || !!(result && result.success === true))).catch(() => finish(false));
                return;
              }
            }
          } catch (e) {}

          if (type === 'rewarded' && (yandexRewarded.desktop || yandexRewarded.touch)) {
            loadYandex().then(manager => {
              const platform = manager.getPlatform();
              const blockId = yandexRewarded[platform];
              if (!blockId) { finish(false); return; }
              renderTimeout = setTimeout(() => finish(false), 20000);
              manager.render({
                blockId, type: 'rewarded', platform,
                onRewarded: rewarded => finish(rewarded === true),
                onError: error => { if (!error || error.type === 'error') finish(false); },
                onRender: () => { clearTimeout(renderTimeout); renderTimeout = null; }
              });
            }).catch(() => finish(false));
            return;
          }
          finish(false);
        }

        return {
          isAdActive: () => adRunning,
          hasRewardedProvider,
          showRewarded: (cb) => requestAd('rewarded', cb),
          showMidgame: (cb) => requestAd('midgame', cb),
          gameplayStart: notifyGameplayStart,
          gameplayStop: notifyGameplayStop
        };
      })();


