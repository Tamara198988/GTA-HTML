      /* ==================== 9. CONFETTI FX ==================== */
      const Fireworks = (() => {
        const cvs = document.getElementById('fx-canvas');
        const ctx = cvs ? cvs.getContext('2d') : null;
        let parts = [];
        let raf = null;

        function resize() {
          if (!cvs) return;
          cvs.width = window.innerWidth;
          cvs.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        function boom(count) {
          if (!ctx || !cvs) return;
          const colors = ['#ffd166', '#ff2a85', '#4cd137', '#00f0ff', '#ffffff'];
          parts = [];
          for (let i = 0; i < (count || 110); i++) {
            parts.push({
              x: Math.random() * cvs.width,
              y: -20 - Math.random() * 100,
              w: 8 + Math.random() * 6,
              h: 5 + Math.random() * 5,
              vx: (Math.random() - 0.5) * 5,
              vy: 3 + Math.random() * 5,
              color: colors[i % colors.length]
            });
          }
          if (raf) cancelAnimationFrame(raf);
          loop();
        }

        function loop() {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          let alive = 0;
          parts.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            if (p.y < cvs.height + 20) {
              alive++;
              ctx.fillStyle = p.color;
              ctx.fillRect(p.x, p.y, p.w, p.h);
            }
          });
          if (alive > 0) raf = requestAnimationFrame(loop);
          else ctx.clearRect(0, 0, cvs.width, cvs.height);
        }

        return { boom };
      })();

