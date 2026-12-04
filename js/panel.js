/* ================================================================
   NEXO · Lógica del panel: roles, menú dinámico, navegación, renders
   ================================================================ */
lucide.createIcons();

/* ---------- 1. Estado de sesión (demo con localStorage) ---------- */
const rol = localStorage.getItem('nexo_rol') || 'cliente';
const nombreUsuario = localStorage.getItem('nexo_usuario') || 'Invitado';
const INFO_ROL = {
  cliente:   { etiqueta:'Usuario',        ini:'US' },
  negocio:   { etiqueta:'Negocio Local',  ini:'NL' },
  empresario:{ etiqueta:'Empresario',     ini:'EM' },
};

/* Fecha real en la topbar */
const f = new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
document.getElementById('fecha').textContent = f.charAt(0).toUpperCase() + f.slice(1);

/* Datos del pie de sidebar + saludo */
document.getElementById('pie-avatar').textContent = INFO_ROL[rol].ini;
document.getElementById('pie-nombre').textContent = nombreUsuario;
document.getElementById('pie-rol').textContent = INFO_ROL[rol].etiqueta;
const saludo = document.getElementById('nombre-usuario');
if (saludo) saludo.textContent = nombreUsuario;
const nombrePerfil = document.getElementById('f-cli-nombre');
if (nombrePerfil) nombrePerfil.value = nombreUsuario;

