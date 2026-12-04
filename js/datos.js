/* ============================================================
   DATOS DEMO — cuando exista el backend, estas listas
   vendrán de la API y solo cambia la fuente, no las pantallas.
   ============================================================ */

const PRODUCTOS = [
  {id:'MK-001', nombre:'Audífonos Bluetooth Pro', categoria:'Tecnología', precio:189, promo:149, stock:24, negocio:'ElectroSur', recompensa:1, icono:'headphones',
   desc:'Audífonos inalámbricos con cancelación activa de ruido, 30 h de batería, estuche rígido y garantía de 6 meses. Compatible con Android y iPhone.',
   entrega:'24–48 h en Santa Cruz · 3–5 días al interior', ubicacion:'Santa Cruz · Equipetrol', vendidos:143, rating:4.8},
  {id:'MK-002', nombre:'Camiseta deportiva dry-fit', categoria:'Moda', precio:95, promo:null, stock:52, negocio:'SportZone', recompensa:1, icono:'shirt',
   desc:'Tela dry-fit transpirable, costuras reforzadas y protección UV 30+. Tallas S a XXL en 5 colores.',
   entrega:'24 h en Santa Cruz · 2–4 días al interior', ubicacion:'Santa Cruz · Plan 3000', vendidos:210, rating:4.6},
  {id:'MK-003', nombre:'Café de altura 1 kg (molido)', categoria:'Alimentos', precio:78, promo:65, stock:12, negocio:'Café Andino', recompensa:1, icono:'coffee',
   desc:'Café de altura de Caranavi, tueste medio, molido para filtrar o espresso. Empaque con válvula desgasificadora.',
   entrega:'48 h a todo el país', ubicacion:'La Paz · Sopocachi', vendidos:89, rating:4.9},
  {id:'MK-004', nombre:'Mochila urbana impermeable', categoria:'Accesorios', precio:210, promo:null, stock:7, negocio:'Urbano Store', recompensa:1, icono:'backpack',
   desc:'Impermeable, puerto USB, candado antirrobo y compartimento para laptop de 15". Ideal para lluvias.',
   entrega:'24–72 h según ciudad', ubicacion:'Cochabamba · Centro', vendidos:67, rating:4.7},
  {id:'MK-005', nombre:'Set de herramientas 42 pzas.', categoria:'Hogar', precio:320, promo:279, stock:15, negocio:'Ferretería Central', recompensa:1, icono:'wrench',
   desc:'Maletín con 42 piezas de acero cromo-vanadio: dados, llaves, destornilladores y alicates. Garantía de 1 año.',
   entrega:'Retiro en tienda · envío 48 h', ubicacion:'Santa Cruz · Barrio Urbari', vendidos:54, rating:4.5},
  {id:'MK-006', nombre:'Planta de interior (mediana)', categoria:'Hogar', precio:45, promo:null, stock:30, negocio:'Vivero Verde', recompensa:1, icono:'sprout',
   desc:'Suculenta en maceta cerámica artesanal. Incluye guía de cuidado. Perfecta para escritorios y salas.',
   entrega:'Solo entrega local (Santa Cruz)', ubicacion:'Santa Cruz · Radial 27', vendidos:120, rating:4.8},
  {id:'MK-007', nombre:'Smartwatch Fit 2', categoria:'Tecnología', precio:450, promo:null, stock:9, negocio:'ElectroSur', recompensa:1, icono:'watch',
   desc:'Pantalla AMOLED, 10 días de batería, GPS, monitoreo cardíaco y 50 modos deportivos. Resistente al agua 5 ATM.',
   entrega:'24–48 h en Santa Cruz · 3–5 días al interior', ubicacion:'Santa Cruz · Equipetrol', vendidos:98, rating:4.7},
  {id:'MK-008', nombre:'Torta artesanal (por encargo)', categoria:'Alimentos', precio:120, promo:null, stock:5, negocio:'Dulce Lina', recompensa:1, icono:'cake',
   desc:'Torta artesanal de 20 porciones. Sabores: chocolate, red velvet, tres leches. Pedidos con 48 h de anticipación.',
   entrega:'Encargo con 48 h · entrega local', ubicacion:'Santa Cruz · Las Palmas', vendidos:76, rating:5.0},
];

