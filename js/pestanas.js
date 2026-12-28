/* La guía por asistente: muestra un panel a la vez. Sin este archivo se ven todos y las pestañas son enlaces.
   La dirección abre su panel: ia.html#chatgpt, o #antigravity, que está dentro del de Mac. */
{
  const lista = document.querySelector('.pestanas'),
    pestanas = [...lista.children],
    paneles = pestanas.map((p) => document.querySelector(p.hash));
  lista.setAttribute('role', 'tablist');
  pestanas.forEach((p, i) => {
    p.setAttribute('role', 'tab');
    p.id = 'pestana-' + paneles[i].id;
    p.setAttribute('aria-controls', paneles[i].id);
    paneles[i].setAttribute('role', 'tabpanel');
    /* El que no tiene nada que tocar recibe el foco, para que el teclado no se lo salte. */
    if (!paneles[i].querySelector('a, button')) paneles[i].tabIndex = 0;
    paneles[i].setAttribute('aria-labelledby', p.id);
  });
  const abre = (n) =>
    pestanas.forEach((p, i) => {
      p.setAttribute('aria-selected', i === n);
      p.tabIndex = i === n ? 0 : -1;
      paneles[i].hidden = i !== n;
    });
  const elige = (n) => {
    abre(n);
    history.replaceState(null, '', pestanas[n].hash);
  };
  /* Lleva a lo que pide la dirección. Si es un panel entero, deja ver también las pestañas. */
  const llega = () => {
    const parte = location.hash.length > 1 && document.getElementById(location.hash.slice(1)),
      n = parte ? paneles.findIndex((p) => p.contains(parte)) : -1;
    if (n < 0) return false;
    abre(n);
    const panel = paneles[n];
    panel.style.scrollMarginTop = panel.getBoundingClientRect().top - lista.getBoundingClientRect().top + 'px';
    parte.scrollIntoView({ behavior: 'instant' });
    return true;
  };
  lista.addEventListener('click', (e) => {
    const n = pestanas.indexOf(e.target.closest('a'));
    if (n < 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    elige(n);
  });
  lista.addEventListener('keydown', (e) => {
    const n = pestanas.indexOf(e.target.closest('a')),
      a = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: pestanas.length - 1, ' ': n }[e.key];
    if (n < 0 || a === undefined) return;
    e.preventDefault();
    const va = (a + pestanas.length) % pestanas.length;
    elige(va);
    pestanas[va].focus();
  });
  /* Al volver atrás a la dirección sin parte, vuelve la primera pestaña. */
  addEventListener('hashchange', () => (location.hash ? llega() : abre(0)));
  abre(0);
  /* Al terminar de cargar, las letras y los dibujos ya ocupan su sitio: se acomoda otra vez, si nadie se ha movido. */
  if (llega()) {
    let quieto = true;
    for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, () => (quieto = false), { once: true, passive: true });
    addEventListener('load', () => document.fonts.ready.then(() => quieto && llega()));
  }
}
