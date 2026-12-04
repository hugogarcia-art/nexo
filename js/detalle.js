/* ================================================================
   NEXO · DETALLE DE PRODUCTO + SOLICITAR COTIZACIÓN (Fase 8b)
   ================================================================ */
const Detalle = (() => {
  const fmt = n => 'Bs ' + n.toLocaleString('es-ES');

  function abrir(id){
    const base = (typeof MiTienda !== 'undefined')
      ? PRODUCTOS.concat(MiTienda.publicados()) : PRODUCTOS;
    const p = base.find(x => x.id === id);
    if (!p) return;
    const precio = p.promo || p.precio;
    const dto = p.promo ? Math.round((1 - p.promo / p.precio) * 100) : 0;

    document.getElementById('detalle-caja').innerHTML = `
      <button class="btn-ico dt-cerrar" onclick="Detalle.cerrar()" aria-label="Cerrar"><i data-lucide="x"></i></button>
      <div class="modal-cuerpo">
        <div class="dt-media"><i data-lucide="${p.icono}"></i>
          ${dto ? `<span class="tp-promo" style="position:absolute;top:14px;right:14px">-${dto}%</span>` : ''}</div>
        <p class="tp-cat">${p.categoria}</p>
        <h2 class="dt-nombre">${p.nombre}</h2>
        <p class="dt-meta mono">★ ${p.rating ?? 4.7} · ${p.vendidos ?? 50} vendidos · <a class="tp-link" href="negocio.html">${p.negocio}</a></p>
        <p class="dt-precio"><b class="mono">${fmt(precio)}</b>${p.promo ? ` <s class="tp-old mono">${fmt(p.precio)}</s>` : ''}</p>

        <div class="ficha-grid">
          <div><span>Recompensa</span><b style="color:var(--ok)">+${p.recompensa} Bs</b></div>
          <div><span>Stock</span><b>${p.stock} uds.</b></div>
          <div><span>Entrega</span><b style="font-size:11.5px">${p.entrega ?? '24–72 h'}</b></div>
        </div>

        <h3 class="modal-sep">Descripción</h3>
        <p class="dt-desc">${p.desc ?? '—'}</p>

        <h3 class="modal-sep">Ubicación del vendedor</h3>
        <p class="dt-desc"><i data-lucide="map-pin"></i> ${p.ubicacion ?? '—'} · <a class="tp-link" href="negocio.html">ver perfil del negocio</a></p>

        <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
          <button class="btn btn-primario" data-agregar="${p.id}" onclick="Detalle.cerrar()"><i data-lucide="cart-plus"></i>Agregar al carrito</button>
          <a class="btn btn-sec" href="negocio.html"><i data-lucide="bot-message-square"></i>Hablar con el bot</a>
        </div>

        <div class="cot-box">
          <span class="cot-label">Cotización por cantidad</span>
          <div class="cot-stepper">
            <button type="button" data-cant="-1" aria-label="Menos"><i data-lucide="minus"></i></button>
            <input type="number" id="cot-cant" value="1" min="1" max="99">
            <button type="button" data-cant="1" aria-label="Más"><i data-lucide="plus"></i></button>
          </div>
          <button class="btn btn-sec" style="flex:1;justify-content:center" onclick="Detalle.solicitarCot('${p.id}')"><i data-lucide="file-text"></i>Solicitar cotización</button>
        </div>
        <p class="nota" style="font-size:12px;color:var(--tinta-suave);margin-top:8px">El negocio te responderá con precio especial. Luego puedes aceptar, negociar o pagar aquí mismo.</p>
      </div>`;
    document.body.classList.add('detalle-visible');
    lucide.createIcons();
  }
  const cerrar = () => document.body.classList.remove('detalle-visible');

  function solicitarCot(id){
    const base = (typeof MiTienda !== 'undefined') ? PRODUCTOS.concat(MiTienda.publicados()) : PRODUCTOS;
    const p = base.find(x => x.id === id);
    if (!p) return;
    const cant = Math.max(1, parseInt(document.getElementById('cot-cant')?.value) || 1);
    if (typeof Cotizaciones !== 'undefined') Cotizaciones.solicitar(p, cant);
    cerrar();
  }

  document.addEventListener('click', e => {
    if (e.target.id === 'detalle-modal') cerrar();
    const b = e.target.closest('[data-cant]');
    if (b){
      const inp = document.getElementById('cot-cant');
      if (inp) inp.value = Math.min(99, Math.max(1, (parseInt(inp.value) || 1) + parseInt(b.dataset.cant)));
    }
  });

  return { abrir, cerrar, solicitarCot };
})();