const PEDIDOS_CLIENTE = [
  {cod:'PD-2051', negocio:'ElectroSur', detalle:'Audífonos Bluetooth Pro × 1', total:149, estado:'curso', estadoTxt:'En camino', avance:70},
  {cod:'PD-2046', negocio:'Café Andino', detalle:'Café de altura 1 kg × 2', total:130, estado:'ok', estadoTxt:'Entregado', avance:100},
  {cod:'PD-2038', negocio:'SportZone', detalle:'Camiseta dry-fit × 1', total:95, estado:'ok', estadoTxt:'Entregado', avance:100},
  {cod:'PD-2031', negocio:'Urbano Store', detalle:'Mochila impermeable × 1', total:210, estado:'ambar', estadoTxt:'Preparando', avance:25},
];

const PEDIDOS_NEGOCIO = [
  {cod:'PD-2051', cliente:'Marina Vega', detalle:'Audífonos Pro × 1', total:149, estado:'curso', estadoTxt:'En curso', avance:70},
  {cod:'PD-2050', cliente:'Diego Ruiz', detalle:'Cargador rápido × 2', total:160, estado:'curso', estadoTxt:'En curso', avance:40},
  {cod:'PD-2049', cliente:'Casa Duarte', detalle:'Teclado mecánico × 3', total:690, estado:'ambar', estadoTxt:'Preparando', avance:15},
  {cod:'PD-2048', cliente:'Hotel Brezo', detalle:'TV 43" × 2', total:4600, estado:'ok', estadoTxt:'Entregado', avance:100},
];

const NEGOCIOS_EMPRESARIO = [
  {ini:'ES', av:'av-1', nombre:'ElectroSur', plan:'Local', referido:'directo', ventas:18400, estado:'ok', estadoTxt:'Activo'},
  {ini:'CA', av:'av-2', nombre:'Café Andino', plan:'Local', referido:'directo', ventas:9200, estado:'ok', estadoTxt:'Activo'},
  {ini:'SZ', av:'av-3', nombre:'SportZone', plan:'Local Avanzado', referido:'ElectroSur', ventas:23500, estado:'ambar', estadoTxt:'Por renovar'},
  {ini:'VV', av:'av-1', nombre:'Vivero Verde', plan:'Local', referido:'directo', ventas:3100, estado:'ok', estadoTxt:'Activo'},
];

const REFERIDOS = [
  {referido:'ElectroSur', fecha:'02 may', plan:'Local · 29 USD', pago:'Pagado', comision:29, estado:'ok', estadoTxt:'Pagada'},
  {referido:'Café Andino', fecha:'14 may', plan:'Local · 29 USD', pago:'Pagado', comision:29, estado:'curso', estadoTxt:'Aprobada'},
  {referido:'SportZone', fecha:'21 may', plan:'Local+ · 499 USD', pago:'Pagado', comision:29, estado:'ambar', estadoTxt:'Pendiente'},
  {referido:'Dulce Lina', fecha:'23 may', plan:'Local · 29 USD', pago:'Pendiente', comision:0, estado:'neutro', estadoTxt:'Sin activar'},
];

const MOV_FINANZAS = [
  {fecha:'24 may', clase:'curso', texto:'Venta', concepto:'SportZone — 2 TV 43"', monto:4600, dir:1},
  {fecha:'24 may', clase:'ok', texto:'Comisión', concepto:'Referido ElectroSur activado', monto:200, dir:1},
  {fecha:'23 may', clase:'ok', texto:'Suscripción', concepto:'Café Andino — plan Local', monto:200, dir:1},
  {fecha:'22 may', clase:'ambar', texto:'Recompensas', concepto:'Recompensas de clientes (lote 36)', monto:36, dir:-1},
  {fecha:'21 may', clase:'alerta', texto:'Comisión plataforma', concepto:'5 % sobre ventas del día', monto:812, dir:-1},
  {fecha:'20 may', clase:'curso', texto:'Venta', concepto:'ElectroSur — Smartwatch Fit 2 × 2', monto:900, dir:1},
];

