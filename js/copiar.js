/* Los botones con data-copia copian ese texto; los de data-copia-de, el de esa parte de la página.
   Si además son un enlace, el enlace se abre igual. */
document.addEventListener('click', (e) => {
  const boton = e.target.closest('[data-copia], [data-copia-de]');
  if (!boton) return;
  const avisa = boton.closest('li, .pide').querySelector('.avisa'),
    parte = boton.dataset.copiaDe && document.querySelector(boton.dataset.copiaDe),
    falla = () => {
      if (parte) getSelection().selectAllChildren(parte);
      avisa.textContent = avisa.dataset.falla;
    };
  if (!navigator.clipboard) return falla();
  navigator.clipboard.writeText(parte ? parte.textContent : boton.dataset.copia).then(() => (avisa.textContent = avisa.dataset.dice), falla);
});
/* Sin este archivo no hacen nada: por eso vienen ocultos. */
document.querySelectorAll('[data-copia-de]').forEach((boton) => (boton.hidden = false));
