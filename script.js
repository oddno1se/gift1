const reveal = document.getElementById('reveal');
reveal.addEventListener('click', () => {
  document.getElementById('gift').scrollIntoView({behavior:'smooth'});
  document.querySelector('.intro-grid').classList.add('reveal');
});
document.querySelectorAll('[data-scroll]').forEach(button => {
  button.addEventListener('click', () => document.getElementById(button.dataset.scroll).scrollIntoView({behavior:'smooth',block:'start'}));
});
const track = document.getElementById('cityTrack');
document.getElementById('prevCity').addEventListener('click', () => track.scrollBy({left:-track.clientWidth*.78,behavior:'smooth'}));
document.getElementById('nextCity').addEventListener('click', () => track.scrollBy({left:track.clientWidth*.78,behavior:'smooth'}));