/* Respuestas del asistente IA (simuladas por rol) */
const POOL_IA = {
  negocio:[
    'Hoy registraste 3 ventas por un total de Bs 489. El ticket promedio fue de Bs 163.',
    'Tu producto más vendido esta semana: Audífonos Bluetooth Pro (11 unidades).',
    'Tienes 2 referencias con stock bajo: Cable HDMI 2 m (6 uds) y Mouse inalámbrico (4 uds).',
    'Este mes generaste Bs 12.430 en ventas, un 18 % más que el mes pasado. 📈',
    'Clientes sin comprar hace 30 días: Hotel Brezo y Óscar Lamas. Te sugiero una campaña de remarketing.',
  ],
  empresario:[
    'Hoy el ecosistema registró 27 ventas por Bs 21.450 en total.',
    'El negocio con más ventas del mes es SportZone (Bs 23.500).',
    'Tienes USD 87 en comisiones: 29 pagadas y 58 pendientes de aprobación.',
    'Este mes sumaste 3 negocios nuevos referidos y 46 clientes nuevos en toda la red.',
    'Resumen semanal: ventas +12 %, pedidos +8 % y 2 productos con stock bajo en 1 negocio.',
  ],
  general:[
    'Esa función estará disponible al conectar la API de OpenAI (Fase 7 del plan).',
    'Puedo responder eso cuando el backend esté conectado. Por ahora soy una demo. 😊',
  ],
};
/* ============================================================
   REVENTA DIGITAL — productos publicados por EMPRESARIOS
   en el marketplace, para que Negocios Locales los agreguen
   a su tienda sin inventario físico.
   ============================================================ */
const PRODUCTOS_REVENTA = [
  {id:'RV-001', nombre:'Audífonos TWS Basic',       categoria:'Tecnología', mayorista:95,  sugerido:160, proveedor:'TechImport · Empresario',  icono:'headphones'},
  {id:'RV-002', nombre:'Powerbank 10.000 mAh',      categoria:'Tecnología', mayorista:120, sugerido:199, proveedor:'Distribuidora Nexo',       icono:'battery-charging'},
  {id:'RV-003', nombre:'Teclado USB compacto',      categoria:'Tecnología', mayorista:70,  sugerido:120, proveedor:'TechImport · Empresario',  icono:'keyboard'},
  {id:'RV-004', nombre:'Webcam HD 1080p',           categoria:'Tecnología', mayorista:140, sugerido:249, proveedor:'Distribuidora Nexo',       icono:'camera'},
  {id:'RV-005', nombre:'Hub USB-C 6 en 1',          categoria:'Accesorios', mayorista:110, sugerido:189, proveedor:'TechImport · Empresario',  icono:'usb'},
  {id:'RV-006', nombre:'Lámpara LED de escritorio', categoria:'Hogar',      mayorista:85,  sugerido:150, proveedor:'ImportHogar · Empresario', icono:'lamp'},
  {id:'RV-007', nombre:'Soporte celular para auto', categoria:'Accesorios', mayorista:35,  sugerido:75,  proveedor:'Distribuidora Nexo',       icono:'smartphone'},
  {id:'RV-008', nombre:'Reloj de pared minimal',    categoria:'Hogar',      mayorista:55,  sugerido:110, proveedor:'ImportHogar · Empresario', icono:'clock'},
];

/* Catálogo propio del Negocio Local (demo) — ahora como datos
   para mezclarlo con los productos de reventa en la tabla */
