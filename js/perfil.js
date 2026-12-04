/* ================================================================
   NEXO · PERFIL PÚBLICO DEL NEGOCIO (Fase 3)
   Lo que ve cualquier CLIENTE: ubicación, cómo llegar, contactos,
   horarios, productos, publicaciones (❤️ 💬) y el BOT cotizador.
   El bot SOLO responde con datos reales (regla: nunca inventa).
   ================================================================ */
lucide.createIcons();

/* ---------- toast ---------- */
let toastTimer;
function toast(msg){
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('visible'), 2800);
}
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-toast]');
  if (b) toast(b.dataset.toast);
});

/* ---------- 1. Datos del perfil (editable desde el panel) ---------- */
const P = Object.assign({}, PERFIL_DEF, JSON.parse(localStorage.getItem('nexo_perfil_negocio') || '{}'));
const mapsURL = `https://www.google.com/maps/dir/?api=1&destination=${P.lat},${P.lng}`;
const waURL   = `https://wa.me/${P.whatsapp.replace(/[^0-9]/g,'')}`;
document.getElementById('bot-nombre').textContent = 'Asistente de ' + P.nombre;

/* ¿Abierto ahora? — calculado con la HORA REAL del dispositivo */
function estaAbierto(){
  const d = new Date(), dia = d.getDay(), h = d.getHours() + d.getMinutes()/60;
  if (dia === 0) return false;
  return h >= 9 && h < (dia === 6 ? 14 : 20);
}

/* ---------- 2. Catálogo visible: propios + reventa publicada ---------- */
const PERFIL_PRODUCTOS = (() => {
  const propios = PRODUCTOS.filter(p => p.negocio === 'ElectroSur');
  let reventa = [];
  try {
    (JSON.parse(localStorage.getItem('nexo_mi_tienda')) || []).forEach(t => {
      const p = PRODUCTOS_REVENTA.find(x => x.id === t.id);
      if (p) reventa.push({id:p.id, nombre:p.nombre, categoria:p.categoria, precio:t.precio, promo:null, stock:99, negocio:P.nombre, recompensa:t.recompensa, icono:p.icono});
    });
  } catch(e){}
  return propios.concat(reventa);
})();

/* ---------- 3. Reacciones persistentes (❤️ y comentarios) ---------- */
let reacciones = JSON.parse(localStorage.getItem('nexo_reacciones') || '{}');
const reaccionDe = id => reacciones[id] || (reacciones[id] = {gustado:false, comentarios:[]});
const guardarReacciones = () => localStorage.setItem('nexo_reacciones', JSON.stringify(reacciones));
let videosCliente = JSON.parse(localStorage.getItem('nexo_videos_cliente') || '[]');

