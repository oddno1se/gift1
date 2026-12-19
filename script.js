const openBtn = document.getElementById('openGift');
const screenTwo = document.getElementById('screen-two');
const screenThree = document.getElementById('screen-three');

let threeRevealed = false;
let sliderInited = false;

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

// 3. Фулскрин-слайдер
function initSlider() {
  if (sliderInited) return;
  sliderInited = true;

  const slides = Array.from(screenThree.querySelectorAll('.slide'));
  if (!slides.length) return;

  const progress = document.getElementById('slideProgress');
  const prevBtn = document.getElementById('slidePrev');
  const nextBtn = document.getElementById('slideNext');

  let current = 0;

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, si) => s.classList.toggle('is-active', si === current));
    if (progress) {
      progress.style.setProperty('--progress', `${((current + 1) / slides.length) * 100}%`);
    }
  }

  function next() { show(current + 1); }
  function prev() { show(current - 1); }

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  // Свайп по горизонтали
  let startX = 0;
  let startY = 0;
  let swiping = false;
  let horizontal = null;

  screenThree.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    swiping = true;
    horizontal = null;
  }, { passive: true });

  screenThree.addEventListener('touchmove', (e) => {
    if (!swiping) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    if (horizontal === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      horizontal = Math.abs(dx) > Math.abs(dy);
    }

    if (horizontal === true && e.cancelable) {
      e.preventDefault();
    }
  }, { passive: false });

  screenThree.addEventListener('touchend', (e) => {
    if (!swiping) return;
    swiping = false;

    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // Клавиатура
  window.addEventListener('keydown', (e) => {
    if (screenThree.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  // Переключение фото внутри слайда (миниатюры)
  document.querySelectorAll('[data-thumbs]').forEach((thumbs) => {
    const slide = thumbs.closest('.slide');
    const bg = slide ? slide.querySelector('.slide-bg') : null;
    if (!bg) return;

    const buttons = Array.from(thumbs.querySelectorAll('.slide-thumb'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const cls = btn.dataset.bg;
        if (cls) {
          bg.className = 'slide-bg ' + cls;
        }
      });
    });
  });

  // Стартуем с первого слайда
  show(0);
}

// ВАЖНО: инициализируем слайдер сразу при загрузке,
// а не только после revealThree — иначе экран 3 может
// показаться без активного слайда (чёрный квадрат).
initSlider();

// На всякий случай — если экран 3 уже не скрыт при загрузке
if (!screenThree.classList.contains('is-hidden')) {
  revealThree();
}
