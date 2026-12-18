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

// 1. Кнопка открывает второй экран и скроллит к нему
openBtn.addEventListener('click', () => {
  screenTwo.classList.remove('is-hidden');
  screenTwo.classList.add('is-revealing');
  screenTwo.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// 2. Третий экран открывается при ручном скролле вниз
//    Срабатывает, когда нижняя часть второго экрана подходит к низу окна
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      // entry.isIntersecting === true, когда низ второго экрана виден
      if (entry.isIntersecting) {
        revealThree();
        observer.disconnect();
      }
    });
  },
  {
    root: null,
    // Порог: срабатывает, когда видно 85% второго экрана
    threshold: 0.85,
  }
);

// Наблюдаем за вторым экраном только после того, как он открыт
openBtn.addEventListener('click', () => {
  // Небольшая задержка, чтобы экран успел появиться в DOM-потоке
  setTimeout(() => {
    observer.observe(screenTwo);
  }, 100);
});

// 3. Подстраховка для тач-устройств:
//    если пользователь свайпает вниз на втором экране — открываем третий
let touchStartY = 0;

screenTwo.addEventListener(
  'touchstart',
  (e) => {
    touchStartY = e.touches[0].clientY;
  },
  { passive: true }
);

screenTwo.addEventListener(
  'touchmove',
  (e) => {
    const delta = touchStartY - e.touches[0].clientY;
    // Свайп вверх (палец идёт вверх => delta > 0) на 60px и больше
    if (delta > 60) {
      revealThree();
    }
  },
  { passive: true }
);

// 4. Подстраховка для десктопа:
//    если пользователь пытается скроллить вниз, когда второй экран уже виден
window.addEventListener('wheel', (e) => {
  if (threeRevealed) return;
  // Только если второй экран уже показан
  if (screenTwo.classList.contains('is-hidden')) return;

  // Скролл вниз
  if (e.deltaY > 0) {
    const rect = screenTwo.getBoundingClientRect();
    // Если низ второго экрана уже близко к низу окна
    if (rect.bottom <= window.innerHeight + 120) {
      revealThree();
    }
  }
}, { passive: true });