/* ---------- 4. Render del perfil ---------- */
function render(){
  const w = document.getElementById('perfil-wrap');

  /* Privacidad: perfil privado → pantalla de candado */
  if (P.privacidad === 'privado'){
    w.innerHTML = `
      <div class="perfil-bloqueado">
        <span class="bloqueado-ico"><i data-lucide="lock"></i></span>
        <h1>Este perfil es privado</h1>
        <p>${P.nombre} configuró su perfil como privado. Solo el negocio puede ver esta información.</p>
        <a class="btn btn-primario" href="panel.html"><i data-lucide="arrow-left"></i>Volver al panel</a>
      </div>`;
    lucide.createIcons();
    return;
  }

  const abierto = estaAbierto();
  const privTxt = P.privacidad === 'amigos' ? 'Solo amigos' : 'Público';

  w.innerHTML = `
    <div class="cover">
      <span class="cover-estado badge ${abierto?'ok':'alerta'}">${abierto?'abierto ahora':'cerrado ahora'}</span>
    </div>

    <div class="perfil-cab">
      <div class="perfil-id">
        <span class="perfil-logo"><i data-lucide="zap"></i></span>
        <div class="perfil-datos">
          <h1>${P.nombre} <span class="sello"><i data-lucide="badge-check"></i>Verificado</span></h1>
          <p class="perfil-meta">${P.categoria} · ${P.ciudad} · <span class="mono">${privTxt}</span></p>
          <p class="perfil-desc">${P.descripcion}</p>
        </div>
      </div>
      <div class="perfil-botones">
        <a class="btn btn-what" href="${waURL}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>WhatsApp</a>
        <a class="btn btn-sec" href="tel:${P.telefono.replace(/\s/g,'')}"><i data-lucide="phone"></i>Llamar</a>
        <a class="btn btn-sec" href="${mapsURL}" target="_blank" rel="noopener"><i data-lucide="navigation"></i>Cómo llegar</a>
        <button class="btn btn-primario" id="btn-seguir"><i data-lucide="user-plus"></i>Seguir</button>
      </div>
    </div>

    <div class="seccion">
      <div class="seccion-cab"><h2>Información</h2></div>
      <div class="info-grid">
        <div class="info-caja"><i data-lucide="map-pin"></i><div><strong>${P.direccion}</strong><span>${P.ciudad}</span></div></div>
        <div class="info-caja"><i data-lucide="bus"></i><div><strong>Transporte cercano</strong><span>${P.transporte}</span></div></div>
        <div class="info-caja"><i data-lucide="clock"></i><div><strong>Horarios</strong><span>Lun–Vie ${P.horarioSemana} · Sáb ${P.horarioSabado}</span></div></div>
        <div class="info-caja"><i data-lucide="share-2"></i><div><strong>Redes y contacto</strong>
          <a href="${waURL}" target="_blank" rel="noopener">WhatsApp</a> ·
          <a href="https://instagram.com/${P.instagram.replace('@','')}" target="_blank" rel="noopener">Instagram</a> ·
          <a href="https://${P.facebook}" target="_blank" rel="noopener">Facebook</a></div></div>
      </div>
      <div class="mapa">
        <div class="mapa-pin"><span class="pin-globo">${P.nombre}</span><div class="pin-pata"></div><div class="pin-circulo"></div></div>
        <div class="mapa-pie">
          <div><strong class="mono" style="font-size:12px">${P.lat.toFixed(4)}, ${P.lng.toFixed(4)}</strong>
            <p style="font-size:12px;color:var(--tinta-suave)">Ubicación GPS registrada · a 2,4 km de ti (demo)</p></div>
          <a class="btn btn-primario" href="${mapsURL}" target="_blank" rel="noopener"><i data-lucide="navigation"></i>Cómo llegar</a>
        </div>
      </div>
    </div>

    <div class="seccion">
      <div class="seccion-cab"><h2>Productos disponibles</h2><span class="panel-meta">${PERFIL_PRODUCTOS.length} referencias</span></div>
      <div class="grid-productos">
        ${PERFIL_PRODUCTOS.map(p => `
          <article class="tarjeta-prod">
            <div class="tp-img"><i data-lucide="${p.icono}"></i>
              ${p.promo ? `<span class="tp-promo">-${Math.round((1-p.promo/p.precio)*100)}%</span>` : ''}</div>
            <div class="tp-info">
              <p class="tp-cat">${p.categoria}</p>
              <h3 class="tp-nombre">${p.nombre}</h3>
              <p class="tp-negocio"><i data-lucide="gift"></i><b>+${p.recompensa} Bs de recompensa</b></p>
              <p class="tp-precio">${p.promo ? `<s class="tp-old">Bs ${p.precio}</s><b>Bs ${p.promo}</b>` : `<b>Bs ${p.precio}</b>`}
                <span class="tp-stock">${p.stock>10?'disponible':'¡últimas '+p.stock+'!'}</span></p>
              <div class="mt-fila-btn">
                <button class="btn btn-primario tp-agg" onclick="cotizarDesdeProducto('${p.id}')"><i data-lucide="message-square-quote"></i>Cotizar</button>
                <button class="btn tp-agg" style="background:var(--tinta);color:var(--claro)" onclick="comprar('${p.id}')"><i data-lucide="cart-plus"></i>Comprar</button>
              </div>
            </div>
          </article>`).join('')}
      </div>
    </div>

    <div class="seccion">
      <div class="seccion-cab"><h2>Publicaciones</h2>
        ${P.permitirVideos
          ? '<button class="btn btn-sec" id="btn-subir-video"><i data-lucide="video"></i>Subir video (clientes)</button>'
          : '<span class="panel-meta">Este negocio no permite videos de clientes</span>'}
      </div>
      <div id="posts"></div>
    </div>`;

  renderPosts();
  lucide.createIcons();

  document.getElementById('btn-seguir').addEventListener('click', function(){
    const sig = this.classList.toggle('siguiendo');
    this.innerHTML = sig ? '<i data-lucide="check"></i>Siguiendo' : '<i data-lucide="user-plus"></i>Seguir';
    lucide.createIcons();
    toast(sig ? `Ahora sigues a ${P.nombre}` : 'Dejaste de seguir');
  });
  const bv = document.getElementById('btn-subir-video');
  if (bv) bv.addEventListener('click', subirVideo);
}

