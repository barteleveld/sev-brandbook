const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress span');
const reveals = document.querySelectorAll('.reveal');
const parallaxLayers = document.querySelectorAll('[data-parallax]');
const chapters = document.querySelectorAll('.chapter');
const journeyButtons = document.querySelectorAll('.journey-card-flip');

const historyQuote = document.querySelector('.history-origin blockquote');
if (historyQuote) historyQuote.textContent = 'De naam ontstond door \u201cVermaak en Sport\u201d om te draaien. Vermaak werd Vriendschap \u2014 en Sport en Vriendschap was geboren.';
const togetherCaption = document.querySelector('.together-caption p');
if (togetherCaption) togetherCaption.innerHTML = 'Jeugd. G-voetbal. Vrijwilliger. Pupil. Walking Football.<br>Niet naast elkaar, maar m\u00e9t elkaar.';

journeyButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.journey-card');
    const isFlipped = card.classList.toggle('is-flipped');
    button.setAttribute('aria-expanded', String(isFlipped));
  });
});

document.querySelectorAll('.dept-flip').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.dept');
    const isFlipped = card.classList.toggle('is-flipped');
    button.setAttribute('aria-expanded', String(isFlipped));
  });
});

const timeline = document.querySelector('.history-timeline');
document.querySelector('.scroll-arrow-prev')?.addEventListener('click', () => timeline?.scrollBy({ left: -520, behavior: reduceMotion ? 'auto' : 'smooth' }));
document.querySelector('.scroll-arrow-next')?.addEventListener('click', () => timeline?.scrollBy({ left: 520, behavior: reduceMotion ? 'auto' : 'smooth' }));

const lightbox = document.querySelector('.photo-lightbox');
const lightboxImage = lightbox?.querySelector('img');
const lightboxTitle = lightbox?.querySelector('figcaption b');
const lightboxCopy = lightbox?.querySelector('figcaption p');
const closeLightbox = () => lightbox?.close();

document.querySelectorAll('[data-lightbox]').forEach((photo) => {
  const openLightbox = () => {
    const image = photo.querySelector('img');
    const caption = photo.querySelector('figcaption');
    if (!image || !caption || !lightboxImage || !lightboxTitle || !lightboxCopy) return;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = caption.querySelector('b')?.textContent || '';
    lightboxCopy.textContent = caption.querySelector('span')?.textContent || '';
    lightbox.showModal();
  };
  photo.addEventListener('click', openLightbox);
  photo.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(); }
  });
});
lightbox?.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });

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
      const value = Math.round(target * eased);
      entry.target.textContent = (entry.target.dataset.plain ? String(value) : value.toLocaleString('nl-NL')) + suffix;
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
    chapters.forEach((chapter) => {
      const rect = chapter.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const chapterProgress = Math.min(Math.max(-rect.top / travel, 0), 1);
      chapter.style.setProperty('--chapter-progress', chapterProgress.toFixed(3));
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
