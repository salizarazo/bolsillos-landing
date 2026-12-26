/* Mide cuánto agranda la letra el aparato de quien lee, para que las piezas de tamaño fijo (la marca, los botones, las etiquetas)
   crezcan solo hasta donde caben. #lupa es una letra invisible de 100 px; ver css/bolsillos.css. */
{
  const raiz = document.documentElement,
    lupa = document.getElementById('lupa');
  const mide = () => {
    const z = lupa.offsetHeight / 100 || 1;
    raiz.style.setProperty('--z', z);
    raiz.classList.toggle('grande', z > 1.04);
  };
  mide();
  new ResizeObserver(mide).observe(lupa);
}