/* ---------- 5. Publicaciones con ❤️ y comentarios ---------- */
function renderPosts(){
  const todas = PUBLICACIONES.concat(videosCliente, JSON.parse(localStorage.getItem('nexo_feed_mias') || '[]'));
  document.getElementById('posts').innerHTML = todas.map(post => {
    const r = reaccionDe(post.id);
    const likes = post.likes + (r.gustado ? 1 : 0);
    const comentarios = (post.comentarios || []).concat(r.comentarios);
    return `
    <article class="post">
      <header class="post-cab">
        <span class="av-gr av-${post.av}">${post.avatar}</span>
        <div><strong>${post.autor}</strong>
          <p class="post-rol">${post.rol}${post.verificado ? ' · compra verificada ✓' : ''} · ${post.hace}</p></div>
        ${post.tipo === 'video-cliente' ? '<span class="badge curso" style="margin-left:auto">video de cliente</span>' : ''}
      </header>
      <p class="post-txt">${post.texto}</p>
      <div class="post-media"><i data-lucide="${post.media}"></i></div>
      <div class="post-acciones">
        <button class="pa-btn ${r.gustado?'gustado':''}" data-like="${post.id}">
          <i data-lucide="heart"></i><span>${likes}</span></button>
        <button class="pa-btn" data-comentar="${post.id}"><i data-lucide="message-circle"></i>Comentar</button>
        <button class="pa-btn" data-toast="Compartido en tu perfil (demo)"><i data-lucide="send"></i>Compartir</button>
      </div>
      <div class="post-comentarios">
        ${comentarios.map(c => `<p class="comentario"><b>${c.autor}</b> ${c.texto} <span class="mono">${c.hora||''}</span></p>`).join('')}
      </div>
      <form class="form-comentario" hidden data-form="${post.id}">
        <input type="text" placeholder="Escribe un comentario…" data-input="${post.id}" required>
        <button class="btn btn-primario" type="submit"><i data-lucide="send"></i></button>
      </form>
    </article>`;
  }).join('');
  lucide.createIcons();
}

/* Eventos delegados a nivel documento (sobreviven a los re-renders) */
document.addEventListener('click', e=>{
  const like = e.target.closest('[data-like]');
  if (like){
    const r = reaccionDe(like.dataset.like);
    r.gustado = !r.gustado;
    guardarReacciones();
    renderPosts();
    return;
  }
  const com = e.target.closest('[data-comentar]');
  if (com){
    const f = document.querySelector(`[data-form="${com.dataset.comentar}"]`);
    f.hidden = !f.hidden;
    if (!f.hidden) f.querySelector('input').focus();
  }
});
document.addEventListener('submit', e=>{
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const input = form.querySelector('input');
  const txt = input.value.trim();
  if (!txt) return;
  reaccionDe(form.dataset.form).comentarios.push({autor:'Tú', texto:txt, hora:'ahora'});
  guardarReacciones();
  renderPosts();
  toast('Comentario publicado');
});

/* Regla 16: solo clientes con compra verificada suben videos */
function subirVideo(){
  const pedidos = JSON.parse(localStorage.getItem('nexo_pedidos') || '[]');
  if (!pedidos.length){
    toast('🔒 Solo clientes que ya compraron pueden subir videos aquí');
    return;
  }
  videosCliente.unshift({
    id:'VC-' + Date.now(), avatar:'TÚ', av:1, autor:'Tú (cliente)', rol:'Cliente verificado',
    verificado:true, hace:'ahora', tipo:'video-cliente', media:'video',
    texto:'🎬 ¡Mi nueva compra llegó! Mira el unboxing. (video de demostración)',
    likes:0, comentarios:[]
  });
  localStorage.setItem('nexo_videos_cliente', JSON.stringify(videosCliente));
  renderPosts();
  toast('Video publicado — compra verificada ✓');
}

/* ---------- 6. BOT del negocio — responde SOLO con datos reales ---------- */
function burbujaBot(txt, quien){
  const msjs = document.getElementById('bot-msjs');
  const div = document.createElement('div');
  div.className = 'burbuja ' + quien;
  div.textContent = txt;
  msjs.appendChild(div);
  msjs.scrollTop = msjs.scrollHeight;
}

