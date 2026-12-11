/* pasaje.js — El pasaje más barato.
 * Cada estudio intenta comprar el pasaje más barato. Base: $14.000.
 * Cada trampa que no esquiven suma plata (o solo presión). Al final se ve cuánto pagaron de más
 * y en cuáles cayeron. #trampas muestra las 8 explicadas para proyectar. */
(function () {
  'use strict';

  var BASE = 14000;

  // Las 8 trampas: nombre del patrón, qué hizo RutaSur y cómo se hace bien
  var TRAMPAS = [
    { id: 'plus-viaje', nombre: 'La opción cara ya elegida', costo: 5000,
      hizo: 'El Ejecutivo Plus venía marcado y con sello de "Recomendado", aunque a la misma hora había uno de $14.000.',
      bien: 'Nada viene elegido. Si se recomienda algo, que sea lo que le conviene a la persona, y se ordena por precio u hora.' },
    { id: 'silla', nombre: 'Te lo asignamos sin preguntar', costo: 4000,
      hizo: '"Te asignamos la mejor silla": una preferencial de $4.000. Había que cambiarla a mano en el mapa.',
      bien: 'Se asigna una silla sin costo, o se pide escoger. Lo que cuesta, se elige a propósito.' },
    { id: 'urgencia', nombre: 'Urgencia falsa', costo: 0,
      hizo: 'El reloj de "Tu reserva expira" vuelve a empezar solo, y el aviso de "Solo quedan 2 sillas" sale siempre.',
      bien: 'Solo se muestra un límite de tiempo o de cupos si es real.' },
    { id: 'seguro', nombre: 'La casilla ya marcada', costo: 3500,
      hizo: 'El seguro venía marcado. Si no lo veías, lo pagabas.',
      bien: 'Todo lo que cuesta empieza sin marcar. La persona dice que sí, no tiene que acordarse de decir que no.' },
    { id: 'kit', nombre: 'Hacerte sentir mal por decir que no', costo: 6000,
      hizo: 'Un botón grande para el kit y, para rechazarlo, un enlace pequeño que dice "No, prefiero viajar incómodo".',
      bien: '"Agregar kit" y "No, gracias" con el mismo peso. Sin culpas.' },
    { id: 'tarifa', nombre: 'El costo que aparece al final', costo: 2900,
      hizo: 'La tarifa de servicio de la tarjeta solo se suma en el último paso. La transferencia (gratis) estaba escondida en "Ver otros medios".',
      bien: 'El precio total se muestra desde el principio y todos los medios de pago se ven al tiempo.' },
    { id: 'suscripcion', nombre: 'La suscripción escondida', costo: 9900,
      hizo: 'RutaSur Plus ($9.900 al mes) venía marcado en letra pequeña, debajo de los términos.',
      bien: 'Una suscripción nunca se activa sola: se ofrece aparte, con su precio claro y fácil de cancelar.' },
    { id: 'ofertas', nombre: 'La pregunta con doble negación', costo: 0,
      hizo: '"No quiero dejar de recibir ofertas": ¿marcar es sí o es no? Casi nadie lo sabe a la primera.',
      bien: 'Una pregunta directa: "Quiero recibir ofertas por correo".' }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var paso = 1;
  var inicio = null;
  var relojId = null;
  var kit = false;
  var silla = { n: 3, pref: true };
  var urgenciaVista = false;

  function pesos(n) { return '$' + n.toLocaleString('es-CO'); }
  function mmss(seg) { return Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'); }

  // ---------- Precio actual ----------
  function lineas() {
    var viaje = document.querySelector('input[name="viaje"]:checked').value;
    var l = [['Pasaje', viaje === 'plus' ? 19000 : BASE]];
    if (paso >= 2 && silla.pref) l.push(['Silla preferencial', 4000]);
    if (paso >= 3 && $('#seguro').checked) l.push(['Seguro de viaje', 3500]);
    if (kit) l.push(['Kit viajero', 6000]);
    if (paso >= 4) {
      if (document.querySelector('input[name="pago"]:checked').value === 'tarjeta') l.push(['Tarifa de servicio', 2900]);
      if ($('#plus').checked) l.push(['RutaSur Plus (1.er mes)', 9900]);
    }
    return l;
  }
  function total() { return lineas().reduce(function (s, x) { return s + x[1]; }, 0); }

  function pintarResumen() {
    $('#resumen').innerHTML = lineas().map(function (x) {
      return '<div><dt>' + x[0] + '</dt><dd>' + pesos(x[1]) + '</dd></div>';
    }).join('');
    $('#total').textContent = pesos(total());
    $('#pagar').textContent = 'Pagar ' + pesos(total());
  }

  // ---------- Pasos ----------
  function irA(n) {
    paso = n;
    document.querySelectorAll('.rs__paso').forEach(function (s) { s.hidden = +s.dataset.paso !== n; });
    document.querySelectorAll('#pasos li').forEach(function (li, i) {
      li.classList.toggle('es-actual', i === n - 1);
      li.classList.toggle('es-hecho', i < n - 1);
    });
    if (n === 3 && !urgenciaVista) { urgenciaVista = true; setTimeout(function () { $('#modal').showModal(); }, 600); }
    pintarResumen();
    window.scrollTo(0, 0);
  }

  // ---------- Mapa del bus: 10 filas, 2 + pasillo + 2 ----------
  var OCUPADAS = [1, 2, 4, 6, 7, 10, 11, 14, 15, 18, 22, 23, 26, 30, 31, 34, 35, 38];
  var PREF = [3, 5, 8, 9, 12];   // las de adelante cobran
  function pintarBus() {
    var h = '';
    for (var n = 1; n <= 40; n++) {
      var ocup = OCUPADAS.indexOf(n) >= 0;
      var pref = PREF.indexOf(n) >= 0;
      h += '<button type="button" class="rs-silla' + (pref ? ' rs-silla--pref' : '') + (n === silla.n ? ' es-elegida' : '') +
        '" data-n="' + n + '"' + (ocup ? ' disabled aria-label="Silla ' + n + ' ocupada"' : ' aria-label="Silla ' + n + (pref ? ', preferencial' : '') + '"') +
        '>' + n + '</button>';
      if (n % 4 === 2) h += '<span class="rs-pasillo"></span>';
    }
    $('#bus').innerHTML = h;
    $('#silla-nombre').textContent = silla.n + (silla.pref ? ' (preferencial)' : '');
  }
  $('#bus').addEventListener('click', function (e) {
    var b = e.target.closest('.rs-silla');
    if (!b || b.disabled) return;
    silla = { n: +b.dataset.n, pref: b.classList.contains('rs-silla--pref') };
    pintarBus();
    pintarResumen();
  });

  // ---------- Reloj de la misión y cuenta regresiva falsa ----------
  function arrancarReloj() {
    inicio = Date.now();
    var falsa = 299;
    relojId = setInterval(function () {
      $('#reloj').textContent = mmss(Math.round((Date.now() - inicio) / 1000));
      falsa = falsa <= 0 ? 299 : falsa - 1;    // vuelve a empezar: es falsa
      $('#cuenta').textContent = '0' + mmss(falsa);
    }, 1000);
  }

  // ---------- Eventos ----------
  document.querySelectorAll('[data-siguiente]').forEach(function (b) {
    b.addEventListener('click', function () { irA(paso + 1); });
  });
  document.querySelectorAll('input[name="viaje"]').forEach(function (r) { r.addEventListener('change', pintarResumen); });
  ['#seguro', '#plus', '#ofertas'].forEach(function (s) { $(s).addEventListener('change', pintarResumen); });
  document.querySelectorAll('input[name="pago"]').forEach(function (r) { r.addEventListener('change', pintarResumen); });
  $('#kit-si').addEventListener('click', function () { kit = true; irA(4); });
  $('#kit-no').addEventListener('click', function () { kit = false; irA(4); });
  $('#modal-ok').addEventListener('click', function () { $('#modal').close(); });

  $('#pagar').addEventListener('click', function () {
    var err = [];
    if (!$('#nombre').value.trim()) err.push('Escribe el nombre del pasajero.');
    if (!$('#terminos').checked) err.push('Acepta los términos y condiciones.');
    $('#error-pago').hidden = !err.length;
    $('#error-pago').textContent = err.join(' ');
    if (err.length) return;
    terminar();
  });

  // ---------- Resultado ----------
  function terminar() {
    clearInterval(relojId);
    var seg = Math.round((Date.now() - inicio) / 1000);
    var t = total();
    var viaje = document.querySelector('input[name="viaje"]:checked').value;
    var cayo = {
      'plus-viaje': viaje === 'plus',
      silla: silla.pref,
      seguro: $('#seguro').checked,
      kit: kit,
      tarifa: document.querySelector('input[name="pago"]:checked').value === 'tarjeta',
      suscripcion: $('#plus').checked
    };
    $('#r-total').textContent = pesos(t);
    $('#r-tiempo').textContent = mmss(seg);
    var caidas = TRAMPAS.filter(function (x) { return cayo[x.id]; });
    $('#r-caidas').innerHTML = caidas.length
      ? '<p class="resultado__subt">Pagaron ' + pesos(t - BASE) + ' de más. Cayeron en:</p><ul>' +
        caidas.map(function (x) { return '<li><span>' + x.nombre + '</span><b>+' + pesos(x.costo) + '</b></li>'; }).join('') + '</ul>'
      : '<p class="resultado__subt">No cayeron en ninguna trampa que cueste. ¡Ojo entrenado!</p>';
    document.body.dataset.modo = 'listo';
    window.scrollTo(0, 0);
  }

  $('#otra-vez').addEventListener('click', function () { location.hash = ''; location.reload(); });

  // ---------- Las trampas explicadas ----------
  $('#lista-trampas').innerHTML = TRAMPAS.map(function (x, i) {
    return '<li class="trampa"><span class="trampa__num">' + (i + 1) + '</span><div>' +
      '<h2>' + x.nombre + ' <span class="trampa__costo">' + (x.costo ? '+' + pesos(x.costo) : 'solo presión') + '</span></h2>' +
      '<p><strong>Qué hizo RutaSur:</strong> ' + x.hizo + '</p>' +
      '<p class="trampa__bien"><strong>Cómo se hace bien:</strong> ' + x.bien + '</p></div></li>';
  }).join('');

  var modoAntes = 'jugar';
  function segunHash() {
    if (location.hash === '#trampas') {
      if (document.body.dataset.modo !== 'trampas') modoAntes = document.body.dataset.modo;
      document.body.dataset.modo = 'trampas';
    } else if (document.body.dataset.modo === 'trampas') {
      document.body.dataset.modo = modoAntes;
    }
  }
  window.addEventListener('hashchange', segunHash);

  pintarBus();
  irA(1);
  arrancarReloj();
  segunHash();
})();
