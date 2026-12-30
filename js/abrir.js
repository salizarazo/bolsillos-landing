// Los nombres los pone el servidor de la IA y los entiende la app. Las cuatro
// primeras van como las conoce la 2.0; la otra llegó después, y una app anterior
// solo se abre en Inicio, donde está el aviso.
(() => {
  const PANTALLAS = {
    cuentas: ["open?screen=accounts", "tus cuentas", "your accounts"],
    bolsillos: ["open?screen=pockets", "tus bolsillos", "your envelopes"],
    movimientos: ["open?screen=movements", "tus movimientos", "your transactions"],
    reportes: ["open?screen=reports", "tus reportes", "your reports"],
    "por-aprobar": ["abrir?ver=por-aprobar", "lo que espera tu aprobación", "what needs your approval"],
  };
  const ver = new URLSearchParams(location.search).get("ver");
  const [ruta, es, en] = Object.hasOwn(PANTALLAS, ver ?? "") ? PANTALLAS[ver] : ["home?", "tu dinero", "your money"];
  const id = (x) => document.getElementById(x);
  const ingles = !/^es/i.test(navigator.language);
  // Un iPad se presenta como Mac, pero con pantalla táctil.
  const movil = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  id("abrir").href = `bolsillos://${ruta}${ruta.endsWith("?") ? "" : "&"}homeWidget`;
  if (!movil) id("abrir").style.display = "none";
  if (ingles) {
    document.documentElement.lang = "en";
    document.title = "Open Bolsillos";
    id("titulo").textContent = "Open it in Bolsillos";
    id("texto").textContent = movil ? `Tap the button to see ${en}.` : `To see ${en}, open Bolsillos on your iPhone or iPad.`;
    id("abrir").textContent = "Open Bolsillos";
    id("tienda").textContent = "I don't have the app yet";
  } else {
    id("texto").textContent = movil ? `Toca el botón para ver ${es}.` : `Para ver ${es}, abre Bolsillos en tu iPhone o iPad.`;
  }
})();
