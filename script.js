const openBtn = document.getElementById('openGift');
const screenTwo = document.getElementById('screen-two');
const screenThree = document.getElementById('screen-three');

let threeRevealed = false;

function revealThree() {
  if (threeRevealed) return;
  threeRevealed = true;
  screenThree.classList.remove('is-hidden');
  screenThree.classList.add('is-revealing');
}

// 1. Кнопка открывает второй экран
openBtn.addEventListener('click', () => {
  screenTwo.classList.remove('is-hidden');
  screenTwo.classList.add('is-revealing');
  screenTwo.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// 2. Третий экран — по ручному скроллу
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealThree();
        observer.disconnect();
      }
    });
  },
  { root: null, threshold: 0.85 }
);

openBtn.addEventListener('click', () => {
  setTimeout(() => observer.observe(screenTwo), 100);
});

let touchStartY = 0;
screenTwo.addEventListener('touchstart', (e) => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

screenTwo.addEventListener('touchmove', (e) => {
  const delta = touchStartY - e.touches[0].clientY;
  if (delta > 60) revealThree();
}, { passive: true });

window.addEventListener('wheel', (e) => {
  if (threeRevealed) return;
  if (screenTwo.classList.contains('is-hidden')) return;
  if (e.deltaY > 0) {
    const rect = screenTwo.getBoundingClientRect();
    if (rect.bottom <= window.innerHeight + 120) revealThree();
  }
}, { passive: true });

// 3. Универсальные карусели (работают для .idea и .city-card)
function initCarousel(root) {
  const track = root.querySelector('[data-track]');
  const slides = root.querySelectorAll('[data-slide]');
  const dotsWrap = root.querySelector('[data-dots]');
  const prev = root.querySelector('[data-dir="-1"]');
  const next = root.querySelector('[data-dir="1"]');

  if (!track || !slides.length || !dotsWrap) return;

  const total = slides.length;
  let index = 0;

  // Точки
  const dots = [];
  for (let i = 0; i < total; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Фото ${i + 1}`);
    b.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(b);
    dots.push(b);
  }

  function goTo(i) {
    index = (i + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
  }

  if (prev) prev.addEventListener('click', () => goTo(index - 1));
  if (next) next.addEventListener('click', () => goTo(index + 1));

  // Свайп
  let startX = 0;
  let dragging = false;

  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    dragging = true;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (!dragging) return;
    dragging = false;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  goTo(0);
}

document.querySelectorAll('[data-carousel]').forEach(initCarousel);
