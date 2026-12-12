/* rueda.js — Dibuja el círculo cromático de la pantalla (luz, RGB) en SVG.
 * Lo usan las diapositivas de color del día 1 y la herramienta "Círculo cromático".
 * 12 tonos separados 30 grados: 3 primarios de la luz, 3 secundarios y 6 terciarios. */
(function () {
  'use strict';

  var TONOS = [
    { h: 0,   nombre: 'Rojo',          tipo: 'primario' },
    { h: 30,  nombre: 'Naranja',       tipo: 'terciario' },
    { h: 60,  nombre: 'Amarillo',      tipo: 'secundario' },
    { h: 90,  nombre: 'Verde lima',    tipo: 'terciario' },
    { h: 120, nombre: 'Verde',         tipo: 'primario' },
    { h: 150, nombre: 'Verde menta',   tipo: 'terciario' },
    { h: 180, nombre: 'Cian',          tipo: 'secundario' },
    { h: 210, nombre: 'Azul celeste',  tipo: 'terciario' },
    { h: 240, nombre: 'Azul',          tipo: 'primario' },
    { h: 270, nombre: 'Violeta',       tipo: 'terciario' },
    { h: 300, nombre: 'Magenta',       tipo: 'secundario' },
    { h: 330, nombre: 'Rosa',          tipo: 'terciario' }
  ];

  // HSL → hex, para mostrar el código que pueden copiar
  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; };
    var a = s * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return '#' + [f(0), f(8), f(4)].map(function (x) {
      return ('0' + Math.round(x * 255).toString(16)).slice(-2);
    }).join('').toUpperCase();
  }
  function colorTono(i) { return hsl(TONOS[i].h, 85, TONOS[i].h === 60 ? 50 : 52); }

  function punto(cx, cy, r, grados) {
    var rad = (grados - 90) * Math.PI / 180;   // 0 grados arriba
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }
  function sector(cx, cy, r1, r2, a1, a2) {
    var p1 = punto(cx, cy, r2, a1), p2 = punto(cx, cy, r2, a2), p3 = punto(cx, cy, r1, a2), p4 = punto(cx, cy, r1, a1);
    return 'M' + p1 + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + p2 + ' L' + p3 + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + p4 + 'Z';
  }

  /* opciones: tamano (px), marcados (índices que se resaltan), apagar (true: los no marcados
   * se ven tenues), lineas (true: une los marcados por el centro), botones (true: sectores enfocables) */
  function svg(op) {
    op = op || {};
    var t = op.tamano || 400, c = 200, r2 = 190, r1 = 92;
    var marcados = op.marcados || [];
    var partes = ['<svg class="rueda" viewBox="0 0 400 400" width="' + t + '" height="' + t + '" role="img" aria-label="Círculo cromático de 12 colores">'];
    TONOS.forEach(function (tono, i) {
      var a = i * 30 - 15;
      var marcado = marcados.indexOf(i) > -1;
      var tenue = op.apagar && marcados.length && !marcado;
      partes.push('<path class="rueda__sector' + (marcado ? ' es-marcado' : '') + '" data-i="' + i + '" d="' +
        sector(c, c, r1, marcado ? r2 + 0 : r2 - 6, a + 1, a + 29) + '" fill="' + colorTono(i) + '"' +
        (tenue ? ' opacity="0.3"' : '') +
        (op.botones ? ' tabindex="0" role="button" aria-label="' + tono.nombre + '"' : '') + '><title>' + tono.nombre + '</title></path>');
    });
    if (op.lineas && marcados.length > 1) {
      var pts = marcados.map(function (i) { return punto(c, c, r1 - 8, i * 30); });
      partes.push('<polygon class="rueda__lineas" points="' + pts.map(String).join(' ') + '" fill="none" stroke="#16132B" stroke-width="5" stroke-linejoin="round" />');
      pts.forEach(function (p) { partes.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#16132B" />'); });
    }
    if (op.centro) partes.push('<text x="200" y="212" text-anchor="middle" class="rueda__centro">' + op.centro + '</text>');
    partes.push('</svg>');
    return partes.join('');
  }

  window.Rueda = { TONOS: TONOS, hsl: hsl, colorTono: colorTono, svg: svg };
})();
