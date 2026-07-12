const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress span');
const reveals = document.querySelectorAll('.reveal');
const parallaxLayers = document.querySelectorAll('[data-parallax]');
const journeyButtons = document.querySelectorAll('.journey-card-flip');

journeyButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.journey-card');
    const isFlipped = card.classList.toggle('is-flipped');
    button.setAttribute('aria-expanded', String(isFlipped));
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });

reveals.forEach((item) => revealObserver.observe(item));

const numberObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting || entry.target.dataset.done) return;
    entry.target.dataset.done = 'true';
    const target = Number(entry.target.dataset.count);
    const suffix = entry.target.dataset.suffix || '';
    const duration = reduceMotion ? 0 : 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      entry.target.textContent = Math.round(target * eased).toLocaleString('nl-NL') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    numberObserver.unobserve(entry.target);
  });
}, { threshold: 0.7 });

document.querySelectorAll('[data-count]').forEach((number) => numberObserver.observe(number));

let scheduled = false;
function updateScrollEffects() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header.classList.toggle('scrolled', y > 50);

  if (!reduceMotion) {
    parallaxLayers.forEach((layer) => {
      const rect = layer.parentElement.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const speed = Number(layer.dataset.parallax || 0.08);
        const offset = (rect.top - window.innerHeight / 2) * speed;
        layer.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
      }
    });
  }
  scheduled = false;
}

window.addEventListener('scroll', () => {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(updateScrollEffects);
  }
}, { passive: true });

updateScrollEffects();
