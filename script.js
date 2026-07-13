const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress span');
const reveals = document.querySelectorAll('.reveal');
const parallaxLayers = document.querySelectorAll('[data-parallax]');
const chapters = document.querySelectorAll('.chapter');
const journeyButtons = document.querySelectorAll('.journey-card-flip');
const storyBall = document.querySelector('.story-ball');
const historyMorph = document.querySelector('.history-origin');
const communityWalk = document.querySelector('.community-walk');

const ballTransitionBlueprint = ['.history', '.journey', '.departments', '.together', '.community', '.future'];
let ballTransitions = [];

function buildBallTransitions() {
  const mobile = window.innerWidth <= 900;
  ballTransitions = ballTransitionBlueprint.flatMap((selector) => {
    const element = document.querySelector(selector);
    if (!element) return [];
    const top = element.getBoundingClientRect().top + window.scrollY;
    return [Math.max(0, top - window.innerHeight * (mobile ? .84 : .88))];
  });
}

function updateStoryBall(scrollY) {
  if (!storyBall || reduceMotion || !ballTransitions.length) return;
  const mobile = window.innerWidth <= 900;
  const windowDistance = window.innerHeight * (mobile ? .095 : .11);
  let activeIndex = -1;
  let nearestDistance = Infinity;
  ballTransitions.forEach((transition, index) => {
    const distance = Math.abs(scrollY - transition);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      activeIndex = index;
    }
  });
  if (nearestDistance > windowDistance || activeIndex < 0) {
    storyBall.style.opacity = '0';
    return;
  }
  const raw = Math.min(Math.max((scrollY - (ballTransitions[activeIndex] - windowDistance)) / (windowDistance * 2), 0), 1);
  const eased = raw * raw * (3 - 2 * raw);
  const direction = activeIndex % 2 === 0 ? 1 : -1;
  const fromX = direction === 1 ? .055 : .945;
  const toX = direction === 1 ? .945 : .055;
  const arc = Math.sin(Math.PI * raw);
  const x = (fromX + (toX - fromX) * eased) * window.innerWidth;
  const y = window.innerHeight * (mobile ? .88 : .91) - arc * (mobile ? 38 : 66);
  const visibility = Math.pow(Math.max(arc, 0), 1.55) * (mobile ? .66 : .74);
  storyBall.style.setProperty('--ball-x', `${x.toFixed(1)}px`);
  storyBall.style.setProperty('--ball-y', `${y.toFixed(1)}px`);
  storyBall.style.setProperty('--ball-rotation', `${(direction * raw * 520).toFixed(1)}deg`);
  storyBall.style.setProperty('--ball-scale', (.78 + arc * .22).toFixed(3));
  storyBall.style.setProperty('--ball-glow', Math.pow(arc, 4).toFixed(3));
  storyBall.style.opacity = visibility.toFixed(3);
}

function updateHistoryMorph() {
  if (!historyMorph || reduceMotion) return;
  const rect = historyMorph.getBoundingClientRect();
  const mobile = window.innerWidth <= 900;
  const start = window.innerHeight * (mobile ? .64 : .42);
  const end = window.innerHeight * (mobile ? .04 : -.02);
  const raw = Math.min(Math.max((start - rect.top) / Math.max(start - end, 1), 0), 1);
  const eased = raw * raw * (3 - 2 * raw);
  const oldFade = Math.min(Math.max((eased - .28) / .22, 0), 1);
  const newFade = Math.min(Math.max((eased - .44) / .22, 0), 1);
  const morphPhase = Math.min(Math.max((eased - .20) / .55, 0), 1);
  historyMorph.style.setProperty('--logo-progress', morphPhase.toFixed(3));
  historyMorph.style.setProperty('--logo-old-opacity', (1 - oldFade).toFixed(3));
  historyMorph.style.setProperty('--logo-new-opacity', newFade.toFixed(3));
  historyMorph.style.setProperty('--logo-old-scale', (1 - morphPhase * .13).toFixed(3));
  historyMorph.style.setProperty('--logo-new-scale', (.84 + morphPhase * .28).toFixed(3));
  historyMorph.style.setProperty('--logo-old-rotate', `${(-5 * morphPhase).toFixed(2)}deg`);
  historyMorph.style.setProperty('--logo-new-rotate', `${(7 * (1 - morphPhase)).toFixed(2)}deg`);
  historyMorph.style.setProperty('--logo-clip', `${(morphPhase * 76).toFixed(1)}%`);
  historyMorph.style.setProperty('--logo-ring-scale', (.84 + morphPhase * .16).toFixed(3));
  historyMorph.style.setProperty('--logo-ring-opacity', (.35 + morphPhase * .5).toFixed(3));
  historyMorph.style.setProperty('--logo-old-caption-y', `${(-12 * oldFade).toFixed(1)}px`);
  historyMorph.style.setProperty('--logo-new-caption-y', `${(12 * (1 - newFade)).toFixed(1)}px`);
}

function updateCommunityWalk() {
  if (!communityWalk || reduceMotion) return;
  const rect = communityWalk.getBoundingClientRect();
  const mobile = window.innerWidth <= 900;
  const start = window.innerHeight * (mobile ? .58 : .52);
  const end = window.innerHeight * (mobile ? -.08 : -.06);
  const raw = Math.min(Math.max((start - rect.top) / Math.max(start - end, 1), 0), 1);
  const eased = raw * raw * (3 - 2 * raw);
  const zoomPhase = Math.min(eased / .72, 1);
  const reveal = Math.min(Math.max((eased - .46) / .22, 0), 1);
  communityWalk.style.setProperty('--walk-drone-scale', (1 + zoomPhase * 1.65).toFixed(3));
  communityWalk.style.setProperty('--walk-drone-opacity', (1 - reveal).toFixed(3));
  communityWalk.style.setProperty('--walk-detail-opacity', reveal.toFixed(3));
  communityWalk.style.setProperty('--walk-detail-scale', (1.12 - reveal * .12).toFixed(3));
  communityWalk.style.setProperty('--walk-copy-y', `${(-18 * reveal).toFixed(1)}px`);
}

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
  updateStoryBall(y);
  updateHistoryMorph();
  updateCommunityWalk();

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

window.addEventListener('resize', () => {
  buildBallTransitions();
  updateScrollEffects();
});

window.addEventListener('load', () => {
  buildBallTransitions();
  updateScrollEffects();
});

buildBallTransitions();
updateScrollEffects();