/* ---------- 2. MENÚS POR ROL (regla 33 del prompt) ---------- */
const MENUS = {
  cliente: [
    {tipo:'item', num:'01', icono:'house',        texto:'Inicio',       pantalla:'cli-inicio',      modulo:'Panel',       nombre:'Inicio'},
    {tipo:'item', num:'02', icono:'shopping-bag', texto:'Marketplace', pantalla:'marketplace',     modulo:'Tienda',      nombre:'Marketplace'},
    {tipo:'item', num:'03', icono:'newspaper',    texto:'Noticias',    pantalla:'noticias',        modulo:'Comunidad',    nombre:'Noticias'},
    {tipo:'item', num:'04', icono:'package',      texto:'Mis pedidos', pantalla:'cli-pedidos',     modulo:'Tienda',       nombre:'Mis pedidos'},
    {tipo:'item', num:'05', icono:'file-text',    texto:'Cotizaciones',  pantalla:'cli-cotizaciones', modulo:'Tienda',       nombre:'Cotizaciones'},
    {tipo:'item', num:'06', icono:'gift',         texto:'Recompensas',   pantalla:'cli-recompensas',  modulo:'Fidelización', nombre:'Recompensas'},
    {tipo:'item', num:'07', icono:'rocket',       texto:'Vender online', pantalla:'cli-vendedor',     modulo:'Emprende',     nombre:'Vender online'},
    {tipo:'item', num:'08', icono:'user-round',   texto:'Mi perfil',     pantalla:'cli-perfil',       modulo:'Cuenta',       nombre:'Mi perfil'},
  ],
  negocio: [
    {tipo:'item', num:'01', icono:'layout-dashboard', texto:'Dashboard',  pantalla:'neg-inicio',  modulo:'Negocio Local', nombre:'Dashboard'},
    {tipo:'item', num:'02', icono:'user-round',  texto:'Mi perfil',     pantalla:'neg-perfil',      modulo:'Negocio Local', nombre:'Mi perfil comercial'},
    {tipo:'modulo', num:'03', icono:'boxes', texto:'Inventario', abierto:true, subs:[
      {texto:'Productos',   pantalla:'neg-productos',   modulo:'Inventario', nombre:'Productos'},
      {texto:'Movimientos', pantalla:'neg-movimientos', modulo:'Inventario', nombre:'Movimientos'},
    ]},
    {tipo:'item', num:'04', icono:'store',      texto:'Marketplace',    pantalla:'neg-marketplace',  modulo:'Reventa',   nombre:'Marketplace'},
    {tipo:'item', num:'05', icono:'newspaper',  texto:'Noticias',       pantalla:'noticias',         modulo:'Comunidad', nombre:'Noticias'},
    {tipo:'item', num:'06', icono:'package',    texto:'Pedidos',        pantalla:'neg-pedidos',      modulo:'Ventas',    nombre:'Pedidos'},
    {tipo:'modulo', num:'07', icono:'users', texto:'CRM y Marketing', abierto:true, subs:[
      {texto:'Contactos',              pantalla:'neg-clientes',  modulo:'CRM', nombre:'Contactos'},
      {texto:'Campañas · Remarketing', pantalla:'neg-campanas',  modulo:'CRM', nombre:'Campañas'},
      {texto:'Academia de Campañas',   pantalla:'neg-academia',  modulo:'CRM', nombre:'Academia'},
    ]},
    {tipo:'item', num:'08', icono:'file-text',      texto:'Cotizaciones',     pantalla:'neg-cotizaciones', modulo:'Ventas',   nombre:'Cotizaciones'},
    {tipo:'item', num:'09', icono:'bot-message-square', texto:'WhatsApp · Agente', pantalla:'wa-agente',  modulo:'Comunicación', nombre:'WhatsApp · Agente'},
    {tipo:'item', num:'10', icono:'sparkles',       texto:'Asistente IA',     pantalla:'ia',               modulo:'IA',       nombre:'Asistente IA'},
    {tipo:'item', num:'11', icono:'settings',       texto:'Ajustes',          pantalla:'ajustes',          modulo:'Sistema',  nombre:'Ajustes'},
  ],
  empresario: [
    {tipo:'item', num:'01', icono:'layout-dashboard', texto:'Dashboard', pantalla:'emp-inicio', modulo:'Empresario', nombre:'Dashboard ejecutivo'},
    {tipo:'modulo', num:'02', icono:'boxes', texto:'Inventario', abierto:true, subs:[
      {texto:'Productos mayoristas', pantalla:'emp-productos',   modulo:'Inventario', nombre:'Productos mayoristas'},
      {texto:'Movimientos',          pantalla:'emp-movimientos', modulo:'Inventario', nombre:'Movimientos'},
    ]},
    {tipo:'modulo', num:'03', icono:'network', texto:'Ecosistema', abierto:true, subs:[
      {texto:'Mis negocios', pantalla:'emp-negocios', modulo:'Ecosistema', nombre:'Mis negocios'},
      {texto:'Referidos',    pantalla:'emp-referidos',modulo:'Ecosistema', nombre:'Referidos'},
    ]},
    {tipo:'item', num:'04', icono:'shopping-bag', texto:'Marketplace', pantalla:'marketplace',  modulo:'Tienda',     nombre:'Marketplace'},
    {tipo:'item', num:'05', icono:'newspaper',    texto:'Noticias',    pantalla:'noticias',     modulo:'Comunidad',  nombre:'Noticias'},
    {tipo:'item', num:'06', icono:'wallet',       texto:'Finanzas',    pantalla:'emp-finanzas', modulo:'Finanzas',   nombre:'Finanzas'},
    {tipo:'modulo', num:'07', icono:'users', texto:'CRM y Marketing', subs:[
      {texto:'Contactos',              pantalla:'neg-clientes', modulo:'CRM', nombre:'Contactos'},
      {texto:'Campañas · Remarketing', pantalla:'neg-campanas', modulo:'CRM', nombre:'Campañas'},
      {texto:'Academia de Campañas',   pantalla:'neg-academia', modulo:'CRM', nombre:'Academia'},
    ]},
    {tipo:'item', num:'08', icono:'bot-message-square', texto:'WhatsApp · Agente', pantalla:'wa-agente', modulo:'Comunicación', nombre:'WhatsApp · Agente'},
    {tipo:'item', num:'09', icono:'sparkles',    texto:'Asistente IA', pantalla:'ia',      modulo:'IA',      nombre:'Asistente IA'},
    {tipo:'item', num:'10', icono:'settings',    texto:'Ajustes',      pantalla:'ajustes', modulo:'Sistema', nombre:'Ajustes'},
  ],
};

