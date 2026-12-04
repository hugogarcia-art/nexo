/* ================================================================
   NEXO · Carrito + Checkout + Recompensas automáticas (FASE 2)
   Persistencia temporal con localStorage. Cuando exista el backend,
   estas funciones se convierten en llamadas a la API:
   POST /api/carrito · POST /api/pedidos · POST /api/recompensas
   ================================================================ */

const Carrito = (() => {

  /* ---------- almacenamiento local ---------- */
  const K_ITEMS   = 'nexo_carrito';
  const K_SALDO   = 'nexo_saldo';
  const K_PEDIDOS = 'nexo_pedidos';

  const leer    = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const guardar = (k, v)   => localStorage.setItem(k, JSON.stringify(v));

  let items       = leer(K_ITEMS, []);    // [{id, nombre, precio, cantidad, negocio, recompensa}]
  let saldo       = leer(K_SALDO, 47);    // Bs acumulados (demo inicia con 47)
  let pedidos     = leer(K_PEDIDOS, []);  // compras reales del usuario
  let saldoActivo = false;                // ¿aplicar recompensas al pago?
  let metodo      = 'tarjeta';

  /* ---------- cálculos ---------- */
  const fmt = n => 'Bs ' + n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  const subtotal  = () => items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const unidades  = () => items.reduce((s, i) => s + i.cantidad, 0);
  const aGanar    = () => items.reduce((s, i) => s + i.recompensa * i.cantidad, 0);
  const descuento = () => saldoActivo ? Math.min(saldo, subtotal()) : 0;
  const aPagar    = () => subtotal() - descuento();

  /* ---------- API pública para otras pantallas ---------- */
  const miSaldo    = () => saldo;
  const misPedidos = () => pedidos;

  /* ---------- acciones ---------- */
  function agregar(id){
    const p = (typeof MiTienda !== 'undefined'
      ? PRODUCTOS.concat(MiTienda.publicados())
      : PRODUCTOS).find(x => x.id === id);
    if (!p) return;
    const ya = items.find(i => i.id === id);
    if (ya) ya.cantidad++;
    else items.push({
      id: p.id, nombre: p.nombre,
      precio: (p.promo || p.precio), cantidad: 1,
      negocio: p.negocio, recompensa: p.recompensa
    });
    guardar(K_ITEMS, items);
    pintarBadge();
    toast(`«${p.nombre}» agregado al carrito`);
  }

  function cambiar(id, delta){
    const it = items.find(i => i.id === id);
    if (!it) return;
    it.cantidad += delta;
    if (it.cantidad <= 0) items = items.filter(i => i.id !== id);
    guardar(K_ITEMS, items);
    pintar();
  }

  function quitar(id){
    items = items.filter(i => i.id !== id);
    guardar(K_ITEMS, items);
    pintar();
  }

  /* ---------- drawer del carrito ---------- */
  function abrir(){ pintar(); document.body.classList.add('carrito-visible'); }
  function cerrar(){ document.body.classList.remove('carrito-visible'); }

  function pintarBadge(){
    const b = document.getElementById('carrito-num');
    if (b) b.textContent = unidades();
  }

  function pintar(){
    pintarBadge();
    const cuerpo = document.getElementById('carrito-cuerpo');
    const pie    = document.getElementById('carrito-pie');
    if (!cuerpo) return;

    if (!items.length){
      cuerpo.innerHTML = `
        <div class="carrito-vacio">
          <i data-lucide="shopping-basket"></i>
          <p>Tu carrito está vacío</p>
          <small>Explora el Marketplace: cada producto suma recompensas.</small>
        </div>`;
      pie.hidden = true;
      lucide.createIcons();
      return;
    }

    pie.hidden = false;
    cuerpo.innerHTML = items.map(i => `
      <div class="carrito-item">
        <div class="ci-info">
          <strong>${i.nombre}</strong>
          <span class="mono">${fmt(i.precio)} · ${i.negocio}</span>
          <span class="ci-premio">+${i.recompensa * i.cantidad} Bs de recompensa</span>
        </div>
        <div class="ci-controles">
          <button class="btn-ico" onclick="Carrito.cambiar('${i.id}',-1)" aria-label="Menos"><i data-lucide="minus"></i></button>
          <span class="ci-cant mono">${i.cantidad}</span>
          <button class="btn-ico" onclick="Carrito.cambiar('${i.id}',1)" aria-label="Más"><i data-lucide="plus"></i></button>
          <button class="btn-ico ci-borrar" onclick="Carrito.quitar('${i.id}')" aria-label="Quitar"><i data-lucide="trash-2"></i></button>
        </div>
      </div>`).join('');

    document.getElementById('car-subtotal').textContent   = fmt(subtotal());
    document.getElementById('car-recompensa').textContent = '+' + aGanar() + ' Bs';
    pintarPago();
    lucide.createIcons();
  }

  function pintarPago(){
    document.getElementById('car-descuento').textContent = '− ' + fmt(descuento());
    document.getElementById('car-total').textContent     = fmt(aPagar());
    const btn = document.getElementById('btn-usar-saldo');
    btn.classList.toggle('activo', saldoActivo);
    btn.innerHTML = saldoActivo
      ? `<i data-lucide="check"></i>Aplicando ${fmt(descuento())} en recompensas`
      : `<i data-lucide="gift"></i>Usar mis recompensas (${fmt(saldo)})`;
    lucide.createIcons();
  }

  function toggleSaldo(){
    if (!saldo){ toast('Aún no tienes recompensas para usar'); return; }
    saldoActivo = !saldoActivo;
    pintarPago();
  }

  /* ---------- checkout ---------- */
  function abrirCheckout(){
    if (!items.length) return;
    cerrar();
    pintarCheckout();
    document.body.classList.add('checkout-visible');
  }

  function pintarCheckout(){
    document.getElementById('co-resumen').innerHTML = items.map(i => `
      <div class="co-linea">
        <span>${i.nombre} <small class="mono">× ${i.cantidad}</small></span>
        <b class="mono">${fmt(i.precio * i.cantidad)}</b>
      </div>`).join('');
    document.getElementById('co-sub').textContent   = fmt(subtotal());
    document.getElementById('co-desc').textContent  = '− ' + fmt(descuento());
    document.getElementById('co-total').textContent = fmt(aPagar());
    document.getElementById('co-gana').textContent  = '+' + aGanar() + ' Bs';
  }

  function elegirMetodo(m, btn){
    metodo = m;
    document.querySelectorAll('.pago-op').forEach(b => b.classList.remove('activo'));
    btn.classList.add('activo');
  }

  function pagar(){
    const btn = document.getElementById('btn-pagar');
    btn.disabled = true;
    btn.innerHTML = '<i data-lucide="loader-circle"></i>Procesando pago…';
    lucide.createIcons();

    setTimeout(() => {
      /* == Aquí el backend hará: registrar pedido, distribuir dinero,
            descontar stock y abonar recompensas (libro contable) == */
      const nuevo = {
        cod: 'PD-' + (2052 + pedidos.length),
        negocio: [...new Set(items.map(i => i.negocio))].join(' · '),
        detalle: items.map(i => `${i.nombre} ×${i.cantidad}`).join(', '),
        total: aPagar(),
        estado: 'curso', estadoTxt: 'Pagado · preparando',
        avance: 10,
        gane: aGanar(),
        fecha: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
      };
      pedidos.unshift(nuevo);
      /* ── Fase 5.5-D: sincroniza negocio, CRM y stock ── */
      const quien = localStorage.getItem('nexo_usuario') || 'Cliente';
      /* 1. pedido visible en el panel del negocio */
      const pedNeg = JSON.parse(localStorage.getItem('nexo_pedidos_negocio') || '[]');
      pedNeg.unshift({ cod:nuevo.cod, cliente:quien, detalle:nuevo.detalle, total:nuevo.total, estado:'curso', estadoTxt:'Nuevo', avance:10 });
      localStorage.setItem('nexo_pedidos_negocio', JSON.stringify(pedNeg));
      /* 2. contacto automático en el CRM (regla 10) */
      const crmAuto = JSON.parse(localStorage.getItem('nexo_crm_auto') || '[]');
      const ini = quien.trim().split(/\s+/).map(p=>p[0]).slice(0,2).join('').toUpperCase();
      const ya = crmAuto.find(c => c.nombre === quien);
      if (ya){
        ya.pedidos++; ya.total += nuevo.total; ya.ultimaCompra = 'hoy';
        items.forEach(i => { if (!ya.productos.includes(i.nombre)) ya.productos.push(i.nombre); });
      } else {
        crmAuto.push({ id:'CA-'+Date.now(), ini, av:2, nombre:quien, telefono:'—', whatsapp:'—', email:'—',
          fecha:'hoy', ultimaCompra:'hoy', total:nuevo.total, pedidos:1,
          productos:items.map(i=>i.nombre), etiquetas:['Comprador'], estado:'activo',
          origen:'Compra online', conversaciones:[] });
      }
      localStorage.setItem('nexo_crm_auto', JSON.stringify(crmAuto));
      /* 3. descuento de stock (regla 7) + alerta de stock bajo (regla 34) */
      const stockOv = JSON.parse(localStorage.getItem('nexo_stock') || '[]' === '[]' ? '{}' : localStorage.getItem('nexo_stock') || '{}');
      items.forEach(i => {
        const pr = PRODUCTOS_PROPIOS.find(x => x.nombre === i.nombre);
        if (pr) stockOv[pr.ref] = (stockOv[pr.ref] ?? pr.stock) - i.cantidad;
      });
      localStorage.setItem('nexo_stock', JSON.stringify(stockOv));
      Object.entries(stockOv).forEach(([ref, s]) => {
        const pr = PRODUCTOS_PROPIOS.find(x => x.ref === ref);
        if (pr && s <= 6) avisar('triangle-alert', 'Stock bajo', `${pr.nombre}: quedan ${s} uds.`);
      });
      /* 3b. inventario del empresario mayorista (productos de reventa) */
      if (typeof InvEmpresario !== 'undefined')
        items.forEach(i => InvEmpresario.descontar(i.nombre, i.cantidad));
      /* 4. notificaciones (regla 34) */
      avisar('package-check', 'Pedido confirmado', `Tu pedido ${nuevo.cod} está en preparación.`);
      avisar('gift', 'Recompensa recibida', `+${nuevo.gane} Bs abonados a tu Backoffice.`);
      avisar('badge-dollar-sign', 'Nueva venta registrada', `${quien} compró: ${nuevo.detalle}.`);
      if (typeof renderPedidosNegocio === 'function') renderPedidosNegocio();
      if (typeof MiTienda !== 'undefined') MiTienda.refrescarTodo();
      saldo = saldo - descuento() + aGanar();   // canje usado + recompensa nueva

      guardar(K_PEDIDOS, pedidos);
      guardar(K_SALDO, saldo);
      items = []; saldoActivo = false;
      guardar(K_ITEMS, items);

      /* pantalla de éxito */
      document.getElementById('checkout-pasos').hidden = true;
      document.getElementById('checkout-exito').hidden = false;
      document.getElementById('exito-cod').textContent   = nuevo.cod;
      document.getElementById('exito-gane').textContent  = '+' + nuevo.gane + ' Bs';
      document.getElementById('exito-saldo').textContent = fmt(saldo);
      lucide.createIcons();
      refrescarPantallas();
    }, 1600);
  }

  function cerrarTodo(){
    document.body.classList.remove('checkout-visible');
    setTimeout(() => {
      document.getElementById('checkout-exito').hidden = true;
      document.getElementById('checkout-pasos').hidden = false;
      const btn = document.getElementById('btn-pagar');
      btn.disabled = false;
      btn.innerHTML = '<i data-lucide="shield-check"></i>Pagar ahora';
      pintar();
      lucide.createIcons();
    }, 350);
  }

  /* ---------- sincroniza pedidos y saldos en las pantallas ---------- */
  function refrescarPantallas(){
    pintarBadge();
    const tb = document.getElementById('tbody-cli-pedidos');
    if (tb){
      const fila = p => `
        <tr>
          <td class="td-num">${p.cod}</td><td>${p.negocio}</td><td>${p.detalle}</td>
          <td class="td-num">${fmt(p.total)}</td>
          <td><span class="badge ${p.estado}">${p.estadoTxt}</span></td>
          <td><div class="td-progreso"><span class="mini-barra"><i style="width:${p.avance}%"></i></span><span class="pct">${p.avance}%</span></div></td>
        </tr>`;
      tb.innerHTML = pedidos.map(fila).join('') + PEDIDOS_CLIENTE.map(fila).join('');
    }
    document.querySelectorAll('[data-saldo]').forEach(el => el.textContent = fmt(saldo));
  }

  /* ---------- API pública del módulo ---------- */
  return {
    agregar, cambiar, quitar, abrir, cerrar,
    toggleSaldo, abrirCheckout, cerrarTodo, elegirMetodo, pagar,
    pintarBadge, refrescarPantallas, miSaldo, misPedidos
  };
})();