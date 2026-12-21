(function () {
  'use strict';
  /* Boton Conoce mas, version 10 (OdeS): llega cerrado y se despliega una vez, cuando la mayor parte de su franja
     entra a la pantalla (se vigila la franja: el boton cerrado esta recortado y mediria menos). Sin IntersectionObserver o con movimiento reducido no hace nada: el boton queda abierto. */
  var raiz = document.getElementById('odes-conoce-mas-10');
  if (!raiz || raiz.getAttribute('data-odes-listo') === 'si') { return; }
  raiz.setAttribute('data-odes-listo', 'si');
  var boton = raiz.querySelector('a');
  if (!boton || !('IntersectionObserver' in window)) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  raiz.classList.add('odes-cm--espera');
  var vigia = new IntersectionObserver(function (entradas) {
    if (!entradas.some(function (e) { return e.isIntersecting; })) { return; }
    vigia.disconnect();
    /* Un cuadro despues, para que el navegador pinte primero el estado cerrado */
    requestAnimationFrame(function () { raiz.classList.add('odes-cm--abierto'); });
  }, { threshold: 0.6 });
  vigia.observe(raiz);
})();