const PRODUCTOS_PROPIOS = [
  {ref:'EL-001', nombre:'Audífonos Bluetooth Pro', categoria:'Tecnología', stock:24, precio:189, bajo:false},
  {ref:'EL-002', nombre:'Teclado mecánico RGB',    categoria:'Tecnología', stock:11, precio:230, bajo:false},
  {ref:'EL-003', nombre:'Smartwatch Fit 2',        categoria:'Tecnología', stock:9,  precio:450, bajo:true},
  {ref:'EL-004', nombre:'Cable HDMI 2 m',          categoria:'Accesorios', stock:6,  precio:45,  bajo:true},
  {ref:'EL-005', nombre:'Mouse inalámbrico',       categoria:'Accesorios', stock:4,  precio:80,  bajo:true},
  {ref:'EL-006', nombre:'Cargador rápido USB-C',   categoria:'Accesorios', stock:18, precio:95,  bajo:false},
];
/* ============================================================
   PERFIL COMERCIAL (Fase 3) — valores por defecto.
   El dueño los edita desde su panel («Mi perfil») y se guardan
   en localStorage. Con backend: tabla `perfiles_negocio`.
   ============================================================ */
const PERFIL_DEF = {
  nombre:'ElectroSur', categoria:'Tecnología y accesorios',
  descripcion:'Más de 8 años llevando tecnología de calidad a Santa Cruz. Compra online con recompensas o visítanos en el local.',
  ciudad:'Santa Cruz de la Sierra', direccion:'Av. Monseñor Rivero 2350, Equipetrol',
  transporte:'Líneas 14, 42 y 60 · parada «Equipetrol Norte» a 80 m',
  lat:-17.7833, lng:-63.1821,
  telefono:'+591 700 12345', whatsapp:'+591 700 12345',
  instagram:'@electrosur.bo', facebook:'facebook.com/electrosurbo',
  horarioSemana:'9:00 – 20:00', horarioSabado:'9:00 – 14:00',
  privacidad:'publico', permitirVideos:true,
};

/* Publicaciones del negocio (sección 15 — red social comercial) */
const PUBLICACIONES = [
  {id:'PB-101', avatar:'ES', av:1, autor:'ElectroSur', rol:'Negocio', hace:'2 h', tipo:'promo', media:'watch',
   texto:'🔥 ¡Llegaron los Smartwatch Fit 2! Pantalla AMOLED y 10 días de batería. Bs 450 — y con tu compra ganas recompensas. Escríbele a nuestro asistente o al WhatsApp. 📲',
   likes:47, comentarios:[
     {autor:'Marina Vega', texto:'¡Los vi ayer en el local, hermosos! 😍', hora:'1 h'},
     {autor:'Diego Ruiz', texto:'Tienen en negro?', hora:'45 min'}]},
  {id:'PB-102', avatar:'ES', av:1, autor:'ElectroSur', rol:'Negocio', hace:'1 d', tipo:'normal', media:'store',
   texto:'Gracias a todos los que nos visitaron este fin de semana 🙌 Así se veía el local el sábado. Los esperamos de lunes a sábado en Equipetrol.',
   likes:31, comentarios:[{autor:'Casa Duarte', texto:'Siempre la mejor atención 👏', hora:'22 h'}]},
  {id:'PB-103', avatar:'MV', av:2, autor:'Marina Vega', rol:'Cliente verificado', verificado:true, hace:'3 d', tipo:'video-cliente', media:'video',
   texto:'Mi unboxing de los audífonos que compré aquí 🎧 Calidad increíble. ¡100% recomendados!',
   likes:24, comentarios:[{autor:'ElectroSur', texto:'¡Gracias Marina! 🙌 Nos alegra que los disfrutes.', hora:'2 d'}]},
];
/* ============================================================
   FEED GLOBAL DE NOTICIAS (Fase 4) — red social comercial.
   Sección 15: publicaciones de negocios y usuarios.
   Con backend: tabla `publicaciones` + `comentarios` + `reacciones`.
   ============================================================ */
