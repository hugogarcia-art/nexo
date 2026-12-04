/* ================================================================
   NEXO · NOTIFICACIONES (Fase 5.5-B) — regla 34 del sistema
   + Sincronización de pedidos del negocio (5.5-D)
   ================================================================ */
const Avisos = (() => {
  const K = 'nexo_avisos';
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  let lista = leer(K, []);
  const hora = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  function push({ icono = 'bell', titulo, texto }){
    lista.unshift({ icono, titulo, texto, hora: hora(), leida: false });
    lista = lista.slice(0, 30);
    guardar(K, lista);
    render();
  }
  /* cualquier módulo puede avisar con: avisar(icono, titulo, texto) */
  window.addEventListener('nexo:aviso', e => push(e.detail || {}));

  function render(){
    const badge = document.getElementById('notif-badge');
    const panel = document.getElementById('notif-lista');
    if (!panel) return;
    const n = lista.filter(x => !x.leida).length;
    badge.textContent = n;
    badge.style.display = n ? 'flex' : 'none';
    panel.innerHTML = lista.length ? lista.map(x => `
      <div class="notif ${x.leida ? '' : 'nueva'}">
        <span class="notif-ico"><i data-lucide="${x.icono}"></i></span>
        <div><strong>${x.titulo}</strong><p>${x.texto}</p><span class="mono">${x.hora}</span></div>
      </div>`).join('') : '<p class="vacio" style="padding:22px">Sin notificaciones todavía.</p>';
    lucide.createIcons();
  }

  function toggle(){
    const p = document.getElementById('notif-panel');
    const abierto = p.classList.toggle('abierto');
    if (abierto){ lista.forEach(x => x.leida = true); guardar(K, lista); render(); }
  }
  document.getElementById('btn-notif')?.addEventListener('click', e => { e.stopPropagation(); toggle(); });
  document.addEventListener('click', e => {
    const p = document.getElementById('notif-panel');
    if (p?.classList.contains('abierto') && !e.target.closest('#notif-panel') && !e.target.closest('#btn-notif'))
      p.classList.remove('abierto');
  });
  render();
  return { push, render };
})();

function avisar(icono, titulo, texto){
  window.dispatchEvent(new CustomEvent('nexo:aviso', { detail: { icono, titulo, texto } }));
}

/* Pedidos del negocio: demo + compras reales sincronizadas (5.5-D) */
function renderPedidosNegocio(){
  const tb = document.getElementById('tbody-neg-pedidos');
  if (!tb) return;
  const extra = JSON.parse(localStorage.getItem('nexo_pedidos_negocio') || '[]');
  const fila = p => `<tr><td class="td-num">${p.cod}</td><td>${p.cliente}</td><td>${p.detalle}</td>
    <td class="td-num">Bs ${p.total.toLocaleString('es-ES')}</td>
    <td><span class="badge ${p.estado}">${p.estadoTxt}</span></td>
    <td><div class="td-progreso"><span class="mini-barra"><i style="width:${p.avance}%"></i></span><span class="pct">${p.avance}%</span></div></td></tr>`;
  tb.innerHTML = extra.map(fila).join('') + PEDIDOS_NEGOCIO.map(fila).join('');
}
renderPedidosNegocio();