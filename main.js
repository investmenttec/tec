const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if(entry.isIntersecting) {
    entry.target.classList.remove('waiting');
    observer.unobserve(entry.target);
  }
});
document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('waiting');observer.observe(el);});
// Reutiliza a mesma moldura isolada. A política de origem impede iframes aninhados.
const previews = {
  investment: '../investment/index.html',
  oplinio: '../oplinio/index.html'
};
for (const trigger of document.querySelectorAll('[data-preview]')) {
  trigger.addEventListener('click', () => {
    const target = previews[trigger.dataset.preview];
    if (target) location.assign(target);
  });
}
const wait = delay => new Promise(resolve => setTimeout(resolve, delay));
const portraits = Array.from(document.querySelectorAll('.portrait img'), img => img.decode());
Promise.all([wait(980), Promise.race([Promise.allSettled(portraits),wait(3000)])]).then(() => {
  document.querySelector('.intro').classList.add('finished');
});
