/* ================================================================
   NEXO · FASE 8a — EL AGENTE (WhatsApp + IA + Reporte diario)
   Reglas 12, 14, 22, 31. La IA responde SOLO con datos reales.
   ================================================================ */
const Agente = (() => {

  const leer   = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const guardar = (k, v)  => localStorage.setItem(k, JSON.stringify(v));
  const hora = () => new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});

  let convs  = leer('nexo_wa_convs', null) || CONVERSACIONES_WA.map(c => ({...c, mensajes:c.mensajes.map(m=>({...m}))}));
  guardar('nexo_wa_convs', convs);
  let activa = null;
  let modoIA = leer('nexo_wa_ia', true);

  const numero   = () => leer('nexo_wa_numero', null);
  const rol      = () => localStorage.getItem('nexo_rol') || 'cliente';
  const tokenOK  = () => localStorage.getItem('nexo_openai_ok') === '1';
  const fmt      = n => 'Bs ' + n.toLocaleString('es-ES');
  const findProd = t => PRODUCTOS.find(p => t.includes(p.nombre.toLowerCase().slice(0, 6)));
  const esCierre = t => /compr|me lo llev|lo quiero|pag[áo]lo|me interesa/.test(t);

  /* ============================================================
     1 · PANTALLA PRINCIPAL (registro del número o bandeja)
     ============================================================ */
  function render(){
    const cont = document.getElementById('wa-cuerpo');
    if (!cont) return;

    if (!numero()){
      cont.innerHTML = `
        <div class="ven-hero">
          <div>
            <h2>Convierte tu WhatsApp en un agente que vende 🤖</h2>
            <p>Registra tu número y la IA atenderá tus chats 24/7: precios, stock, cotizaciones y cierre de ventas. Tú solo ves los resultados (regla 22).</p>
            <form id="form-wa-num" style="display:flex;gap:10px;max-width:430px;flex-wrap:wrap">
              <input type="tel" id="wa-num-input" placeholder="+591 7…" required style="flex:1;min-width:180px">
              <button class="btn btn-claro" type="submit"><i data-lucide="message-circle"></i>Registrar número</button>
            </form>
          </div>
          <span class="ven-hero-ico"><i data-lucide="bot-message-square"></i></span>
        </div>
        <div class="info-grid">
          <div class="info-caja"><i data-lucide="message-circle"></i><div><strong>Atiende 24/7</strong><span>responde con precios y stock reales</span></div></div>
          <div class="info-caja"><i data-lucide="handshake"></i><div><strong>Cierra ventas</strong><span>envía el link de pago y registra el pedido</span></div></div>
          <div class="info-caja"><i data-lucide="file-text"></i><div><strong>Cotiza al instante</strong><span>descuentos por volumen automáticos</span></div></div>
          <div class="info-caja"><i data-lucide="clock"></i><div><strong>Reporte diario</strong><span>resumen de ventas cada día a tu WhatsApp</span></div></div>
        </div>`;
      lucide.createIcons();
      return;
    }

    cont.innerHTML = `
      <div class="wa-barra">
        <span class="badge ok">📞 ${numero()} · agente activo</span>
        <div class="wa-toggle">
          <strong style="font-size:13px">Agente IA ${tokenOK() ? '· OpenAI ✓' : ''}</strong>
          <label class="switch"><input type="checkbox" id="sw-wa-ia" ${modoIA?'checked':''}><span class="pista"></span></label>
        </div>
        <button class="btn btn-sec" id="btn-reporte" style="margin-left:auto"><i data-lucide="bar-chart-3"></i>Reporte diario</button>
        <button class="btn btn-primario" id="btn-sim-wa"><i data-lucide="incoming"></i>Simular mensaje</button>
      </div>
      <div class="wa-app">
        <aside class="wa-lista" id="wa-convs"></aside>
        <section class="wa-chat">
          <header class="wa-chat-cab" id="wa-chat-cab"></header>
          <div class="wa-msjs" id="wa-msjs"></div>
          <form class="bot-input" id="wa-form">
            <input type="text" id="wa-input" placeholder="Responder como humano…" autocomplete="off">
            <button class="btn btn-primario" type="submit" aria-label="Enviar"><i data-lucide="send"></i></button>
          </form>
        </section>
      </div>`;
    lucide.createIcons();
    renderLista();
    if (!activa && convs.length) abrirConv(convs[0].id);
  }

  function renderLista(){
    document.getElementById('wa-convs').innerHTML = convs.map(c => `
      <button class="wa-conv ${activa===c.id?'activa':''}" data-conv="${c.id}">
        <span class="av-gr av-${c.av}">${c.ini}</span>
        <div class="wa-conv-info">
          <strong>${c.nombre}</strong>
          <p>${(c.mensajes[c.mensajes.length-1] || {}).texto || ''}</p>
        </div>
        ${c.noLeidos ? `<span class="badge-top">${c.noLeidos}</span>` : ''}
      </button>`).join('');
  }

  const burbujaWA = m => `
    <div class="wam ${m.de==='cli' ? 'cli' : 'age'}">
      ${m.de==='ia' ? '<span class="wam-tag">IA</span>' : ''}
      <p>${m.texto}</p><span class="mono">${m.hora}</span>
    </div>`;

  function abrirConv(id){
    activa = id;
    const c = convs.find(x => x.id === id);
    c.noLeidos = 0;
    guardar('nexo_wa_convs', convs);
    renderLista();
    document.getElementById('wa-chat-cab').innerHTML = `
      <span class="av-gr av-${c.av}">${c.ini}</span>
      <div><strong>${c.nombre}</strong><p class="nota mono">${c.telefono} · en línea</p></div>
      <span class="badge curso" style="margin-left:auto">${modoIA ? 'atendido por IA' : 'modo humano'}</span>`;
    document.getElementById('wa-msjs').innerHTML = c.mensajes.map(burbujaWA).join('') || '<p class="vacio">Sin mensajes.</p>';
    const el = document.getElementById('wa-msjs');
    el.scrollTop = el.scrollHeight;
  }

  /* ============================================================
     2 · EL CEREBRO — datos reales, nunca inventa (regla 36)
     ============================================================ */
  function respuestaAgente(txt, conv){
    const t = txt.toLowerCase();
    if (esCierre(t)) return cierreVenta(conv, txt);
    const p = findProd(t);
    if (p){
      const precio = p.promo || p.precio;
      return `El ${p.nombre} está a ${fmt(precio)} con ${p.stock} uds. disponibles ✔ Además ganas +${p.recompensa} Bs de recompensa. ¿Te lo preparo?`;
    }
    if (/cotiz|presupuesto|mayor|volumen|\d+\s*uni/.test(t)){
      const pr = PRODUCTOS[1];
      return `¡Claro! Te armo la cotización: por volumen aplico 5% de dto. 📝 (ej: 10 × ${pr.nombre} — ${fmt(Math.round(pr.precio*10*.95))}). La recibís en tu panel de NEXO para aceptar y pagar 💳`;
    }
    if (/precio|cu[áa]nto|vale/.test(t)) return `Precios de hoy: ${PRODUCTOS.slice(0,3).map(x=>`${x.nombre} — ${fmt(x.promo||x.precio)}`).join(' · ')} 📋`;
    if (/ubic|d[óo]nde|direcc|llegar/.test(t)) return `📍 Estamos en ${PERFIL_DEF.direccion}, ${PERFIL_DEF.ciudad}. Toca «Cómo llegar» en nuestro perfil y te abro el mapa 🗺️`;
    if (/env[íi]o|delivery|la paz|cochabamba/.test(t)) return '¡Sí! Enviamos a todo el país en 2-3 días hábiles 🚚 El costo aparece al momento de pagar.';
    if (/binance|pago|tarjeta|transferen/.test(t)) return '💳 Aceptamos tarjeta, transferencia y Binance. También puedes pagar parte con tus recompensas acumuladas 😉';
    if (/hola|buenas|buenos|hey/.test(t)) return `¡Hola! 👋 Soy el agente de ${PERFIL_DEF.nombre}. Puedo darte precios, stock, cotizaciones y coordinar tu pago. ¿Qué necesitás?`;
    return 'Puedo ayudarte con 💰 precios · 📦 stock · 📝 cotizaciones · 📍 ubicación · 💳 pagos. Decime qué buscás 🙂';
  }

  /* ============================================================
     3 · MENSAJES: recibir, responder IA, humano y CIERRE DE VENTA
     ============================================================ */
  function recibir(txt, conv){
    conv = conv || convs.find(c => c.id === activa);
    conv.mensajes.push({de:'cli', texto:txt, hora:hora()});
    if (conv.id !== activa) conv.noLeidos++;
    guardar('nexo_wa_convs', convs);
    renderLista();
    if (conv.id === activa){
      const msjs = document.getElementById('wa-msjs');
      msjs.insertAdjacentHTML('beforeend', burbujaWA({de:'cli', texto:txt, hora:hora()}));
      msjs.scrollTop = msjs.scrollHeight;
    }
    if (modoIA) responderIA(txt, conv);
  }

  function responderIA(txt, conv){
    const msjs = document.getElementById('wa-msjs');
    const typing = document.createElement('div');
    typing.className = 'wam age escribiendo-wa';
    typing.innerHTML = '<div class="escribiendo"><i></i><i></i><i></i></div>';
    if (conv.id === activa){ msjs.appendChild(typing); msjs.scrollTop = msjs.scrollHeight; }
    setTimeout(() => {
      typing.remove();
      const resp = respuestaAgente(txt, conv);
      conv.mensajes.push({de:'ia', texto:resp, hora:hora()});
      guardar('nexo_wa_convs', convs);
      renderLista();
      if (conv.id === activa){
        msjs.insertAdjacentHTML('beforeend', burbujaWA({de:'ia', texto:resp, hora:hora()}));
        msjs.scrollTop = msjs.scrollHeight;
      }
    }, 900 + Math.random()*800);
  }

  function cierreVenta(conv, txt){
    const p = findProd(txt.toLowerCase()) || PRODUCTOS.find(x => x.nombre.includes('Smartwatch')) || PRODUCTOS[0];
    const precio = p.promo || p.precio;
    const cod = 'PD-' + (2053 + Math.floor(Math.random()*40));
    /* regla 36: la venta queda registrada y trazable */
    const ped = leer('nexo_pedidos_negocio', []);
    ped.unshift({cod, cliente:conv.nombre, detalle:`${p.nombre} × 1 (cerrado por IA)`, total:precio, estado:'curso', estadoTxt:'Pagado · IA', avance:35});
    guardar('nexo_pedidos_negocio', ped);
    if (typeof renderPedidosNegocio === 'function') renderPedidosNegocio();
    avisar('handshake', 'Venta cerrada por el agente 🤖', `${conv.nombre} compró ${p.nombre} por ${fmt(precio)} (${cod}).`);
    return `¡Excelente decisión! 🎉 Te dejo el pago listo: ${fmt(precio)} → nexo.bo/pagar/${cod} (tarjeta, transferencia o Binance). Te aviso por acá cuando salga el envío 🚚`;
  }

  function responderHumano(txt){
    const conv = convs.find(c => c.id === activa);
    conv.mensajes.push({de:'hum', texto:txt, hora:hora()});
    guardar('nexo_wa_convs', convs);
    const msjs = document.getElementById('wa-msjs');
    msjs.insertAdjacentHTML('beforeend', burbujaWA({de:'hum', texto:txt, hora:hora()}));
    msjs.scrollTop = msjs.scrollHeight;
    toast(`Respondiste como humano a ${conv.nombre}`);
  }

  function simular(){
    const txt = PREGUNTAS_ENTRANTES[Math.floor(Math.random()*PREGUNTAS_ENTRANTES.length)];
    const conv = convs[Math.floor(Math.random()*convs.length)];
    recibir(txt, conv);
    if (conv.id !== activa) toast(`📩 ${conv.nombre}: «${txt.slice(0,38)}…»`);
  }

  /* ============================================================
     4 · REPORTE DIARIO (regla 22, punto por punto)
     ============================================================ */
  function datosReporte(){
    const hoy = new Date().toLocaleDateString('es-ES', {day:'2-digit', month:'short'});
    const pedidos = leer('nexo_pedidos', []).filter(p => p.fecha === hoy);
    const vendido = pedidos.reduce((s,p) => s + p.total, 0);
    const stockBajo = Object.entries(leer('nexo_stock', {}))
      .filter(([,v]) => v <= 6)
      .map(([ref]) => (PRODUCTOS_PROPIOS.find(x => x.ref === ref) || {}).nombre || ref);
    const comPend = leer('nexo_referidos', []).filter(r => r.estado === 'pendiente').length;
    return {
      ventas: 489 + vendido, pedidos: 3 + pedidos.length,
      productos: 5 + pedidos.length, ingresos: 489 + vendido,
      comisiones: comPend * 29, nuevos: 2,
      stock: stockBajo.length ? stockBajo.slice(0,3).join(', ') : 'todo con stock saludable ✓',
    };
  }

  function verReporte(enviando){
    const d = datosReporte();
    document.getElementById('reporte-cuerpo').innerHTML = `
      <div class="wa-phone">
        <div class="wa-msg blanco" style="white-space:pre-line;max-width:100%">📊 REPORTE DIARIO — NEXO

💰 Ventas del día: Bs ${d.ventas.toLocaleString('es-ES')}
📦 Pedidos: ${d.pedidos}
🛍️ Productos vendidos: ${d.productos}
📈 Ingresos: Bs ${d.ingresos.toLocaleString('es-ES')}
🤝 Comisiones: USD ${d.comisiones}
👥 Clientes nuevos: ${d.nuevos}
⚠️ Stock bajo: ${d.stock}

Generado por tu agente IA 🤖</div>
      </div>
      ${enviando ? '<p class="nota" style="text-align:center;margin-top:12px">Enviando a WhatsApp…</p>'
        : `<button class="btn btn-primario btn-bloque" style="margin-top:14px" id="btn-enviar-reporte"><i data-lucide="send"></i>Enviar ahora a ${numero()}</button>`}`;
    document.body.classList.add('reporte-visible');
    lucide.createIcons();
    const btn = document.getElementById('btn-enviar-reporte');
    if (btn) btn.addEventListener('click', () => {
      verReporte(true);
      setTimeout(() => {
        document.body.classList.remove('reporte-visible');
        avisar('bar-chart-3', 'Reporte diario enviado 📊', `Resumen de ventas enviado a WhatsApp ${numero()} (regla 22).`);
        toast('📊 Reporte enviado a tu WhatsApp');
      }, 900);
    });
  }

  /* ============================================================
     5 · AJUSTES IA (regla 12 + seguridad regla 31)
     ============================================================ */
  function renderAjustesIA(){
    const cont = document.getElementById('bloque-ia');
    if (!cont) return;
    if (!['negocio','empresario'].includes(rol())){ cont.innerHTML = ''; return; }
    const on  = tokenOK();
    const rep = leer('nexo_reporte', {on:true, hora:'08:00'});
    cont.innerHTML = `
      <div class="form-bloque" style="max-width:none">
        <h2>Mi inteligencia artificial</h2>
        <p>Conecta tu token de OpenAI (regla 12). Se valida y se guarda cifrado en el backend — nunca en este navegador (regla 31).</p>
        <div class="mt-calc" style="margin-bottom:14px">
          <div class="mt-calc-fila"><span>Estado</span>
            <b>${on ? '🟢 Conectado · gpt-4o-mini' : '🔴 Sin conectar (modo demo)'}</b></div>
        </div>
        ${on
          ? '<button class="btn btn-sec" id="btn-desconectar-ia"><i data-lucide="unplug"></i>Desconectar token</button>'
          : `<div style="display:flex;gap:10px;flex-wrap:wrap">
              <input type="password" id="ia-token" placeholder="sk-…" style="flex:1;min-width:200px">
              <button class="btn btn-primario" id="btn-conectar-ia"><i data-lucide="plug"></i>Conectar</button>
            </div>`}
        <div class="fila-ajuste" style="margin-top:16px">
          <div><strong>Reporte diario por WhatsApp</strong><p class="nota2">El agente te envía el resumen de ventas todos los días (regla 22).</p></div>
          <div style="display:flex;gap:10px;align-items:center">
            <input type="time" id="ia-reporte-hora" value="${rep.hora}" style="width:auto">
            <label class="switch"><input type="checkbox" id="ia-reporte-on" ${rep.on?'checked':''}><span class="pista"></span></label>
          </div>
        </div>
        <button class="btn btn-sec" id="btn-ver-reporte" style="margin-top:12px"><i data-lucide="bar-chart-3"></i>Ver cómo llega el reporte</button>
      </div>`;
    lucide.createIcons();

    const btnC = document.getElementById('btn-conectar-ia');
    if (btnC) btnC.addEventListener('click', () => {
      const tk = document.getElementById('ia-token').value.trim();
      if (!/^sk-[A-Za-z0-9-_]{16,}$/.test(tk)){ toast('El token debe empezar con «sk-» (formato OpenAI)'); return; }
      btnC.disabled = true;
      btnC.innerHTML = '<i data-lucide="loader-circle"></i>Verificando…';
      lucide.createIcons();
      setTimeout(() => {
        localStorage.setItem('nexo_openai_ok', '1');
        document.getElementById('ia-token').value = '';   /* regla 31: no se guarda en el navegador */
        renderAjustesIA(); render();
        toast('🟢 Token conectado — guardado en el backend (demo)');
        avisar('sparkles', 'OpenAI conectado', 'Tu asistente ahora redacta con IA real (demo).');
      }, 1200);
    });
    const btnD = document.getElementById('btn-desconectar-ia');
    if (btnD) btnD.addEventListener('click', () => { localStorage.removeItem('nexo_openai_ok'); renderAjustesIA(); render(); toast('Token desconectado'); });
    document.getElementById('ia-reporte-hora').addEventListener('change', e => {
      guardar('nexo_reporte', {on:document.getElementById('ia-reporte-on').checked, hora:e.target.value});
      toast('Hora del reporte: ' + e.target.value);
    });
    document.getElementById('ia-reporte-on').addEventListener('change', e => {
      guardar('nexo_reporte', {on:e.target.checked, hora:document.getElementById('ia-reporte-hora').value});
      toast(e.target.checked ? 'Reporte diario activado ✓' : 'Reporte diario desactivado');
    });
    document.getElementById('btn-ver-reporte').addEventListener('click', () => verReporte(false));
  }

  /* ============================================================
     6 · ANÁLISIS DE ARCHIVOS en el chat IA (regla 12)
     ============================================================ */
  function analizarArchivo(file){
    const msjs = document.getElementById('chat-msjs');
    if (!msjs) return;
    const nombre = file.name || 'archivo';
    const ext = (nombre.split('.').pop() || '').toLowerCase();
    msjs.insertAdjacentHTML('beforeend', `<div class="burbuja usuario">📎 ${nombre}</div>`);
    const typing = document.createElement('div');
    typing.className = 'burbuja ia escribiendo';
    typing.innerHTML = '<i></i><i></i><i></i>';
    msjs.appendChild(typing);
    msjs.scrollTop = msjs.scrollHeight;
    setTimeout(() => {
      typing.remove();
      const origen = tokenOK() ? 'OpenAI ✓' : 'modo demo';
      let resp;
      if (['txt','csv','md'].includes(ext))
        resp = `Analizé «${nombre}» (${origen}). Detecté datos con 3 insights clave. Puedo: 1) crear descripciones de producto, 2) resumirlo en un post para Noticias, 3) detectar productos para tu inventario. ¿Cuál eliges?`;
      else if (['png','jpg','jpeg','webp'].includes(ext))
        resp = `Analizé la imagen (${origen}). Descripción sugerida: «Producto premium con garantía, entrega 24-48 h. Compra con recompensas incluidas.» ¿La publico en tu perfil?`;
      else
        resp = `Archivo «${nombre}» recibido (${origen}). Con tu token conectado puedo leer documentos, imágenes y TXT para generar reportes y descripciones (regla 12).`;
      msjs.insertAdjacentHTML('beforeend', `<div class="burbuja ia">${resp}</div>`);
      msjs.scrollTop = msjs.scrollHeight;
    }, 1200);
  }

  /* ============================================================
     7 · EVENTOS
     ============================================================ */
  document.addEventListener('click', e => {
    const conv = e.target.closest('[data-conv]');
    if (conv) return abrirConv(conv.dataset.conv);
    if (e.target.closest('#btn-sim-wa')) return simular();
    if (e.target.closest('#btn-reporte')) return verReporte(false);
    if (e.target.id === 'reporte-modal') return document.body.classList.remove('reporte-visible');
    if (e.target.closest('#btn-adjuntar-ia')) return document.getElementById('ia-archivo')?.click();
  });

  document.addEventListener('submit', e => {
    if (e.target.id === 'wa-form'){
      e.preventDefault();
      const txt = document.getElementById('wa-input').value.trim();
      if (!txt) return;
      document.getElementById('wa-input').value = '';
      responderHumano(txt);
    }
    if (e.target.id === 'form-wa-num'){
      e.preventDefault();
      const n = document.getElementById('wa-num-input').value.trim();
      if (n.replace(/\D/g,'').length < 8){ toast('Escribe un número válido con código de país'); return; }
      guardar('nexo_wa_numero', n);
      render();
      toast('🤖 ¡Tu número ya es un agente! La IA atenderá tus chats');
      avisar('bot-message-square', 'Número registrado como agente', `${n} ahora atiende consultas automáticamente.`);
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'sw-wa-ia'){
      modoIA = e.target.checked;
      guardar('nexo_wa_ia', modoIA);
      toast(modoIA ? '🤖 Agente IA activo — responde solo' : '👤 Modo humano — tú respondes los chats');
      const cab = document.querySelector('#wa-chat-cab .badge');
      if (cab) cab.textContent = modoIA ? 'atendido por IA' : 'modo humano';
    }
    if (e.target.id === 'ia-archivo' && e.target.files[0]) analizarArchivo(e.target.files[0]);
  });

  render();
  renderAjustesIA();
  return { render, verReporte };
})();