const FEED_BASE = [
  {id:'NW-201', avatar:'ES', av:1, autor:'ElectroSur', tipoAutor:'negocio', rol:'Negocio Local · Tecnología', hace:'1 h', tipo:'promo', media:'megaphone',
   texto:'🔥 OFERTA DE FIN DE SEMANA: Smartwatch Fit 2 con 15% de descuento — solo Bs 382. Stock limitado. Compra desde la app y suma recompensas automáticamente. 📲',
   likes:34, comentarios:[{autor:'Lucía Ferrán', texto:'Justo lo que buscaba, ya pedí el mío 😍', hora:'30 min'},{autor:'Diego Ruiz', texto:'Hacen envíos a La Paz?', hora:'20 min'}]},
  {id:'NW-202', avatar:'MV', av:2, autor:'Marina Vega', tipoAutor:'cliente', rol:'Cliente', hace:'3 h', tipo:'video', media:'video',
   texto:'Mi pedido de Café Andino llegó en tiempo récord ⏱️ Y me gané +2 Bs de recompensa por la compra. Así se compra online 👏',
   likes:18, comentarios:[{autor:'Café Andino', texto:'¡Gracias por confiar en nosotros! ☕', hora:'2 h'}]},
  {id:'NW-203', avatar:'CA', av:3, autor:'Café Andino', tipoAutor:'negocio', rol:'Negocio Local · Alimentos', hace:'5 h', tipo:'normal', media:'coffee',
   texto:'Este viernes llega el nuevo lote de café de altura de Caranavi ☕ Reserva el tuyo escribiéndole a nuestro asistente desde el perfil. Los primeros 20 llevan molienda gratis.',
   likes:26, comentarios:[{autor:'Óscar Lamas', texto:'Yo quiero 2 kilos!', hora:'4 h'}]},
  {id:'NW-204', avatar:'SZ', av:1, autor:'SportZone', tipoAutor:'negocio', rol:'Negocio Local · Moda deportiva', hace:'8 h', tipo:'promo', media:'shirt',
   texto:'🎽 2x1 en camisetas dry-fit solo por esta semana. Válido en tienda y online. Etiqueta a esa persona que necesita renovar su ropa de gym 💪',
   likes:52, comentarios:[{autor:'Marina Vega', texto:'Voy mañana temprano!', hora:'6 h'},{autor:'Cafetería Meraki', texto:'Nos vemos allá ☕', hora:'5 h'}]},
  {id:'NW-205', avatar:'US', av:2, autor:'Urbano Store', tipoAutor:'negocio', rol:'Negocio Local · Accesorios', hace:'1 d', tipo:'normal', media:'backpack',
   texto:'Nuevo modelo de mochila urbana impermeable, ideal para la temporada de lluvias 🌧️ Resistente, con puerto USB y candado antirrobo. Ya disponible en nuestro perfil.',
   likes:21, comentarios:[]},
  {id:'NW-206', avatar:'OL', av:3, autor:'Óscar Lamas', tipoAutor:'cliente', rol:'Cliente', hace:'1 d', tipo:'normal', media:'wrench',
   texto:'Recomiendo 100% a Ferretería Central. Me asesoraron por WhatsApp en minutos y el set de herramientas llegó el mismo día. Este marketplace sí funciona 👷',
   likes:14, comentarios:[{autor:'Ferretería Central', texto:'¡Gracias Óscar! Siempre a la orden 🔧', hora:'22 h'}]},
  {id:'NW-207', avatar:'VV', av:1, autor:'Vivero Verde', tipoAutor:'negocio', rol:'Negocio Local · Hogar', hace:'2 d', tipo:'video', media:'sprout',
   texto:'Miren el time lapse de cómo crecieron nuestras suculentas esta semana 🌱 Pasa por el vivero y llévate la tuya. Cada compra te da recompensas para tu próxima planta.',
   likes:29, comentarios:[]},
];
/* ============================================================
   CRM COMPLETO (Fase 5) — sección 10 del sistema.
   Orígenes: compra, cotización o WhatsApp.
   Con backend: tabla `contactos` + `conversaciones` + `notas`.
   ============================================================ */
