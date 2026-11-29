      /* ==================== 1. SAFE HELPERS ==================== */
      const bindClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };

      const SafeStore = (() => {
        const mem = {};
        return {
          get(k) {
            if (Object.prototype.hasOwnProperty.call(mem, k)) return mem[k];
            try { return window.localStorage.getItem(k); }
            catch (e) { return null; }
          },
          set(k, v) {
            mem[k] = String(v);
            try { window.localStorage.setItem(k, String(v)); } catch (e) {
              if (!document.getElementById('storage-warning')) {
                const warning = document.createElement('div');
                warning.id = 'storage-warning';
                warning.setAttribute('role', 'alert');
                warning.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:99999;padding:12px;background:#7a1626;color:white;text-align:center;font:16px sans-serif';
                warning.textContent = 'Progress could not be saved. / Не удалось сохранить прогресс.';
                document.body.appendChild(warning);
              }
            }
          }
        };
      })();

      function shuffle(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = copy[i];
          copy[i] = copy[j];
          copy[j] = tmp;
        }
        return copy;
      }

