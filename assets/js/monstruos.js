/* monstruos.js — Las 6 diapositivas monstruo del reto "Rescate de diapositiva".
 * Feas a propósito, pero creíbles: así se ven muchas exposiciones reales.
 * Las usan la versión digital (app/juegos/diapositivas-monstruo) y la impresa (imprimibles/).
 * Cada una mide 1600×900 y su estilo está en assets/css/monstruos.css. */
window.Monstruos = (function () {
  'use strict';

  var LISTA = [
    {
      id: 1,
      tema: 'Metodologías ágiles',
      pecados: ['Cinco fuentes distintas', 'Párrafos completos', 'Amarillo sobre blanco', 'Todo centrado'],
      html: `
        <h1 class="m1-titulo">¡¡METODOLOGÍAS ÁGILES!!</h1>
        <h2 class="m1-sub">Una introducción al mundo de Scrum y Kanban</h2>
        <p class="m1-p">Las metodologías ágiles son un conjunto de prácticas para el desarrollo de software que se basan en la colaboración entre equipos autoorganizados y multifuncionales, permitiendo responder rápidamente a los cambios que se presentan durante el proyecto, a diferencia de las metodologías tradicionales como cascada.</p>
        <p class="m1-p m1-p--2">Scrum trabaja con sprints de 1 a 4 semanas, tiene roles como Product Owner, Scrum Master y equipo de desarrollo, y usa artefactos como el Product Backlog y el Sprint Backlog.</p>
        <p class="m1-firma">Presentado por: Grupo 3 — ADSO</p>`,
      rescate: `
        <p class="r-rotulo">Metodologías ágiles</p>
        <h1 class="r-titulo">Ágil es entregar en pedazos pequeños y corregir rápido.</h1>
        <div class="r-dos">
          <div class="r-caja"><h2>Scrum</h2><ul><li>Sprints de 1 a 4 semanas</li><li>Roles: Product Owner, Scrum Master y equipo</li><li>Product Backlog y Sprint Backlog</li></ul></div>
          <div class="r-caja"><h2>Kanban</h2><ul><li>Tablero: por hacer, haciendo, hecho</li><li>Pocas tareas a la vez</li><li>El trabajo fluye sin sprints</li></ul></div>
        </div>
        <p class="r-pie">Grupo 3 · ADSO</p>`,
      textos: 'Metodologías ágiles\nUna introducción al mundo de Scrum y Kanban\n\nLas metodologías ágiles son un conjunto de prácticas para el desarrollo de software que se basan en la colaboración entre equipos autoorganizados y multifuncionales, permitiendo responder rápidamente a los cambios que se presentan durante el proyecto, a diferencia de las metodologías tradicionales como cascada.\n\nScrum trabaja con sprints de 1 a 4 semanas, tiene roles como Product Owner, Scrum Master y equipo de desarrollo, y usa artefactos como el Product Backlog y el Sprint Backlog.\n\nPresentado por: Grupo 3 — ADSO'
    },
    {
      id: 2,
      tema: 'Ciclo de vida del software',
      pecados: ['Fondo que pelea con el texto', 'Imagen estirada', 'Sombras y contornos', 'Viñetas de todos los tamaños'],
      html: `
        <h1 class="m2-titulo">Ciclo de Vida del Software</h1>
        <div class="m2-cuerpo">
          <ul class="m2-lista">
            <li style="font-size:40px">Análisis de requerimientos</li>
            <li style="font-size:26px">Diseño del sistema y de la base de datos</li>
            <li style="font-size:34px">Codificación</li>
            <li style="font-size:22px">Pruebas unitarias, de integración y de aceptación</li>
            <li style="font-size:30px">Implementación</li>
            <li style="font-size:24px">Mantenimiento</li>
          </ul>
          <div class="m2-imagen" aria-label="Imagen estirada de un computador con engranajes"><svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true">
            <rect x="30" y="40" width="140" height="95" rx="8" fill="#2B3A55"/><rect x="40" y="50" width="120" height="75" fill="#7FB3E6"/>
            <circle cx="80" cy="88" r="20" fill="none" stroke="#2B3A55" stroke-width="8" stroke-dasharray="8 5"/><circle cx="80" cy="88" r="7" fill="#2B3A55"/>
            <circle cx="118" cy="98" r="14" fill="none" stroke="#F2A93B" stroke-width="7" stroke-dasharray="6 4"/><circle cx="118" cy="98" r="5" fill="#F2A93B"/>
            <rect x="85" y="135" width="30" height="20" fill="#2B3A55"/><rect x="60" y="155" width="80" height="10" rx="4" fill="#2B3A55"/>
            <text x="100" y="190" font-family="Arial" font-weight="bold" font-size="22" text-anchor="middle" fill="#2B3A55">SOFTWARE</text></svg></div>
        </div>`,
      rescate: `
        <p class="r-rotulo">Ciclo de vida del software</p>
        <h1 class="r-titulo">El software se construye en seis pasos que se repiten.</h1>
        <ol class="r-pasos">
          <li><b>1</b>Análisis de requerimientos</li><li><b>2</b>Diseño del sistema y la base de datos</li><li><b>3</b>Codificación</li>
          <li><b>4</b>Pruebas</li><li><b>5</b>Implementación</li><li><b>6</b>Mantenimiento</li>
        </ol>`,
      textos: 'Ciclo de vida del software\n\n- Análisis de requerimientos\n- Diseño del sistema y de la base de datos\n- Codificación\n- Pruebas unitarias, de integración y de aceptación\n- Implementación\n- Mantenimiento'
    },
    {
      id: 3,
      tema: 'Modelo entidad-relación',
      pecados: ['Tabla ilegible', 'Bordes por todas partes', 'Letra diminuta', 'Título que no dice nada'],
      html: `
        <h1 class="m3-titulo">Diapositiva 4</h1>
        <table class="m3-tabla">
          <tr><th>ENTIDAD</th><th>ATRIBUTOS</th><th>LLAVE PRIMARIA</th><th>LLAVE FORÁNEA</th><th>RELACIÓN</th><th>CARDINALIDAD</th></tr>
          <tr><td>Cliente</td><td>id_cliente, nombre, apellido, correo, teléfono, dirección</td><td>id_cliente</td><td>—</td><td>Cliente realiza Pedido</td><td>1 : N</td></tr>
          <tr><td>Pedido</td><td>id_pedido, fecha, total, estado, id_cliente</td><td>id_pedido</td><td>id_cliente</td><td>Pedido contiene Producto</td><td>N : M</td></tr>
          <tr><td>Producto</td><td>id_producto, nombre, precio, stock, id_categoria</td><td>id_producto</td><td>id_categoria</td><td>Producto pertenece a Categoría</td><td>N : 1</td></tr>
          <tr><td>Categoría</td><td>id_categoria, nombre, descripción</td><td>id_categoria</td><td>—</td><td>—</td><td>—</td></tr>
          <tr><td>Detalle_pedido</td><td>id_detalle, id_pedido, id_producto, cantidad, subtotal</td><td>id_detalle</td><td>id_pedido, id_producto</td><td>Tabla intermedia</td><td>—</td></tr>
        </table>
        <p class="m3-nota">*El modelo fue realizado en un programa de modelado y normalizado hasta la tercera forma normal (3FN) para evitar redundancia de datos.</p>`,
      rescate: `
        <p class="r-rotulo">Modelo entidad-relación</p>
        <h1 class="r-titulo">Un cliente hace muchos pedidos y cada pedido trae varios productos.</h1>
        <div class="r-er">
          <div class="r-ent"><b>Cliente</b><span>nombre, correo, teléfono</span></div><i>1 : N</i>
          <div class="r-ent"><b>Pedido</b><span>fecha, total, estado</span></div><i>N : M</i>
          <div class="r-ent"><b>Producto</b><span>nombre, precio, stock</span></div><i>N : 1</i>
          <div class="r-ent"><b>Categoría</b><span>nombre</span></div>
        </div>
        <p class="r-nota">Pedido y Producto se unen con la tabla Detalle_pedido. Normalizado hasta 3FN.</p>`,
      textos: 'Modelo entidad-relación de la tienda\n\nCliente: id_cliente, nombre, apellido, correo, teléfono, dirección. Cliente realiza Pedido (1 : N).\nPedido: id_pedido, fecha, total, estado, id_cliente. Pedido contiene Producto (N : M).\nProducto: id_producto, nombre, precio, stock, id_categoria. Producto pertenece a Categoría (N : 1).\nCategoría: id_categoria, nombre, descripción.\nDetalle_pedido: id_detalle, id_pedido, id_producto, cantidad, subtotal (tabla intermedia).\n\nEl modelo se hizo en un programa de modelado y está normalizado hasta la tercera forma normal (3FN).'
    },
    {
      id: 4,
      tema: 'Historia de internet',
      pecados: ['Degradado arcoíris', 'Demasiadas fechas', 'Nada alineado', 'Texto sobre imagen'],
      html: `
        <h1 class="m4-titulo">HISTORIA DE INTERNET</h1>
        <div class="m4-linea">
          <div class="m4-hito" style="left:40px;top:40px"><b>1969</b> ARPANET conecta 4 universidades en Estados Unidos</div>
          <div class="m4-hito" style="left:420px;top:120px"><b>1971</b> Primer correo electrónico</div>
          <div class="m4-hito" style="left:760px;top:20px"><b>1983</b> Se adopta TCP/IP</div>
          <div class="m4-hito" style="left:1100px;top:140px"><b>1989</b> Se propone la World Wide Web</div>
          <div class="m4-hito" style="left:90px;top:330px"><b>1993</b> Mosaic, el primer navegador popular</div>
          <div class="m4-hito" style="left:520px;top:300px"><b>1998</b> Nace un buscador muy famoso</div>
          <div class="m4-hito" style="left:900px;top:380px"><b>2004</b> Llegan las redes sociales</div>
          <div class="m4-hito" style="left:1220px;top:330px"><b>2007</b> El primer teléfono inteligente con pantalla táctil grande</div>
          <div class="m4-hito" style="left:300px;top:520px"><b>2010</b> Internet móvil para todos</div>
          <div class="m4-hito" style="left:760px;top:560px"><b>2020</b> Clases virtuales en pandemia</div>
        </div>`,
      rescate: `
        <p class="r-rotulo">Historia de internet</p>
        <h1 class="r-titulo">En 50 años, internet pasó de 4 universidades a nuestro bolsillo.</h1>
        <ol class="r-linea">
          <li><b>1969</b>ARPANET une 4 universidades</li><li><b>1989</b>Se propone la web</li><li><b>1993</b>Primer navegador popular</li>
          <li><b>2007</b>Llega el teléfono inteligente</li><li><b>2020</b>Clases virtuales</li>
        </ol>`,
      textos: 'Historia de internet\n\n1969 — ARPANET conecta 4 universidades en Estados Unidos\n1971 — Primer correo electrónico\n1983 — Se adopta TCP/IP\n1989 — Se propone la World Wide Web\n1993 — Mosaic, el primer navegador popular\n1998 — Nace un buscador muy famoso\n2004 — Llegan las redes sociales\n2007 — El primer teléfono inteligente con pantalla táctil grande\n2010 — Internet móvil para todos\n2020 — Clases virtuales en pandemia'
    },
    {
      id: 5,
      tema: 'Requisitos funcionales',
      pecados: ['Muro de texto', 'Todo en mayúsculas y negrita', 'Justificado', 'Sin aire en los bordes'],
      html: `
        <h1 class="m5-titulo">REQUISITOS FUNCIONALES DEL SISTEMA DE INVENTARIO</h1>
        <p class="m5-p">RF01: EL SISTEMA DEBE PERMITIR AL ADMINISTRADOR REGISTRAR, CONSULTAR, MODIFICAR Y ELIMINAR PRODUCTOS CON SU NOMBRE, CÓDIGO, PRECIO, CANTIDAD Y PROVEEDOR. RF02: EL SISTEMA DEBE GENERAR UNA ALERTA CUANDO LA CANTIDAD DE UN PRODUCTO SEA MENOR AL STOCK MÍNIMO DEFINIDO. RF03: EL SISTEMA DEBE PERMITIR REGISTRAR ENTRADAS Y SALIDAS DE MERCANCÍA CON FECHA, RESPONSABLE Y OBSERVACIONES. RF04: EL SISTEMA DEBE GENERAR REPORTES EN PDF DE LOS MOVIMIENTOS DEL MES. RF05: EL SISTEMA DEBE PERMITIR EL INICIO DE SESIÓN CON USUARIO Y CONTRASEÑA Y MANEJAR ROLES DE ADMINISTRADOR Y VENDEDOR. RF06: EL SISTEMA DEBE PERMITIR BUSCAR PRODUCTOS POR NOMBRE, CÓDIGO O CATEGORÍA. RF07: EL SISTEMA DEBE MOSTRAR UN TABLERO CON LOS PRODUCTOS MÁS VENDIDOS.</p>`,
      rescate: `
        <p class="r-rotulo">Requisitos funcionales · Inventario</p>
        <h1 class="r-titulo">El sistema de inventario hace siete cosas.</h1>
        <ol class="r-rf">
          <li><b>RF01</b>Gestionar productos</li><li><b>RF02</b>Alertar stock bajo</li><li><b>RF03</b>Registrar entradas y salidas</li><li><b>RF04</b>Reporte mensual en PDF</li>
          <li><b>RF05</b>Iniciar sesión con roles</li><li><b>RF06</b>Buscar productos</li><li><b>RF07</b>Tablero de más vendidos</li>
        </ol>`,
      textos: 'Requisitos funcionales del sistema de inventario\n\nRF01: Registrar, consultar, modificar y eliminar productos (nombre, código, precio, cantidad y proveedor).\nRF02: Alertar cuando un producto esté por debajo del stock mínimo.\nRF03: Registrar entradas y salidas de mercancía con fecha, responsable y observaciones.\nRF04: Generar reportes en PDF de los movimientos del mes.\nRF05: Iniciar sesión con usuario y contraseña, con roles de administrador y vendedor.\nRF06: Buscar productos por nombre, código o categoría.\nRF07: Mostrar un tablero con los productos más vendidos.'
    },
    {
      id: 6,
      tema: 'Prototipo de app de domicilios',
      pecados: ['Colores neón', 'Capturas deformadas', 'Cuatro alineaciones', 'Íconos de estilos distintos'],
      tarea: 'Ojo: no hay que diseñar la app. Hay que rediseñar esta diapositiva, la que un grupo usa para presentar su prototipo en la exposición.',
      html: `
        <h1 class="m6-titulo">PROTOTIPO: <span>¡¡RapiMandado!!</span></h1>
        <div class="m6-cuerpo">
          <div class="m6-tel m6-tel--1"><span>Inicio</span></div>
          <div class="m6-tel m6-tel--2"><span>Restaurantes</span></div>
          <div class="m6-tel m6-tel--3"><span>Carrito</span></div>
          <ul class="m6-lista">
            <li>★ Pedidos en tiempo real</li>
            <li>➜ Pago contra entrega y con tarjeta</li>
            <li>♥ Calificación de domiciliarios</li>
            <li>☎ Chat con el restaurante</li>
          </ul>
        </div>
        <p class="m6-pie">Prototipo navegable ✓✓✓</p>`,
      rescate: `
        <p class="r-rotulo">Prototipo · RapiMandado</p>
        <h1 class="r-titulo">Tu domicilio en tres toques.</h1>
        <div class="r-proto">
          <figure><div class="r-tel"></div><figcaption>1. Inicio</figcaption></figure>
          <figure><div class="r-tel"></div><figcaption>2. Restaurantes</figcaption></figure>
          <figure><div class="r-tel"></div><figcaption>3. Carrito</figcaption></figure>
          <ul class="r-funciones"><li>Pedidos en tiempo real</li><li>Pago contra entrega o con tarjeta</li><li>Califica al domiciliario</li><li>Chat con el restaurante</li></ul>
        </div>`,
      textos: 'Prototipo: RapiMandado (app de domicilios)\n\nPantallas: Inicio, Restaurantes, Carrito\n\n- Pedidos en tiempo real\n- Pago contra entrega y con tarjeta\n- Calificación de domiciliarios\n- Chat con el restaurante\n\nPrototipo navegable'
    }
  ];

  // Devuelve el elemento de la diapositiva (1600×900). Con rescatada = true, la versión corregida.
  function crear(m, rescatada) {
    var el = document.createElement('div');
    el.className = rescatada ? 'monstruo rescate rescate--' + m.id : 'monstruo monstruo--' + m.id;
    el.innerHTML = rescatada ? m.rescate : m.html;
    return el;
  }

  return { lista: LISTA, crear: crear };
})();
