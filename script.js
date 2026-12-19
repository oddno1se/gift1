const openBtn = document.getElementById('openGift');

// ===== 1. Открытие второго экрана =====
openBtn.addEventListener('click', () => {
  const screenTwo = document.getElementById('screen-two');
  screenTwo.classList.remove('is-hidden');
  screenTwo.classList.add('is-revealing');
  screenTwo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  armScrollGate('screen-two', () => revealFirstGate());
});

// ===== 2. Общий механизм «проскроллил вниз → открыть следующий» =====
function armScrollGate(elementId, onReveal) {
  const el = document.getElementById(elementId);
  if (!el) return;

  let armed = false;

  function trigger() {
    if (armed) return;
    armed = true;
    window.removeEventListener('wheel', wheelHandler);
    onReveal();
  }

  const wheelHandler = (e) => {
    if (e.deltaY > 0) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight + 120 || rect.top < -rect.height * 0.2) {
        trigger();
      }
    }
  };
  window.addEventListener('wheel', wheelHandler, { passive: true });

  let startY = 0;
  el.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientY;
  }, { passive: true });

  el.addEventListener('touchmove', (e) => {
    const delta = startY - e.touches[0].clientY;
    if (delta > 60) trigger();
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') trigger();
  });
}

// ===== 3. Цепочка открытий =====
let threeRevealed = false;
let citySliderInited = false;

function revealFirstGate() {
  if (threeRevealed) return;
  threeRevealed = true;
  document.getElementById('gate-city').classList.remove('is-hidden');
  initCitySlider();
  armScrollGate('gate-city', () => revealCities());
}

function revealCities() {
  document.getElementById('screen-cities').classList.remove('is-hidden');
  armScrollGate('screen-cities', () => revealHouseGate());
}

function revealHouseGate() {
  document.getElementById('gate-house').classList.remove('is-hidden');
  armScrollGate('gate-house', () => revealHouse());
}

function revealHouse() {
  document.getElementById('screen-house').classList.remove('is-hidden');
  armScrollGate('screen-house', () => revealHotelGate());
}

function revealHotelGate() {
  document.getElementById('gate-hotel').classList.remove('is-hidden');
  armScrollGate('gate-hotel', () => revealHotel());
}

function revealHotel() {
  document.getElementById('screen-hotel').classList.remove('is-hidden');
  armScrollGate('screen-hotel', () => revealFinal());
}

function revealFinal() {
  document.getElementById('gate-final').classList.remove('is-hidden');
}

// ===== 4. Горизонтальный слайдер городов =====
function initCitySlider() {
  if (citySliderInited) return;
  citySliderInited = true;

  const root = document.getElementById('screen-cities');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('.slide'));
  if (!slides.length) return;

  const progress = document.getElementById('cityProgress');
  const prevBtn = document.getElementById('cityPrev');
  const nextBtn = document.getElementById('cityNext');
  const prevLabel = document.getElementById('cityPrevLabel');
  const nextLabel = document.getElementById('cityNextLabel');

  // Берём названия городов из заголовков слайдов
  const cityNames = slides.map((s) => {
    const t = s.querySelector('.slide-title');
    return t ? t.textContent.replace(/\s+/g, ' ').trim() : '';
  });

  let current = 0;

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, si) => s.classList.toggle('is-active', si === current));

    if (progress) {
      progress.style.setProperty('--progress', `${((current + 1) / slides.length) * 100}%`);
    }

    // Подписи: предыдущий и следующий город (циклически)
    if (prevLabel) {
      prevLabel.textContent = cityNames[(current - 1 + slides.length) % slides.length];
    }
    if (nextLabel) {
      nextLabel.textContent = cityNames[(current + 1) % slides.length];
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

  root.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    swiping = true;
    horizontal = null;
  }, { passive: true });

  root.addEventListener('touchmove', (e) => {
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

  root.addEventListener('touchend', (e) => {
    if (!swiping) return;
    swiping = false;

    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  }, { passive: true });

  // Клавиатура — только когда города видны
  window.addEventListener('keydown', (e) => {
    if (root.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  show(0);
}
