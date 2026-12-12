/* arma.js — Arma la jerarquía: arrastrar piezas de una tarjeta de producto a la tarjeta.
 * Cada pieza se usa una sola vez (como el sobre de papel). Las posiciones se acomodan a una
 * rejilla de 8 px. No se guarda nada: cada vez que se abre, la tarjeta empieza en blanco. "Mostrar la tarjeta" deja solo la tarjeta,
 * grande, para que los otros equipos le hagan la prueba de los 5 segundos. */
(function () {
  'use strict';

  var CLAVE = 'entrena-el-ojo:arma-jerarquia';
  var REJILLA = 8;
  var corazon = Iconos.svg('heart');

  var PIEZAS = [
    { id: 'foto-g', clase: 'foto foto--g', html: '<span class="mochila"></span>', nombre: 'Foto grande' },
    { id: 'foto-p', clase: 'foto foto--p', html: '<span class="mochila"></span>', nombre: 'Foto pequeña' },
    { id: 'nombre-xl', clase: 't-xl', html: 'Mochila Páramo 25 L' },
    { id: 'nombre-m', clase: 't-m', html: 'Mochila Páramo 25 L' },
    { id: 'nombre-s', clase: 't-s', html: 'Mochila Páramo 25 L' },
    { id: 'marca', clase: 't-s', html: 'Cumbre' },
    { id: 'precio-xl', clase: 'precio-xl', html: '$189.900' },
    { id: 'precio-m', clase: 'precio-m', html: '$189.900' },
    { id: 'precio-s', clase: 'precio-s', html: '$189.900' },
    { id: 'antes', clase: 'tachado', html: 'Antes $229.900' },
    { id: 'badge', clase: '', html: '<span class="badge">−17 %</span>' },
    { id: 'oferta', clase: 'oferta-grita', html: '¡¡OFERTA -17%!!' },
    { id: 'estrellas', clase: 'estrellas', html: '★★★★★ <b>4,6</b>' },
    { id: 'opiniones', clase: 'opiniones', html: '4,6 de 5 · 128 opiniones' },
    { id: 'btn-carrito', clase: '', html: '<span class="btn-g">Agregar al carrito</span>' },
    { id: 'btn-comprar', clase: '', html: '<span class="btn-borde">Comprar ahora</span>' },
    { id: 'detalles', clase: 'btn-enlace', html: 'Ver detalles' },
    { id: 'fav-icono', clase: '', html: '<span class="fav-icono">' + corazon + '</span>', nombre: 'Favorito (ícono)' },
    { id: 'fav-texto', clase: 'fav-texto', html: '♡ GUARDAR EN FAVORITOS' },
    { id: 'envio', clase: 'envio', html: 'Envío gratis a Fusagasugá' },
    { id: 'legal-s', clase: 'legal-s', html: 'Precio con IVA incluido. Válido hasta agotar existencias. Imágenes de referencia.' },
    { id: 'legal-g', clase: 'legal-g', html: 'Precio con IVA incluido. Válido hasta agotar existencias.' }
  ];
  var porId = {};
  PIEZAS.forEach(function (p) { porId[p.id] = p; });

  var bandeja = document.getElementById('piezas');
  var tarjeta = document.getElementById('tarjeta');
  // Siempre empieza en blanco. Se borra lo que guardaban versiones anteriores del juego,
  // que hacía que al abrirlo aparecieran piezas puestas o un resultado viejo.
  Util.Almacen.borrar(CLAVE);
  var colocadas = {}; // id → { x, y }

  function crearPieza(p) {
    var el = document.createElement('div');
    el.className = 'pieza ' + p.clase;
    el.dataset.id = p.id;
    el.tabIndex = 0;
    el.innerHTML = p.html;
    el.setAttribute('aria-label', p.nombre || el.textContent.trim());
    return el;
  }

  function pintar() {
    bandeja.innerHTML = '';
    tarjeta.innerHTML = '';
    PIEZAS.forEach(function (p) {
      var el = crearPieza(p);
      var pos = colocadas[p.id];
      if (pos) {
        el.style.left = pos.x + 'px';
        el.style.top = pos.y + 'px';
        tarjeta.appendChild(el);
      } else {
        bandeja.appendChild(el);
      }
    });
  }

  function guardar() { /* a propósito no se guarda: el juego siempre abre en blanco */ }

  /* ---------- Arrastrar ---------- */
  var arrastre = null;

  function dentro(rect, x, y) { return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom; }

  document.addEventListener('pointerdown', function (ev) {
    if (document.body.classList.contains('es-mostrando')) return;
    var el = ev.target.closest('.pieza');
    if (!el || ev.button !== 0) return;
    ev.preventDefault();
    var r = el.getBoundingClientRect();
    var fantasma = el.cloneNode(true);
    fantasma.classList.add('es-arrastrada');
    fantasma.style.left = r.left + 'px';
    fantasma.style.top = r.top + 'px';
    fantasma.style.width = r.width + 'px';
    document.body.appendChild(fantasma);
    el.style.visibility = 'hidden';
    arrastre = { id: el.dataset.id, el: el, fantasma: fantasma, dx: ev.clientX - r.left, dy: ev.clientY - r.top, ancho: r.width, alto: r.height };
  });

  document.addEventListener('pointermove', function (ev) {
    if (!arrastre) return;
    arrastre.fantasma.style.left = (ev.clientX - arrastre.dx) + 'px';
    arrastre.fantasma.style.top = (ev.clientY - arrastre.dy) + 'px';
    var sobreTarjeta = dentro(tarjeta.getBoundingClientRect(), ev.clientX, ev.clientY);
    tarjeta.classList.toggle('es-destino', sobreTarjeta);
    document.querySelector('.aj-bandeja').classList.toggle('es-destino', !sobreTarjeta && dentro(document.querySelector('.aj-bandeja').getBoundingClientRect(), ev.clientX, ev.clientY));
  });

  function soltar(ev) {
    if (!arrastre) return;
    var a = arrastre;
    arrastre = null;
    a.fantasma.remove();
    tarjeta.classList.remove('es-destino');
    document.querySelector('.aj-bandeja').classList.remove('es-destino');
    var t = tarjeta.getBoundingClientRect();
    if (ev.type !== 'pointercancel' && dentro(t, ev.clientX, ev.clientY)) {
      // Se acomoda a la rejilla y no se sale de la tarjeta
      var x = Math.round((ev.clientX - a.dx - t.left) / REJILLA) * REJILLA;
      var y = Math.round((ev.clientY - a.dy - t.top) / REJILLA) * REJILLA;
      x = Math.max(0, Math.min(x, Math.floor((t.width - a.ancho) / REJILLA) * REJILLA));
      y = Math.max(0, Math.min(y, Math.floor((t.height - a.alto) / REJILLA) * REJILLA));
      colocadas[a.id] = { x: x, y: y };
    } else if (dentro(document.querySelector('.aj-bandeja').getBoundingClientRect(), ev.clientX, ev.clientY)) {
      delete colocadas[a.id];
    }
    guardar();
    pintar();
    if (panel) volverAlInicio();
  }
  document.addEventListener('pointerup', soltar);
  document.addEventListener('pointercancel', soltar);

  /* ---------- Teclado: flechas mueven 8 px; Supr la devuelve a la bandeja ---------- */
  tarjeta.addEventListener('keydown', function (ev) {
    var el = ev.target.closest('.pieza');
    if (!el) return;
    var id = el.dataset.id, pos = colocadas[id];
    var mov = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (mov) {
      pos.x = Math.max(0, pos.x + mov[0] * REJILLA);
      pos.y = Math.max(0, pos.y + mov[1] * REJILLA);
    } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
      delete colocadas[id];
    } else return;
    ev.preventDefault();
    guardar();
    pintar();
    var nueva = document.querySelector('.pieza[data-id="' + id + '"]');
    if (nueva) nueva.focus();
  });
  // Con teclado, Enter en una pieza de la bandeja la pone arriba a la izquierda de la tarjeta
  bandeja.addEventListener('keydown', function (ev) {
    var el = ev.target.closest('.pieza');
    if (!el || ev.key !== 'Enter') return;
    colocadas[el.dataset.id] = { x: 16, y: 16 };
    guardar();
    pintar();
  });


  /* ---------- Revisión: 7 criterios objetivos, 1 punto cada uno ----------
   * Así nadie califica "a ojo": la app dice qué cumple la tarjeta y qué no. */
  var GRUPOS = {
    'la foto': ['foto-g', 'foto-p'], 'el nombre': ['nombre-xl', 'nombre-m', 'nombre-s'], 'el precio': ['precio-xl', 'precio-m', 'precio-s'],
    'las estrellas y las opiniones': ['estrellas', 'opiniones'], 'el descuento': ['badge', 'oferta'], 'el favorito': ['fav-icono', 'fav-texto'], 'el texto legal': ['legal-s', 'legal-g']
  };
  var FLOTANTES = ['badge', 'fav-icono'];   // pueden ir encima de la foto o al lado del botón

  // Caja visible de cada pieza colocada (sin el relleno de la pieza)
  function cajas() {
    var c = {};
    tarjeta.querySelectorAll('.pieza').forEach(function (el) {
      var cs = getComputedStyle(el);
      var pl = parseFloat(cs.paddingLeft), pt = parseFloat(cs.paddingTop);
      var hijo = el.firstElementChild && !el.classList.contains('foto') ? el.firstElementChild : null;
      var ancho = hijo ? hijo.offsetWidth : el.offsetWidth - pl - parseFloat(cs.paddingRight);
      var alto = hijo ? hijo.offsetHeight : el.offsetHeight - pt - parseFloat(cs.paddingBottom);
      var x = el.offsetLeft + pl, y = el.offsetTop + pt;
      c[el.dataset.id] = { x: x, y: y, d: x + ancho, b: y + alto };
    });
    return c;
  }
  function tiene(c, id) { return !!c[id]; }
  function chocan(a, b) { return a.x < b.d - 1 && b.x < a.d - 1 && a.y < b.b - 1 && b.y < a.b - 1; }
  function adentro(a, b) { return a.x >= b.x && a.d <= b.d && a.y >= b.y && a.b <= b.b; }

  function revisar() {
    var c = cajas();
    var ids = Object.keys(c);
    var r = [];

    // 1. Foto grande arriba
    var arriba = ids.filter(function (id) { return FLOTANTES.indexOf(id) < 0; })
      .sort(function (a, b) { return c[a].y - c[b].y; })[0];
    r.push({ titulo: 'Foto grande arriba', ok: tiene(c, 'foto-g') && !tiene(c, 'foto-p') && arriba === 'foto-g',
      mal: !tiene(c, 'foto-g') ? 'Falta la foto grande: en una tienda, la foto es lo primero que se mira.'
        : tiene(c, 'foto-p') ? 'Hay dos fotos del mismo producto: sobra una.'
        : 'La foto no es lo primero de arriba.' });

    // 2. Orden de lectura: nombre → precio → botón
    var nom = GRUPOS['el nombre'].filter(function (id) { return c[id]; })[0];
    var pre = GRUPOS['el precio'].filter(function (id) { return c[id]; })[0];
    var btn = c['btn-carrito'];
    var orden = nom && pre && btn && c[nom].y < c[pre].y && c[pre].y < btn.y;
    r.push({ titulo: 'Orden: nombre, precio y al final el botón', ok: !!orden,
      mal: !nom ? 'Falta el nombre del producto.' : !pre ? 'Falta el precio.' : !btn ? 'Falta el botón "Agregar al carrito".'
        : 'El orden no es nombre → precio → botón. El ojo baja leyendo y el botón es la última parada.' });

    // 3. Una sola acción principal
    var otros = ['btn-comprar', 'fav-texto'].filter(function (id) { return c[id]; });
    r.push({ titulo: 'Una sola acción principal', ok: !!btn && !otros.length,
      mal: !btn ? 'No hay acción principal: falta "Agregar al carrito".'
        : 'Compiten varios llamados: ' + otros.map(function (id) { return id === 'btn-comprar' ? '"Comprar ahora"' : '"GUARDAR EN FAVORITOS"'; }).join(' y ') + '. Si dos botones gritan, ninguno gana. El favorito va como ícono.' });

    // 4. Lo importante se lee y nada grita
    var gritan = [];
    if (c.oferta) gritan.push('"¡¡OFERTA!!"');
    if (c['legal-g']) gritan.push('el texto legal grande');
    if (c['nombre-s']) gritan.push('el nombre diminuto');
    if (c['precio-s']) gritan.push('el precio diminuto');
    r.push({ titulo: 'Lo importante se lee y nada grita', ok: !gritan.length,
      mal: 'Revisen ' + gritan.join(', ') + '. El tamaño tiene que ir de acuerdo con la importancia.' });

    // 5. Nada repetido
    var repetidos = Object.keys(GRUPOS).filter(function (g) { return GRUPOS[g].filter(function (id) { return c[id]; }).length > 1; });
    r.push({ titulo: 'Cada dato una sola vez', ok: !repetidos.length,
      mal: 'Está repetido: ' + repetidos.join(', ') + '. Decir lo mismo dos veces es ruido.' });

    // 6. Un eje: los bordes izquierdos coinciden (las piezas que van al lado de otra en la misma fila no cuentan)
    var enEje = ids.filter(function (id) {
      if (FLOTANTES.indexOf(id) >= 0) return false;
      return !ids.some(function (o) { return o !== id && FLOTANTES.indexOf(o) < 0 && c[o].d <= c[id].x + 1 && c[o].y < c[id].b && c[id].y < c[o].b; });
    });
    var bordes = enEje.map(function (id) { return c[id].x; });
    var alineado = bordes.length > 1 && Math.max.apply(null, bordes) - Math.min.apply(null, bordes) <= 4;
    r.push({ titulo: 'Todo alineado a un eje', ok: alineado,
      mal: 'Los bordes izquierdos no coinciden. Escojan una línea vertical y pongan todo a partir de ella.' });

    // 7. Sin choques y con aire en los bordes
    var choque = false, borde = false;
    ids.forEach(function (a, i) {
      var A = c[a];
      if (A.x < 16 || A.y < 16 || A.d > 384 || A.b > 624) borde = true;
      ids.slice(i + 1).forEach(function (b) {
        var B = c[b];
        if (!chocan(A, B)) return;
        var encima = (FLOTANTES.indexOf(a) >= 0 && c['foto-g'] && b === 'foto-g' && adentro(A, B)) ||
                     (FLOTANTES.indexOf(b) >= 0 && c['foto-g'] && a === 'foto-g' && adentro(B, A));
        if (!encima) choque = true;
      });
    });
    r.push({ titulo: 'Nada se choca y hay aire en los bordes', ok: ids.length > 0 && !choque && !borde,
      mal: choque ? 'Hay piezas encimadas. Solo el descuento o el corazón pueden ir sobre la foto.' : 'Hay piezas pegadas al borde. Dejen al menos 16 px de aire.' });

    return r;
  }

  var panel = document.getElementById('revision');
  var estatico = panel.innerHTML;   // las preguntas para pensar, sin los criterios
  function volverAlInicio() { panel.innerHTML = estatico; }
  function pintarRevision() {
    var r = revisar();
    var puntos = r.filter(function (x) { return x.ok; }).length;
    panel.innerHTML = '<h2 class="aj-revision__titulo">Resultado</h2><p class="aj-nota"><strong>' + puntos + '</strong> de 7</p><ol class="aj-criterios">' +
      r.map(function (x) {
        return '<li class="' + (x.ok ? 'es-ok' : 'es-mal') + '"><span data-icono="' + (x.ok ? 'circle-check' : 'circle-x') + '"></span>' +
          '<div><strong>' + x.titulo + '</strong>' + (x.ok ? '' : '<p>' + Util.escapar(x.mal) + '</p>') + '</div></li>';
      }).join('') + '</ol>';
    Iconos.pintar(panel);
    // La solución solo aparece después de revisar, para que primero piensen ellos
    document.getElementById('btn-solucion').hidden = false;
  }
  document.getElementById('btn-revisar').addEventListener('click', pintarRevision);

  /* ---------- Una solución de referencia ---------- */
  var SOLUCION = {
    'foto-g': { x: 32, y: 32 }, badge: { x: 40, y: 40 }, 'fav-icono': { x: 296, y: 32 },
    marca: { x: 32, y: 288 }, 'nombre-xl': { x: 32, y: 312 }, opiniones: { x: 32, y: 360 },
    'precio-xl': { x: 32, y: 400 }, antes: { x: 232, y: 416 }, envio: { x: 32, y: 456 },
    'btn-carrito': { x: 32, y: 504 }, 'legal-s': { x: 32, y: 576 }
  };
  function pintarSolucion() {
    var caja = document.getElementById('solucion-tarjeta');
    caja.innerHTML = '';
    Object.keys(SOLUCION).forEach(function (id) {
      var el = crearPieza(porId[id]);
      el.tabIndex = -1;
      el.style.left = SOLUCION[id].x + 'px';
      el.style.top = SOLUCION[id].y + 'px';
      caja.appendChild(el);
    });
    document.getElementById('solucion').showModal();
  }
  document.getElementById('btn-solucion').addEventListener('click', pintarSolucion);
  document.getElementById('cerrar-solucion').addEventListener('click', function () { document.getElementById('solucion').close(); });

  /* ---------- Botones ---------- */
  var btnMostrar = document.getElementById('btn-mostrar');
  btnMostrar.addEventListener('click', function () {
    var mostrando = document.body.classList.toggle('es-mostrando');
    btnMostrar.innerHTML = mostrando ? '<span data-icono="pencil"></span>Seguir editando' : '<span data-icono="eye"></span>Mostrar la tarjeta';
    Iconos.pintar(btnMostrar);
  });
  document.getElementById('btn-reiniciar').addEventListener('click', function () {
    if (!Object.keys(colocadas).length || window.confirm('¿Quitar todas las piezas de la tarjeta?')) {
      colocadas = {};
      guardar();
      pintar();
      volverAlInicio();
    }
  });

  pintar();
})();
