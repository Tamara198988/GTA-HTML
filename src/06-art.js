      /* ==================== 6. EMBEDDED SVG ASSETS & CAR RENDERER ==================== */
      const SVG_IMAGES = {
        'marker.svg': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="6" fill="#4cd137"/><path d="M3.5 7l2.2 2.2L10.5 4.5" stroke="white" stroke-width="1.5" fill="none"/></svg>'),
        'car.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 95"><rect width="160" height="95" rx="10" fill="#1a0d2e"/><line x1="0" y1="78" x2="160" y2="78" stroke="#00f0ff" stroke-width="3"/><path d="M18,65 L36,44 L76,36 L116,44 L142,54 L145,68 L16,68 Z" fill="#ffd700" stroke="#050508" stroke-width="3.5"/><polygon points="46,46 74,40 100,46 100,53 42,53" fill="#00f0ff"/><circle cx="46" cy="68" r="12" fill="#18181b" stroke="#fff" stroke-width="3"/><circle cx="118" cy="68" r="12" fill="#18181b" stroke="#fff" stroke-width="3"/></svg>'),
        'cat.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 95"><rect width="120" height="95" rx="10" fill="#120d24"/><polygon points="28,40 34,12 52,30" fill="#ff2a85"/><polygon points="92,40 86,12 68,30" fill="#ff2a85"/><circle cx="60" cy="54" r="28" fill="#ffd700"/><rect x="38" y="44" width="44" height="13" rx="4" fill="#050508"/><rect x="41" y="47" width="17" height="7" rx="2" fill="#00f0ff"/><rect x="62" y="47" width="17" height="7" rx="2" fill="#00f0ff"/></svg>'),
        'palm.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 95"><rect width="120" height="95" rx="10" fill="#ff2a85"/><circle cx="60" cy="48" r="26" fill="#fff59d"/><path d="M56,82 Q60,55 66,34" stroke="#090710" stroke-width="7" fill="none"/><path d="M66,34 Q42,20 26,34 Q48,32 66,34 Z" fill="#090710"/><path d="M66,34 Q88,12 104,24 Q82,28 66,34 Z" fill="#090710"/></svg>'),
        'crown.png': 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 95"><rect width="120" height="95" rx="10" fill="#141129"/><polygon points="22,72 16,32 42,50 60,20 78,50 104,32 98,72" fill="#ffd700" stroke="#050508" stroke-width="4"/><rect x="22" y="66" width="76" height="11" rx="4" fill="#ff2a85"/></svg>')
      };

      function buildCarSvg(cfg, flames) {
        const body = cfg.color || '#ffd166';
        const bodyPath = cfg.bodyStyle === 'sport' ? 'M44,144 L50,117 L98,100 L156,80 L230,80 L286,100 L341,110 L352,138 L342,148 L48,148 Z' : cfg.bodyStyle === 'classic' ? 'M44,144 L48,110 L88,100 L118,62 L226,62 L278,98 L338,108 L352,138 L342,148 L48,148 Z' : 'M44,144 L48,112 L78,100 L128,68 L228,68 L286,98 L342,108 L352,138 L342,148 L48,148 Z';
        const windowPoints = cfg.bodyStyle === 'sport' ? '160,87 225,87 258,99 126,99' : cfg.bodyStyle === 'classic' ? '124,70 220,70 260,98 102,98' : '134,76 222,76 268,99 102,99';
        const windowColor = cfg.windows === 'cyan' ? '#39cde4' : cfg.windows === 'purple' ? '#aa7de2' : '#0b152b';
        const bumper = cfg.bumper === 'sport' ? '<path d="M320,136 L357,136 L350,149 L316,149 Z" fill="#29374e" stroke="#05060b" stroke-width="3"/>' : cfg.bumper === 'chrome' ? '<rect x="325" y="138" width="29" height="8" rx="3" fill="#d8e4ef" stroke="#05060b" stroke-width="3"/>' : '';
        const glow = cfg.underglow && cfg.underglow !== 'none' ? cfg.underglow : null;
        const rim = cfg.rims === 'gold' ? '#ffd700' : cfg.rims === 'neon' ? '#00f0ff' : '#cbd5e1';
        const spoiler = cfg.spoiler === 'cyber'
          ? '<polygon points="28,54 84,60 78,68 24,62" fill="#00f0ff" stroke="#05060b" stroke-width="3"/>'
          : cfg.spoiler === 'sport'
            ? '<rect x="38" y="68" width="44" height="8" rx="3" fill="' + body + '" stroke="#05060b" stroke-width="3"/>'
            : '';
        const underglow = glow
          ? '<ellipse cx="198" cy="158" rx="145" ry="12" fill="' + glow + '" opacity="0.6"/>'
          : '<ellipse cx="198" cy="158" rx="140" ry="10" fill="#000" opacity="0.45"/>';
        const flameSvg = flames
          ? '<polygon points="40,136 4,126 18,138 0,145 40,145" fill="#ff7b00"/>'
          : '';
        return (
          '<svg viewBox="0 0 390 180" xmlns="http://www.w3.org/2000/svg">' +
            underglow + flameSvg + spoiler +
            '<path d="' + bodyPath + '" fill="' + body + '" stroke="#05060b" stroke-width="5" stroke-linejoin="round"/>' +
            '<polygon points="' + windowPoints + '" fill="' + windowColor + '" stroke="#05060b" stroke-width="3.5"/>' + bumper +
            '<rect x="332" y="114" width="16" height="9" rx="3" fill="#fffbeb"/>' +
            '<circle cx="110" cy="146" r="24" fill="#11131d" stroke="#05060b" stroke-width="4"/>' +
            '<circle cx="110" cy="146" r="13" fill="' + rim + '"/>' +
            '<circle cx="286" cy="146" r="24" fill="#11131d" stroke="#05060b" stroke-width="4"/>' +
            '<circle cx="286" cy="146" r="13" fill="' + rim + '"/>' +
          '</svg>'
        );
      }


