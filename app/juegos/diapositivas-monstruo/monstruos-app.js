/* monstruos-app.js — Visor de las diapositivas monstruo con botón "Copiar textos".
 * Se puede abrir directo en un monstruo con #3. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var actual = null;
  var rescatada = false;   // muestra la versión corregida (para el cierre)

  $('pestanas').innerHTML = Monstruos.lista.map(function (m) {
    return '<button data-id="' + m.id + '" aria-label="Monstruo ' + m.id + ': ' + m.tema + '">' + m.id + '</button>';
  }).join('');

  function mostrar(id) {
    actual = Monstruos.lista.filter(function (m) { return m.id === id; })[0] || Monstruos.lista[0];
    $('lienzo').innerHTML = '';
    $('lienzo').appendChild(Monstruos.crear(actual, rescatada));
    $('mon-tarea').hidden = !actual.tarea;
    $('mon-tarea').textContent = actual.tarea || '';
    $('mon-numero').textContent = 'Monstruo ' + actual.id + ' de ' + Monstruos.lista.length;
    $('mon-tema').textContent = actual.tema;
    $('mon-pecados').innerHTML = actual.pecados.map(function (p) { return '<li>' + Util.escapar(p) + '</li>'; }).join('');
    $('pestanas').querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-current', String(Number(b.dataset.id) === actual.id));
    });
    history.replaceState(null, '', '#' + actual.id);
  }

  // Copia con la API del portapapeles y, si falla, con el método antiguo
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

  $('pestanas').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-id]');
    if (b) mostrar(Number(b.dataset.id));
  });
  $('btn-rescate').addEventListener('click', function () {
    rescatada = !rescatada;
    this.setAttribute('aria-pressed', String(rescatada));
    this.lastElementChild.textContent = rescatada ? 'Ver el monstruo' : 'Ver la versión rescatada';
    mostrar(actual.id);
  });
  $('btn-copiar').addEventListener('click', function () {
    copiar(actual.textos).then(function (ok) {
      Util.aviso(ok ? 'Textos copiados. Pégalos en tu presentación.' : 'No se pudo copiar. Selecciona el texto a mano.', ok ? 'circle-check' : 'triangle-alert');
    });
  });
  $('btn-completa').addEventListener('click', function () { Util.pantallaCompleta(); });

  Util.escalarLienzo($('area'), $('lienzo'), 1600, 900);
  mostrar(Number(location.hash.slice(1)) || 1);
})();