function renderMenu(){
  const nav = document.getElementById('nav');
  nav.innerHTML = MENUS[rol].map(item=>{
    if (item.tipo === 'item'){
      return `<button class="nav-item" data-pantalla="${item.pantalla}" data-modulo="${item.modulo}" data-nombre="${item.nombre}">
        <span class="num">${item.num}</span><i data-lucide="${item.icono}"></i><span>${item.texto}</span></button>`;
    }
    const abierto = item.abierto ? ' abierto' : '';
    return `<div class="modulo${abierto}">
      <button class="nav-item modulo-cab" aria-expanded="${item.abierto?'true':'false'}">
        <span class="num">${item.num}</span><i data-lucide="${item.icono}"></i><span>${item.texto}</span>
        <i data-lucide="chevron-down" class="chev"></i></button>
      <div class="submodulo"><ul>${item.subs.map(s=>
        `<li><button class="nav-sub" data-pantalla="${s.pantalla}" data-modulo="${s.modulo}" data-nombre="${s.nombre}">${s.texto}</button></li>`).join('')}</ul></div>
    </div>`;
  }).join('');
  lucide.createIcons();
}

/* ---------- 3. Navegación entre pantallas ---------- */
function irAPantalla(id, modulo, nombre, btn){
  document.querySelectorAll('.pantalla').forEach(p=>p.classList.remove('activa'));
  const destino = document.getElementById('pantalla-' + id);
  if (destino) destino.classList.add('activa');
  document.getElementById('miga-modulo').textContent = modulo;
  document.getElementById('miga-pantalla').textContent = nombre;
  document.querySelectorAll('#nav .nav-item, #nav .nav-sub').forEach(b=>b.classList.remove('activo'));
  if (btn) btn.classList.add('activo');
  document.body.classList.remove('nav-abierta');
  window.scrollTo({top:0});
}

document.getElementById('nav').addEventListener('click', e=>{
  const destino = e.target.closest('[data-pantalla]');
  if (destino){
    irAPantalla(destino.dataset.pantalla, destino.dataset.modulo, destino.dataset.nombre, destino);
    return;
  }
  const cab = e.target.closest('.modulo-cab');
  if (cab){
    const mod = cab.parentElement;
    mod.classList.toggle('abierto');
    cab.setAttribute('aria-expanded', mod.classList.contains('abierto'));
  }
});

/* Menú móvil */
document.getElementById('btn-menu').addEventListener('click', ()=>document.body.classList.add('nav-abierta'));
document.getElementById('overlay').addEventListener('click', ()=>document.body.classList.remove('nav-abierta'));

/* ---------- 4. Toast global ---------- */
let toastTimer;
function toast(msg){
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('visible'), 2600);
}
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-toast]');
  if (b) toast(b.dataset.toast);
});

/* ---------- 5. Helpers de render ---------- */
const badge = (clase, txt) => `<span class="badge ${clase}">${txt}</span>`;
const progreso = v => `<div class="td-progreso"><span class="mini-barra"><i style="width:${v}%"></i></span><span class="pct">${v}%</span></div>`;
const bs = n => 'Bs ' + n.toLocaleString('es-BO');

/* ---------- 6. Marketplace (Fase 8b: filtros + orden, regla 8) ---------- */
let filtroCat = 'Todos', textoMP = '';
let mpPrecio = 'todos', mpCiudad = 'todas', mpOrden = 'destacados';
const ciudadDe = p => (p.ubicacion || 'Santa Cruz').split('·')[0].trim();
const precioDe = p => p.promo || p.precio;

function baseMP(){
  return (rol === 'cliente' && typeof MiTienda !== 'undefined')
    ? PRODUCTOS.concat(MiTienda.publicados()) : PRODUCTOS;
}

function renderChipsMP(){
  const cats = ['Todos', ...new Set(baseMP().map(p => p.categoria))];
  document.getElementById('mp-chips').innerHTML =
    cats.map(c => `<button class="chip${c===filtroCat?' activo':''}" data-cat="${c}">${c}</button>`).join('');
}

