const openBtn = document.getElementById('openGift');

// ===== 1. Открытие второго экрана =====
openBtn.addEventListener('click', () => {
  const screenTwo = document.getElementById('screen-two');
  screenTwo.classList.remove('is-hidden');
  screenTwo.classList.add('is-revealing');
  screenTwo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  armScrollGate('screen-two', () => revealFirstGate());
});

// ===== 2. Общий механизм «доскроллил до конца → открыть следующий» =====
let lastTriggerTime = 0;
const COOLDOWN = 400;

function armScrollGate(elementId, onReveal) {
  const el = document.getElementById(elementId);
  if (!el) return;

  let armed = false;

  function isAtBottom() {
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    return (window.innerHeight + scrollTop) >= (docHeight - 2);
  }

  function trigger() {
    if (armed) return;
    const now = Date.now();
    if (now - lastTriggerTime < COOLDOWN) return;
    armed = true;
    lastTriggerTime = now;
    window.removeEventListener('wheel', wheelHandler);
    onReveal();
  }

  const wheelHandler = (e) => {
    if (e.deltaY > 0 && isAtBottom()) trigger();
  };
  window.addEventListener('wheel', wheelHandler, { passive: true });

  let startY = 0;
  el.addEventListener('touchstart', (e) => {
    startY = e.touches[0].clientY;
  }, { passive: true });

  el.addEventListener('touchmove', (e) => {
    const delta = startY - e.touches[0].clientY;
    if (delta > 60 && isAtBottom()) trigger();
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key === 'PageDown') && isAtBottom()) trigger();
  });
}

// ===== 3. Цепочка открытий =====
let threeRevealed = false;

function revealFirstGate() {
  if (threeRevealed) return;
  threeRevealed = true;
  document.getElementById('screen-two').classList.add('is-hidden');
  document.getElementById('gate-city').classList.remove('is-hidden');
  armScrollGate('gate-city', () => revealCities());
}

function revealCities() {
  document.getElementById('gate-city').classList.add('is-hidden');
  document.getElementById('screen-cities').classList.remove('is-hidden');
  requestAnimationFrame(() => initCitySlider());
  armScrollGate('screen-cities', () => revealHouseGate());
}

function revealHouseGate() {
  document.getElementById('screen-cities').classList.add('is-hidden');
  document.getElementById('gate-house').classList.remove('is-hidden');
  armScrollGate('gate-house', () => revealHouse());
}

function revealHouse() {
  document.getElementById('gate-house').classList.add('is-hidden');
  document.getElementById('screen-house').classList.remove('is-hidden');
  requestAnimationFrame(() => initHouseSlider());
  armScrollGate('screen-house', () => revealHotelGate());
}

function revealHotelGate() {
  document.getElementById('screen-house').classList.add('is-hidden');
  document.getElementById('gate-hotel').classList.remove('is-hidden');
  armScrollGate('gate-hotel', () => revealHotel());
}

function revealHotel() {
  document.getElementById('gate-hotel').classList.add('is-hidden');
  document.getElementById('screen-hotel').classList.remove('is-hidden');
  requestAnimationFrame(() => initHotelSlider());
  armScrollGate('screen-hotel', () => revealFinal());
}

function revealFinal() {
  document.getElementById('screen-hotel').classList.add('is-hidden');
  document.getElementById('gate-final').classList.remove('is-hidden');
}

// ===== 4. Универсальный горизонтальный слайдер =====
function initSlider(config) {
  const { rootId, prevId, nextId, progressId, prevLabelId, nextLabelId } = config;

  const root = document.getElementById(rootId);
  if (!root || root.dataset.sliderInited === '1') return;
  root.dataset.sliderInited = '1';

  const slides = Array.from(root.querySelectorAll('.slide'));
  if (!slides.length) return;

  const progress = progressId ? document.getElementById(progressId) : null;
  const prevBtn = prevId ? document.getElementById(prevId) : null;
  const nextBtn = nextId ? document.getElementById(nextId) : null;
  const prevLabel = prevLabelId ? document.getElementById(prevLabelId) : null;
  const nextLabel = nextLabelId ? document.getElementById(nextLabelId) : null;

  const slideNames = slides.map((s) => {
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

    if (prevLabel) {
      prevLabel.textContent = slideNames[(current - 1 + slides.length) % slides.length];
    }
    if (nextLabel) {
      nextLabel.textContent = slideNames[(current + 1) % slides.length];
    }
  }

  function next() { show(current + 1); }
  function prev() { show(current - 1); }

  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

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

  window.addEventListener('keydown', (e) => {
    if (root.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  show(0);
}

function initCitySlider() {
  initSlider({
    rootId: 'screen-cities',
    prevId: 'cityPrev',
    nextId: 'cityNext',
    progressId: 'cityProgress',
    prevLabelId: 'cityPrevLabel',
    nextLabelId: 'cityNextLabel',
  });
}

function initHouseSlider() {
  initSlider({
    rootId: 'screen-house',
    prevId: 'housePrev',
    nextId: 'houseNext',
    progressId: 'houseProgress',
  });
}

function initHotelSlider() {
  initSlider({
    rootId: 'screen-hotel',
    prevId: 'hotelPrev',
    nextId: 'hotelNext',
    progressId: 'hotelProgress',
  });
}

// ===== 6. Кнопки «к варианту N» внизу слайдеров =====
function bindSlideDown() {
  const cityDown = document.getElementById('cityDown');
  const houseDown = document.getElementById('houseDown');
  const hotelDown = document.getElementById('hotelDown');

  if (cityDown) cityDown.addEventListener('click', () => revealHouseGate());
  if (houseDown) houseDown.addEventListener('click', () => revealHotelGate());
  if (hotelDown) hotelDown.addEventListener('click', () => revealFinal());
}

bindSlideDown();

// ===== 6. Разбивка заголовка «Уикенд вдвоём» на буквы =====
function setupWeekendTyping() {
  const title = document.getElementById('weekendTitle');
  if (!title || title.dataset.typed === '1') return;
  title.dataset.typed = '1';

  const text = title.textContent.trim();
  title.textContent = '';
  title.setAttribute('aria-label', text);

  Array.from(text).forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'weekend-char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.setProperty('--i', i);
    title.appendChild(span);
  });
}

setupWeekendTyping();