const CONTACTOS_CRM = [
  {id:'C-01', ini:'MV', av:1, nombre:'Marina Vega', telefono:'+591 701 23456', whatsapp:'+591 701 23456',
   email:'m.vega@correo.com', fecha:'12 ene 2025', ultimaCompra:'18 may', total:1240, pedidos:5,
   productos:['Audífonos Bluetooth Pro','Cable HDMI 2 m','Smartwatch Fit 2'],
   etiquetas:['Frecuente','Tecnología'], estado:'activo', origen:'Compra online',
   conversaciones:[{canal:'WhatsApp',fecha:'18 may',texto:'¿Tienen los audífonos en negro? 🎧'},
                   {canal:'Bot IA',fecha:'18 may',texto:'¡Sí! Quedan 4 en negro. ¿Te armo el pedido?'}]},
  {id:'C-02', ini:'CD', av:2, nombre:'Casa Duarte', telefono:'+591 702 88990', whatsapp:'+591 702 88990',
   email:'hola@casaduarte.com', fecha:'03 dic 2024', ultimaCompra:'22 may', total:5860, pedidos:12,
   productos:['Teclado mecánico RGB','Mouse inalámbrico','Webcam HD'],
   etiquetas:['Mayorista','VIP'], estado:'activo', origen:'Cotización',
   conversaciones:[{canal:'WhatsApp',fecha:'21 may',texto:'Necesito presupuesto de 10 teclados para la oficina'},
                   {canal:'WhatsApp',fecha:'21 may',texto:'Te envié la cotización COT-030 por la app ✅'}]},
  {id:'C-03', ini:'HB', av:3, nombre:'Hotel Brezo', telefono:'+591 334 56789', whatsapp:'+591 334 56789',
   email:'compras@hotelbrezo.com', fecha:'28 nov 2024', ultimaCompra:'14 abr', total:2900, pedidos:3,
   productos:['Audífonos Bluetooth Pro','TV 43"'],
   etiquetas:['Mayorista'], estado:'inactivo', origen:'Compra online',
   conversaciones:[{canal:'WhatsApp',fecha:'12 abr',texto:'Para el próximo pedido necesitamos factura a nombre del hotel'}]},
  {id:'C-04', ini:'OL', av:1, nombre:'Óscar Lamas', telefono:'+591 703 44556', whatsapp:'+591 703 44556',
   email:'oscar@correo.com', fecha:'10 may 2025', ultimaCompra:'12 may', total:410, pedidos:1,
   productos:['Mouse inalámbrico'],
   etiquetas:['Nuevo'], estado:'nuevo', origen:'WhatsApp',
   conversaciones:[{canal:'WhatsApp',fecha:'10 may',texto:'Buenas, ¿trabajan con envíos a La Paz?'},
                   {canal:'Bot IA',fecha:'10 may',texto:'¡Sí! Llega en 2-3 días hábiles. Mira el detalle en nuestro perfil 📲'}]},
  {id:'C-05', ini:'DR', av:2, nombre:'Diego Ruiz', telefono:'+591 704 11223', whatsapp:'+591 704 11223',
   email:'d.ruiz@correo.com', fecha:'19 feb 2025', ultimaCompra:'23 may', total:1080, pedidos:4,
   productos:['Cargador rápido USB-C','Smartwatch Fit 2'],
   etiquetas:['Frecuente'], estado:'activo', origen:'Compra online',
   conversaciones:[]},
  {id:'C-06', ini:'LF', av:3, nombre:'Lucía Ferrán', telefono:'+591 705 66778', whatsapp:'+591 705 66778',
   email:'lucia.f@correo.com', fecha:'20 may 2025', ultimaCompra:'—', total:0, pedidos:0,
   productos:[],
   etiquetas:['Nuevo','Sin compra'], estado:'nuevo', origen:'WhatsApp',
   conversaciones:[{canal:'WhatsApp',fecha:'20 may',texto:'Hola! Vi su promo de smartwatch, aún la tienen? 🤔'},
                   {canal:'Bot IA',fecha:'20 may',texto:'¡Hola! Sí, la promo está vigente hasta el domingo 🎉'},
                   {canal:'WhatsApp',fecha:'20 may',texto:'Perfecto, lo pienso y te aviso'}]},
  {id:'C-07', ini:'CM', av:1, nombre:'Cafetería Meraki', telefono:'+591 336 22110', whatsapp:'+591 336 22110',
   email:'hola@meraki.cafe', fecha:'15 ene 2025', ultimaCompra:'20 may', total:4380, pedidos:6,
   productos:['Cable HDMI 2 m','Mouse inalámbrico','Teclado mecánico RGB'],
   etiquetas:['Mayorista','Frecuente'], estado:'activo', origen:'Compra online',
   conversaciones:[{canal:'WhatsApp',fecha:'19 may',texto:'Amigo, mándame 2 teclados más para las cajas 🙌'}]},
];