function renderFiltrosMP(){
  const ciudades = [...new Set(baseMP().map(ciudadDe))];
  document.getElementById('mp-filtros').innerHTML = `
    <button class="chip${mpPrecio==='todos'?' activo':''}" data-mprecio="todos">Todos los precios</button>
    <button class="chip${mpPrecio==='b1'?' activo':''}" data-mprecio="b1">Hasta Bs 100</button>
    <button class="chip${mpPrecio==='b2'?' activo':''}" data-mprecio="b2">Bs 100–250</button>
    <button class="chip${mpPrecio==='b3'?' activo':''}" data-mprecio="b3">Más de Bs 250</button>
    <select id="mp-ciudad">
      <option value="todas">📍 Todas las ciudades</option>
      ${ciudades.map(c => `<option value="${c}" ${mpCiudad===c?'selected':''}>📍 ${c}</option>`).join('')}
    </select>
    <select id="mp-orden">
      <option value="destacados"  ${mpOrden==='destacados'?'selected':''}>✨ Destacados</option>
      <option value="precio-asc"  ${mpOrden==='precio-asc'?'selected':''}>Precio: menor a mayor</option>
      <option value="precio-desc" ${mpOrden==='precio-desc'?'selected':''}>Precio: mayor a menor</option>
      <option value="recompensa"  ${mpOrden==='recompensa'?'selected':''}>Mejor recompensa</option>
      <option value="vendidos"    ${mpOrden==='vendidos'?'selected':''}>Más vendidos</option>
    </select>`;
}

function renderGridMP(){
  let lista = baseMP().filter(p => {
    const okCat = filtroCat === 'Todos' || p.categoria === filtroCat;
    const t = (p.nombre + ' ' + p.negocio + ' ' + p.categoria).toLowerCase();
    const pr = precioDe(p);
    const okPrecio = mpPrecio === 'todos'
      || (mpPrecio === 'b1' && pr <= 100)
      || (mpPrecio === 'b2' && pr > 100 && pr <= 250)
      || (mpPrecio === 'b3' && pr > 250);
    const okCiudad = mpCiudad === 'todas' || ciudadDe(p) === mpCiudad;
    return okCat && t.includes(textoMP.toLowerCase()) && okPrecio && okCiudad;
  });

  const ORDENES = {
    'precio-asc':  (a, b) => precioDe(a) - precioDe(b),
    'precio-desc': (a, b) => precioDe(b) - precioDe(a),
    'recompensa':  (a, b) => (b.recompensa || 0) - (a.recompensa || 0),
    'vendidos':    (a, b) => (b.vendidos || 0) - (a.vendidos || 0),
    'destacados':  (a, b) => ((b.promo ? 1 : 0) - (a.promo ? 1 : 0)) || ((b.vendidos || 0) - (a.vendidos || 0)),
  };
  lista.sort(ORDENES[mpOrden]);

  document.getElementById('mp-contador').textContent = `${lista.length} de ${baseMP().length} productos`;
  document.getElementById('grid-productos').innerHTML = lista.length ? lista.map(p => `
    <article class="tarjeta-prod">
      <button class="tp-img" onclick="Detalle.abrir('${p.id}')" aria-label="Ver detalle"><i data-lucide="${p.icono}"></i>
        ${p.promo ? `<span class="tp-promo">-${Math.round((1-p.promo/p.precio)*100)}%</span>` : ''}</button>
      <div class="tp-info">
        <p class="tp-cat">${p.categoria}</p>
        <h3 class="tp-nombre" style="cursor:pointer" onclick="Detalle.abrir('${p.id}')">${p.nombre}</h3>
        <p class="tp-negocio"><i data-lucide="store"></i><a class="tp-link" href="negocio.html">${p.negocio}</a> · <b>+${p.recompensa} Bs</b></p>
        <p class="tp-precio">${p.promo ? `<s class="tp-old">Bs ${p.precio}</s><b>Bs ${p.promo}</b>` : `<b>Bs ${p.precio}</b>`}
          <span class="tp-stock">${p.stock > 10 ? 'disponible' : '¡últimas ' + p.stock + '!'}</span></p>
        <button class="btn btn-primario tp-agg" data-agregar="${p.id}"><i data-lucide="cart-plus"></i>Agregar</button>
      </div>
    </article>`).join('')
    : `<p class="vacio">Sin resultados para tu búsqueda o filtros.</p>`;
  lucide.createIcons();
}

