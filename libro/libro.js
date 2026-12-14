/* libro.js — Interactivos del libro "Entrena el ojo".
 * Sin librerías. Usa Util.Color (contraste) de utilidades.js y Rueda (círculo cromático) de rueda.js.
 * No guarda nada: cada vez que se abre, empieza de cero. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var todos = function (sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); };
  function ico(nombre) { return window.Iconos ? Iconos.svg(nombre) : ''; }
  function pintarIconos(el) { if (window.Iconos) Iconos.pintar(el); }

  // Grupos de botones donde solo uno está activo
  function grupo(selector, alCambiar) {
    var botones = todos(selector);
    botones.forEach(function (b) {
      b.addEventListener('click', function () {
        botones.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        alCambiar(b);
      });
    });
  }

  /* ---------- Barra: progreso, capítulo actual e índice ---------- */
  var progreso = $('progreso');
  var capActual = $('cap-actual');
  var secciones = todos('[data-cap]');
  var enlaces = todos('.indice a');
  function alDesplazar() {
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    progreso.style.width = (alto > 0 ? (window.scrollY / alto) * 100 : 0) + '%';
    var actual = null;
    secciones.forEach(function (s) { if (s.getBoundingClientRect().top < 120) actual = s; });
    capActual.textContent = actual ? actual.getAttribute('data-cap') : '';
    enlaces.forEach(function (a) { a.classList.toggle('es-actual', !!actual && a.getAttribute('href') === '#' + actual.id); });
  }
  window.addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();

  var indice = $('indice'), btnIndice = $('btn-indice');
  btnIndice.addEventListener('click', function () {
    var abierto = indice.classList.toggle('es-abierto');
    btnIndice.setAttribute('aria-expanded', String(abierto));
  });
  enlaces.forEach(function (a) { a.addEventListener('click', function () { indice.classList.remove('es-abierto'); btnIndice.setAttribute('aria-expanded', 'false'); }); });

  /* ---------- Portada: círculo cromático decorativo ---------- */
  $('rueda-portada').innerHTML = Rueda.svg({ tamano: 460, marcados: [9, 3], apagar: true, lineas: true });

  /* ---------- Ponte a prueba ---------- */
  todos('.preg').forEach(function (p) {
    var bien = p.getAttribute('data-bien');
    var fb = document.createElement('p');
    fb.className = 'preg__fb'; fb.hidden = true; fb.setAttribute('aria-live', 'polite');
    p.appendChild(fb);
    var ops = todos('.preg__ops button', p);
    ops.forEach(function (b) {
      b.addEventListener('click', function () {
        var acierto = b.getAttribute('data-op') === bien;
        ops.forEach(function (x) {
          x.disabled = true;
          if (x.getAttribute('data-op') === bien) { x.classList.add('es-bien'); x.insertAdjacentHTML('beforeend', ico('circle-check')); }
        });
        if (!acierto) { b.classList.add('es-mal'); b.insertAdjacentHTML('beforeend', ico('circle-x')); }
        fb.className = 'preg__fb' + (acierto ? '' : ' es-mal');
        fb.innerHTML = '<strong>' + (acierto ? '¡Exacto! ' : 'Casi. ') + '</strong>' + p.getAttribute('data-por');
        fb.hidden = false;
      });
    });
  });

  /* ---------- Cap 1: test de 5 segundos ---------- */
  var MOCKS = {
    caos: '<div class="tel caos"><div class="tel__barra"><span>MiRueda+</span><span>¡OFERTA!</span></div><div class="tel__cuerpo">' +
      '<div class="caos__fila"><a>Inicio</a><a>Planes</a><a>Blog</a><a>Ayuda</a><a>Tienda</a><a>Puntos</a><a>Mapa</a><a>Eventos</a><a>Contacto</a></div>' +
      '<div class="caos__ban" style="background:#FFE14D">¡¡2x1 EN CASCOS SOLO HOY!!</div>' +
      '<div class="caos__fila"><span class="caos__btn" style="background:#FF3B3B">Alquilar</span><span class="caos__btn" style="background:#00B050">Reservar</span><span class="caos__btn" style="background:#0047FF">Comprar</span></div>' +
      '<div class="caos__ban" style="background:#00D1FF">Descarga nuestra app y gana puntos</div>' +
      '<div class="caos__fila"><span class="caos__btn" style="background:#FF8A00">Registrarse</span><span class="caos__btn" style="background:#A100FF">Ingresar</span><span class="caos__btn" style="background:#FF3B8D">Invitar</span></div>' +
      '<div class="caos__ban" style="background:#FF3B8D;color:#FFF">Nuevo: patinetas eléctricas</div>' +
      '<p style="margin:0;font-size:11px">Bicicletas, patinetas y más para moverte por la ciudad con tarifas por minuto, por hora o plan mensual.</p></div></div>',
    orden: '<div class="tel orden"><div class="tel__barra"><span>Huerta Viva</span>' + ico('shopping-cart') + '</div><div class="tel__cuerpo">' +
      '<h5>Verduras de la finca a tu casa</h5><p>Pide hoy y te llega mañana, fresco y sin intermediarios.</p>' +
      '<div class="orden__img"></div><div class="orden__btn">Hacer mi pedido</div></div></div>'
  };
  var PREGUNTAS = {
    caos: { ops: ['Alquila bicicletas y patinetas', 'Vende cascos', 'Es un blog de ciclismo'], bien: 0,
      nota: 'Era una app para alquilar bicicletas y patinetas. Si dudaste, no es tu culpa: nueve enlaces, seis botones de colores y tres avisos compiten por tu atención y nada dice qué es lo principal.' },
    orden: { ops: ['Vende verduras a domicilio', 'Es una red social de huertas', 'Enseña a cultivar'], bien: 0,
      nota: 'Casi todo el mundo acierta con esta: un título que dice qué hace, una imagen y un solo botón. El ojo no tiene que escoger.' }
  };
  var t5 = $('t5'), t5Nota = $('t5-nota'), tapaT5 = t5.innerHTML, relojT5 = null;
  function enlazarT5() { todos('[data-t5]', t5).forEach(function (b) { b.addEventListener('click', function () { correrT5(b.getAttribute('data-t5')); }); }); }
  function correrT5(cual) {
    clearInterval(relojT5);
    t5Nota.hidden = true;
    var s = 5;
    t5.innerHTML = '<span class="t5__reloj" aria-live="polite">' + s + '</span>' + MOCKS[cual];
    relojT5 = setInterval(function () {
      s -= 1;
      if (s > 0) { t5.querySelector('.t5__reloj').textContent = s; return; }
      clearInterval(relojT5);
      var q = PREGUNTAS[cual];
      t5.innerHTML = '<div class="t5__preg"><p>¿Qué hace esta app?</p>' + q.ops.map(function (o, i) {
        return '<button class="palanca" data-i="' + i + '" style="justify-content:flex-start">' + o + '</button>';
      }).join('') + '</div>';
      todos('[data-i]', t5).forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = Number(b.getAttribute('data-i')) === q.bien;
          t5Nota.className = 'prueba__nota ' + (ok ? 'es-bien' : 'es-mal');
          t5Nota.innerHTML = '<strong>' + (ok ? 'Acertaste. ' : 'No era esa. ') + '</strong>' + q.nota;
          t5Nota.hidden = false;
          t5.innerHTML = tapaT5; pintarIconos(t5); enlazarT5();
        });
      });
    }, 1000);
  }
  enlazarT5();

  /* ---------- Cap 2: palancas y desenfoque ---------- */
  var palDemo = $('pal-demo');
  todos('#palancas [data-p]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      palDemo.classList.toggle('p-' + b.getAttribute('data-p'), on);
      var n = todos('#palancas [data-p][aria-pressed="true"]').length;
      $('pal-cuenta').textContent = 'Palancas a favor de "Pagar": ' + n + ' de 5';
    });
  });
  $('desenfoque').addEventListener('input', function () {
    $('desenfoque-v').textContent = this.value;
    palDemo.style.filter = this.value > 0 ? 'blur(' + this.value + 'px)' : '';
  });

  /* ---------- Cap 3: proximidad, formulario y alineación ---------- */
  $('sep').addEventListener('input', function () {
    var v = Number(this.value);
    $('puntos').style.setProperty('--sep', v + 'px');
    $('sep-v').textContent = v + ' px';
    $('sep-nota').textContent = v === 0 ? 'Doce puntos iguales. Un solo grupo.'
      : v < 24 ? 'Empieza a notarse algo… ¿uno o dos grupos?'
      : 'Ahora ves dos grupos de seis. No cambió el color ni el tamaño: solo la distancia.';
  });
  grupo('[data-form]', function (b) { $('form-demo').className = 'form-demo ' + b.getAttribute('data-form'); });
  grupo('[data-alin]', function (b) { $('alin').className = 'alin' + (b.getAttribute('data-alin') === 'centro' ? ' centro' : ''); });

  /* ---------- Cap 4: voces, escala y lectura ---------- */
  function pintarVoces() {
    var t = $('frase').value.trim() || 'Tu pedido va en camino';
    todos('#voces .voz p').forEach(function (p) { p.textContent = t; });
  }
  $('frase').addEventListener('input', pintarVoces);
  pintarVoces();

  function pintarEscala() {
    var base = Number($('esc-base').value), prop = Number($('esc-prop').value);
    $('esc-base-v').textContent = base + ' px';
    var nombres = ['Texto', 'Subtítulo', 'Título de tarjeta', 'Título de sección', 'Título de página'];
    var html = '';
    for (var i = nombres.length - 1; i >= 0; i--) {
      var px = Math.round(base * Math.pow(prop, i));
      html += '<div><code>' + px + ' px</code><p style="font-size:' + px + 'px;' + (i === 0 ? 'font-family:var(--fuente-texto);font-weight:400' : '') + '">' + nombres[i] + '</p></div>';
    }
    $('escala').innerHTML = html;
  }
  $('esc-base').addEventListener('input', pintarEscala);
  $('esc-prop').addEventListener('change', pintarEscala);
  pintarEscala();

  function pintarLectura() {
    var ancho = Number($('lin-ancho').value), alto = Number($('lin-alto').value);
    $('lin-ancho-v').textContent = ancho + ' ch';
    $('lin-alto-v').textContent = alto.toFixed(1);
    var p = $('lectura');
    p.style.maxWidth = ancho + 'ch'; p.style.lineHeight = alto;
    var a = ancho < 45 ? 'Líneas muy cortas: el ojo salta a cada rato.' : ancho > 75 ? 'Líneas muy largas: cuesta encontrar el comienzo de la siguiente.' : 'Ancho cómodo (entre 45 y 75 caracteres).';
    var l = alto < 1.4 ? 'Interlineado apretado: las líneas se pegan.' : alto > 1.8 ? 'Interlineado muy abierto: las líneas se separan demasiado.' : 'Interlineado cómodo.';
    var ok = ancho >= 45 && ancho <= 75 && alto >= 1.4 && alto <= 1.8;
    $('lin-nota').className = 'prueba__nota ' + (ok ? 'es-bien' : '');
    $('lin-nota').innerHTML = (ok ? '<strong>¡Así se lee bien! </strong>' : '') + a + ' ' + l;
  }
  $('lin-ancho').addEventListener('input', pintarLectura);
  $('lin-alto').addEventListener('input', pintarLectura);
  pintarLectura();

  /* ---------- Cap 5: armonías ---------- */
  var tonoBase = 9, armonia = 'comp';
  var ARMONIAS = {
    mono: { titulo: 'Monocromática', pasos: [0], texto: 'Un solo tono en claros y oscuros. Seria y elegante. Dale al botón el tono más fuerte para que no se pierda.' },
    analoga: { titulo: 'Análoga', pasos: [-1, 0, 1], texto: 'Tres vecinos del círculo. Tranquila: nunca choca. Buena para fondos e ilustraciones.' },
    comp: { titulo: 'Complementaria', pasos: [0, 6], texto: 'Dos opuestos, a 180°. Mucho contraste: uno manda y el otro es el acento del 10 %.' },
    triada: { titulo: 'Triádica', pasos: [0, 4, 8], texto: 'Tres tonos a la misma distancia: un triángulo. Viva y difícil de equilibrar; uno manda y los otros acompañan.' }
  };
  function pintarArmonia() {
    var a = ARMONIAS[armonia];
    var marcados = a.pasos.map(function (d) { return (tonoBase + d + 12) % 12; });
    $('rueda-libro').innerHTML = Rueda.svg({ tamano: 300, marcados: marcados, apagar: true, lineas: true, botones: true });
    var colores = [];
    if (armonia === 'mono') {
      var h = Rueda.TONOS[tonoBase].h;
      colores = [Rueda.hsl(h, 70, 92), Rueda.hsl(h, 75, 75), Rueda.hsl(h, 80, 55), Rueda.hsl(h, 80, 38), Rueda.hsl(h, 70, 22)];
    } else {
      colores = marcados.map(function (i) { return Rueda.colorTono(i); });
    }
    $('arm-titulo').textContent = a.titulo + ' de ' + Rueda.TONOS[tonoBase].nombre.toLowerCase();
    $('arm-paleta').innerHTML = colores.map(function (c) {
      return '<span style="background:' + c + ';color:' + Util.Color.textoSobre(c) + '">' + c + '</span>';
    }).join('');
    $('arm-texto').textContent = a.texto;
    todos('#rueda-libro .rueda__sector').forEach(function (s) {
      function elegir() { tonoBase = Number(s.getAttribute('data-i')); pintarArmonia(); var n = $('rueda-libro').querySelector('[data-i="' + tonoBase + '"]'); if (n) n.focus(); }
      s.addEventListener('click', elegir);
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(); } });
    });
  }
  grupo('[data-arm]', function (b) { armonia = b.getAttribute('data-arm'); pintarArmonia(); });
  pintarArmonia();

  /* ---------- Cap 5: 60-30-10 ---------- */
  grupo('[data-603]', function (b) {
    var caos = b.getAttribute('data-603') === 'caos';
    $('mini').classList.toggle('es-caos', caos);
    $('barra603').innerHTML = caos
      ? '<span style="width:15%;background:#FFFFFF">15</span><span style="width:10%;background:#5B3DF5;color:#FFF">10</span><span style="width:75%;background:#C6F24E">75 % acento</span>'
      : '<span style="width:60%;background:#FFFFFF">60 %</span><span style="width:30%;background:#5B3DF5;color:#FFF">30 %</span><span style="width:10%;background:#C6F24E">10</span>';
    $('nota603').innerHTML = caos
      ? 'Ahora el lima está en todas partes. ¿Dónde tocas para pagar? El botón ya no se distingue: <strong>el acento dejó de ser acento</strong>.'
      : 'El lima solo está en "Pagar". Por eso, sin leer nada, ya sabes dónde tocar.';
  });

  /* ---------- Cap 5: contraste ---------- */
  function pintarContraste() {
    var t = $('c-texto').value.toUpperCase(), f = $('c-fondo').value.toUpperCase();
    $('c-texto-v').textContent = t; $('c-fondo-v').textContent = f;
    var m = $('muestra'); m.style.color = t; m.style.background = f;
    var r = Util.Color.contraste(t, f);
    var v = $('veredicto');
    var clase, texto;
    if (r >= 4.5) { clase = 'es-si'; texto = 'Se lee. Sirve para cualquier texto.'; }
    else if (r >= 3) { clase = 'es-medio'; texto = 'Solo para títulos grandes, bordes o íconos.'; }
    else { clase = 'es-no'; texto = 'No se lee. Oscurece o aclara uno de los dos.'; }
    v.className = 'veredicto ' + clase;
    v.innerHTML = '<b>' + r.toFixed(1) + '</b><span>' + texto + '</span>';
  }
  $('c-texto').addEventListener('input', pintarContraste);
  $('c-fondo').addEventListener('input', pintarContraste);
  todos('[data-par]').forEach(function (b) {
    b.addEventListener('click', function () {
      var par = b.getAttribute('data-par').split(',');
      $('c-texto').value = par[0].toLowerCase(); $('c-fondo').value = par[1].toLowerCase();
      pintarContraste();
    });
  });
  pintarContraste();

  /* ---------- Cap 5: daltonismo ---------- */
  $('btn-dalt').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', String(on));
    $('dalt').classList.toggle('filtro', on);
  });

  /* ---------- Cap 7: Hick ---------- */
  var OPCIONES = ['Inicio', 'Buscar', 'Ofertas', 'Categorías', 'Favoritos', 'Cupones', 'Mis direcciones', 'Métodos de pago', 'Notificaciones', 'Ayuda', 'Invita y gana', 'Configuración', 'Idioma', 'Términos', 'Cerrar sesión'];
  var menuHick = $('menu-hick'), inicioHick = 0;
  function barajar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  todos('[data-hick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.getAttribute('data-hick'));
      var otras = n === 5 ? ['Inicio', 'Buscar', 'Favoritos', 'Más'] : barajar(OPCIONES.slice()).slice(0, n - 1);
      var lista = barajar(otras.concat(['Mis pedidos']));
      menuHick.innerHTML = lista.map(function (o) { return '<button>' + o + '</button>'; }).join('');
      inicioHick = performance.now();
      todos('button', menuHick).forEach(function (x) {
        x.addEventListener('click', function () {
          if (x.textContent !== 'Mis pedidos') { x.style.borderColor = 'var(--error)'; return; }
          var s = (performance.now() - inicioHick) / 1000;
          $('hick-' + n).textContent = s.toFixed(1) + ' s';
          menuHick.innerHTML = '<p class="prueba__nota es-bien" style="grid-column:1/-1">¡Lo encontraste en ' + s.toFixed(1) + ' segundos! ' +
            (n === 16 ? 'Ahora prueba con el menú de 5.' : 'Compara con el de 16: cada opción extra suma tiempo.') + '</p>';
        });
      });
    });
  });

  /* ---------- Cap 7: Fitts ---------- */
  var zona = $('fitts');
  todos('[data-fitts]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = Number(b.getAttribute('data-fitts')), quedan = 5, inicio = performance.now();
      function nuevo() {
        var w = zona.clientWidth, h = zona.clientHeight, m = t / 2 + 8;
        var x = m + Math.random() * (w - 2 * m), y = m + Math.random() * (h - 2 * m);
        zona.innerHTML = '<button aria-label="Círculo ' + (6 - quedan) + ' de 5" style="width:' + t + 'px;height:' + t + 'px;left:' + x + 'px;top:' + y + 'px"></button>';
        zona.querySelector('button').addEventListener('click', function () {
          quedan -= 1;
          if (quedan > 0) { nuevo(); return; }
          var s = (performance.now() - inicio) / 1000;
          $('fitts-' + t).textContent = s.toFixed(1) + ' s';
          zona.innerHTML = '<p>' + (t === 18 ? 'Listo. Ahora prueba con los grandes y compara.' : 'Listo. Los grandes se tocan más rápido y casi sin fallar: eso es Fitts.') + '</p>';
        });
      }
      nuevo();
    });
  });

  /* ---------- Cap 8: botón con estados ---------- */
  var btnPagar = $('btn-pagar'), ocupado = false;
  btnPagar.addEventListener('click', function () {
    if (ocupado) return;
    ocupado = true;
    btnPagar.setAttribute('aria-busy', 'true');
    btnPagar.innerHTML = '<span class="giro"></span>Pagando…';
    $('pagar-nota').textContent = 'Cargando: el botón no responde a más clics mientras el sistema trabaja.';
    setTimeout(function () {
      btnPagar.innerHTML = ico('circle-check') + 'Pago recibido';
      btnPagar.style.background = 'var(--exito)';
      btnPagar.removeAttribute('aria-busy');
      $('pagar-nota').textContent = 'Listo: la app dice qué pasó (heurística 1: mostrar qué está pasando). Toca otra vez para repetir.';
      setTimeout(function () { btnPagar.textContent = 'Pagar $48.000'; btnPagar.style.background = ''; ocupado = false; }, 2500);
    }, 1800);
  });

  /* ---------- Cap 8: las 5 caras ---------- */
  var fila = function (t, s) { return '<div class="c-fila"><i></i><div><b>' + t + '</b><small>' + s + '</small></div></div>'; };
  var CARAS = {
    ideal: { html: fila('Medicina general', 'Mar 15 dic · 3:00 p. m.') + fila('Odontología', 'Jue 17 dic · 9:30 a. m.') + fila('Laboratorio', 'Lun 21 dic · 7:00 a. m.'),
      nota: '<strong>Ideal:</strong> con datos de largo normal. Es la que todos diseñan.' },
    vacia: { html: '<div class="c-centro">' + ico('calendar') + '<b>Aún no tienes citas</b><p>Cuando pidas una, la verás aquí con su fecha y hora.</p><span class="c-btn">Pedir mi primera cita</span></div>',
      nota: '<strong>Vacía:</strong> la primera vez, sin datos. Es la primera que ve un usuario nuevo y la más olvidada. Explica qué va aquí y ofrece un botón para empezar.' },
    cargando: { html: '<div class="c-esq"></div><div class="c-esq"></div><div class="c-esq"></div>',
      nota: '<strong>Cargando:</strong> mientras llegan los datos. Un esqueleto gris con la forma del contenido se siente más rápido que una pantalla en blanco o un spinner.' },
    error: { html: '<div class="c-centro">' + ico('circle-alert') + '<b>No pudimos cargar tus citas</b><p>Revisa tu conexión a internet. Tus citas siguen guardadas.</p><span class="c-btn">Reintentar</span></div>',
      nota: '<strong>Error:</strong> sin conexión o algo falló. Dice qué pasó, tranquiliza y ofrece un botón para reintentar.' },
    parcial: { html: fila('Medicina general', 'Mar 15 dic · 3:00 p. m.') + '<div class="c-aviso">Te falta 1 examen para completar tu chequeo anual.</div><span class="c-btn" style="text-align:center">Agendar el examen</span>',
      nota: '<strong>Parcial:</strong> hay algo, pero falta. Le dice a la persona qué le falta y cómo completarlo.' }
  };
  function pintarCara(c) { $('cara').innerHTML = CARAS[c].html; $('cara-nota').innerHTML = CARAS[c].nota; }
  grupo('[data-cara]', function (b) { pintarCara(b.getAttribute('data-cara')); });
  pintarCara('ideal');

  /* ---------- Cap 8: microcopy ---------- */
  todos('#voltear button').forEach(function (b) {
    var antes = b.innerHTML;
    b.addEventListener('click', function () {
      var volteada = b.classList.toggle('es-volteada');
      b.innerHTML = volteada ? '<b>' + b.getAttribute('data-otro') + '</b><small>' + ico('rotate-ccw') + 'Ver el original</small>' : antes;
    });
  });

  /* ---------- Cap 9: tokens ---------- */
  function pintarTokens() {
    var c = $('tk-color').value.toUpperCase(), r = $('tk-radio').value, e = $('tk-esp').value;
    $('tk-radio-v').textContent = r + 'px'; $('tk-esp-v').textContent = e + 'px';
    var t = $('tk-tarjeta');
    t.style.setProperty('--tk-color', c);
    t.style.setProperty('--tk-sobre', Util.Color.textoSobre(c));
    t.style.setProperty('--tk-radio', r + 'px');
    t.style.setProperty('--tk-esp', e + 'px');
    $('tk-codigo').innerHTML = ':root {\n  --color-primario: <mark>' + c + '</mark>;\n  --radio: <mark>' + r + 'px</mark>;\n  --espacio: <mark>' + e + 'px</mark>;\n}\n\n<span style="color:#A9A6C0">/* El resto del código no cambia */</span>\n.boton { background: var(--color-primario);\n         border-radius: var(--radio); }';
  }
  ['tk-color', 'tk-radio', 'tk-esp'].forEach(function (id) { $(id).addEventListener('input', pintarTokens); });
  pintarTokens();

  /* ---------- Cap 10: checklist ---------- */
  var REGLAS = [
    { grupo: 'Jerarquía', items: [['Una sola acción principal', 'Y es lo más visible de la pantalla.'], ['Prueba de entrecerrar los ojos', 'Con los ojos entrecerrados se ve qué va primero.']] },
    { grupo: 'Espacio y alineación', items: [['Sistema de 8', 'Los espacios son 8, 16, 24, 32…, no "al ojo".'], ['Proximidad', 'Lo relacionado está junto y lo distinto, separado.'], ['Alineación a un eje', 'Todo está alineado; nada flota suelto.']] },
    { grupo: 'Tipografía', items: [['Máximo dos familias', 'Una o dos fuentes, no más.'], ['Texto legible', '16 px o más, sin MAYÚSCULAS largas ni justificado.'], ['Escala tipográfica', 'Pocos tamaños, bien distintos.']] },
    { grupo: 'Color', items: [['60-30-10 y roles', 'Cada color tiene un trabajo y el acento es escaso.'], ['Contraste 4.5 : 1', 'Todo el texto se lee sobre su fondo.'], ['No solo con color', 'Errores y estados llevan ícono y texto.']] },
    { grupo: 'Uso (UX)', items: [['Ley de Fitts', 'Botones de 44 px o más, fáciles de alcanzar.'], ['Ley de Hick', 'No hay demasiadas opciones a la vez.'], ['Ley de Jakob', 'Funciona como las apps que la gente ya conoce.'], ['Formularios claros', 'Etiquetas visibles y botones que dicen lo que hacen.'], ['Las 5 caras', 'Se pensó qué pasa vacía, cargando o con error.']] }
  ];
  var total = 0;
  $('chequeo').innerHTML = REGLAS.map(function (g) {
    return '<fieldset><legend>' + g.grupo + '</legend>' + g.items.map(function (r) {
      total += 1;
      return '<label><input type="checkbox"><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span></label>';
    }).join('') + '</fieldset>';
  }).join('');
  $('chequeo').addEventListener('change', function () {
    var n = todos('#chequeo input:checked').length;
    $('chequeo-n').textContent = n + ' de ' + total + (n === total ? ' · ¡ojo entrenado!' : '');
  });
})();
