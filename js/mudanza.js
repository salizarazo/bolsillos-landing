/* Lleva una dirección vieja a su parte de la guía y conserva lo que traiga: claude.html#mac llega a Mac, no a Claude. */
{
  const { a, parte } = document.currentScript.dataset,
    pide = location.hash.slice(1);
  location.replace(a + location.search + '#' + (pide && pide !== 'iphone' ? pide : parte));
}
