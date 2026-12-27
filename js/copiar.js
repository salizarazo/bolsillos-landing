/* Los botones con data-copia copian ese texto. Si además son un enlace, el enlace se abre igual. */
document.addEventListener('click', (e) => {
  const boton = e.target.closest('[data-copia]');
  if (!boton) return;
  const avisa = boton.closest('li').querySelector('.avisa');
  navigator.clipboard?.writeText(boton.dataset.copia).then(
    () => (avisa.textContent = avisa.dataset.dice),
    () => {}
  );
});