document.getElementById('mp-chips').addEventListener('click', e=>{
  const c = e.target.closest('[data-cat]');
  if (!c) return;
  filtroCat = c.dataset.cat;
  renderChipsMP(); renderGridMP();
});
document.getElementById('mp-buscar').addEventListener('input', e=>{ textoMP = e.target.value; renderGridMP(); });

/* Carrito — la lógica vive en js/carrito.js */
document.addEventListener('click', e=>{
  const a = e.target.closest('[data-agregar]');
  if (a) Carrito.agregar(a.dataset.agregar);
  const pr = e.target.closest('[data-mprecio]');
  if (pr){ mpPrecio = pr.dataset.mprecio; renderFiltrosMP(); renderGridMP(); }
});
document.getElementById('btn-carrito').addEventListener('click', ()=>Carrito.abrir());
document.addEventListener('change', e=>{
  if (e.target.id === 'mp-ciudad'){ mpCiudad = e.target.value; renderGridMP(); }
  if (e.target.id === 'mp-orden'){ mpOrden = e.target.value; renderGridMP(); }
});

/* ---------- 7. Renders de tablas y listas ---------- */
Carrito.refrescarPantallas();   /* pedidos reales (localStorage) + demo */

renderPedidosNegocio();   /* demo + compras reales del cliente (Fase 5.5-D) */

document.getElementById('lista-negocios').innerHTML = NEGOCIOS_EMPRESARIO.map(n=>`
  <div class="lista-item"><span class="av-gr ${n.av}">${n.ini}</span>
    <div><strong>${n.nombre}</strong><p class="nota">Plan ${n.plan} · referido ${n.referido}</p></div>
    <div class="lista-dato"><span class="mono">ventas ${bs(n.ventas)}</span>${badge(n.estado,n.estadoTxt)}</div></div>`).join('');

document.getElementById('tbody-finanzas').innerHTML = MOV_FINANZAS.map(m=>`
  <tr><td class="td-num">${m.fecha}</td><td>${badge(m.clase,m.texto)}</td><td>${m.concepto}</td>
  <td class="td-num ${m.dir>0?'pos':'neg'}">${m.dir>0?'+':'−'} ${bs(m.monto)}</td></tr>`).join('');

/* ---------- 8. Buscador de productos del negocio ---------- */
document.getElementById('buscar-producto').addEventListener('input', e=>{
  const q = e.target.value.toLowerCase();
  const filas = document.querySelectorAll('#tabla-productos tbody tr[data-nombre]');
  let visibles = 0;
  filas.forEach(tr=>{
    const ok = tr.dataset.nombre.includes(q);
    tr.classList.toggle('oculto', !ok);
    if (ok) visibles++;
  });
  document.getElementById('sin-resultados').hidden = visibles !== 0;
  document.getElementById('contador-productos').textContent = `${visibles} de ${filas.length} referencias`;
});

/* ---------- 9. Chat IA (simulado) ---------- */
const pool = POOL_IA[rol] || POOL_IA.general;
const chatMsjs = document.getElementById('chat-msjs');

function burbuja(texto, quien){
  const div = document.createElement('div');
  div.className = 'burbuja ' + quien;
  div.textContent = texto;
  chatMsjs.appendChild(div);
  chatMsjs.scrollTop = chatMsjs.scrollHeight;
}
function responderIA(){
  const typing = document.createElement('div');
  typing.className = 'burbuja ia escribiendo';
  typing.innerHTML = '<i></i><i></i><i></i>';
  chatMsjs.appendChild(typing);
  chatMsjs.scrollTop = chatMsjs.scrollHeight;
  setTimeout(()=>{
    typing.remove();
    burbuja(pool[Math.floor(Math.random()*pool.length)], 'ia');
  }, 900 + Math.random()*700);
}
function enviarChat(texto){
  texto = texto.trim();
  if (!texto) return;
  burbuja(texto, 'usuario');
  document.getElementById('chat-input').value = '';
  responderIA();
}
document.getElementById('chat-form').addEventListener('submit', e=>{
  e.preventDefault();
  enviarChat(document.getElementById('chat-input').value);
});
document.querySelectorAll('[data-pregunta]').forEach(b=>
  b.addEventListener('click', ()=>enviarChat(b.dataset.pregunta)));

