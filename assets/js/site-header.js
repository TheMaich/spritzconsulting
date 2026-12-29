/* Theme switch, header shadow, reading progress and mobile menu. Raise the ?v= on every page that loads this file after a change. */
(() => {
  // Theme toggle
  const THEME_KEY = 'mdn-theme';
  const themeButtons = document.querySelectorAll('[data-theme-target]');
  const applyTheme = (t) => {
    const theme = (t === 'light' || t === 'dark') ? t : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    themeButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeTarget === theme));
    });
  };
  applyTheme(document.documentElement.getAttribute('data-theme'));
  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tgt = btn.dataset.themeTarget;
      try { localStorage.setItem(THEME_KEY, tgt); } catch (e) {}
      applyTheme(tgt);
    });
  });

  // Sticky header shadow on scroll
  const header = document.getElementById('site-header');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reading progress bar
  const progressBar = document.querySelector('.reading-progress span');
  if (progressBar) {
    const updateProgress = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      progressBar.style.transform = 'scaleX(' + p + ')';
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

  // Mobile menu
  const openBtn = document.getElementById('menu-open');
  const closeBtn = document.getElementById('menu-close');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    menu.dataset.open = String(open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      closeBtn.focus();
    } else {
      openBtn.focus();
    }
  };
  openBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => setMenu(false));
  document.querySelectorAll('[data-menu-link]').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.dataset.open === 'true') setMenu(false);
  });
})();
