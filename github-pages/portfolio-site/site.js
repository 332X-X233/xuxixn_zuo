(() => {
  const page = document.body.dataset.page || 'cover';

  document.querySelectorAll(`[data-chapter="${page}"]`).forEach((link) => {
    link.classList.add('is-active');
    link.setAttribute('aria-current', 'page');
  });

  const revealItems = [...document.querySelectorAll('[data-reveal]')];
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      observer.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  document.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || link.target === '_blank') return;
      const target = new URL(href, window.location.href);
      if (target.origin !== window.location.origin) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.body.classList.add('is-leaving');
      window.setTimeout(() => {
        window.location.href = target.href;
      }, 260);
    });
  });

  const lightbox = document.querySelector('.resume-lightbox');
  if (lightbox) {
    const openers = document.querySelectorAll('[data-resume-open]');
    const closeButton = lightbox.querySelector('button');
    const setLightbox = (open) => {
      lightbox.classList.toggle('is-open', open);
      lightbox.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) closeButton.focus();
      else document.querySelector('.resume-open')?.focus();
    };
    openers.forEach((button) => button.addEventListener('click', () => setLightbox(true)));
    closeButton.addEventListener('click', () => setLightbox(false));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) setLightbox(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) setLightbox(false);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const links = [...document.querySelectorAll('.chapter-nav a')];
    const activeIndex = links.findIndex((link) => link.dataset.chapter === page);
    if (activeIndex < 0) return;
    const nextIndex = event.key === 'ArrowLeft'
      ? Math.max(0, activeIndex - 1)
      : Math.min(links.length - 1, activeIndex + 1);
    if (nextIndex !== activeIndex) links[nextIndex].click();
  });

  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
  });
})();