/* Mensaje de bienvenida */
burbuja('¡Hola! Soy tu asistente. Pregúntame por ventas, stock, clientes o comisiones. 🤖', 'ia');

/* ---------- 10. Ajustes ---------- */
const swCompacto = document.getElementById('sw-compacto');
if (localStorage.getItem('nexo_compacto') === '1'){
  document.body.classList.add('compacto');
  swCompacto.checked = true;
}
swCompacto.addEventListener('change', ()=>{
  document.body.classList.toggle('compacto', swCompacto.checked);
  localStorage.setItem('nexo_compacto', swCompacto.checked ? '1' : '0');
  toast('Modo compacto ' + (swCompacto.checked ? 'activado' : 'desactivado'));
});
document.getElementById('sel-rol').value = rol;
document.getElementById('sel-rol').addEventListener('change', e=>{
  localStorage.setItem('nexo_rol', e.target.value);
  location.reload();
});
document.getElementById('form-ajustes').addEventListener('submit', e=>{ e.preventDefault(); toast('Cambios guardados (demo)'); });
document.getElementById('form-perfil').addEventListener('submit', e=>{ e.preventDefault(); toast('Perfil actualizado (demo)'); });

/* ---------- Mi perfil comercial (Negocio Local) ---------- */
(function(){
  const form = document.getElementById('form-perfil-neg');
  if (!form) return;
  const p = Object.assign({}, PERFIL_DEF, JSON.parse(localStorage.getItem('nexo_perfil_negocio') || '{}'));
  const set = (id, v) => document.getElementById(id).value = v;
  set('np-nombre', p.nombre);           set('np-categoria', p.categoria);
  set('np-descripcion', p.descripcion); set('np-ciudad', p.ciudad);
  set('np-direccion', p.direccion);     set('np-transporte', p.transporte);
  set('np-telefono', p.telefono);       set('np-whatsapp', p.whatsapp);
  set('np-instagram', p.instagram);     set('np-facebook', p.facebook);
  set('np-horario-semana', p.horarioSemana); set('np-horario-sabado', p.horarioSabado);
  document.getElementById('sel-privacidad').value = p.privacidad;
  document.getElementById('sw-videos-clientes').checked = !!p.permitirVideos;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const v = id => document.getElementById(id).value;
    localStorage.setItem('nexo_perfil_negocio', JSON.stringify({
      nombre:v('np-nombre'), categoria:v('np-categoria'), descripcion:v('np-descripcion'),
      ciudad:v('np-ciudad'), direccion:v('np-direccion'), transporte:v('np-transporte'),
      telefono:v('np-telefono'), whatsapp:v('np-whatsapp'),
      instagram:v('np-instagram'), facebook:v('np-facebook'),
      horarioSemana:v('np-horario-semana'), horarioSabado:v('np-horario-sabado'),
      privacidad:document.getElementById('sel-privacidad').value,
      permitirVideos:document.getElementById('sw-videos-clientes').checked,
      lat:PERFIL_DEF.lat, lng:PERFIL_DEF.lng
    }));
    toast('Perfil guardado — tus clientes ya ven los cambios');
  });
})();

/* ---------- 11. Cerrar sesión ---------- */
document.getElementById('btn-salir').addEventListener('click', ()=>{
  localStorage.removeItem('nexo_rol');
  localStorage.removeItem('nexo_usuario');
  location.href = 'index.html';
});

/* ---------- 12. Arranque: menú + primera pantalla ---------- */
renderMenu();
renderChipsMP();
renderFiltrosMP();
renderGridMP();
MiTienda.refrescarTodo();
Noticias.render();
CRM.renderTodo();
document.querySelector('#nav [data-pantalla]').click();
/* Si llegamos desde «Comprar» en el perfil público → abrir el carrito */
if (new URLSearchParams(location.search).get('autoabrir')) setTimeout(()=>Carrito.abrir(), 300);