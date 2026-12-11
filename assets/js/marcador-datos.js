/* marcador-datos.js — El estado del marcador, compartido por toda la app (marcador, quiz, inicio).
 * Vive en localStorage, así que no se pierde al recargar ni entre el día 1 y el día 2.
 * Requiere utilidades.js. */
(function () {
  'use strict';

  var CLAVE = 'entrena-el-ojo:marcador:v1';
  var oyentes = [];

  // Nombres de flores y árboles sugeridos para los estudios (se pueden editar)
  var EQUIPOS_INICIALES = [
    { nombre: 'Estudio Orquídea',   color: '#5B3DF5' },
    { nombre: 'Estudio Buganvilia', color: '#C2187A' },
    { nombre: 'Estudio Guadua',     color: '#0B6B75' },
    { nombre: 'Estudio Heliconia',  color: '#B23E14' },
    { nombre: 'Estudio Cafeto',     color: '#1F5FCC' },
    { nombre: 'Estudio Sietecueros', color: '#0E7A4E' }
  ];
  var EQUIPOS_POR_DEFECTO = 5; // 25 compañeros → 5 equipos de 5

  // Sistema de puntos del plan del taller
  var MOTIVOS = [
    { id: 'galeria',   texto: 'Categoría ganada en la galería', puntos: 5 },
    { id: 'actividad', texto: 'Ganar una actividad, un juicio o el pasaje más barato', puntos: 3 },
    { id: 'segundo',   texto: 'Segundo lugar', puntos: 2 },
    { id: 'error',     texto: 'Error encontrado en Caza errores', puntos: 1 },
    { id: 'aporte',    texto: 'Buen aporte', puntos: 1 }
  ];

  function nuevoId() { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function estadoInicial() {
    return {
      version: 1,
      equipos: EQUIPOS_INICIALES.slice(0, EQUIPOS_POR_DEFECTO).map(function (e) {
        return { id: nuevoId(), nombre: e.nombre, color: e.color, paleta: [], puntos: 0 };
      }),
      historial: []
    };
  }

  function obtener() {
    var e = Util.Almacen.leer(CLAVE, null);
    if (!e || !Array.isArray(e.equipos)) {
      e = estadoInicial();
      Util.Almacen.guardar(CLAVE, e);
    }
    return e;
  }

  function guardar(estado) {
    Util.Almacen.guardar(CLAVE, estado);
    avisar(estado);
  }

  function avisar(estado) {
    oyentes.forEach(function (fn) { fn(estado); });
  }

  // Otras ventanas (por ejemplo el quiz) también cambian los puntos
  window.addEventListener('storage', function (ev) {
    if (ev.key === CLAVE) avisar(obtener());
  });

  function buscar(estado, id) {
    return estado.equipos.filter(function (e) { return e.id === id; })[0];
  }

  window.Marcador = {
    MOTIVOS: MOTIVOS,
    SUGERIDOS: EQUIPOS_INICIALES,
    obtener: obtener,
    alCambiar: function (fn) { oyentes.push(fn); },

    sumar: function (equipoId, delta, motivo) {
      var estado = obtener();
      var equipo = buscar(estado, equipoId);
      if (!equipo) return;
      equipo.puntos += delta;
      estado.historial.push({ equipoId: equipoId, delta: delta, motivo: motivo || '', t: Date.now() });
      if (estado.historial.length > 500) estado.historial.shift();
      guardar(estado);
      return equipo;
    },

    deshacer: function () {
      var estado = obtener();
      var ultimo = estado.historial.pop();
      if (!ultimo) return null;
      var equipo = buscar(estado, ultimo.equipoId);
      if (equipo) equipo.puntos -= ultimo.delta;
      guardar(estado);
      return { movimiento: ultimo, equipo: equipo };
    },

    actualizarEquipo: function (id, cambios) {
      var estado = obtener();
      var equipo = buscar(estado, id);
      if (!equipo) return;
      Object.keys(cambios).forEach(function (k) { equipo[k] = cambios[k]; });
      guardar(estado);
    },

    agregarEquipo: function () {
      var estado = obtener();
      var usados = estado.equipos.map(function (e) { return e.nombre; });
      var sugerido = EQUIPOS_INICIALES.filter(function (e) { return usados.indexOf(e.nombre) === -1; })[0] ||
        { nombre: 'Estudio ' + (estado.equipos.length + 1), color: '#4A4668' };
      estado.equipos.push({ id: nuevoId(), nombre: sugerido.nombre, color: sugerido.color, paleta: [], puntos: 0 });
      guardar(estado);
    },

    quitarEquipo: function (id) {
      var estado = obtener();
      estado.equipos = estado.equipos.filter(function (e) { return e.id !== id; });
      estado.historial = estado.historial.filter(function (h) { return h.equipoId !== id; });
      guardar(estado);
    },

    // Pone los puntos en cero pero conserva equipos, nombres y paletas
    reiniciarPuntos: function () {
      var estado = obtener();
      estado.equipos.forEach(function (e) { e.puntos = 0; });
      estado.historial = [];
      guardar(estado);
    },

    exportar: function () { return JSON.stringify(obtener(), null, 2); },

    importar: function (texto) {
      var datos = JSON.parse(texto);
      if (!datos || !Array.isArray(datos.equipos)) throw new Error('El archivo no es un marcador del taller.');
      datos.historial = Array.isArray(datos.historial) ? datos.historial : [];
      guardar(datos);
    },

    // Equipos ordenados de mayor a menor puntaje (empates: orden original)
    ranking: function () {
      return obtener().equipos
        .map(function (e, i) { return { equipo: e, i: i }; })
        .sort(function (a, b) { return b.equipo.puntos - a.equipo.puntos || a.i - b.i; })
        .map(function (x) { return x.equipo; });
    }
  };
})();