/* Historial de campañas demo (Fase 5 — sección 11) */
const CAMPANAS_DEMO = [
  {id:'CP-003', nombre:'Promo Smartwatch 15% dto…', tipo:'Promoción', audiencia:'Inactivos 30 d', enviados:2, fecha:'20 may', estado:'ok', estadoTxt:'Enviada'},
  {id:'CP-002', nombre:'¡Llegaron teclados mecán…', tipo:'Imagen',     audiencia:'Todos',         enviados:7, fecha:'12 may', estado:'ok', estadoTxt:'Enviada'},
  {id:'CP-001', nombre:'Bienvenida + 10% en tu p…', tipo:'Texto',      audiencia:'Nuevos',       enviados:2, fecha:'05 may', estado:'ok', estadoTxt:'Enviada'},
];

/* Academia de Campañas — Meta Ads paso a paso (videos y PDFs) */
const ACADEMIA = [
  {modulo:'Módulo 1 · Fundamentos', lecciones:[
    {id:'AC-01', titulo:'Por qué anunciarte en Meta Ads', tipo:'video', dur:'12 min'},
    {id:'AC-02', titulo:'Crea tu Business Manager paso a paso', tipo:'video', dur:'15 min'},
    {id:'AC-03', titulo:'Glosario esencial de publicidad', tipo:'pdf', dur:'PDF · 8 págs'},
  ]},
  {modulo:'Módulo 2 · Públicos que compran', lecciones:[
    {id:'AC-04', titulo:'Define tu cliente ideal en 20 minutos', tipo:'video', dur:'14 min'},
    {id:'AC-05', titulo:'Públicos personalizados desde tu CRM de NEXO', tipo:'video', dur:'11 min'},
    {id:'AC-06', titulo:'Lookalike: encuentra clientes como los tuyos', tipo:'video', dur:'9 min'},
  ]},
  {modulo:'Módulo 3 · Creativos que venden', lecciones:[
    {id:'AC-07', titulo:'Fotos de producto con el celular que convierten', tipo:'video', dur:'16 min'},
    {id:'AC-08', titulo:'Videos cortos: guion en 3 pasos', tipo:'video', dur:'13 min'},
    {id:'AC-09', titulo:'Copywriting: palabras que hacen clic', tipo:'pdf', dur:'PDF · 12 págs'},
  ]},
  {modulo:'Módulo 4 · Presupuesto y resultados', lecciones:[
    {id:'AC-10', titulo:'Cuánto invertir en tu primera campaña', tipo:'video', dur:'10 min'},
    {id:'AC-11', titulo:'Lee tus métricas y optimiza', tipo:'video', dur:'17 min'},
    {id:'AC-12', titulo:'Checklist final antes de publicar', tipo:'pdf', dur:'PDF · 2 págs'},
  ]},
];
/* ============================================================
   FASE 8a — Conversaciones del agente WhatsApp + preguntas demo
   ============================================================ */
