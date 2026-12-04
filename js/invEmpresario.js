/* ================================================================
   NEXO · INVENTARIO DEL EMPRESARIO (Fase 6.5)
   El empresario gestiona productos MAYORISTAS y los publica al
   marketplace de reventa → los Negocios Locales los venden →
   el cliente compra → el stock baja aquí (regla 36).
   ================================================================ */
const InvEmpresario = (() => {

  const K = 'nexo_prod_empresario';
  const leer   = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const guardar = (k, v)  => localStorage.setItem(k, JSON.stringify(v));

  let mios = leer(K, []);
  const miEmpresa = () => (localStorage.getItem('nexo_usuario') || 'Mi Empresa') + ' · Empresario';
  const fmt = n => 'Bs ' + n.toLocaleString('es-ES');

  /* semillas: cuántos negocios ya revenden cada una (demo) */
  PRODUCTOS_REVENTA.forEach((p, i) => { p.tiendas = p.tiendas ?? [3, 2, 4, 1, 2, 3, 1, 2][i % 8]; });

  /* mis productos publicados viven dentro del marketplace de reventa */
  function sincronizar(){
    for (let i = PRODUCTOS_REVENTA.length - 1; i >= 0; i--)
      if (PRODUCTOS_REVENTA[i].mio) PRODUCTOS_REVERTA_UNUSED(i);
    mios.filter(p => p.publicado).forEach(p =>
      PRODUCTOS_REVERTA_ADD(Object.assign({}, p, { mio: true, tiendas: p.tiendas || 0 })));
  }
  /* helpers para que sincronizar sea claro */
  function PRODUCTOS_REVERTA_UNUSED(i){ PRODUCTOS_REVENTA.splice(i, 1); }
  function PRODUCTOS_REVERTA_ADD(p){ PRODUCTOS_REVENTA.push(p); }
  sincronizar();

  const enTiendasDe = id => leer('nexo_mi_tienda', []).some(t => t.id === id) ? 1 : 0;
  const negociosVendiendo = p => (p.tiendas || 0) + enTiendasDe(p.id);

  /* ================= RENDER ================= */
  let filtro = 'Todos', texto = '';

  function render(){
    const semillas = PRODUCTOS_REVENTA.filter(p => !p.mio).map(p => Object.assign({}, p, { propio:false }));
    const propios  = mios.map(p => Object.assign({}, p, { propio:true }));
    const todos    = propios.concat(semillas);

    document.getElementById('emp-stat-publicados').textContent = PRODUCTOS_REVENTA.length;
    document.getElementById('emp-stat-mios').textContent = mios.length;
    document.getElementById('emp-stat-mios-det').textContent =
      mios.filter(p => p.publicado).length + ' publicados · ' + mios.filter(p => !p.publicado).length + ' borradores';
    document.getElementById('emp-stat-revenden').textContent =
      PRODUCTOS_REVENTA.reduce((s, p) => s + negociosVendiendo(p), 0);
    const margenProm = PRODUCTOS_REVENTA.length
      ? Math.round(PRODUCTOS_REVENTA.reduce((s, p) => s + (p.sugerido - p.mayorista), 0) / PRODUCTOS_REVENTA.length) : 0;
    document.getElementById('emp-stat-margen').textContent = fmt(margenProm);

    document.getElementById('emp-chips').innerHTML =
      ['Todos', 'De mi empresa', 'Borradores'].map(f =>
        `<button class="chip${f===filtro?' activo':''}" data-emfiltro="${f}">${f}</button>`).join('');

    const visibles = todos.filter(p => {
      if (filtro === 'De mi empresa' && !p.propio) return false;
      if (filtro === 'Borradores' && !(p.propio && !p.publicado)) return false;
      const t = (p.nombre + ' ' + p.categoria + ' ' + (p.proveedor || '')).toLowerCase();
      return t.includes(texto.toLowerCase());
    });
    document.getElementById('emp-contador').textContent = `${visibles.length} de ${todos.length} productos`;

    document.getElementById('tbody-emp-productos').innerHTML = visibles.map(p => `
      <tr data-nombre="${(p.id + ' ' + p.nombre + ' ' + p.categoria + ' ' + (p.proveedor || '')).toLowerCase()}">
        <td class="td-num">${p.id}</td>
        <td>${p.nombre} ${p.propio ? '<span class="badge curso">tuyo</span>' : ''}
          <br><small class="mono" style="color:var(--tinta-suave)">${p.proveedor || miEmpresa()}</small></td>
        <td>${p.categoria}</td>
        <td class="td-num">${p.mayorista}</td>
        <td class="td-num">${p.sugerido}</td>
        <td class="td-num pos">+${p.sugerido - p.mayorista}</td>
        <td class="td-num">${negociosVendiendo(p)}</td>
        <td>${p.propio && !p.publicado
              ? '<span class="badge neutro">borrador</span>'
              : '<span class="badge ok">publicado</span>'}</td>
        <td style="white-space:nowrap">${p.propio ? `
          <button class="btn-ico" data-emtoggle="${p.id}" title="${p.publicado ? 'Despublicar' : 'Publicar'}"><i data-lucide="${p.publicado ? 'eye-off' : 'globe'}"></i></button>
          <button class="btn-ico" data-emeditar="${p.id}" title="Editar"><i data-lucide="pencil"></i></button>
          <button class="btn-ico ci-borrar" data-emeliminar="${p.id}" title="Eliminar"><i data-lucide="trash-2"></i></button>`
        : `<button class="btn-ico" data-toast="Producto de otro proveedor (demo)"><i data-lucide="eye"></i></button>`}</td>
      </tr>`).join('');

    document.getElementById('emp-sin-resultados').hidden = visibles.length !== 0;
    lucide.createIcons();
  }

  /* ================= MODAL PUBLICAR / EDITAR ================= */
  function abrirModal(id){
    const p = id ? mios.find(x => x.id === id) : null;
    document.getElementById('empm-titulo').textContent = p ? 'Editar producto mayorista' : 'Publicar producto mayorista';
    const set = (sel, val) => document.getElementById(sel).value = val;
    set('emp-nombre',    p ? p.nombre : '');
    set('emp-categoria', p ? p.categoria : 'Tecnología');
    set('emp-mayorista', p ? p.mayorista : '');
    set('emp-sugerido',  p ? p.sugerido : '');
    set('emp-stock',     p ? p.stock : 20);
    set('emp-icono',     p ? p.icono : 'package');
    set('emp-id',        p ? p.id : '');
    document.getElementById('emp-publicar').checked = p ? p.publicado : true;
    document.body.classList.add('empm-visible');
    calcular();
    lucide.createIcons();
  }
  const cerrarModal = () => document.body.classList.remove('empm-visible');

  function calcular(){
    const may = parseFloat(document.getElementById('emp-mayorista').value) || 0;
    const sug = parseFloat(document.getElementById('emp-sugerido').value) || 0;
    const margen = sug - may;
    const ok = may > 0 && sug > may;
    document.getElementById('emp-margen').textContent = fmt(margen);
    document.getElementById('emp-margen-pct').textContent = sug > 0 ? Math.round(margen / sug * 100) + '%' : '—';
    document.getElementById('emp-margen-caja').classList.toggle('mal', !ok);
    document.getElementById('emp-btn-guardar').disabled = !ok;
  }

  function guardarProducto(e){
    e.preventDefault();
    const id = document.getElementById('emp-id').value;
    const dato = {
      nombre:    document.getElementById('emp-nombre').value.trim(),
      categoria: document.getElementById('emp-categoria').value.trim() || 'General',
      mayorista: parseFloat(document.getElementById('emp-mayorista').value),
      sugerido:  parseFloat(document.getElementById('emp-sugerido').value),
      stock:     parseInt(document.getElementById('emp-stock').value) || 0,
      icono:     document.getElementById('emp-icono').value,
      publicado: document.getElementById('emp-publicar').checked,
      proveedor: miEmpresa(),
    };
    if (!dato.nombre){ toast('Ponle un nombre al producto'); return; }
    if (!(dato.sugerido > dato.mayorista)){ toast('El precio sugerido debe ser mayor al mayorista — así el negocio gana margen'); return; }

    if (id) Object.assign(mios.find(x => x.id === id), dato, { id });
    else { dato.id = 'RVE-' + Date.now().toString(36).toUpperCase(); dato.tiendas = 0; mios.unshift(dato); }

    guardar(K, mios);
    sincronizar(); render();
    if (typeof MiTienda !== 'undefined') MiTienda.renderGrid();
    cerrarModal();
    toast(dato.publicado ? '🌍 Producto publicado en el marketplace de reventa' : 'Producto guardado como borrador');
    if (dato.publicado) avisar('globe', 'Producto publicado', `${dato.nombre} ya puede ser agregado por Negocios Locales.`);
  }

  /* ================= ACCIONES ================= */
  function togglePublicar(id){
    const p = mios.find(x => x.id === id);
    if (!p) return;
    p.publicado = !p.publicado;
    guardar(K, mios); sincronizar();
    if (!p.publicado){
      /* regla 9: evitar conflictos — se quita de las tiendas que lo revendían */
      guardar('nexo_mi_tienda', leer('nexo_mi_tienda', []).filter(t => t.id !== id));
      avisar('eye-off', 'Producto retirado', `${p.nombre} dejó de estar disponible para reventa.`);
      toast('Despublicado — también se quitó de las tiendas que lo revendían');
    } else {
      avisar('globe', 'Producto publicado', `${p.nombre} disponible para Negocios Locales.`);
      toast('Producto publicado en el marketplace de reventa 🌎');
    }
    render();
    if (typeof MiTienda !== 'undefined') MiTienda.renderGrid();
  }

  function eliminar(id){
    const p = mios.find(x => x.id === id);
    mios = mios.filter(x => x.id !== id);
    guardar(K, mios);
    guardar('nexo_mi_tienda', leer('nexo_mi_tienda', []).filter(t => t.id !== id));
    sincronizar(); render();
    if (typeof MiTienda !== 'undefined') MiTienda.renderGrid();
    toast(`«${p.nombre}» eliminado de tu catálogo`);
  }

  /* regla 36: cada venta de reventa descuenta este inventario */
  function descontar(nombre, cant){
    let cambio = false;
    mios.forEach(p => {
      if (p.nombre === nombre){
        p.stock = Math.max(0, (p.stock || 0) - cant); cambio = true;
        if (p.stock <= 5) avisar('triangle-alert', 'Stock bajo (mayorista)', `${p.nombre}: quedan ${p.stock} uds.`);
      }
    });
    if (cambio){ guardar(K, mios); sincronizar(); render(); }
  }

  /* ================= EVENTOS ================= */
  document.addEventListener('click', e => {
    const fil = e.target.closest('[data-emfiltro]');
    if (fil){ filtro = fil.dataset.emfiltro; render(); return; }

    const ed = e.target.closest('[data-emeditar]');
    if (ed) return abrirModal(ed.dataset.emeditar);

    const tg = e.target.closest('[data-emtoggle]');
    if (tg) return togglePublicar(tg.dataset.emtoggle);

    /* eliminar en 2 pasos: primer clic arma la confirmación */
    const el = e.target.closest('[data-emeliminar]');
    if (el){
      el.dataset.emconfirmar = el.dataset.emeliminar;
      delete el.dataset.emeliminar;
      el.textContent = '¿Seguro?';
      el.style.color = 'var(--alerta)';
      return;
    }
    const cf = e.target.closest('[data-emconfirmar]');
    if (cf) return eliminar(cf.dataset.emconfirmar);

    if (e.target.closest('#btn-em-nuevo')) return abrirModal();
    if (e.target.id === 'emp-modal') return cerrarModal();
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'emp-buscar'){
      texto = e.target.value;
      let visibles = 0;
      document.querySelectorAll('#tbody-emp-productos tr[data-nombre]').forEach(tr => {
        const ok = tr.dataset.nombre.includes(texto.toLowerCase());
        tr.classList.toggle('oculto', !ok);
        if (ok) visibles++;
      });
      document.getElementById('emp-sin-resultados').hidden = visibles !== 0;
      document.getElementById('emp-contador').textContent =
        `${visibles} de ${document.querySelectorAll('#tbody-emp-productos tr[data-nombre]').length} productos`;
    }
  });

  document.getElementById('emp-form').addEventListener('submit', guardarProducto);

  render();
  return { render, abrirModal, cerrarModal, calcular, descontar };
})();