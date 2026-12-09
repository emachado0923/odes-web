(function () {
  'use strict';
  /* Micrositio de estudios (OdeS).
     1. Pone en los botones las direcciones de EDITAR ENLACES (los que quedan sin direccion no llevan a ningun lado).
     2. Las tarjetas y los circulos del recorrido abren la ventana de su estudio (un dialog: va encima de toda la
        pagina, guarda el foco y se cierra con Esc). Tambien se cierra con la X o con un clic fuera del panel; al
        cerrarse, el foco vuelve al boton que la abrio. Mientras esta abierta, la pagina de atras no se desplaza.
     3. En cada ventana, los botones de ano cambian la cifra (data-odes-valor) y el ano del texto. Sin cifra, una
        raya y "Cifra en preparacion".
     Nada de corchetes con letras: WordPress los tomaria por shortcodes. */
  var raiz = document.getElementById('odes-estudios');
  if (!raiz || raiz.getAttribute('data-odes-listo') === 'si') { return; }
  raiz.setAttribute('data-odes-listo', 'si');

  function todos(dentro, selector) { return Array.prototype.slice.call(dentro.querySelectorAll(selector)); }

  /* 1. Enlaces */
  var plantilla = raiz.querySelector('template[data-odes-enlaces]');
  var direcciones = {};
  if (plantilla && plantilla.content) {
    todos(plantilla.content, 'a[data-odes-enlace]').forEach(function (a) {
      direcciones[a.getAttribute('data-odes-enlace')] = (a.getAttribute('href') || '').trim();
    });
  }
  todos(raiz, 'a[data-odes-enlace]').forEach(function (a) {
    var direccion = direcciones[a.getAttribute('data-odes-enlace')] || '';
    if (direccion && direccion !== '#') {
      a.setAttribute('href', direccion);
    } else {
      a.removeAttribute('href');
      a.setAttribute('role', 'link');
      a.setAttribute('aria-disabled', 'true');
      a.classList.add('odes-es__sin-enlace');
    }
  });

  /* 2. Ventanas */
  var abridor = null;
  var desbordeAnterior = '';
  function abrir(numero, boton) {
    var dialogo = document.getElementById('odes-estudios-' + numero);
    if (!dialogo || dialogo.open) { return; }
    abridor = boton;
    desbordeAnterior = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (typeof dialogo.showModal === 'function') { dialogo.showModal(); } else { dialogo.setAttribute('open', ''); }
    dialogo.scrollTop = 0;
    var cerrar = dialogo.querySelector('[data-odes-cerrar]');
    if (cerrar) { cerrar.focus(); }
  }
  function cerrar(dialogo) {
    if (typeof dialogo.close === 'function') { dialogo.close(); } else { dialogo.removeAttribute('open'); alCerrar(); }
  }
  function alCerrar() {
    document.documentElement.style.overflow = desbordeAnterior;
    if (abridor && document.body.contains(abridor)) { abridor.focus(); }
    abridor = null;
  }
  todos(raiz, '[data-odes-abrir]').forEach(function (boton) {
    boton.addEventListener('click', function () { abrir(boton.getAttribute('data-odes-abrir'), boton); });
  });
  todos(raiz, 'dialog').forEach(function (dialogo) {
    dialogo.addEventListener('close', alCerrar);
    dialogo.addEventListener('click', function (evento) {
      // Un clic en el propio dialog es un clic fuera del panel (el dialog ocupa toda la ventana).
      var tocado = evento.target;
      if (tocado === dialogo || tocado.closest('[data-odes-cerrar]')) { cerrar(dialogo); }
    });
  });

  /* 3. Anos de cada ventana */
  todos(raiz, '.odes-es__principal').forEach(function (principal) {
    var valor = principal.querySelector('.odes-es__valor');
    var pendiente = principal.querySelector('.odes-es__pendiente');
    var anios = todos(principal, 'button[data-odes-anio]');
    function mostrar(elegido) {
      anios.forEach(function (boton) {
        var activo = boton === elegido;
        boton.classList.toggle('odes-es__anio--activo', activo);
        boton.setAttribute('aria-pressed', activo ? 'true' : 'false');
      });
      var cifra = (elegido.getAttribute('data-odes-valor') || '').trim();
      if (valor) { valor.textContent = cifra || '—'; }
      if (pendiente) { pendiente.classList.toggle('odes-es__pendiente--oculta', Boolean(cifra)); }
      todos(principal, '[data-odes-anio-texto]').forEach(function (texto) { texto.textContent = elegido.getAttribute('data-odes-anio'); });
    }
    anios.forEach(function (boton) {
      boton.addEventListener('click', function () { mostrar(boton); });
    });
  });
})();
