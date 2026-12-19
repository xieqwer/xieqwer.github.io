// Firefly Stage — Global Painterly Wave Layers, Bubble Sheen & Buoyant Reveal
(function() {
  function mountSvgDefs() {
    if (document.getElementById('ff-svg-defs')) return;
    var holder = document.createElement('div');
    holder.id = 'ff-svg-defs';
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none';
    holder.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<filter id="ff-painterly" x="-3%" y="-18%" width="106%" height="136%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.013 0.042" numOctaves="3" seed="11" result="noise"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="noise" scale="4.4" xChannelSelector="R" yChannelSelector="G"/>' +
          '</filter>' +
          '<filter id="ff-painterly-fine" x="-4%" y="-24%" width="108%" height="148%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.022 0.064" numOctaves="2" seed="19" result="noiseFine"/>' +
            '<feDisplacementMap in="SourceGraphic" in2="noiseFine" scale="2.6" xChannelSelector="R" yChannelSelector="G"/>' +
          '</filter>' +
        '</defs>' +
      '</svg>';
    document.body.appendChild(holder);
  }

  function buildSurfaceWaveSvg(layers) {
    var paths = '';
    if (layers >= 3) {
      paths +=
        '<g class="ff-sw-track ff-sw-1">' +
          '<path d="M0,44 C150,20 300,62 450,40 C600,18 750,60 900,44 C1050,20 1200,62 1350,40 C1500,18 1650,60 1800,44 L1800,110 L0,110 Z"/>' +
        '</g>';
    }
    paths +=
      '<g class="ff-sw-track ff-sw-2">' +
        '<path d="M0,62 C180,82 360,36 540,60 C720,82 810,50 900,62 C1080,82 1260,36 1440,60 C1620,82 1710,50 1800,62 L1800,110 L0,110 Z"/>' +
      '</g>' +
      '<g class="ff-sw-track ff-sw-3">' +
        '<path d="M0,78 C190,62 380,94 570,76 C740,62 830,84 900,78 C1090,62 1280,94 1470,76 C1640,62 1730,84 1800,78 L1800,110 L0,110 Z"/>' +
      '</g>';

    return (
      '<svg class="ff-sw-svg" viewBox="0 0 900 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
        '<g filter="url(#ff-painterly-fine)">' + paths + '</g>' +
      '</svg>'
    );
  }

  function injectSurfaceWaves(el, extraClass, layers) {
    if (!el || el.querySelector(':scope > .ff-surface-waves')) return;
    var box = document.createElement('div');
    box.className = 'ff-surface-waves ' + extraClass;
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = buildSurfaceWaveSvg(layers);
    el.insertBefore(box, el.firstChild);
  }

  function mountHeroWaves() {
    var header = document.getElementById('page-header');
    if (!header || header.classList.contains('not-top-img')) return;
    if (document.getElementById('ff-wave-horizon')) return;

    var isFull = header.classList.contains('full_page');
    var wrap = document.createElement('div');
    wrap.id = 'ff-wave-horizon';
    wrap.className = isFull ? 'ff-wave-horizon ff-wave-full' : 'ff-wave-horizon ff-wave-compact';
    wrap.setAttribute('aria-hidden', 'true');

    wrap.innerHTML =
      '<svg class="ff-wave-svg" viewBox="0 0 1440 160" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
        '<g filter="url(#ff-painterly)">' +
          '<g class="ff-wave-track ff-wave-1">' +
            '<path d="M0,74 C180,38 360,104 540,72 C720,40 900,98 1080,68 C1260,38 1350,86 1440,74 C1620,38 1800,104 1980,72 C2160,40 2340,98 2520,68 C2700,38 2790,86 2880,74 L2880,175 L0,175 Z"/>' +
          '</g>' +
          '<g class="ff-wave-track ff-wave-2">' +
            '<path d="M0,92 C210,122 390,54 620,88 C840,120 1050,58 1260,86 C1350,98 1400,96 1440,92 C1650,122 1830,54 2060,88 C2280,120 2490,58 2700,86 C2790,98 2840,96 2880,92 L2880,175 L0,175 Z"/>' +
          '</g>' +
          '<g class="ff-wave-track ff-wave-3">' +
            '<path d="M0,110 C190,82 370,132 580,106 C790,80 990,130 1200,104 C1320,90 1390,114 1440,110 C1630,82 1810,132 2020,106 C2230,80 2430,130 2640,104 C2760,90 2830,114 2880,110 L2880,175 L0,175 Z"/>' +
          '</g>' +
          '<g class="ff-wave-track ff-wave-4">' +
            '<path d="M0,128 C240,146 480,108 720,126 C960,144 1200,110 1440,128 C1680,146 1920,108 2160,126 C2400,144 2640,110 2880,128 L2880,175 L0,175 Z"/>' +
          '</g>' +
        '</g>' +
      '</svg>';

    header.appendChild(wrap);
  }

  function mountGlobalUiWaves() {
    var nav = document.getElementById('nav');
    if (nav) {
      injectSurfaceWaves(nav, 'ff-waves-nav', 2);
    }

    var cardInfos = document.querySelectorAll('#recent-posts .recent-post-item > .recent-post-info');
    cardInfos.forEach(function(info) {
      injectSurfaceWaves(info, 'ff-waves-card', 3);
    });

    var mainCards = document.querySelectorAll('#body-wrap.post #post, #body-wrap.page #content-inner > div:first-child:not(.nc)');
    mainCards.forEach(function(panel) {
      injectSurfaceWaves(panel, 'ff-waves-post', 3);
    });

    var toc = document.getElementById('card-toc');
    if (toc) {
      injectSurfaceWaves(toc, 'ff-waves-toc', 2);
    }
  }

  function mountLagoonLayer() {
    var content = document.getElementById('content-inner');
    var bodyWrap = document.getElementById('body-wrap');
    if (!content || !bodyWrap || document.getElementById('ff-lagoon-stage')) return;

    var lagoon = document.createElement('div');
    lagoon.id = 'ff-lagoon-stage';
    lagoon.className = 'ff-lagoon-stage';

    var footer = document.getElementById('footer');
    content.parentNode.insertBefore(lagoon, content);
    lagoon.appendChild(content);
    if (footer) {
      lagoon.appendChild(footer);
    }
  }

  function initBubbleSheen() {
    var infos = document.querySelectorAll('#recent-posts .recent-post-item > .recent-post-info');
    if (!infos.length) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    infos.forEach(function(info) {
      if (!info.querySelector('.ff-bubble-glint')) {
        var glint = document.createElement('span');
        glint.className = 'ff-bubble-glint';
        glint.setAttribute('aria-hidden', 'true');
        info.appendChild(glint);
      }

      if (reduceMotion) return;

      info.addEventListener('pointermove', function(e) {
        var rect = info.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        info.style.setProperty('--mx', x.toFixed(1) + '%');
        info.style.setProperty('--my', y.toFixed(1) + '%');
      });

      info.addEventListener('pointerleave', function() {
        info.style.setProperty('--mx', '18%');
        info.style.setProperty('--my', '12%');
      });
    });
  }

  function initCardReveal() {
    var cards = document.querySelectorAll('#recent-posts .recent-post-item');
    if (!cards.length) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') return;

    cards.forEach(function(card, idx) {
      card.classList.add('ff-reveal-pending');
      card.style.transitionDelay = Math.min(idx * 90, 270) + 'ms';
    });

    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('ff-reveal-in');
          entry.target.classList.remove('ff-reveal-pending');
          setTimeout(function() {
            entry.target.style.transitionDelay = '0ms';
          }, 900);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    cards.forEach(function(card) { io.observe(card); });
  }

  function boot() {
    mountSvgDefs();
    mountHeroWaves();
    mountLagoonLayer();
    mountGlobalUiWaves();
    initBubbleSheen();
    initCardReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
