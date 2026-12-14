/* lab.js — Laboratorio de color: roles, 60-30-10 en vivo, contraste WCAG, daltonismo,
 * escala 50–900, armonías y colores tomados de una foto. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var C = Util.Color;
  var CLAVE = 'entrena-el-ojo:laboratorio';

  var ROLES = [
    { id: 'fondo', nombre: 'Fondo', ayuda: 'Neutro claro · 60 %' },
    { id: 'texto', nombre: 'Texto', ayuda: 'Neutro oscuro' },
    { id: 'primario', nombre: 'Primario', ayuda: 'Marca · 30 %' },
    { id: 'acento', nombre: 'Acento', ayuda: 'Lo que se toca · 10 %' },
    { id: 'exito', nombre: 'Éxito', ayuda: 'Estado' },
    { id: 'error', nombre: 'Error', ayuda: 'Estado' },
    { id: 'advertencia', nombre: 'Advertencia', ayuda: 'Estado' },
    { id: 'info', nombre: 'Información', ayuda: 'Estado' }
  ];

  var PRESETS = {
    taller: { nombre: 'Tinta eléctrica (la del taller)', colores: { fondo: '#FFFFFF', texto: '#16132B', primario: '#5B3DF5', acento: '#C6F24E', exito: '#0E7A4E', error: '#C42B2B', advertencia: '#8A5800', info: '#1F5FCC' } },
    niebla: { nombre: 'Bosque de niebla', colores: { fondo: '#F4F7F5', texto: '#13261D', primario: '#1F6E4A', acento: '#FF8A3D', exito: '#1B7A3E', error: '#B3261E', advertencia: '#8A5300', info: '#1D5FA8' } },
    mal: { nombre: 'Ejemplo con problemas', colores: { fondo: '#FFFFFF', texto: '#9E9E9E', primario: '#7FD1FF', acento: '#FFE14D', exito: '#7ED957', error: '#FF6B6B', advertencia: '#FFC94D', info: '#8EC9FF' } }
  };

  var guardado = Util.Almacen.leer(CLAVE, null);
  var colores = Object.assign({}, PRESETS.taller.colores, guardado && guardado.colores);
  var activo = 'primario';

  /* ---------- Utilidades de color ---------- */
  function mezclar(a, b, t) { // t = cuánto de b
    var x = C.hexARgb(a), y = C.hexARgb(b);
    return '#' + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t).toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }
  function aHsl(hex) {
    var rgb = C.hexARgb(hex).map(function (v) { return v / 255; });
    var max = Math.max.apply(null, rgb), min = Math.min.apply(null, rgb), l = (max + min) / 2, h = 0, s = 0, d = max - min;
    if (d) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rgb[0]) h = (rgb[1] - rgb[2]) / d + (rgb[1] < rgb[2] ? 6 : 0);
      else if (max === rgb[1]) h = (rgb[2] - rgb[0]) / d + 2;
      else h = (rgb[0] - rgb[1]) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function deHsl(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var k = function (n) { return (n + h / 30) % 12; };
    var a = s * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return '#' + [f(0), f(8), f(4)].map(function (v) { return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }
  // Texto que mejor se lee sobre un fondo: blanco o el color de texto de la paleta
  function sobre(fondo) {
    return C.contraste(fondo, '#FFFFFF') >= C.contraste(fondo, colores.texto) ? '#FFFFFF' : colores.texto;
  }

  /* ---------- Roles ---------- */
  function pintarRoles() {
    $('roles').innerHTML = ROLES.map(function (r) {
      return '<label class="lab-rol' + (r.id === activo ? ' es-activo' : '') + '" data-rol="' + r.id + '">' +
        '<input type="radio" name="rol" value="' + r.id + '"' + (r.id === activo ? ' checked' : '') + '>' +
        '<input type="color" value="' + colores[r.id] + '" aria-label="Color ' + r.nombre + '">' +
        '<span class="lab-rol__nombre">' + r.nombre + '<small>' + r.ayuda + '</small></span>' +
        '<input class="lab-rol__hex" value="' + colores[r.id] + '" maxlength="7" spellcheck="false" aria-label="Hexadecimal ' + r.nombre + '">' +
      '</label>';
    }).join('');
  }

  function fijarActivo(id) {
    activo = id;
    document.querySelectorAll('.lab-rol').forEach(function (el) { el.classList.toggle('es-activo', el.dataset.rol === id); });
  }

  function fijarColor(rol, hex, desdeHex) {
    colores[rol] = hex;
    var fila = document.querySelector('.lab-rol[data-rol="' + rol + '"]');
    if (fila) {
      fila.querySelector('input[type="color"]').value = hex;
      if (!desdeHex) fila.querySelector('.lab-rol__hex').value = hex;
    }
    Util.Almacen.guardar(CLAVE, { colores: colores });
    pintar();
  }

  $('roles').addEventListener('input', function (ev) {
    var fila = ev.target.closest('.lab-rol');
    if (!fila) return;
    var rol = fila.dataset.rol;
    if (ev.target.type === 'color') { fijarActivo(rol); fijarColor(rol, ev.target.value.toUpperCase()); }
    if (ev.target.classList.contains('lab-rol__hex')) {
      var hex = C.normalizarHex(ev.target.value);
      ev.target.setAttribute('aria-invalid', String(!hex));
      if (hex) fijarColor(rol, hex, true);
    }
  });
  $('roles').addEventListener('click', function (ev) {
    var fila = ev.target.closest('.lab-rol');
    if (fila) fijarActivo(fila.dataset.rol);
  });

  /* ---------- Vista previa y 60-30-10 ---------- */
  function pintarVista() {
    var invertir = $('chk-invertir').checked;
    var fondo = invertir ? colores.acento : colores.fondo;
    var acento = invertir ? colores.fondo : colores.acento;
    var tel = $('tel').style;
    tel.setProperty('--p-fondo', fondo);
    tel.setProperty('--p-texto', sobre(fondo) === '#FFFFFF' && invertir ? '#FFFFFF' : colores.texto);
    tel.setProperty('--p-primario', colores.primario);
    tel.setProperty('--p-sobre-primario', sobre(colores.primario));
    tel.setProperty('--p-acento', acento);
    tel.setProperty('--p-sobre-acento', sobre(acento));
    tel.setProperty('--p-exito', colores.exito);
    tel.setProperty('--p-error', colores.error);
    tel.setProperty('--p-advertencia', colores.advertencia);
    tel.setProperty('--p-info', colores.info);

    var partes = invertir
      ? [['prop-60', colores.acento, '60 %', 'acento'], ['prop-30', colores.primario, '30 %', 'secundario'], ['prop-10', colores.fondo, '10 %', 'fondo']]
      : [['prop-60', colores.fondo, '60 %', 'dominante'], ['prop-30', colores.primario, '30 %', 'secundario'], ['prop-10', colores.acento, '10 %', 'acento']];
    var anchos = [60, 30, 10];
    partes.forEach(function (p, i) {
      var el = $(p[0]);
      el.style.flex = '0 0 ' + anchos[i] + '%';
      el.style.background = p[1];
      el.style.color = sobre(p[1]);
      el.innerHTML = p[2] + (i < 2 ? '<small>' + p[3] + '</small>' : '');
    });
  }

  document.querySelector('.lab-sim').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-sim]');
    if (!b) return;
    document.querySelectorAll('.lab-sim__op').forEach(function (x) { x.classList.toggle('es-activa', x === b); });
    $('vista').style.filter = b.dataset.sim ? 'url(#' + b.dataset.sim + ')' : '';
    pintarPregunta(b.dataset.sim);
  });

  // Qué revisar en cada vista (para que la simulación tenga un propósito)
  var PREGUNTAS_SIM = {
    '': 'Prueba las otras dos vistas: así revisas tu paleta como la ven otras personas.',
    deuteranopia: 'Así ve los colores 1 de cada 12 hombres: el rojo y el verde se le parecen. Revisa: ¿encuentras el botón de pagar? ¿Distingues "Cupón aplicado" de "Revisa la dirección"? Si sí, es gracias al ícono y al texto, no al color.',
    grises: 'Sin ningún color. Revisa: ¿"Pagar" sigue siendo lo que más destaca? Si sí, tu jerarquía no depende del color. Es como entrecerrar los ojos.'
  };
  function pintarPregunta(sim) { $('sim-pregunta').textContent = PREGUNTAS_SIM[sim || '']; }
  pintarPregunta('');
  $('chk-invertir').addEventListener('change', pintarVista);

  /* ---------- Dónde se ve cada pareja ---------- */
  var senalada = null;
  var DONDE = {
    tf: 'Texto sobre fondo: los nombres y precios de los productos y los chips "Panadería" y "Café".',
    tp: 'Texto sobre primario: el título "Mercadito", el chip "Frutas" y los íconos de abajo. El título es grande y en negrita: con 3 le basta. El chip "Frutas" es letra pequeña: necesita 4.5. Si dice "Solo títulos", el que falla es el chip.',
    ta: 'Texto sobre acento: el botón "Pagar" y la etiqueta "−20 %".',
    pf: 'Primario sobre fondo: el enlace "Ver todas las frutas". Es texto pequeño: necesita 4.5.',
    af: 'Acento sobre fondo: el corazón de favoritos. Es un ícono, no texto: le basta con 3.',
    ex: 'Éxito sobre fondo: el mensaje "Cupón aplicado".',
    er: 'Error sobre fondo: el mensaje "Revisa la dirección de entrega".',
    ad: 'Advertencia sobre fondo: el mensaje "Quedan solo 2 panes de bono".',
    in: 'Información sobre fondo: el mensaje "Llega mañana entre 8 y 12 a. m.".'
  };
  function senalar(clave) {
    senalada = senalada === clave ? null : clave;
    document.querySelectorAll('#tel [data-p]').forEach(function (el) {
      el.classList.toggle('es-senalado', !!senalada && el.getAttribute('data-p') === senalada);
    });
    document.querySelectorAll('#contraste tr').forEach(function (tr) {
      tr.classList.toggle('es-senalada', tr.getAttribute('data-p') === senalada);
    });
    $('donde').innerHTML = senalada ? Iconos.svg('scan-eye') + '<span>' + DONDE[senalada] + '</span>' : 'Toca una fila para ver en el celular dónde aparece esa pareja.';
  }
  $('contraste').addEventListener('click', function (ev) {
    var tr = ev.target.closest('tr[data-p]');
    if (tr) senalar(tr.getAttribute('data-p'));
  });
  $('contraste').addEventListener('keydown', function (ev) {
    var tr = ev.target.closest('tr[data-p]');
    if (tr && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); senalar(tr.getAttribute('data-p')); }
  });

  /* ---------- Contraste ---------- */
  function nota(r, minimo, etiqueta) {
    var ok = r >= minimo;
    return '<span class="lab-nota lab-nota--' + (ok ? 'si' : 'no') + '">' + Iconos.svg(ok ? 'check' : 'x') + etiqueta + '</span>';
  }

  function pintarContraste() {
    // [nombre, color de adelante, color de atrás, ¿es borde o ícono?, clave en el celular]
    var parejas = [
      ['Texto sobre fondo', colores.texto, colores.fondo, false, 'tf'],
      ['Texto sobre primario', sobre(colores.primario), colores.primario, false, 'tp'],
      ['Texto sobre acento', sobre(colores.acento), colores.acento, false, 'ta'],
      ['Primario sobre fondo (enlaces)', colores.primario, colores.fondo, false, 'pf'],
      ['Acento sobre fondo (íconos)', colores.acento, colores.fondo, true, 'af'],
      ['Éxito sobre fondo', colores.exito, colores.fondo, false, 'ex'],
      ['Error sobre fondo', colores.error, colores.fondo, false, 'er'],
      ['Advertencia sobre fondo', colores.advertencia, colores.fondo, false, 'ad'],
      ['Información sobre fondo', colores.info, colores.fondo, false, 'in']
    ];
    $('contraste').innerHTML = parejas.map(function (p) {
      var r = C.contraste(p[1], p[2]);
      // Texto: mínimo 4.5 (WCAG AA). Bordes e íconos: mínimo 3. Entre 3 y 4.5 el texto solo sirve en títulos grandes.
      var aa = p[3] ? nota(r, 3, r >= 3 ? 'Sí' : 'No') : (r >= 4.5 ? nota(r, 4.5, 'Sí') : (r >= 3 ? '<span class="lab-nota lab-nota--medio">' + Iconos.svg('triangle-alert') + 'Solo títulos</span>' : nota(r, 4.5, 'No')));
      return '<tr tabindex="0" data-p="' + p[4] + '"' + (p[4] === senalada ? ' class="es-senalada"' : '') + '><td><span class="lab-muestra" style="background:' + p[2] + ';color:' + p[1] + '">Aa</span>' + p[0] + '</td>' +
        '<td class="lab-relacion">' + r.toFixed(1) + '</td><td>' + aa + '</td></tr>';
    }).join('');
    // Resumen para la calificación: cuántas parejas pasan AA (texto 4.5:1, componentes 3:1)
    var pasan = parejas.filter(function (p) { return C.contraste(p[1], p[2]) >= (p[3] ? 3 : 4.5); }).length;
    $('contraste-resumen').innerHTML = '<strong>' + pasan + ' de ' + parejas.length + '</strong> parejas se leen' +
      (pasan === parejas.length ? ' · ¡todo se lee!' : ' · arreglen las que dicen "No" o "Solo títulos": oscurezcan o aclaren uno de los dos colores');
    $('contraste-resumen').className = 'lab-resumen' + (pasan === parejas.length ? ' es-ok' : '');
  }

  /* ---------- Escala 50–900 y armonías ---------- */
  function pintarEscala() {
    var p = colores.primario;
    var pasos = [['50', '#FFFFFF', 0.92], ['100', '#FFFFFF', 0.84], ['200', '#FFFFFF', 0.68], ['300', '#FFFFFF', 0.48], ['400', '#FFFFFF', 0.24],
      ['500', null, 0], ['600', '#000000', 0.16], ['700', '#000000', 0.32], ['800', '#000000', 0.48], ['900', '#000000', 0.64]];
    $('escala').innerHTML = pasos.map(function (x) {
      var c = x[1] ? mezclar(p, x[1], x[2]) : p;
      return '<span style="background:' + c + ';color:' + sobre(c) + '" title="' + x[0] + ': ' + c + '">' + x[0] + '</span>';
    }).join('');
  }

  function pintarArmonias() {
    var hsl = aHsl(colores.primario), h = hsl[0], s = hsl[1], l = hsl[2];
    var grupos = [
      ['Monocromática', [deHsl(h, s, Math.min(0.92, l + 0.3)), deHsl(h, s, Math.min(0.85, l + 0.15)), deHsl(h, s, Math.max(0.1, l - 0.15))]],
      ['Análoga', [deHsl(h - 30, s, l), deHsl(h + 30, s, l)]],
      ['Complementaria', [deHsl(h + 180, s, l), deHsl(h + 180, s, Math.min(0.85, l + 0.25))]],
      ['Triádica', [deHsl(h + 120, s, l), deHsl(h + 240, s, l)]]
    ];
    $('armonias').innerHTML = grupos.map(function (g) {
      return '<div class="lab-armonia"><span>' + g[0] + '</span><span class="lab-armonia__colores">' +
        g[1].map(function (c) { return '<button data-color="' + c + '" style="background:' + c + '" aria-label="Usar ' + c + ' como acento" title="' + c + '"></button>'; }).join('') +
        '</span></div>';
    }).join('');
  }
  $('armonias').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-color]');
    if (b) { fijarColor('acento', b.dataset.color); Util.aviso('Acento: ' + b.dataset.color, 'palette'); }
  });

  /* ---------- Foto: clic para tomar un color en el rol activo ---------- */
  $('archivo-foto').addEventListener('change', function () {
    var archivo = this.files[0];
    if (!archivo) return;
    var img = new Image();
    img.onload = function () {
      var lienzo = $('foto');
      var ancho = 720, alto = Math.round(img.height * ancho / img.width);
      lienzo.width = ancho; lienzo.height = alto;
      lienzo.getContext('2d').drawImage(img, 0, 0, ancho, alto);
      lienzo.hidden = false;
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(archivo);
  });
  $('foto').addEventListener('click', function (ev) {
    var r = this.getBoundingClientRect();
    var x = Math.floor((ev.clientX - r.left) * this.width / r.width);
    var y = Math.floor((ev.clientY - r.top) * this.height / r.height);
    var d = this.getContext('2d').getImageData(x, y, 1, 1).data;
    var hex = '#' + [d[0], d[1], d[2]].map(function (v) { return v.toString(16).padStart(2, '0'); }).join('').toUpperCase();
    fijarColor(activo, hex);
    Util.aviso(ROLES.filter(function (x) { return x.id === activo; })[0].nombre + ': ' + hex, 'pipette');
  });

  /* ---------- Paletas guardadas y equipos ---------- */
  function pintarSelectores() {
    var equipos = Marcador.obtener().equipos;
    var opciones = '<option value="">Cargar paleta…</option><option value="codigo">Pegar código de un equipo…</option>' +
      Object.keys(PRESETS).map(function (k) { return '<option value="p:' + k + '">' + PRESETS[k].nombre + '</option>'; }).join('') +
      equipos.filter(function (e) { return e.labColores; }).map(function (e) { return '<option value="e:' + Util.escapar(e.id) + '">' + Util.escapar(e.nombre) + '</option>'; }).join('');
    $('sel-paleta').innerHTML = opciones;
    $('sel-equipo').innerHTML = equipos.map(function (e) { return '<option value="' + Util.escapar(e.id) + '">' + Util.escapar(e.nombre) + '</option>'; }).join('');
  }

  $('sel-paleta').addEventListener('change', function () {
    var v = this.value;
    if (!v) return;
    if (v === 'codigo') {
      var pegado = window.prompt('Pega el código del equipo (empieza por OJO-)');
      this.value = '';
      if (pegado === null) return;
      var leidos = leerCodigo(pegado);
      if (!leidos) { Util.aviso('Ese código no está completo.', 'triangle-alert'); return; }
      colores = Object.assign({}, colores, leidos);
      Util.Almacen.guardar(CLAVE, { colores: colores });
      pintarRoles();
      pintar();
      Util.aviso('Paleta cargada. Ahora guárdala en el equipo.', 'circle-check');
      return;
    }
    var nuevos = v.indexOf('p:') === 0 ? PRESETS[v.slice(2)].colores
      : Marcador.obtener().equipos.filter(function (e) { return e.id === v.slice(2); })[0].labColores;
    colores = Object.assign({}, colores, nuevos);
    Util.Almacen.guardar(CLAVE, { colores: colores });
    pintarRoles();
    pintar();
    this.value = '';
  });

  $('btn-guardar').addEventListener('click', function () {
    var id = $('sel-equipo').value;
    var equipo = Marcador.obtener().equipos.filter(function (e) { return e.id === id; })[0];
    if (!equipo) return;
    Marcador.actualizarEquipo(id, {
      color: colores.primario,
      paleta: [colores.primario, colores.acento, colores.fondo, colores.texto],
      labColores: Object.assign({}, colores)
    });
    pintarSelectores();
    Util.aviso('Paleta guardada en ' + equipo.nombre, 'circle-check');
  });

  /* ---------- Código de paleta ----------
   * En los computadores de los equipos (la versión publicada) el marcador no es el de la
   * facilitadora: cada navegador guarda lo suyo. El equipo copia un código corto, lo manda
   * por chat y la facilitadora lo pega en su laboratorio con "Pegar código de un equipo". */
  function codigoPaleta() {
    return 'OJO-' + ROLES.map(function (r) { return colores[r.id].slice(1).toUpperCase(); }).join('-');
  }
  function leerCodigo(texto) {
    var hex = (texto || '').toUpperCase().match(/[0-9A-F]{6}/g);
    if (!hex || hex.length < ROLES.length) return null;
    var nuevos = {};
    ROLES.forEach(function (r, i) { nuevos[r.id] = '#' + hex[i]; });
    return nuevos;
  }
  function copiar(texto) {
    function viejo() {
      var t = document.createElement('textarea');
      t.value = texto;
      t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      t.remove();
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }, viejo);
    }
    return Promise.resolve(viejo());
  }
  $('btn-codigo').addEventListener('click', function () {
    var codigo = codigoPaleta();
    copiar(codigo).then(function (ok) {
      Util.aviso(ok ? 'Código copiado. Mándaselo a la facilitadora por el chat.' : 'Copia este código a mano: ' + codigo, ok ? 'circle-check' : 'triangle-alert');
    });
  });

  /* ---------- Todo ---------- */
  function pintar() { pintarVista(); pintarContraste(); pintarEscala(); pintarArmonias(); }

  pintarRoles();
  pintarSelectores();
  pintar();
})();