function respuestaBot(texto){
  const t = texto.toLowerCase();
  const prod = PERFIL_PRODUCTOS.find(p => t.includes(p.nombre.toLowerCase().slice(0, 6)));
  if (prod){
    const precio = prod.promo || prod.precio;
    return `El ${prod.nombre} está a Bs ${precio} y tenemos ${prod.stock} disponibles. Con tu compra ganas +${prod.recompensa} Bs de recompensa. ¿Te armo la cotización? Dime la cantidad que necesitas 🙂`;
  }
  if (t.includes('cotiz')) return '¡Claro! 📝 Dime el nombre del producto y la cantidad. Te preparo la cotización al instante y, si prefieres, te derivo con un asesor del negocio.';
  if (t.includes('precio') || t.includes('cuánto') || t.includes('cuanto') || t.includes('vale'))
    return 'Precios de hoy: ' + PERFIL_PRODUCTOS.slice(0,3).map(p=>`${p.nombre} — Bs ${p.promo||p.precio}`).join(' · ') + `. Tenemos ${PERFIL_PRODUCTOS.length} referencias en catálogo. ¿Cuál te interesa?`;
  if (t.includes('stock') || t.includes('disponib') || t.includes('hay'))
    return 'Stock verificado ahora: ' + PERFIL_PRODUCTOS.slice(0,3).map(p=>`${p.nombre} (${p.stock} uds)`).join(' · ') + ' ✔';
  if (t.includes('ubic') || t.includes('dónde') || t.includes('donde') || t.includes('direcc') || t.includes('llegar'))
    return `📍 Estamos en ${P.direccion}, ${P.ciudad}. ${P.transporte}. Toca «Cómo llegar» y te abro el mapa.`;
  if (t.includes('horario') || t.includes('abierto') || t.includes('atiende'))
    return `🕒 Atendemos lunes a viernes de ${P.horarioSemana} y sábados de ${P.horarioSabado}. ${estaAbierto() ? 'Ahora mismo estamos ABIERTOS 😉' : 'En este momento estamos cerrados.'}`;
  if (t.includes('pago') || t.includes('tarjeta') || t.includes('binance') || t.includes('transferen'))
    return '💳 Aceptamos tarjeta, transferencia y Binance. Además puedes pagar parte con tus recompensas acumuladas.';
  if (t.includes('hola') || t.includes('buenas') || t.includes('buenos') || t.includes('hey'))
    return `¡Hola! 👋 Soy el asistente de ${P.nombre}. Puedo darte precios, stock, cotizaciones, ubicación y horarios. ¿Qué necesitas?`;
  return 'Puedo ayudarte con: 💰 precios · 📦 stock · 📝 cotizaciones · 📍 ubicación · 🕒 horarios · 💳 pagos. Escríbeme lo que buscas.';
}

function enviarAlBot(texto){
  texto = texto.trim();
  if (!texto) return;
  burbujaBot(texto, 'usuario');
  document.getElementById('bot-input').value = '';
  const msjs = document.getElementById('bot-msjs');
  const typing = document.createElement('div');
  typing.className = 'burbuja ia escribiendo';
  typing.innerHTML = '<i></i><i></i><i></i>';
  msjs.appendChild(typing);
  msjs.scrollTop = msjs.scrollHeight;
  setTimeout(()=>{ typing.remove(); burbujaBot(respuestaBot(texto), 'ia'); }, 700 + Math.random()*600);
}

function cotizarDesdeProducto(id){
  document.body.classList.add('bot-abierto');
  const p = PERFIL_PRODUCTOS.find(x => x.id === id);
  if (p) enviarAlBot(`Hola, quiero cotizar el ${p.nombre}`);
}

/* "Pago en el mismo lugar": agrega al carrito y abre el checkout */
function comprar(id){
  const p = PERFIL_PRODUCTOS.find(x => x.id === id);
  if (!p) return;
  let items = [];
  try { items = JSON.parse(localStorage.getItem('nexo_carrito')) || []; } catch(e){}
  const ya = items.find(i => i.id === id);
  if (ya) ya.cantidad++;
  else items.push({id:p.id, nombre:p.nombre, precio:p.promo||p.precio, cantidad:1, negocio:P.nombre, recompensa:p.recompensa});
  localStorage.setItem('nexo_carrito', JSON.stringify(items));
  toast('Agregado a tu carrito — abriendo el pago…');
  setTimeout(()=> location.href = 'panel.html?autoabrir=1', 900);
}

/* Eventos del bot */
document.getElementById('bot-fab').addEventListener('click', ()=>
  document.body.classList.toggle('bot-abierto'));
document.getElementById('bot-cerrar').addEventListener('click', ()=>
  document.body.classList.remove('bot-abierto'));
document.getElementById('bot-form').addEventListener('submit', e=>{
  e.preventDefault();
  enviarAlBot(document.getElementById('bot-input').value);
});
document.querySelectorAll('[data-pregunta-bot]').forEach(b =>
  b.addEventListener('click', ()=> enviarAlBot(b.dataset.preguntaBot)));

/* ---------- Arranque ---------- */
render();
burbujaBot(`¡Hola! 👋 Soy el asistente de ${P.nombre}. Pregúntame por precios, stock o pide una cotización.`, 'ia');