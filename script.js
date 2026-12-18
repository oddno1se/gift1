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

// 3. Карусели в идеях
document.querySelectorAll('.idea').forEach((idea) => {
  const track = idea.querySelector('.idea-track');
  const slides = idea.querySelectorAll('.idea-slide');
  const prev = idea.querySelector('.idea-arrow[data-dir="-1"]');
  const next = idea.querySelector('.idea-arrow[data-dir="1"]');
  const dotsWrap = idea.querySelector('.idea-dots');

  let index = 0;
  const total = slides.length;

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

  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));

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

  // Инициализация
  goTo(0);
});
