(function () {
  // Real header height -> --header-h (hero/sections size themselves against the viewport)
  const headerEl = document.querySelector('header');
  const headerBar = headerEl ? headerEl.firstElementChild : null;
  function syncHeaderHeight() {
    if (!headerBar) return;
    const h = headerBar.getBoundingClientRect().height + 1;
    document.documentElement.style.setProperty('--header-h', Math.round(h) + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);
  window.addEventListener('load', syncHeaderHeight);
  if (window.ResizeObserver && headerBar) new ResizeObserver(syncHeaderHeight).observe(headerBar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);

  // Code card: flag when a code line is wider than the card (fade hint at the right edge)
  const codePre = document.querySelector('.code-card pre');
  function syncCodeOverflow() {
    if (!codePre) return;
    codePre.classList.toggle('is-overflowing', codePre.scrollWidth - codePre.clientWidth > 1);
  }
  syncCodeOverflow();
  window.addEventListener('resize', syncCodeOverflow);
  window.addEventListener('load', syncCodeOverflow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncCodeOverflow);

  // Mobile menu toggle
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuScrim = document.getElementById('menu-scrim');
  const menuIcon = menuBtn ? menuBtn.querySelector('.material-symbols-outlined') : null;
  if (menuBtn && mobileMenu) {
    function setMenu(open) {
      if (open) {
        mobileMenu.removeAttribute('hidden');
        if (menuScrim) menuScrim.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
        menuBtn.setAttribute('aria-label', 'Close menu');
      } else {
        mobileMenu.setAttribute('hidden', '');
        if (menuScrim) menuScrim.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Open menu');
      }
      if (menuIcon) menuIcon.textContent = open ? 'close' : 'menu';
    }
    menuBtn.addEventListener('click', function () {
      setMenu(mobileMenu.hasAttribute('hidden'));
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    if (menuScrim) menuScrim.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hasAttribute('hidden')) setMenu(false);
    });
  }

  // Typewriter role cycling
  const roles = [
    'Full-Stack Creative Developer',
    'Competitive C++ Programmer',
    'WebGL & Systems Architect'
  ];
  const twEl = document.getElementById('typewriter-text');
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let deleting = false;
  function tickTypewriter() {
    if (!twEl) return;
    const current = roles[roleIdx];
    if (!deleting) {
      if (charIdx < current.length) {
        charIdx++;
        twEl.textContent = current.slice(0, charIdx);
        setTimeout(tickTypewriter, 55);
      } else {
        deleting = true;
        setTimeout(tickTypewriter, 2200);
      }
    } else {
      if (charIdx > 0) {
        charIdx--;
        twEl.textContent = current.slice(0, charIdx);
        setTimeout(tickTypewriter, 30);
      } else {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tickTypewriter, 300);
      }
    }
  }
  setTimeout(tickTypewriter, 2000);

  // Tech Stack Continuous Marquee (seamless leftward loop)
  const marqueeTrack = document.getElementById('marquee-track');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (marqueeTrack && !prefersReducedMotion) {
    const items = Array.from(marqueeTrack.children);
    const cs = getComputedStyle(marqueeTrack);
    const gap = parseFloat(cs.columnGap) || 0;
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const setWidth = items.reduce((w, el) => w + el.getBoundingClientRect().width, 0) + gap * Math.max(items.length - 1, 0) + padX;
    const visibleWidth = marqueeTrack.parentElement.clientWidth;
    /* Copias necesarias para que en ningun momento se vea un hueco: el desplazamiento
       de una vuelta completa debe cubrir el ancho visible y sobrar una vuelta. */
    const copies = Math.max(2, Math.ceil((visibleWidth + setWidth) / setWidth));
    for (let c = 1; c < copies; c += 1) {
      items.forEach((item) => {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        marqueeTrack.appendChild(clone);
      });
    }
    /* El bucle salta exactamente una vuelta (tarjetas + su hueco), no el 50% fijo. */
    const contentWidth = marqueeTrack.scrollWidth - padX;
    marqueeTrack.style.setProperty('--marquee-shift', (-((contentWidth + gap) / copies)) + 'px');
  }

  // Autonomous A* Pathfinding Visualizer
  const ROWS = 10;
  const COLS = 24;
  const START = [4, 1];
  const TARGET = [5, 22];
  const gridEl = document.getElementById('grid-canvas');
  const metricExplored = document.getElementById('metric-explored');
  const metricLength = document.getElementById('metric-length');
  const metricCost = document.getElementById('metric-cost');
  const badgeEl = document.getElementById('countdown-badge');

  const wallLayout = new Set([
    '0,2','0,3','0,9','0,13','0,14','0,18','0,23',
    '1,1','1,11','1,12','1,16','1,19',
    '2,3','2,13','2,15','2,21','2,23',
    '3,3','3,4','3,5','3,12','3,14','3,16','3,19',
    '4,4','4,7','4,12','4,17','4,18',
    '5,4','5,6','5,7','5,10','5,13','5,15','5,16','5,19',
    '6,0','6,5','6,7','6,8','6,13',
    '7,2','7,3','7,7','7,9','7,20','7,21',
    '8,2','8,3','8,14','8,15','8,16','8,18','8,19',
    '9,0','9,3','9,7','9,9','9,13','9,14','9,15','9,20'
  ]);

  const cells = [];
  if (gridEl) {
    for (let r = 0; r < ROWS; r++) {
      cells[r] = [];
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement('div');
        cell.className = 'w-4 h-4 rounded-sm border border-outline/20 transition-colors duration-state-change';
        const key = r + ',' + c;
        if (r === START[0] && c === START[1]) {
          cell.classList.add('bg-primary-container');
        } else if (r === TARGET[0] && c === TARGET[1]) {
          cell.classList.add('bg-error');
        } else if (wallLayout.has(key)) {
          cell.classList.add('bg-outline');
        } else {
          cell.classList.add('bg-inverse-surface');
        }
        gridEl.appendChild(cell);
        cells[r][c] = cell;
      }
    }

    function runAStar() {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const key = r + ',' + c;
          if ((r === START[0] && c === START[1]) || (r === TARGET[0] && c === TARGET[1]) || wallLayout.has(key)) continue;
          cells[r][c].className = 'w-4 h-4 rounded-sm border border-outline/20 bg-inverse-surface transition-colors duration-state-change';
        }
      }

      const h = (r, c) => Math.hypot(r - TARGET[0], c - TARGET[1]);
      const open = [{ r: START[0], c: START[1], g: 0, f: h(START[0], START[1]) }];
      const gScore = { [START[0] + ',' + START[1]]: 0 };
      const cameFrom = {};
      const closed = new Set();
      const steps = [];
      let finalPath = [];

      while (open.length > 0) {
        open.sort((a, b) => a.f - b.f);
        const curr = open.shift();
        const ck = curr.r + ',' + curr.c;
        if (closed.has(ck)) continue;
        closed.add(ck);
        steps.push({ type: 'closed', r: curr.r, c: curr.c });

        if (curr.r === TARGET[0] && curr.c === TARGET[1]) {
          let k = ck;
          while (cameFrom[k]) {
            const [pr, pc] = k.split(',').map(Number);
            finalPath.unshift([pr, pc]);
            k = cameFrom[k];
          }
          break;
        }

        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
        for (const [dr, dc] of dirs) {
          const nr = curr.r + dr;
          const nc = curr.c + dc;
          const nk = nr + ',' + nc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || wallLayout.has(nk) || closed.has(nk)) continue;
          const tg = curr.g + 1;
          if (gScore[nk] === undefined || tg < gScore[nk]) {
            cameFrom[nk] = ck;
            gScore[nk] = tg;
            const f = tg + h(nr, nc);
            open.push({ r: nr, c: nc, g: tg, f });
            steps.push({ type: 'open', r: nr, c: nc });
          }
        }
      }

      let idx = 0;
      let exploredCount = 0;
      if (badgeEl) badgeEl.textContent = 'SOLVING...';

      const timer = setInterval(() => {
        if (idx < steps.length) {
          const s = steps[idx++];
          if (!(s.r === START[0] && s.c === START[1]) && !(s.r === TARGET[0] && s.c === TARGET[1])) {
            if (s.type === 'open') {
              cells[s.r][s.c].classList.remove('bg-inverse-surface');
              cells[s.r][s.c].classList.add('bg-secondary-container/40');
            } else {
              cells[s.r][s.c].classList.remove('bg-secondary-container/40', 'bg-inverse-surface');
              cells[s.r][s.c].classList.add('bg-primary/40');
              exploredCount++;
              if (metricExplored) metricExplored.textContent = String(exploredCount);
            }
          }
        } else {
          clearInterval(timer);
          finalPath.forEach(([pr, pc]) => {
            if (!(pr === TARGET[0] && pc === TARGET[1])) {
              cells[pr][pc].classList.remove('bg-primary/40', 'bg-secondary-container/40');
              cells[pr][pc].classList.add('bg-primary');
            }
          });
          if (metricLength) metricLength.textContent = finalPath.length + ' steps';
          if (metricCost) metricCost.textContent = finalPath.length.toFixed(2);
          if (badgeEl) badgeEl.textContent = 'OPTIMAL FOUND';
          setTimeout(runAStar, 7000);
        }
      }, 18);
    }

    runAStar();
  }

  // Contact form -> external form service (static hosting cannot send mail itself).
  // The endpoint comes from the form's action; the fields are POSTed as JSON.
  // Works with FormSubmit (/ajax/<email>) and Web3Forms (api.web3forms.com/submit + access_key):
  // both answer {"success": true|"true", "message": "..."}.
  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  if (contactForm && contactStatus) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.querySelector('span[data-design-text-token]') : null;
    const originalLabel = submitLabel ? submitLabel.textContent : '';
    const TIMEOUT_MS = 25000;
    const mailFallback = '<a class="underline" href="mailto:jonathanml060506@gmail.com">jonathanml060506@gmail.com</a>';

    function showStatus(state, html) {
      contactStatus.classList.remove(
        'bg-secondary-container', 'text-on-secondary-container',
        'bg-error/15', 'text-error',
        'bg-surface-container-high', 'text-on-surface'
      );
      if (state === 'ok') {
        contactStatus.classList.add('bg-secondary-container', 'text-on-secondary-container');
      } else if (state === 'pending') {
        contactStatus.classList.add('bg-surface-container-high', 'text-on-surface');
      } else {
        contactStatus.classList.add('bg-error/15', 'text-error');
      }
      contactStatus.innerHTML = html;
      contactStatus.removeAttribute('hidden');
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!submitBtn || submitBtn.disabled) return;
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending...';
      showStatus('pending', 'Sending your message...');

      const payload = {};
      new FormData(contactForm).forEach(function (value, key) {
        payload[key] = value;
      });

      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
      const restore = function () {
        clearTimeout(timer);
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = originalLabel;
      };

      fetch(contactForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (r) {
          if (r.ok && String(r.data.success) === 'true') {
            contactForm.reset();
            showStatus('ok', 'Message sent. I will reply within 24 hours.');
          } else {
            const detail = r.data && r.data.message ? String(r.data.message) : 'the mail service rejected the request';
            showStatus('error', 'Could not send: ' + detail + ' You can also write to ' + mailFallback + '.');
          }
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') {
            showStatus('error', 'The mail service did not answer in ' + (TIMEOUT_MS / 1000) + 's, so delivery is unconfirmed. Please try again, or write to ' + mailFallback + '.');
          } else {
            showStatus('error', 'Network error: the message was not sent. Please write to ' + mailFallback + '.');
          }
        })
        .then(restore);
    });
  }
})();
