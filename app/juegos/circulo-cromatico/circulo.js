/* circulo.js — Herramienta "Círculo cromático": se escoge un color base y una armonía,
 * y sale una paleta de 5 colores con su código, más una mini app pintada con ella.
 * No guarda nada: cada vez que se abre empieza en el violeta del taller. */
(function () {
  'use strict';

  var H = Rueda.hsl;
  var base = 9;              // violeta
  var armonia = 'complementaria';

  /* Cada armonía dice qué tonos marca en el círculo y arma la paleta en roles de interfaz:
   * oscuro (texto), claro (fondo, el 60), primario (el 30), acento (el 10) y un apoyo. */
  var ARMONIAS = {
    monocromatica: {
      nombre: 'Monocromática',
      explica: 'Un solo tono en varias luces. Nunca falla y se ve elegante, pero el botón puede perderse: denle el tono más fuerte.',
      marcados: function (i) { return [i]; },
      paleta: function (h) { return { oscuro: H(h, 40, 14), claro: H(h, 60, 96), primario: H(h, 70, 42), acento: H(h, 90, 30), apoyo: H(h, 55, 78) }; }
    },
    analoga: {
      nombre: 'Análoga',
      explica: 'Vecinos en el círculo, como en un bosque en otoño. Tranquila y armónica. El acento sale del vecino más contrastado.',
      marcados: function (i) { return [(i + 11) % 12, i, (i + 1) % 12]; },
      paleta: function (h) { return { oscuro: H(h, 35, 14), claro: H(h, 50, 96), primario: H(h, 70, 42), acento: H(h + 30, 85, 45), apoyo: H(h - 30, 70, 70) }; }
    },
    complementaria: {
      nombre: 'Complementaria',
      explica: 'El opuesto exacto en el círculo, como la guacamaya azul y naranja. Máximo contraste: perfecta para que el botón salte. Úsenla poco.',
      marcados: function (i) { return [i, (i + 6) % 12]; },
      paleta: function (h) { return { oscuro: H(h, 35, 14), claro: H(h, 40, 96), primario: H(h, 70, 42), acento: H(h + 180, 90, 50), apoyo: H(h, 50, 80) }; }
    },
    triadica: {
      nombre: 'Triádica',
      explica: 'Tres colores a la misma distancia, un triángulo. Alegre y llena de energía, buena para niños y juegos. Uno manda y los otros dos acompañan.',
      marcados: function (i) { return [i, (i + 4) % 12, (i + 8) % 12]; },
      paleta: function (h) { return { oscuro: H(h, 35, 14), claro: H(h, 40, 96), primario: H(h, 70, 42), acento: H(h + 120, 85, 48), apoyo: H(h + 240, 75, 62) }; }
    }
  };
  var ROLES = [
    { id: 'claro', nombre: 'Fondo (60)' },
    { id: 'primario', nombre: 'Primario (30)' },
    { id: 'acento', nombre: 'Acento (10)' },
    { id: 'apoyo', nombre: 'Apoyo' },
    { id: 'oscuro', nombre: 'Texto' }
  ];

  var cajaRueda = document.getElementById('rueda');
  var cajaArmonias = document.getElementById('armonias');

  // Botones de armonía
  Object.keys(ARMONIAS).forEach(function (id) {
    var b = document.createElement('button');
    b.className = 'cc-armonia';
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.id = id;
    b.textContent = ARMONIAS[id].nombre;
    b.addEventListener('click', function () { armonia = id; pintar(); });
    cajaArmonias.appendChild(b);
  });

  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    var t = document.createElement('textarea');
    t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) { /* sin portapapeles */ }
    t.remove();
    return Promise.resolve();
  }

  function pintar() {
    var a = ARMONIAS[armonia];
    var h = Rueda.TONOS[base].h;
    var p = a.paleta(h);

    cajaRueda.innerHTML = Rueda.svg({ tamano: 440, marcados: a.marcados(base), apagar: true, lineas: true, botones: true });
    document.getElementById('nombre-base').textContent = Rueda.TONOS[base].nombre;

    cajaArmonias.querySelectorAll('.cc-armonia').forEach(function (b) {
      var activo = b.dataset.id === armonia;
      b.classList.toggle('es-activo', activo);
      b.setAttribute('aria-checked', activo ? 'true' : 'false');
    });
    document.getElementById('explica').textContent = a.explica;

    var lista = document.getElementById('paleta');
    lista.innerHTML = '';
    ROLES.forEach(function (r) {
      var hex = p[r.id];
      var li = document.createElement('li');
      li.innerHTML = '<span class="cc-muestra" style="background:' + hex + '"></span>' +
        '<span class="cc-rol">' + r.nombre + '</span>' +
        '<button class="cc-copiar" type="button" aria-label="Copiar ' + hex + '"><code>' + hex + '</code><span data-icono="copy"></span></button>';
      li.querySelector('button').addEventListener('click', function () {
        copiar(hex).then(function () { Util.aviso('Copiado ' + hex, 'check'); });
      });
      lista.appendChild(li);
    });
    Iconos.pintar(lista);

    // La mini app con la regla 60-30-10
    var app = document.getElementById('app');
    app.style.setProperty('--f', p.claro);
    app.style.setProperty('--p', p.primario);
    app.style.setProperty('--a', p.acento);
    app.style.setProperty('--t', p.oscuro);
    app.style.setProperty('--s', p.apoyo);
    app.style.setProperty('--sobre-p', Util.Color.textoSobre(p.primario));
    app.style.setProperty('--sobre-a', Util.Color.textoSobre(p.acento));
    app.style.setProperty('--sobre-s', Util.Color.textoSobre(p.apoyo));

    // Contraste del botón: la armonía no garantiza que se lea
    var c = Util.Color.contraste(p.acento, Util.Color.textoSobre(p.acento));
    var ct = Util.Color.contraste(p.oscuro, p.claro);
    document.getElementById('contraste').innerHTML =
      'Texto sobre fondo: <strong>' + ct.toFixed(1) + ' : 1</strong> ' + (ct >= 4.5 ? '(pasa AA)' : '(no pasa AA)') +
      ' · Texto del botón: <strong>' + c.toFixed(1) + ' : 1</strong> ' + (c >= 4.5 ? '(pasa AA)' : '(no pasa: oscurezcan el acento)') +
      '. Que combine no quiere decir que se lea: siempre midan.';
  }

  // Clic o Enter en un sector del círculo
  function escoger(ev) {
    var s = ev.target.closest('.rueda__sector');
    if (!s) return;
    if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    base = Number(s.dataset.i);
    pintar();
    var nuevo = cajaRueda.querySelector('.rueda__sector[data-i="' + base + '"]');
    if (nuevo) nuevo.focus();
  }
  cajaRueda.addEventListener('click', escoger);
  cajaRueda.addEventListener('keydown', escoger);

  pintar();
})();
