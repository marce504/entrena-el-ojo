/* peor.js — El peor formulario del mundo.
 * Malo a propósito: valida solo al final, no dice qué falla, borra las contraseñas
 * y "Cancelar" borra todo. Después de 3 intentos marca los campos (solo en rojo)
 * y muestra las reglas en letra diminuta, para que se pueda terminar en ~10 min.
 * #bien abre directo la versión arreglada. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var form = $('form-mal');
  var inicio = null;
  var intentos = 0;

  function modo(m) { document.body.dataset.modo = m; document.title = m === 'bien' ? 'VeciRed · Crear cuenta (versión arreglada)' : 'Regístrate en VeciRed'; }

  // Reglas escondidas del formulario malo
  var REGLAS = {
    nombres: function (v) { return v.trim().length > 1; },
    apellidos: function (v) { return v.trim().length > 1; },
    correo: function (v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()); },
    celular: function (v) { return /^3\d{9}$/.test(v); },                      // sin espacios
    nacimiento: function (v) { return /^\d{2}\/\d{2}\/\d{4}$/.test(v); },        // DD/MM/AAAA exacto
    clave: function (v) { return v.length >= 10 && /[A-Z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v); },
    clave2: function (v) { return v === form.clave.value && v !== ''; },
    suma: function (v) { return v.trim() === '12'; }
  };

  form.addEventListener('input', function () { if (!inicio) inicio = Date.now(); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!inicio) inicio = Date.now();
    intentos++;
    var malos = Object.keys(REGLAS).filter(function (k) { return !REGLAS[k](form[k].value); });
    if (!form.terminos.checked) malos.push('terminos');

    if (!malos.length) {
      var seg = Math.round((Date.now() - inicio) / 1000);
      $('listo-tiempo').textContent = Math.floor(seg / 60) + ' min ' + (seg % 60) + ' s';
      $('listo-intentos').textContent = intentos;
      modo('listo');
      return;
    }
    // El mensaje no dice nada útil
    $('mal-error').hidden = false;
    $('mal-error').textContent = 'Error: el formulario contiene datos inválidos (cód. 0x3F' + intentos + '). Intente nuevamente.';
    // Borra las contraseñas en cada intento fallido
    form.clave.value = ''; form.clave2.value = '';
    // A partir del 3er intento: campos en rojo (solo color) y reglas diminutas
    form.querySelectorAll('.mal__campo').forEach(function (c) { c.classList.remove('es-malo'); });
    if (intentos >= 3) {
      malos.forEach(function (k) { if (form[k] && form[k].classList) form[k].classList.add('es-malo'); });
      $('mal-reglas').hidden = false;
    }
    window.scrollTo(0, 0);
  });

  // "Cancelar" borra todo sin preguntar
  $('btn-cancelar').addEventListener('click', function () {
    form.reset();
    $('mal-error').hidden = true;
  });

  /* ---------------- Versión arreglada ---------------- */
  var fb = $('form-bien');
  function error(nombre, texto) {
    var p = fb.querySelector('[data-error-de="' + nombre + '"]');
    var campo = fb[nombre];
    if (p) p.innerHTML = texto ? Iconos.svg('circle-alert') + '<span>' + texto + '</span>' : '';
    if (campo && campo.setAttribute) campo.setAttribute('aria-invalid', String(!!texto));
    return !texto;
  }
  // Las reglas de la contraseña se van marcando mientras escribes
  fb.clave.addEventListener('input', function () {
    var v = this.value;
    fb.querySelector('[data-regla="largo"]').classList.toggle('es-ok', v.length >= 8);
    fb.querySelector('[data-regla="numero"]').classList.toggle('es-ok', /\d/.test(v));
  });
  // Errores junto al campo, al salir de él
  fb.correo.addEventListener('blur', function () {
    if (this.value) error('correo', /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(this.value.trim()) ? '' : 'Al correo le falta algo. Ejemplo: laura@correo.com');
  });
  fb.celular.addEventListener('blur', function () {
    var n = this.value.replace(/\D/g, '');
    if (this.value) error('celular', n.length === 10 ? '' : 'El celular tiene 10 números. Te faltan ' + Math.max(0, 10 - n.length) + '.');
  });
  fb.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ok = error('terminos', fb.terminos.checked ? '' : 'Para crear la cuenta, acepta los términos.');
    if (ok) Util.aviso('Así se siente un formulario que te ayuda.', 'circle-check');
  });

  $('btn-ver-bien').addEventListener('click', function () { modo('bien'); history.replaceState(null, '', '#bien'); });
  $('btn-volver-mal').addEventListener('click', function () { modo('mal'); history.replaceState(null, '', location.pathname); });

  if (location.hash === '#bien') modo('bien');
})();
