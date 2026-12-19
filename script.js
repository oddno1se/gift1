const openBtn = document.getElementById('openGift');

// Порядок «шлюзов» и блоков, которые они открывают
const STEPS = [
  { gate: 'gate-city',   target: 'screen-cities' },
  { gate: 'gate-house',  target: 'screen-house'  },
  { gate: 'gate-hotel',  target: 'screen-hotel'  },
  { gate: 'gate-final',  target: null /* финал — просто показать */ }
];

let threeRevealed = false;
let citySliderInited = false;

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
    onReveal();
  }

  // Колесо
  const wheelHandler = (e) => {
   
