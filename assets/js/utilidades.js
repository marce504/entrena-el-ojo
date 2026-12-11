/* utilidades.js — Funciones compartidas: almacenamiento seguro, avisos y color (contraste WCAG). */
(function () {
  'use strict';

  /* ---------- Almacenamiento: nunca rompe la página si localStorage falla ---------- */
  var Almacen = {
    leer: function (clave, porDefecto) {
      try {
        var crudo = localStorage.getItem(clave);
        return crudo === null ? porDefecto : JSON.parse(crudo);
      } catch (e) { return porDefecto; }
    },
    guardar: function (clave, valor) {
      try { localStorage.setItem(clave, JSON.stringify(valor)); return true; }
      catch (e) { return false; }
    },
    borrar: function (clave) {
      try { localStorage.removeItem(clave); } catch (e) { /* nada */ }
    }
  };

  /* ---------- Aviso emergente ---------- */
  var temporizadorAviso = null;
  function aviso(texto, icono) {
    var el = document.querySelector('.aviso');
    if (!el) {
      el = document.createElement('div');
      el.className = 'aviso';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = (icono && window.Iconos ? Iconos.svg(icono) : '') + '<span></span>';
    el.querySelector('span').textContent = texto;
    el.classList.add('es-visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { el.classList.remove('es-visible'); }, 2400);
  }

  /* ---------- Color ---------- */
  function normalizarHex(hex) {
    if (typeof hex !== 'string') return null;
    var h = hex.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return '#' + h.toUpperCase();
  }
  function hexARgb(hex) {
    var h = normalizarHex(hex);
    if (!h) return null;
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  // Luminancia relativa según WCAG 2.x
  function luminancia(hex) {
    var rgb = hexARgb(hex);
    if (!rgb) return 0;
    var c = rgb.map(function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) {
    var la = luminancia(a), lb = luminancia(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  // Devuelve tinta o blanco: el que más contraste tenga sobre el fondo dado
  function textoSobre(fondo) {
    return contraste(fondo, '#FFFFFF') >= contraste(fondo, '#16132B') ? '#FFFFFF' : '#16132B';
  }

  window.Util = {
    Almacen: Almacen,
    aviso: aviso,
    Color: { normalizarHex: normalizarHex, hexARgb: hexARgb, luminancia: luminancia, contraste: contraste, textoSobre: textoSobre },
    // Evita inyectar HTML al mostrar textos escritos por las personas
    escapar: function (texto) {
      return String(texto).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    // ¿La tecla viene de un campo de texto? (para no robar atajos mientras se escribe)
    escribiendo: function (evento) {
      var t = evento.target;
      return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    },
    // Escala un lienzo de tamaño fijo (por ejemplo 1600×900) para que quepa centrado en su caja
    escalarLienzo: function (caja, lienzo, ancho, alto) {
      function ajustar() {
        var e = Math.min(caja.clientWidth / ancho, caja.clientHeight / alto);
        lienzo.style.transform = 'translate(' + (caja.clientWidth - ancho * e) / 2 + 'px,' + (caja.clientHeight - alto * e) / 2 + 'px) scale(' + e + ')';
      }
      if (window.ResizeObserver) new ResizeObserver(ajustar).observe(caja);
      else window.addEventListener('resize', ajustar);
      ajustar();
    },
    pantallaCompleta: function (elemento) {
      if (document.fullscreenElement) document.exitFullscreen();
      else (elemento || document.documentElement).requestFullscreen().catch(function () { /* el navegador lo negó */ });
    }
  };
})();
