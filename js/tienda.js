/* ================================================================
   NEXO · Mi Tienda — reventa digital del Negocio Local
   El negocio agrega productos del marketplace (publicados por
   empresarios), fija su precio y gana el margen.
   Con backend será: POST /api/tienda/productos-reventa
   ================================================================ */

const MiTienda = (() => {

  const K_TIENDA = 'nexo_mi_tienda';
  const leer   = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const guardar = (k, v)  => localStorage.setItem(k, JSON.stringify(v));

  let enTienda = leer(K_TIENDA, []);   // [{id, precio, recompensa}]

  const proveedorDe = id => PRODUCTOS_REVENTA.find(p => p.id === id);
  const enMiTienda  = id => enTienda.find(t => t.id === id);
  const fmt = n => 'Bs ' + n.toLocaleString('es-ES', {maximumFractionDigits: 2});

  /* ---------- Modal: agregar / editar precio ---------- */
  function abrirModal(id){
    const p = proveedorDe(id);
    if (!p) return;
    const ya = enMiTienda(id);
    document.getElementById('mt-titulo').textContent    = ya ? 'Editar precio' : 'Agregar a mi tienda';
    document.getElementById('mt-nombre').textContent    = p.nombre;
    document.getElementById('mt-proveedor').textContent = p.proveedor;
    document.getElementById('mt-mayorista').textContent = fmt(p.mayorista);
    document.getElementById('mt-precio').value     = ya ? ya.precio : p.sugerido;
    document.getElementById('mt-recompensa').value = ya ? ya.recompensa : 1;
    document.getElementById('mt-editando').hidden = !ya;
    document.getElementById('mt-nuevo').hidden    = !!ya;
    document.getElementById('mt-btn-guardar').innerHTML = ya
      ? '<i data-lucide="check"></i>Guardar precio'
      : '<i data-lucide="store"></i>Publicar en mi tienda';
    document.getElementById('mt-id').value = id;
    document.body.classList.add('tienda-modal-visible');
    calcular();
    lucide.createIcons();
  }

  function cerrarModal(){ document.body.classList.remove('tienda-modal-visible'); }

  /* Calculadora en vivo: tu precio − mayorista − recompensa = tu ganancia */
  function calcular(){
    const p = proveedorDe(document.getElementById('mt-id').value);
    const precio = parseFloat(document.getElementById('mt-precio').value) || 0;
    const rec    = parseInt(document.getElementById('mt-recompensa').value) || 0;
    const margen = precio - p.mayorista - rec;
    const pct    = precio > 0 ? Math.round(margen / precio * 100) : 0;

    document.getElementById('mt-margen').textContent = fmt(margen);
    document.getElementById('mt-pct').textContent    = pct + '%';
    document.getElementById('mt-margen-caja').classList.toggle('mal', margen < 0);
    document.getElementById('mt-btn-guardar').disabled = precio <= 0;

    /* Distribución del dinero por cada venta (regla 26 del sistema) */
    document.getElementById('mt-dist-proveedor').textContent = fmt(p.mayorista);
    document.getElementById('mt-dist-margen').textContent    = fmt(margen);
    document.getElementById('mt-dist-rec').textContent       = fmt(rec);
  }

  function guardarProducto(e){
    e.preventDefault();
    const id  = document.getElementById('mt-id').value;
    const p   = proveedorDe(id);
    const ya  = enMiTienda(id);
    const dato = {
      id,
      precio: parseFloat(document.getElementById('mt-precio').value),
      recompensa: parseInt(document.getElementById('mt-recompensa').value) || 0
    };
    if (ya) Object.assign(ya, dato);
    else enTienda.push(dato);
    guardar(K_TIENDA, enTienda);
    cerrarModal();
    toast(ya ? 'Precio actualizado en tu tienda' : `«${p.nombre}» publicado en tu tienda`);
    refrescarTodo();
  }

  function quitar(id){
    const p = proveedorDe(id);
    enTienda = enTienda.filter(t => t.id !== id);
    guardar(K_TIENDA, enTienda);
    toast(`«${p.nombre}» quitado de tu tienda`);
    refrescarTodo();
  }

  /* ---------- Grid del Marketplace de reventa ---------- */
  let filtro = 'Todos', texto = '';

  function renderGrid(){
    const chips = ['Todos', ...new Set(PRODUCTOS_REVENTA.map(p => p.categoria))];
    document.getElementById('mt-chips').innerHTML =
      chips.map(c => `<button class="chip${c===filtro?' activo':''}" data-mtcat="${c}">${c}</button>`).join('');

    const lista = PRODUCTOS_REVENTA.filter(p => {
      const okCat = filtro === 'Todos' || p.categoria === filtro;
      const t = (p.nombre + ' ' + p.proveedor + ' ' + p.categoria).toLowerCase();
      return okCat && t.includes(texto.toLowerCase());
    });
    document.getElementById('mt-contador').textContent = `${lista.length} de ${PRODUCTOS_REVENTA.length} productos`;

    /* métricas de la cabecera */
    document.getElementById('mt-stat-cantidad').textContent = enTienda.length;
    const prom = enTienda.length
      ? Math.round(enTienda.reduce((s, t) => s + t.precio - proveedorDe(t.id).mayorista, 0) / enTienda.length)
      : 0;
    document.getElementById('mt-stat-margen').textContent = 'Bs ' + prom;

    document.getElementById('mt-grid').innerHTML = lista.map(p => {
      const ya = enMiTienda(p.id);
      return `
      <article class="tarjeta-prod${ya ? ' en-tienda' : ''}">
        <div class="tp-img"><i data-lucide="${p.icono}"></i>
          ${ya ? '<span class="tp-promo" style="background:var(--ok)">EN TU TIENDA</span>' : ''}</div>
        <div class="tp-info">
          <p class="tp-cat">${p.categoria}</p>
          <h3 class="tp-nombre">${p.nombre}</h3>
          <p class="tp-negocio"><i data-lucide="briefcase"></i>${p.proveedor}</p>
          <p class="tp-precio"><small>Mayorista (pagas)</small> <b class="mono">${fmt(p.mayorista)}</b></p>
          <p class="tp-precio"><small>Precio sugerido</small> <b class="mono">${fmt(p.sugerido)}</b></p>
          <p class="tp-precio"><small>Ganas por unidad</small> <b class="mono" style="color:var(--ok)">+${fmt(p.sugerido - p.mayorista)}</b></p>
          ${ya
            ? `<div class="mt-fila-btn">
                 <button class="btn tp-agg" style="background:var(--tinta);color:var(--claro)" onclick="MiTienda.abrirModal('${p.id}')"><i data-lucide="pencil"></i>Editar precio</button>
                 <button class="btn-ico" onclick="MiTienda.quitar('${p.id}')" aria-label="Quitar de mi tienda"><i data-lucide="trash-2"></i></button>
               </div>`
            : `<button class="btn btn-primario tp-agg" onclick="MiTienda.abrirModal('${p.id}')"><i data-lucide="store"></i>Agregar a mi tienda</button>`}
        </div>
      </article>`;
    }).join('') || '<p class="vacio">Sin resultados para tu búsqueda.</p>';
    lucide.createIcons();
  }

  /* ---------- Filas de reventa dentro de Inventario → Productos ---------- */
  function filasInventario(){
    return enTienda.map(t => {
      const p = proveedorDe(t.id);
      return `
      <tr data-nombre="${(p.id + ' ' + p.nombre + ' ' + p.categoria + ' reventa online').toLowerCase()}">
        <td class="td-num">${p.id}</td>
        <td>${p.nombre} <span class="badge curso">reventa</span></td>
        <td>${p.categoria}</td>
        <td><span class="badge neutro">∞ digital</span></td>
        <td class="td-num">${t.precio.toFixed(2)}</td>
        <td><button class="btn-ico" onclick="MiTienda.abrirModal('${p.id}')" aria-label="Editar precio"><i data-lucide="pencil"></i></button></td>
      </tr>`;
    }).join('');
  }

  /* ---------- Mis productos publicados, vistos por el CLIENTE ---------- */
  function publicados(){
    return enTienda.map(t => {
      const p = proveedorDe(t.id);
      return {
        id: p.id, nombre: p.nombre, categoria: p.categoria,
        precio: t.precio, promo: null, stock: 99,
        negocio: 'ElectroSur (reventa)', recompensa: t.recompensa, icono: p.icono
      };
    });
  }

  /* ---------- Refresco general de pantallas ---------- */
  function refrescarTodo(){
    renderGrid();
    const tbody = document.getElementById('tbody-productos-neg');
    if (tbody){
      const stockOv = leer('nexo_stock', {});
      const filasPropias = PRODUCTOS_PROPIOS.map(x => {
        const s = stockOv[x.ref] ?? x.stock;
        return `
          <tr data-nombre="${(x.ref + ' ' + x.nombre + ' ' + x.categoria).toLowerCase()}">
            <td class="td-num">${x.ref}</td><td>${x.nombre}</td><td>${x.categoria}</td>
            <td><span class="td-num">${s}</span>${s <= 6 ? ' <span class="badge alerta">bajo</span>' : ''}</td>
            <td class="td-num">${x.precio.toFixed(2)}</td>
            <td><button class="btn-ico" data-toast="Abrir editor de ${x.ref} (demo)"><i data-lucide="pencil"></i></button></td>
          </tr>`;
      }).join('');
      tbody.innerHTML = filasPropias + filasInventario();
      const total = PRODUCTOS_PROPIOS.length + enTienda.length;
      document.getElementById('contador-productos').textContent = `${total} de ${total} referencias`;
    }
    if (typeof Carrito !== 'undefined') Carrito.refrescarPantallas();
    if (typeof renderGridMP === 'function') renderGridMP();
  }

  /* ---------- Eventos ---------- */
  document.getElementById('mt-buscar').addEventListener('input', e => { texto = e.target.value; renderGrid(); });
  document.getElementById('mt-chips').addEventListener('click', e => {
    const c = e.target.closest('[data-mtcat]');
    if (c){ filtro = c.dataset.mtcat; renderGrid(); }
  });
  document.getElementById('mt-form').addEventListener('submit', guardarProducto);

  return { abrirModal, cerrarModal, calcular, quitar, renderGrid, refrescarTodo, publicados };
})();