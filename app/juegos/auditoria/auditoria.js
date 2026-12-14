/* auditoria.js — Hoja de auditoría cruzada (día 2).
 * Un estudio revisa la pantalla de otro con las reglas del taller, escoge los 3 hallazgos
 * más graves y copia un informe para pegar en el chat del curso.
 * No guarda nada entre visitas (igual que Arma la jerarquía): siempre abre en blanco. */
(function () {
  'use strict';

  // La rotación: cada estudio audita al siguiente; el último audita al primero
  var ESTUDIOS = ['Orquídea', 'Buganvilia', 'Guadua', 'Heliconia', 'Cafeto'];

  // Las reglas son las de la checklist del ojo entrenado, con el nombre corto que se usa en el informe
  var REGLAS = [
    { grupo: 'Jerarquía', items: [
      { id: 'j1', corta: 'Una sola acción principal', texto: 'Hay una sola acción principal y es lo más visible.' },
      { id: 'j2', corta: 'Prueba de entrecerrar los ojos', texto: 'Con los ojos entrecerrados se ve qué va primero.' }
    ] },
    { grupo: 'Espacio y alineación', items: [
      { id: 'e1', corta: 'Sistema de 8', texto: 'Los espacios son parejos (8, 16, 24, 32…), no al ojo.' },
      { id: 'e2', corta: 'Proximidad', texto: 'Lo relacionado está junto y lo distinto, separado.' },
      { id: 'e3', corta: 'Alineación a un eje', texto: 'Todo está alineado; nada flota suelto.' }
    ] },
    { grupo: 'Tipografía', items: [
      { id: 't1', corta: 'Máximo dos familias', texto: 'Usa una o dos fuentes, no más.' },
      { id: 't2', corta: 'Texto legible', texto: 'El texto mide 16 px o más, sin MAYÚSCULAS largas ni justificado.' },
      { id: 't3', corta: 'Escala tipográfica', texto: 'Se notan pocos tamaños, bien distintos (título, subtítulo, texto).' }
    ] },
    { grupo: 'Color', items: [
      { id: 'c1', corta: '60-30-10 y roles', texto: 'Cada color tiene un trabajo y el acento es escaso.' },
      { id: 'c2', corta: 'Contraste 4.5 : 1', texto: 'Todo el texto se lee bien sobre su fondo.' },
      { id: 'c3', corta: 'No solo con color', texto: 'Ningún mensaje depende solo del color (errores, estados).' }
    ] },
    { grupo: 'Uso (UX)', items: [
      { id: 'u1', corta: 'Ley de Fitts', texto: 'Los botones son grandes (44 px o más) y fáciles de alcanzar.' },
      { id: 'u2', corta: 'Ley de Hick', texto: 'No hay demasiadas opciones a la vez.' },
      { id: 'u3', corta: 'Ley de Jakob', texto: 'Se parece a lo que la gente ya conoce de otras apps.' },
      { id: 'u4', corta: 'Formularios claros', texto: 'Los campos tienen etiqueta visible y los botones dicen lo que hacen.' },
      { id: 'u5', corta: 'Las 5 caras', texto: 'Se pensó qué pasa vacía, cargando o con error.' }
    ] }
  ];
  var TODAS = [];
  REGLAS.forEach(function (g) { g.items.forEach(function (r) { r.grupo = g.grupo; TODAS.push(r); }); });

  var fallas = {};                     // id → true
  var hallazgos = [{}, {}, {}];        // { regla, donde, arreglo }

  /* ---------- Paso 1 ---------- */
  var selAuditor = document.getElementById('auditor');
  ESTUDIOS.forEach(function (e, i) {
    var o = document.createElement('option');
    o.value = i; o.textContent = 'Estudio ' + e;
    selAuditor.appendChild(o);
  });
  function pintarQuien() {
    var i = Number(selAuditor.value);
    document.getElementById('auditado').textContent = 'Estudio ' + ESTUDIOS[(i + 1) % ESTUDIOS.length];
    pintarInforme();
  }
  selAuditor.addEventListener('change', pintarQuien);

  // Si el estudio auditado no tiene pantalla de su proyecto, usa una de reserva
  var selPantalla = document.getElementById('pantalla');
  function pintarPantalla() {
    var r = selPantalla.value;
    document.getElementById('ayuda-pantalla').innerHTML = r
      ? 'Ábranla aquí: <a href="reserva.html#' + r + '" target="_blank" rel="noopener">reserva ' + r + '</a>. Mírenla 5 segundos, como en el test del lunes, y luego con calma.'
      : 'Abran la captura que ese estudio subió al chat del curso. Mírenla 5 segundos, como en el test del lunes, y luego con calma. ¿El estudio no tiene pantalla? Usa una <a href="reserva.html" target="_blank" rel="noopener">pantalla de reserva</a>: escójanla arriba.';
    pintarInforme();
  }
  selPantalla.addEventListener('change', pintarPantalla);

  /* ---------- Paso 2 ---------- */
  var cajaReglas = document.getElementById('reglas');
  REGLAS.forEach(function (g) {
    var bloque = document.createElement('fieldset');
    bloque.className = 'au-grupo';
    bloque.innerHTML = '<legend>' + g.grupo + '</legend>';
    g.items.forEach(function (r) {
      var l = document.createElement('label');
      l.className = 'au-regla';
      l.innerHTML = '<input type="checkbox" value="' + r.id + '"><span><b>' + r.corta + '</b>' + r.texto + '</span><em>Falla</em>';
      bloque.appendChild(l);
    });
    cajaReglas.appendChild(bloque);
  });
  cajaReglas.addEventListener('change', function (ev) {
    if (ev.target.type !== 'checkbox') return;
    if (ev.target.checked) fallas[ev.target.value] = true; else delete fallas[ev.target.value];
    ev.target.closest('.au-regla').classList.toggle('es-falla', ev.target.checked);
    pintarOpciones();
    pintarInforme();
  });

  /* ---------- Paso 3 ---------- */
  var listaHallazgos = document.getElementById('hallazgos');
  hallazgos.forEach(function (h, i) {
    var li = document.createElement('li');
    li.className = 'au-hallazgo';
    li.innerHTML =
      '<label class="au-campo">Regla que rompe<select data-campo="regla" data-i="' + i + '"></select></label>' +
      '<label class="au-campo">¿Dónde se ve?<input type="text" data-campo="donde" data-i="' + i + '" placeholder="Ej.: los tres botones de abajo"></label>' +
      '<label class="au-campo">¿Cómo se arregla?<input type="text" data-campo="arreglo" data-i="' + i + '" placeholder="Ej.: dejar solo &quot;Pagar&quot; en violeta y los otros como enlaces"></label>';
    listaHallazgos.appendChild(li);
  });
  function pintarOpciones() {
    var marcadas = TODAS.filter(function (r) { return fallas[r.id]; });
    listaHallazgos.querySelectorAll('select').forEach(function (sel) {
      var actual = sel.value;
      sel.innerHTML = '<option value="">' + (marcadas.length ? 'Escojan una de las que fallan…' : 'Primero marquen lo que falla en el paso 2') + '</option>' +
        marcadas.map(function (r) { return '<option value="' + r.id + '">' + r.grupo + ' · ' + r.corta + '</option>'; }).join('');
      sel.value = fallas[actual] ? actual : '';
      hallazgos[Number(sel.dataset.i)].regla = sel.value;
    });
  }
  listaHallazgos.addEventListener('input', function (ev) {
    var c = ev.target.dataset.campo;
    if (!c) return;
    hallazgos[Number(ev.target.dataset.i)][c] = ev.target.value.trim();
    pintarInforme();
  });

  /* ---------- Paso 4 ---------- */
  function regla(id) { return TODAS.filter(function (r) { return r.id === id; })[0]; }
  function textoInforme() {
    var i = Number(selAuditor.value);
    var lineas = [
      'INFORME DE AUDITORÍA · Entrena el ojo',
      'Audita: Estudio ' + ESTUDIOS[i] + '  →  Pantalla del Estudio ' + ESTUDIOS[(i + 1) % ESTUDIOS.length] +
        (selPantalla.value ? ' (reserva ' + selPantalla.options[selPantalla.selectedIndex].text.split('· ')[1] + ')' : ''),
      '',
      'Reglas que fallan: ' + (Object.keys(fallas).length ? TODAS.filter(function (r) { return fallas[r.id]; }).map(function (r) { return r.corta; }).join(', ') : '(ninguna marcada)'),
      '',
      'Los 3 hallazgos más graves:'
    ];
    hallazgos.forEach(function (h, n) {
      var r = h.regla ? regla(h.regla) : null;
      lineas.push((n + 1) + '. ' + (r ? r.grupo + ' · ' + r.corta : '(falta escoger la regla)'));
      lineas.push('   Dónde: ' + (h.donde || '…'));
      lineas.push('   Cómo arreglarlo: ' + (h.arreglo || '…'));
    });
    return lineas.join('\n');
  }
  function completos() {
    return hallazgos.filter(function (h) { return h.regla && h.donde && h.arreglo; }).length;
  }
  function pintarInforme() {
    document.getElementById('informe').textContent = textoInforme();
    var b = document.getElementById('btn-copiar');
    var n = completos();
    b.lastChild.textContent = n === 3 ? 'Copiar informe' : 'Copiar informe (' + n + ' de 3 hallazgos completos)';
  }

  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    var t = document.createElement('textarea');
    t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) { /* sin portapapeles */ }
    t.remove();
    return Promise.resolve();
  }
  document.getElementById('btn-copiar').addEventListener('click', function () {
    copiar(textoInforme()).then(function () {
      Util.aviso(completos() === 3 ? 'Informe copiado: péguenlo en el chat del curso' : 'Copiado, pero les faltan hallazgos por completar', 'check');
    });
  });

  // Empezar de nuevo
  document.getElementById('btn-limpiar').addEventListener('click', function () {
    if (!window.confirm('¿Borrar todo lo que marcaron y escribieron?')) return;
    fallas = {}; hallazgos = [{}, {}, {}]; selPantalla.value = ''; pintarPantalla();
    cajaReglas.querySelectorAll('input').forEach(function (c) { c.checked = false; c.closest('.au-regla').classList.remove('es-falla'); });
    listaHallazgos.querySelectorAll('input').forEach(function (c) { c.value = ''; });
    pintarOpciones(); pintarInforme();
  });

  // Si cierran la pestaña con trabajo hecho, el navegador pregunta antes
  window.addEventListener('beforeunload', function (ev) {
    if (Object.keys(fallas).length || completos()) { ev.preventDefault(); ev.returnValue = ''; }
  });

  pintarOpciones();
  pintarQuien();
  pintarPantalla();
})();
