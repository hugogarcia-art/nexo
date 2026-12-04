/* ================================================================
   NEXO · FASE 8b — COTIZACIONES (regla 24 del sistema)
   Cliente: solicitar → recibir respuesta → negociar → aceptar
   → convertir en pedido → pagar. Negocio: responder / aceptar
   propuestas / rechazar. Todo sincronizado entre ambos paneles.
   ================================================================ */
const Cotizaciones = (() => {

  const K = 'nexo_cotizaciones';
  const leer   = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const guardar = (k, v)  => localStorage.setItem(k, JSON.stringify(v));

  if (!localStorage.getItem(K)) guardar(K, COTIZACIONES_DEMO.map(c => ({...c})));
  let lista = leer(K, []);

  const fmt = n => 'Bs ' + n.toLocaleString('es-ES');
  const usuario = () => localStorage.getItem('nexo_usuario') || 'Invitado';
  const EST = {
    pendiente:   { badge:'ambar',  txt:'Esperando respuesta' },
    negociacion: { badge:'curso',  txt:'En negociación' },
    respondida:  { badge:'curso',  txt:'Respondida' },
    aceptada:    { badge:'ok',     txt:'Aceptada' },
    convertida:  { badge:'ok',     txt:'Pagada · pedido generado' },
    rechazada:   { badge:'alerta', txt:'Rechazada' },
  };
  const mias = () => lista.filter(c => c.cliente === usuario());

  /* ============ 1 · PANTALLA DEL CLIENTE ============ */
  function renderCliente(){
    const cont = document.getElementById('cli-cot-cuerpo');
    if (!cont) return;
    const propias = mias();

    if (!propias.length){
      cont.innerHTML = `
        <div class="perfil-bloqueado" style="margin:0 auto">
          <span class="bloqueado-ico"><i data-lucide="file-text"></i></span>
          <h1>Aún no tienes cotizaciones</h1>
          <p>Abre un producto en el Marketplace, elige la cantidad y solicita tu cotización. El negocio te responderá con un precio especial y podrás negociar o pagar aquí mismo.</p>
          <button class="btn btn-primario" id="btn-ir-mp-cot"><i data-lucide="shopping-bag"></i>Ir al Marketplace</button>
        </div>`;
      lucide.createIcons();
      document.getElementById('btn-ir-mp-cot').addEventListener('click', () =>
        document.querySelector('#nav [data-pantalla="marketplace"]').click());
      return;
    }

    cont.innerHTML = propias.map(c => {
      const est = EST[c.estado];
      let acciones = '';
      if (c.estado === 'pendiente')
        acciones = `<button class="btn btn-sec" data-cotcancelar="${c.id}"><i data-lucide="trash-2"></i>Cancelar solicitud</button>`;
      if (c.estado === 'respondida')
        acciones = `
          <button class="btn btn-primario" data-cotaceptar="${c.id}"><i data-lucide="check"></i>Aceptar</button>
          <button class="btn btn-sec" data-cotnegociar="${c.id}"><i data-lucide="handshake"></i>Negociar</button>`;
      if (c.estado === 'negociacion')
        acciones = `<span class="nota mono" style="font-size:11.5px">tu propuesta: ${fmt(c.precioPropuesto)} — esperando al negocio…</span>`;
      if (c.estado === 'aceptada')
        acciones = `<button class="btn btn-primario" data-cotpagar="${c.id}"><i data-lucide="credit-card"></i>Convertir en pedido y pagar</button>`;
      return `
      <article class="panel" style="margin-bottom:14px">
        <header class="orden-cab">
          <span class="orden-cod">${c.id}</span>
          <span class="orden-nombre">${c.producto} × ${c.cantidad}</span>
          <span class="orden-ref">${c.negocio} · ${c.fecha}</span>
          <span class="badge ${est.badge} orden-estado">${est.txt}</span>
        </header>
        <div class="mt-calc">
          <div class="mt-calc-fila"><span>Cantidad solicitada</span><b class="mono">${c.cantidad} uds.</b></div>
          ${c.precioUnit
            ? `<div class="mt-calc-fila"><span>Precio por unidad</span><b class="mono">${fmt(c.precioUnit)}</b></div>
               <div class="mt-calc-fila"><span>Total de la cotización</span><b class="mono">${fmt(c.precioUnit * c.cantidad)}</b></div>`
            : `<div class="mt-calc-fila"><span>Precio por unidad</span><b>— esperando respuesta —</b></div>`}
          ${c.respuesta ? `<div class="mt-calc-fila"><span>Mensaje del negocio</span><b>“${c.respuesta}”</b></div>` : ''}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">${acciones}</div>
      </article>`;
    }).join('');
    lucide.createIcons();
  }

  /* ============ 2 · PANTALLA DEL NEGOCIO ============ */
  function renderNegocio(){
    const tb = document.getElementById('tbody-cotizaciones');
    if (!tb) return;
    tb.innerHTML = lista.map(c => {
      const est = EST[c.estado];
      let acc = `<button class="btn-ico" data-cotver="${c.id}" title="Ver"><i data-lucide="eye"></i></button>`;
      if (c.estado === 'pendiente')
        acc = `<button class="btn" style="padding:6px 10px;font-size:12px" data-cotresponder="${c.id}"><i data-lucide="send"></i>Responder</button>
               <button class="btn-ico ci-borrar" data-cotrechazar="${c.id}" title="Rechazar"><i data-lucide="x"></i></button>`;
      if (c.estado === 'negociacion')
        acc = `<button class="btn" style="padding:6px 10px;font-size:12px" data-cotaceptarprop="${c.id}"><i data-lucide="handshake"></i>Aceptar ${fmt(c.precioPropuesto)}</button>
               <button class="btn-ico ci-borrar" data-cotrechazar="${c.id}" title="Rechazar"><i data-lucide="x"></i></button>`;
      return `<tr>
        <td class="td-num">${c.id}</td>
        <td>${c.cliente}</td>
        <td>${c.producto}</td>
        <td class="td-num">${c.cantidad}</td>
        <td class="td-num">${c.precioUnit ? fmt(c.precioUnit) : '—'}</td>
        <td><span class="badge ${est.badge}">${est.txt}</span></td>
        <td style="white-space:nowrap">${acc}</td>
      </tr>`;
    }).join('') || '<tr><td colspan="7" class="vacio">Sin cotizaciones por ahora.</td></tr>';
  }

  /* ============ 3 · ACCIONES DEL CLIENTE ============ */
  function solicitar(p, cantidad){
    lista.unshift({
      id: 'COT-' + (100 + lista.length),
      cliente: usuario(), negocio: p.negocio,
      producto: p.nombre, cantidad,
      precioUnit: null, precioPropuesto: null, respuesta: '',
      estado: 'pendiente', fecha: 'hoy'
    });
    guardar(K, lista);
    renderCliente(); renderNegocio();
    avisar('file-text', 'Nueva cotización recibida', `${usuario()} solicita ${cantidad} × ${p.nombre}.`);
    toast(`📝 Cotización enviada a ${p.negocio} — sigue su estado en «Cotizaciones»`);
  }

  function negociar(id){
    const c = lista.find(x => x.id === id);
    document.getElementById('cot-modal-caja').innerHTML = `
      <header class="modal-cab"><h2>Negociar precio</h2>
        <button type="button" class="btn-ico" onclick="Cotizaciones.cerrarModal()"><i data-lucide="x"></i></button></header>
      <div class="modal-cuerpo">
        <p class="nota" style="margin-bottom:12px">El negocio te ofreció <b>${fmt(c.precioUnit)}</b> por unidad. Haz tu contraoferta:</p>
        <div class="campo"><label>Tu precio propuesto por unidad (Bs)</label>
          <input type="number" id="cot-neg-precio" min="1" step="0.5" value="${Math.round(c.precioUnit * 0.9)}"></div>
      </div>
      <footer class="modal-pie">
        <button class="btn btn-primario btn-bloque" onclick="Cotizaciones.guardarPropuesta('${c.id}')"><i data-lucide="handshake"></i>Enviar propuesta</button>
      </footer>`;
    document.body.classList.add('cotmodal-visible');
    lucide.createIcons();
  }

  function guardarPropuesta(id){
    const c = lista.find(x => x.id === id);
    const precio = parseFloat(document.getElementById('cot-neg-precio').value);
    if (!(precio > 0)){ toast('Escribe un precio válido'); return; }
    c.precioPropuesto = precio;
    c.estado = 'negociacion';
    guardar(K, lista);
    cerrarModal(); renderCliente(); renderNegocio();
    avisar('handshake', 'Contraoferta recibida', `${c.cliente} propone ${fmt(precio)} por ${c.producto}.`);
    toast('Propuesta enviada — el negocio la aceptará o rechazará');
  }

  function aceptar(id){
    const c = lista.find(x => x.id === id);
    c.estado = 'aceptada';
    guardar(K, lista); renderCliente();
    toast('Cotización aceptada — ya puedes convertirla en pedido');
  }

  function pagar(id){
    const c = lista.find(x => x.id === id);
    const items = leer('nexo_carrito', []);
    items.push({ id: c.id, nombre: c.producto, precio: c.precioUnit, cantidad: c.cantidad, negocio: c.negocio, recompensa: 1 });
    guardar('nexo_carrito', items);
    c.estado = 'convertida';
    guardar(K, lista); renderCliente();
    if (typeof Carrito !== 'undefined') Carrito.abrir();
    toast('Pedido generado con tu precio negociado — finaliza el pago 🛒');
  }

  function cancelar(id){
    lista = lista.filter(c => c.id !== id);
    guardar(K, lista); renderCliente();
    toast('Solicitud cancelada');
  }

  /* ============ 4 · ACCIONES DEL NEGOCIO ============ */
  function responder(id){
    const c = lista.find(x => x.id === id);
    const ref = (PRODUCTOS.find(p => p.nombre === c.producto) || {}).precio || 100;
    document.getElementById('cot-modal-caja').innerHTML = `
      <header class="modal-cab"><h2>Responder cotización</h2>
        <button type="button" class="btn-ico" onclick="Cotizaciones.cerrarModal()"><i data-lucide="x"></i></button></header>
      <div class="modal-cuerpo">
        <div class="mt-calc" style="margin-top:0">
          <div class="mt-calc-fila"><span>Cliente</span><b>${c.cliente}</b></div>
          <div class="mt-calc-fila"><span>Solicitud</span><b>${c.producto} × ${c.cantidad}</b></div>
        </div>
        <div class="campo" style="margin-top:14px"><label>Precio por unidad (Bs)</label>
          <input type="number" id="cot-res-precio" min="1" step="0.5" value="${Math.round(ref * 0.95)}"></div>
        <div class="campo"><label>Mensaje para el cliente</label>
          <textarea id="cot-res-msj" placeholder="Ej: Precio especial por volumen, válido 7 días…"></textarea></div>
      </div>
      <footer class="modal-pie">
        <button class="btn btn-primario btn-bloque" onclick="Cotizaciones.guardarRespuesta('${c.id}')"><i data-lucide="send"></i>Enviar respuesta</button>
      </footer>`;
    document.body.classList.add('cotmodal-visible');
    lucide.createIcons();
  }

  function guardarRespuesta(id){
    const c = lista.find(x => x.id === id);
    const precio = parseFloat(document.getElementById('cot-res-precio').value);
    if (!(precio > 0)){ toast('Escribe un precio válido'); return; }
    c.precioUnit = precio;
    c.respuesta = document.getElementById('cot-res-msj').value.trim();
    c.estado = 'respondida';
    guardar(K, lista);
    cerrarModal(); renderNegocio(); renderCliente();
    avisar('file-text', 'Cotización respondida', `Respondiste a ${c.cliente}: ${fmt(precio)} por unidad.`);
    toast('Respuesta enviada — el cliente ya puede aceptar o negociar');
  }

  function aceptarPropuesta(id){
    const c = lista.find(x => x.id === id);
    c.precioUnit = c.precioPropuesto;
    c.respuesta = '¡Propuesta aceptada! Precio especial confirmado.';
    c.estado = 'respondida';
    guardar(K, lista); renderNegocio(); renderCliente();
    toast('Propuesta aceptada — el cliente puede cerrar la compra');
  }

  function rechazar(id){
    const c = lista.find(x => x.id === id);
    c.estado = 'rechazada';
    guardar(K, lista); renderNegocio(); renderCliente();
    toast(`Cotización ${c.id} rechazada`);
  }

  function ver(id){
    const c = lista.find(x => x.id === id);
    document.getElementById('cot-modal-caja').innerHTML = `
      <header class="modal-cab"><h2>Cotización ${c.id}</h2>
        <button type="button" class="btn-ico" onclick="Cotizaciones.cerrarModal()"><i data-lucide="x"></i></button></header>
      <div class="modal-cuerpo">
        <div class="mt-calc" style="margin-top:0">
          <div class="mt-calc-fila"><span>Cliente</span><b>${c.cliente}</b></div>
          <div class="mt-calc-fila"><span>Solicitud</span><b>${c.producto} × ${c.cantidad}</b></div>
          <div class="mt-calc-fila"><span>Precio</span><b class="mono">${c.precioUnit ? fmt(c.precioUnit) : '—'}</b></div>
          ${c.precioPropuesto ? `<div class="mt-calc-fila"><span>Propuesta del cliente</span><b class="mono">${fmt(c.precioPropuesto)}</b></div>` : ''}
          ${c.respuesta ? `<div class="mt-calc-fila"><span>Mensaje</span><b>“${c.respuesta}”</b></div>` : ''}
          <div class="mt-calc-fila"><span>Estado</span><b>${EST[c.estado].txt}</b></div>
        </div>
      </div>`;
    document.body.classList.add('cotmodal-visible');
    lucide.createIcons();
  }

  const cerrarModal = () => document.body.classList.remove('cotmodal-visible');

  /* ============ 5 · EVENTOS ============ */
  document.addEventListener('click', e => {
    const t = e.target;
    const r = t.closest('[data-cotresponder]');    if (r) return responder(r.dataset.cotresponder);
    const n = t.closest('[data-cotnegociar]');     if (n) return negociar(n.dataset.cotnegociar);
    const ap= t.closest('[data-cotaceptarprop]');  if (ap) return aceptarPropuesta(ap.dataset.cotaceptarprop);
    const re= t.closest('[data-cotrechazar]');     if (re) return rechazar(re.dataset.cotrechazar);
    const ac= t.closest('[data-cotaceptar]');      if (ac) return aceptar(ac.dataset.cotaceptar);
    const pg= t.closest('[data-cotpagar]');        if (pg) return pagar(pg.dataset.cotpagar);
    const cx= t.closest('[data-cotcancelar]');     if (cx) return cancelar(cx.dataset.cotcancelar);
    const vr= t.closest('[data-cotver]');          if (vr) return ver(vr.dataset.cotver);
    if (t.id === 'cot-modal') return cerrarModal();
  });

  renderCliente(); renderNegocio();
  return { solicitar, guardarRespuesta, guardarPropuesta, cerrarModal };
})();