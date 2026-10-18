/* SEV brandbook: accessible interactions and optional scroll scenes. */
(() => {
  'use strict';
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const history = document.querySelector('.history-origin');
  const walk = document.querySelector('.community-walk');
  const chapters = [...document.querySelectorAll('.chapter')];
  const layers = [...document.querySelectorAll('[data-parallax]')];
  const clamp = x => Math.min(Math.max(x, 0), 1);
  const smooth = x => x * x * (3 - 2 * x);
  const set = (el, name, value) => el.style.setProperty(name, value);
  root.classList.add('js-enabled');

  document.querySelectorAll('.journey-card-flip, .dept-flip').forEach((button, index) => {
    const card = button.closest('.journey-card, .dept');
    const front = button.querySelector('.journey-card-front, .dept-front');
    const back = button.querySelector('.journey-card-back, .dept-back');
    const label = button.getAttribute('aria-label');
    const title = front.querySelector('strong, h3')?.textContent || 'deze kaart';
    back.id = `card-story-${index + 1}`;
    button.setAttribute('aria-controls', back.id);
    const flip = expanded => {
      card.classList.toggle('is-flipped', expanded);
      button.setAttribute('aria-expanded', String(expanded));
      button.setAttribute('aria-label', expanded ? `Terug naar de foto: ${title}` : label);
      front.setAttribute('aria-hidden', String(expanded));
      back.setAttribute('aria-hidden', String(!expanded));
      if (expanded) button.setAttribute('aria-describedby', back.id);
      else button.removeAttribute('aria-describedby');
    };
    flip(false);
    button.addEventListener('click', () => flip(button.getAttribute('aria-expanded') !== 'true'));
    button.addEventListener('keydown', event => { if (event.key === 'Escape') flip(false); });
  });

  function initScroller(track, previous, next) {
    if (!track || !previous || !next) return;
    const update = () => {
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
      track.classList.toggle('has-overflow', track.scrollWidth > track.clientWidth + 2);
    };
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) +
      (parseFloat(getComputedStyle(track).columnGap) || 0);
    const move = direction => track.scrollBy({ left: step() * direction, behavior: motion.matches ? 'instant' : 'smooth' });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('scroll', update, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.target !== track) return;
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        track.scrollTo({ left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: 'instant' });
        update();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
    window.addEventListener('load', update, { once: true });
    update();
  }
  initScroller(document.querySelector('.history-timeline'), document.querySelector('.scroll-arrow-prev'), document.querySelector('.scroll-arrow-next'));
  initScroller(document.querySelector('.journey-track'), document.querySelector('.journey-prev'), document.querySelector('.journey-next'));

  const dialog = document.querySelector('.photo-lightbox');
  let photoTrigger;
  if (dialog && typeof dialog.showModal === 'function') {
    const image = dialog.querySelector('img');
    document.querySelectorAll('[data-lightbox]').forEach(photo => {
      const open = () => {
        const source = photo.querySelector('img');
        if (!source || dialog.open) return;
        photoTrigger = photo;
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        dialog.querySelector('#photo-title').textContent = photo.querySelector('figcaption b')?.textContent || 'Historische foto';
        dialog.querySelector('#photo-description').textContent = photo.querySelector('figcaption span')?.textContent || '';
        dialog.showModal();
        document.body.classList.add('photo-open');
      };
      photo.addEventListener('click', open);
      photo.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
      });
    });
    dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('photo-open');
      photoTrigger?.focus({ preventScroll: true });
    });
  }

  // Leave content readable when JavaScript or observation is unavailable.
  if ('IntersectionObserver' in window) {
    root.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
    const pitch = document.querySelector('.values-pitch');
    if (pitch) {
      const drawing = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        pitch.classList.add('is-drawn');
        drawing.disconnect();
      }, { threshold: .45 });
      drawing.observe(pitch);
    }
  }
  document.querySelectorAll('[data-count]').forEach(number => {
    const target = Number(number.dataset.count);
    const render = value => { number.textContent = (number.dataset.plain ? String(value) : value.toLocaleString('nl-NL')) + (number.dataset.suffix || ''); };
    render(target);
    if (!('IntersectionObserver' in window) || motion.matches) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const tick = now => {
        const phase = motion.matches ? 1 : clamp((now - start) / 1000);
        render(Math.round(target * (1 - (1 - phase) ** 3)));
        if (phase < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: .6 });
    observer.observe(number);
  });

  function updateHistory() {
    if (!history) return;
    const rect = history.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const mobile = innerWidth <= 900;
    const start = innerHeight * (mobile ? .64 : .42);
    const end = innerHeight * (mobile ? .04 : -.02);
    const phase = smooth(clamp((start - rect.top) / (start - end)));
    const oldFade = clamp((phase - .28) / .22);
    const newFade = clamp((phase - .44) / .22);
    const morph = clamp((phase - .20) / .55);
    set(history, '--logo-progress', morph);
    set(history, '--logo-old-opacity', 1 - oldFade);
    set(history, '--logo-new-opacity', newFade);
    set(history, '--logo-old-scale', 1 - morph * .13);
    set(history, '--logo-new-scale', .84 + morph * .28);
    set(history, '--logo-old-rotate', `${-5 * morph}deg`);
    set(history, '--logo-new-rotate', `${7 * (1 - morph)}deg`);
    set(history, '--logo-clip', `${morph * 76}%`);
    set(history, '--logo-old-caption-y', `${-12 * oldFade}px`);
    set(history, '--logo-new-caption-y', `${12 * (1 - newFade)}px`);
  }
  function updateWalk() {
    if (!walk) return;
    const rect = walk.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const mobile = innerWidth <= 900;
    const start = innerHeight * (mobile ? .58 : .52);
    const end = innerHeight * (mobile ? -.08 : -.06);
    const phase = smooth(clamp((start - rect.top) / (start - end)));
    const reveal = clamp((phase - .46) / .22);
    set(walk, '--walk-drone-scale', 1 + Math.min(phase / .72, 1) * 1.65);
    set(walk, '--walk-drone-opacity', 1 - reveal);
    set(walk, '--walk-detail-opacity', reveal);
    set(walk, '--walk-detail-scale', 1.12 - reveal * .12);
    set(walk, '--walk-copy-y', `${-18 * reveal}px`);
  }

  let frame = 0;
  function update() {
    frame = 0;
    const max = root.scrollHeight - innerHeight;
    const progress = document.querySelector('.scroll-progress span');
    if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
    document.querySelector('.site-header')?.classList.toggle('scrolled', scrollY > 50);
    if (motion.matches) return;
    updateHistory();
    updateWalk();
    const images = layers.map(element => ({ element, rect: element.parentElement.getBoundingClientRect() }));
    const scenes = chapters.map(element => ({ element, rect: element.getBoundingClientRect() }));
    images.forEach(({ element, rect }) => {
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const offset = (rect.top - innerHeight / 2) * Number(element.dataset.parallax || .08);
      element.style.transform = `translate3d(0,${offset}px,0) scale(1.04)`;
    });
    scenes.forEach(({ element, rect }) => {
      if (rect.bottom >= 0 && rect.top <= innerHeight) set(element, '--chapter-progress', clamp(-rect.top / Math.max(rect.height - innerHeight, 1)));
    });
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  window.addEventListener('pageshow', schedule);
  motion.addEventListener('change', schedule);
  schedule();
})();