const CONVERSACIONES_WA = [
  {id:'WA-1', ini:'MV', av:1, nombre:'Marina Vega', telefono:'+591 701 23456', noLeidos:2, mensajes:[
    {de:'cli', texto:'Hola! ¿Tienen el Smartwatch Fit 2?', hora:'09:41'},
    {de:'ia',  texto:'¡Hola Marina! 👋 Sí: Bs 450, quedan 9 unidades y ganas +1 Bs de recompensa. ¿Te lo preparo?', hora:'09:41'},
    {de:'cli', texto:'Me interesa… ¿hay descuento por 2 unidades?', hora:'09:43'},
  ]},
  {id:'WA-2', ini:'CD', av:2, nombre:'Casa Duarte', telefono:'+591 702 88990', noLeidos:0, mensajes:[
    {de:'cli', texto:'Buenas, necesito 10 teclados mecánicos para la oficina', hora:'07:52'},
    {de:'ia',  texto:'¡Claro! Cotización por volumen con 5% dto.: 10 × Teclado mecánico RGB — Bs 2.185 💳 La tenés también en tu panel para aceptar y pagar.', hora:'07:53'},
  ]},
  {id:'WA-3', ini:'OL', av:3, nombre:'Óscar Lamas', telefono:'+591 703 44556', noLeidos:1, mensajes:[
    {de:'cli', texto:'¿Hacen envíos a La Paz? 🤔', hora:'18:20'},
    {de:'ia',  texto:'¡Sí! Llega en 2-3 días hábiles por courier 🚚 El costo aparece al momento de pagar.', hora:'18:21'},
  ]},
  {id:'WA-4', ini:'LF', av:2, nombre:'Lucía Ferrán', telefono:'+591 705 66778', noLeidos:0, mensajes:[
    {de:'cli', texto:'Hola, vi su promo del smartwatch 👀', hora:'15:02'},
    {de:'ia',  texto:'¡Hola Lucía! La promo está vigente hasta el domingo 🎉 ¿Querés que te reserve uno?', hora:'15:03'},
  ]},
];

const PREGUNTAS_ENTRANTES = [
  'Hola! ¿Qué precios tienen?',
  '¿Tienen audífonos bluetooth?',
  'Quiero comprar el Smartwatch Fit 2',
  '¿Dónde están ubicados?',
  '¿Aceptan Binance como pago?',
  'Me puede cotizar 5 cables HDMI?',
];
/* ============================================================
   FASE 8b — Cotizaciones (regla 24) + datos de filtro
   ============================================================ */
const COTIZACIONES_DEMO = [
  {id:'COT-031', cliente:'Marina Vega', negocio:'ElectroSur', producto:'Smartwatch Fit 2',        cantidad:3,  precioUnit:null,  precioPropuesto:null, respuesta:'', estado:'pendiente',   fecha:'hoy'},
  {id:'COT-030', cliente:'Casa Duarte', negocio:'ElectroSur', producto:'Teclado mecánico RGB',    cantidad:10, precioUnit:218.5, precioPropuesto:null, respuesta:'Precio por volumen con 5% de descuento, válido 7 días.', estado:'respondida', fecha:'ayer'},
  {id:'COT-029', cliente:'Hotel Brezo',  negocio:'ElectroSur', producto:'Audífonos Bluetooth Pro',cantidad:20, precioUnit:135,   precioPropuesto:null, respuesta:'Precio mayorista especial para hoteles.', estado:'aceptada', fecha:'22 may'},
  {id:'COT-028', cliente:'Óscar Lamas',  negocio:'ElectroSur', producto:'Mouse inalámbrico',      cantidad:2,  precioUnit:80,    precioPropuesto:null, respuesta:'No podemos bajar de ese precio.', estado:'rechazada', fecha:'20 may'},
  {id:'COT-027', cliente:'Lucía Ferrán', negocio:'ElectroSur', producto:'Cable HDMI 2 m',         cantidad:5,  precioUnit:45,    precioPropuesto:38,   respuesta:'', estado:'negociacion', fecha:'hoy'},
];