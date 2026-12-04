/* ================================================================
   NEXO · CRM + REMARKETING + ACADEMIA (Fase 5)
   Contactos con ficha completa · Campañas por segmentos ·
   Academia de Meta Ads. Con backend esto será:
   GET /api/contactos · POST /api/campanas · GET /api/academia
   ================================================================ */

const CRM = (() => {

  /* ---------- persistencia ---------- */
  const K_EDIT = 'nexo_crm_edit', K_CAMP = 'nexo_campanas', K_ACAD = 'nexo_academia';
  const leer   = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const guardar = (k, v)  => localStorage.setItem(k, JSON.stringify(v));

  let edit     = leer(K_EDIT, {});   // etiquetas/notas propias por contacto
  let campanas = leer(K_CAMP, []);   // campañas creadas por el usuario
  let academia = leer(K_ACAD, []);   // ids de lecciones completadas

  const fmt = n => 'Bs ' + n.toLocaleString('es-ES');
  const wa  = tel => 'https://wa.me/' + tel.replace(/[^0-9]/g, '');

  /* contactos + overrides del usuario */
  const contactos = () => CONTACTOS_CRM.concat(leer('nexo_crm_auto', [])).map(c => {
    const e = edit[c.id] || {};
    return Object.assign({}, c, { etiquetas: e.etiquetas ?? c.etiquetas ?? [], notas: e.notas ?? [] });
  });
  const productosUnicos = () => [...new Set(contactos().flatMap(c => c.productos))];

  /* ============================================================
     1 · CONTACTOS
     ============================================================ */
  let filtro = 'Todos', texto = '';

  function renderContactos(){
    const todos = contactos();
    document.getElementById('crm-stat-total').textContent     = todos.length;
    document.getElementById('crm-stat-nuevos').textContent    = todos.filter(c=>c.estado==='nuevo').length;
    document.getElementById('crm-stat-inactivos').textContent = todos.filter(c=>c.estado==='inactivo').length;
    document.getElementById('crm-stat-ticket').textContent    = todos.length ? fmt(Math.round(todos.reduce((s,c)=>s+c.total,0)/todos.length)) : '—';

    const chips = ['Todos','Nuevos','Activos','Inactivos 30 d','Mayoristas'];
    document.getElementById('crm-chips').innerHTML =
      chips.map(f => `<button class="chip${f===filtro?' activo':''}" data-crmfiltro="${f}">${f}</button>`).join('');

    const lista = todos.filter(c => {
      let ok = true;
      if (filtro==='Nuevos')        ok = c.estado==='nuevo';
      if (filtro==='Activos')       ok = c.estado==='activo';
      if (filtro==='Inactivos 30 d')ok = c.estado==='inactivo';
      if (filtro==='Mayoristas')    ok = c.etiquetas.includes('Mayorista');
      const t = (c.nombre+' '+c.email+' '+c.etiquetas.join(' ')).toLowerCase();
      return ok && t.includes(texto.toLowerCase());
    });
    document.getElementById('crm-contador').textContent = `${lista.length} de ${todos.length} contactos`;

    document.getElementById('crm-lista').innerHTML = lista.map(c => `
      <div class="lista-item">
        <span class="av-gr av-${c.av}">${c.ini}</span>
        <div>
          <strong>${c.nombre}
            ${c.estado==='nuevo'     ? '<span class="badge curso">nuevo</span>' : ''}
            ${c.estado==='inactivo'  ? '<span class="badge ambar">inactivo</span>' : ''}
            ${c.origen==='WhatsApp'  ? '<span class="badge neutro">WhatsApp</span>' : ''}
          </strong>
          <p class="nota mono">${c.telefono} · ${c.email}</p>
          <div class="crm-tags">${c.etiquetas.map(t=>`<span class="crm-tag">${t}</span>`).join('')}</div>
        </div>
        <div class="lista-dato">
          <span class="mono">${c.pedidos} ped.</span>
          <span class="mono">${fmt(c.total)}</span>
          <span class="mono">últ. ${c.ultimaCompra}</span>
          <button class="btn-ico" data-ficha="${c.id}" aria-label="Ver ficha"><i data-lucide="eye"></i></button>
          <a class="btn-ico" href="${wa(c.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp"><i data-lucide="message-circle"></i></a>
        </div>
      </div>`).join('') || '<p class="vacio" style="padding:30px">Sin contactos para este filtro.</p>';
    lucide.createIcons();
  }

  /* ---------- ficha del cliente (sección 10 completa) ---------- */
  function abrirFicha(id){
    const c = contactos().find(x => x.id === id);
    if (!c) return;
    document.getElementById('ficha-cuerpo').innerHTML = `
      <div class="ficha-cab">
        <span class="av-gr av-${c.av}" style="width:54px;height:54px;font-size:17px">${c.ini}</span>
        <div style="flex:1">
          <h3>${c.nombre}</h3>
          <p class="nota mono">${c.email} · origen: ${c.origen}</p>
          <div class="crm-tags" style="margin-top:6px">
            ${c.etiquetas.map((t,i)=>`<button class="crm-tag clic" data-quitaretiqueta="${c.id}|${i}" title="Clic para quitar">${t} ×</button>`).join('')}
          </div>
          <form class="form-comentario" data-etiqueta="${c.id}" style="margin-top:8px">
            <input placeholder="Nueva etiqueta (ej. VIP, mayorista)…" required>
            <button class="btn btn-sec" type="submit"><i data-lucide="tag"></i></button>
          </form>
        </div>
        <span class="badge ${c.estado==='activo'?'ok':c.estado==='nuevo'?'curso':'ambar'}">${c.estado}</span>
      </div>

      <div class="ficha-grid">
        <div><span>Teléfono</span><b>${c.telefono}</b></div>
        <div><span>WhatsApp</span><b>${c.whatsapp}</b></div>
        <div><span>Registrado</span><b>${c.fecha}</b></div>
        <div><span>Última compra</span><b>${c.ultimaCompra}</b></div>
        <div><span>Total comprado</span><b>${fmt(c.total)}</b></div>
        <div><span>Pedidos</span><b>${c.pedidos}</b></div>
      </div>

      <h3 class="modal-sep">Productos comprados</h3>
      <div class="crm-tags">${c.productos.length ? c.productos.map(p=>`<span class="crm-tag gris">${p}</span>`).join('') : '<span class="nota">Sin compras todavía.</span>'}</div>

      <h3 class="modal-sep">Conversaciones</h3>
      <div class="mini-chat">
        ${c.conversaciones.length
          ? c.conversaciones.map(m=>`<p class="${m.canal==='Bot IA'?'de-mi':'de-el'}"><b>${m.canal} · ${m.fecha}</b>${m.texto}</p>`).join('')
          : '<p class="nota" style="padding:8px">Sin conversaciones registradas.</p>'}
      </div>

      <h3 class="modal-sep">Notas internas</h3>
      ${c.notas.map(n=>`<p class="comentario"><b>${n.fecha}</b> ${n.texto}</p>`).join('') || '<p class="nota" style="padding:4px 0">Sin notas.</p>'}
      <form class="form-comentario" data-nota="${c.id}" style="margin-top:8px">
        <input placeholder="Agregar nota (solo la ve tu negocio)…" required>
        <button class="btn btn-primario" type="submit"><i data-lucide="plus"></i></button>
      </form>

      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
        <a class="btn btn-what" href="${wa(c.whatsapp)}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>Escribir por WhatsApp</a>
        <button class="btn btn-sec" data-campana-individual="${c.id}"><i data-lucide="megaphone"></i>Enviarle una campaña</button>
      </div>`;
    document.body.classList.add('ficha-visible');
    lucide.createIcons();
  }
  const cerrarFicha = () => document.body.classList.remove('ficha-visible');

  /* ============================================================
     2 · CAMPAÑAS DE REMARKETING (sección 11)
     ============================================================ */
  const TIPOS = {texto:'Texto', imagen:'Imagen', video:'Video', promo:'Promoción'};

  let wiz = null;

  function nuevoWizard(preseleccion){
    wiz = {paso:1, aud:'todos', producto:'', manual:preseleccion||[], tipo:'texto', mensaje:'', promo:'', enlace:'', ok:false};
    pintarWizard();
    document.body.classList.add('wizard-visible');
  }
  const cerrarWizard = () => document.body.classList.remove('wizard-visible');

  function audienciaActual(){
    const t = contactos();
    switch (wiz.aud){
      case 'todos':      return t;
      case 'nuevos':     return t.filter(c=>c.estado==='nuevo');
      case 'inactivos':  return t.filter(c=>c.estado==='inactivo');
      case 'frecuentes': return t.filter(c=>c.pedidos>=4);
      case 'producto':   return t.filter(c=>c.productos.includes(wiz.producto));
      case 'manual':     return t.filter(c=>wiz.manual.includes(c.id));
      default: return [];
    }
  }
  const nombreAudiencia = () => ({
    todos:'Todos los clientes', nuevos:'Clientes nuevos', inactivos:'Inactivos 30 d',
    frecuentes:'Frecuentes (4+ pedidos)', producto:'Compraron: '+wiz.producto, manual:'Selección manual'
  }[wiz.aud]);

  function pintarWizard(){
    const w = document.getElementById('wizard-cuerpo');
    const pasos = ['Audiencia','Contenido','Confirmar'];
    const ind = `<header class="modal-cab"><h2>Crear campaña</h2>
        <button type="button" class="btn-ico" onclick="CRM.cerrarWizard()" aria-label="Cerrar"><i data-lucide="x"></i></button></header>
      <div class="wizard-ind">${pasos.map((p,i)=>`
        <span class="wi ${wiz.paso>i+1?'hecho':wiz.paso===i+1?'actual':''}">${wiz.paso>i+1?'✓':i+1}</span>
        <span class="wi-txt ${wiz.paso===i+1?'actual':''}">${p}</span>
        ${i<2?'<span class="wi-linea"></span>':''}`).join('')}</div>`;

    /* ---- PASO 1 · AUDIENCIA ---- */
    if (wiz.paso === 1){
      const t = contactos();
      const n = {todos:t.length, nuevos:t.filter(c=>c.estado==='nuevo').length,
                 inactivos:t.filter(c=>c.estado==='inactivo').length,
                 frecuentes:t.filter(c=>c.pedidos>=4).length};
      w.innerHTML = ind + `
      <div class="modal-cuerpo">
        <h3 class="modal-sep">¿A quién le enviamos la campaña?</h3>
        ${[['todos','Todos los clientes',n.todos,'store'],
           ['nuevos','Clientes nuevos',n.nuevos,'user-plus'],
           ['inactivos','No compran hace 30 días',n.inactivos,'user-x'],
           ['frecuentes','Frecuentes (4+ pedidos)',n.frecuentes,'heart'],
           ['producto','Compraron un producto específico',null,'package'],
           ['manual','Selección manual',wiz.manual.length,'list-checks']].map(([v,txt,n2,ico])=>`
          <label class="audiencia-op">
            <input type="radio" name="wiz-aud" value="${v}" ${wiz.aud===v?'checked':''}>
            <i data-lucide="${ico}"></i>
            <span>${txt}</span>
            ${n2!==null?`<b class="mono">${n2}</b>`:''}
          </label>`).join('')}
        <div id="wiz-extra" style="margin-top:12px">${extraAudiencia()}</div>
      </div>
      <footer class="modal-pie"><button class="btn btn-primario btn-bloque" data-wiz-sig><i data-lucide="arrow-right"></i>Elegir contenido</button></footer>`;
    }

    /* ---- PASO 2 · CONTENIDO ---- */
    if (wiz.paso === 2){
      w.innerHTML = ind + `
      <div class="modal-cuerpo">
        <h3 class="modal-sep">Tipo de mensaje</h3>
        <div class="nw-tipos">
          ${Object.entries(TIPOS).map(([k,v])=>`<button type="button" class="chip${wiz.tipo===k?' activo':''}" data-wtipo="${k}">${v}</button>`).join('')}
        </div>
        <h3 class="modal-sep">Mensaje</h3>
        <textarea id="wiz-msj" placeholder="Escribe el mensaje que recibirán tus clientes…">${wiz.mensaje}</textarea>
        <div class="campo" style="margin-top:12px"><label>Promoción (opcional)</label>
          <input type="text" id="wiz-promo" placeholder="Ej. 2x1 solo este fin de semana" value="${wiz.promo}"></div>
        <div class="campo"><label>Enlace (opcional)</label>
          <input type="text" id="wiz-link" placeholder="Ej. tu perfil de NEXO o WhatsApp" value="${wiz.enlace}"></div>
        <h3 class="modal-sep">Vista previa</h3>
        ${preview()}
      </div>
      <footer class="modal-pie" style="display:flex;gap:10px">
        <button class="btn btn-sec" data-wiz-ant><i data-lucide="arrow-left"></i>Atrás</button>
        <button class="btn btn-primario" style="flex:1;justify-content:center" data-wiz-sig><i data-lucide="arrow-right"></i>Revisar y enviar</button>
      </footer>`;
    }

    /* ---- PASO 3 · CONFIRMAR ---- */
    if (wiz.paso === 3){
      const dest = audienciaActual();
      w.innerHTML = ind + `
      <div class="modal-cuerpo">
        <h3 class="modal-sep">Resumen de la campaña</h3>
        <div class="mt-calc">
          <div class="mt-calc-fila"><span>Audiencia</span><b>${nombreAudiencia()}</b></div>
          <div class="mt-calc-fila"><span>Destinatarios</span><b class="mono">${dest.length} contacto(s)</b></div>
          <div class="mt-calc-fila"><span>Tipo</span><b>${TIPOS[wiz.tipo]}</b></div>
          <div class="mt-calc-fila"><span>Promoción</span><b>${wiz.promo || '—'}</b></div>
        </div>
        <div class="crm-tags" style="margin-bottom:12px">${dest.map(c=>`<span class="crm-tag gris">${c.nombre}</span>`).join('') || '<span class="nota">Nadie en esta audiencia.</span>'}</div>
        ${preview()}
        <label class="fila-consentimiento">
          <input type="checkbox" id="wiz-consent" required>
          <span>Confirmo que estos contactos <b>aceptaron recibir mensajes</b> de mi negocio (políticas de WhatsApp Business y Meta).</span>
        </label>
        <div id="wiz-progreso" class="campana-envio" hidden>
          <div class="barra"><i id="wiz-barra"></i></div>
          <span class="mono" id="wiz-pct">0%</span>
        </div>
      </div>
      <footer class="modal-pie" style="display:flex;gap:10px">
        <button class="btn btn-sec" data-wiz-ant><i data-lucide="arrow-left"></i>Atrás</button>
        <button class="btn btn-primario" style="flex:1;justify-content:center" id="wiz-enviar" data-wiz-enviar><i data-lucide="send"></i>Enviar a ${dest.length} contacto(s)</button>
      </footer>`;
    }
    lucide.createIcons();
  }

  function extraAudiencia(){
    if (wiz.aud === 'producto'){
      const n = contactos().filter(c=>c.productos.includes(wiz.producto)).length;
      return `<div class="campo" style="margin:0"><label>Producto</label>
        <select id="wiz-producto">${productosUnicos().map(p=>`<option ${p===wiz.producto?'selected':''}>${p}</option>`).join('')}</select></div>
        <p class="nota mono" style="margin-top:6px">→ ${n} contacto(s) compraron este producto</p>`;
    }
    if (wiz.aud === 'manual'){
      return contactos().map(c=>`
        <label class="audiencia-op mini">
          <input type="checkbox" data-wmanual="${c.id}" ${wiz.manual.includes(c.id)?'checked':''}>
          <span>${c.nombre}</span><b class="mono">${c.pedidos} ped.</b></label>`).join('');
    }
    return '';
  }

  function preview(){
    const media = wiz.tipo==='imagen' ? 'image' : wiz.tipo==='video' ? 'video' : wiz.tipo==='promo' ? 'megaphone' : null;
    return `
    <div class="wa-phone">
      <div class="wa-msg">
        ${media ? `<div class="wa-media"><i data-lucide="${media}"></i></div>` : ''}
        <p>${wiz.mensaje || '<em style="opacity:.5">Tu mensaje aparecerá aquí…</em>'}</p>
        ${wiz.promo ? `<p class="wa-promo">🎁 ${wiz.promo}</p>` : ''}
        ${wiz.enlace ? `<p class="wa-link">🔗 ${wiz.enlace}</p>` : ''}
        <span class="wa-hora">08:30 <i data-lucide="check-check"></i></span>
      </div>
    </div>`;
  }

  function validarPaso(){
    if (wiz.paso === 1 && !audienciaActual().length){ toast('Esta audiencia no tiene contactos — elige otra'); return false; }
    if (wiz.paso === 2 && !wiz.mensaje.trim()){ toast('Escribe el mensaje de la campaña'); return false; }
    return true;
  }

  function enviar(){
    const btn = document.getElementById('wiz-enviar');
    const chk = document.getElementById('wiz-consent');
    if (!chk.checked){ toast('Debes confirmar el consentimiento de tus contactos'); return; }
    btn.disabled = true;
    const envio = document.getElementById('wiz-progreso');
    const barra = document.getElementById('wiz-barra');
    const pct   = document.getElementById('wiz-pct');
    envio.hidden = false;
    let p = 0;
    const iv = setInterval(()=>{
      p = Math.min(100, p + Math.ceil(Math.random()*13));
      barra.style.width = p+'%'; pct.textContent = p+'%';
      if (p >= 100){
        clearInterval(iv);
        campanas.unshift({
          id:'CP-'+(100+campanas.length),
          nombre: wiz.mensaje.slice(0,26)+'…',
          tipo: TIPOS[wiz.tipo], audiencia: nombreAudiencia(),
          enviados: audienciaActual().length, fecha:'hoy', estado:'ok', estadoTxt:'Enviada'
        });
        guardar(K_CAMP, campanas);
        btn.innerHTML = '<i data-lucide="check"></i>¡Campaña enviada!';
        lucide.createIcons();
        toast(`Campaña enviada a ${audienciaActual().length} contacto(s) 📣`);
        setTimeout(()=>{ cerrarWizard(); renderCampanas(); }, 1200);
      }
    }, 170);
  }

  function renderCampanas(){
    const todas = campanas.concat(CAMPANAS_DEMO);
    document.getElementById('camp-stat-total').textContent = todas.length;
    document.getElementById('camp-stat-msgs').textContent  = todas.reduce((s,c)=>s+c.enviados,0);
    document.getElementById('tbody-campanas').innerHTML = todas.map(c=>`
      <tr>
        <td class="td-num">${c.id}</td>
        <td>${c.nombre}</td>
        <td><span class="badge neutro">${c.tipo}</span></td>
        <td>${c.audiencia}</td>
        <td class="td-num">${c.enviados}</td>
        <td class="td-num">${c.fecha}</td>
        <td><span class="badge ${c.estado}">${c.estadoTxt}</span></td>
      </tr>`).join('');
  }

  /* ============================================================
     3 · ACADEMIA DE CAMPAÑAS (Meta Ads paso a paso)
     ============================================================ */
  function renderAcademia(){
    const total  = ACADEMIA.reduce((s,m)=>s+m.lecciones.length,0);
    const hechas = academia.length;
    document.getElementById('acad-num').textContent = hechas + ' / ' + total;
    document.getElementById('acad-barra').style.width = (hechas/total*100)+'%';
    document.getElementById('acad-pct').textContent  = Math.round(hechas/total*100)+'%';

    document.getElementById('acad-modulos').innerHTML = ACADEMIA.map((m,i)=>{
      const done = m.lecciones.filter(l=>academia.includes(l.id)).length;
      return `
      <div class="panel" style="margin-bottom:14px">
        <header class="panel-cab">
          <h2>${m.modulo}</h2><span class="panel-meta">${done}/${m.lecciones.length} completadas</span></header>
        ${m.lecciones.map(l=>`
          <div class="leccion ${academia.includes(l.id)?'completada':''}">
            <span class="lec-ico"><i data-lucide="${l.tipo==='pdf'?'file-text':'play-circle'}"></i></span>
            <div><strong>${l.titulo}</strong><p class="nota mono">${l.tipo==='pdf'?'PDF':'Video'} · ${l.dur}</p></div>
            <div class="lec-acciones">
              <button class="btn-ico" data-ver-leccion="${l.id}" aria-label="Ver"><i data-lucide="eye"></i></button>
              <button class="btn-ico" data-completar-leccion="${l.id}" aria-label="Marcar completada" ${academia.includes(l.id)?'disabled':''}>
                <i data-lucide="${academia.includes(l.id)?'check':'circle'}"></i></button>
            </div>
          </div>`).join('')}
      </div>`;
    }).join('');
    lucide.createIcons();
  }

  /* ============================================================
     4 · EVENTOS
     ============================================================ */
  document.addEventListener('click', e=>{
    const t = e.target;
    const ficha = t.closest('[data-ficha]');           if (ficha) return abrirFicha(ficha.dataset.ficha);
    const fil   = t.closest('[data-crmfiltro]');       if (fil){ filtro = fil.dataset.crmfiltro; return renderContactos(); }
    const indiv = t.closest('[data-campana-individual]'); if (indiv){ cerrarFicha(); return nuevoWizard([indiv.dataset.campanaIndividual]); }
    const qtag  = t.closest('[data-quitaretiqueta]');
    if (qtag){
      const [id,i] = qtag.dataset.quitaretiqueta.split('|');
      const c = contactos().find(x=>x.id===id);
      edit[id] = edit[id] || {etiquetas:c.etiquetas, notas:c.notas};
      edit[id].etiquetas.splice(+i,1);
      guardar(K_EDIT, edit); abrirFicha(id); renderContactos();
      return toast('Etiqueta eliminada');
    }
    if (t.closest('#btn-campana-crm') || t.closest('#btn-crear-campana')) return nuevoWizard();
    if (t.closest('[data-wiz-sig]')){ if (validarPaso()){ wiz.paso++; pintarWizard(); } return; }
    if (t.closest('[data-wiz-ant]')){ wiz.paso--; pintarWizard(); return; }
    if (t.closest('[data-wiz-enviar]')) return enviar();
    const wt = t.closest('[data-wtipo]');
    if (wt){ wiz.tipo = wt.dataset.wtipo; pintarWizard(); return; }
    const ver = t.closest('[data-ver-leccion]');
    if (ver){
      const l = ACADEMIA.flatMap(m=>m.lecciones).find(x=>x.id===ver.dataset.verLeccion);
      return toast(l.tipo==='pdf' ? `Abriendo PDF «${l.titulo}» (demo) 📄` : `Reproduciendo «${l.titulo}» (demo) ▶️`);
    }
    const comp = t.closest('[data-completar-leccion]');
    if (comp){
      academia.push(comp.dataset.completarLeccion);
      guardar(K_ACAD, academia); renderAcademia();
      const total = ACADEMIA.reduce((s,m)=>s+m.lecciones.length,0);
      toast(academia.length===total ? '🎓 ¡Academia completada! Ya sabes lanzar campañas en Meta Ads' : 'Lección completada ✓');
      return;
    }
    if (t.closest('#ficha-modal') === null && !t.closest('[data-ficha]')) {
      if (t.target.classList.contains('modal-fondo') && t.target.id==='ficha-modal') cerrarFicha();
      if (t.target.classList.contains('modal-fondo') && t.target.id==='wizard-modal') cerrarWizard();
    }
  });

  document.addEventListener('change', e=>{
    if (e.target.name === 'wiz-aud'){ wiz.aud = e.target.value; wiz.manual = []; pintarWizard(); }
    if (e.target.id === 'wiz-producto'){ wiz.producto = e.target.value; pintarWizard(); }
    if (e.target.dataset && e.target.dataset.wmanual){
      const id = e.target.dataset.wmanual;
      e.target.checked ? wiz.manual.includes(id) || wiz.manual.push(id) : (wiz.manual = wiz.manual.filter(x=>x!==id));
      const op = document.querySelector('[data-wmanual]'); /* refresco contador manual */
      pintarWizard();
    }
  });

  document.addEventListener('input', e=>{
    if (e.target.id === 'crm-buscar'){ texto = e.target.value; renderContactos(); }
    if (e.target.id === 'wiz-msj')  { wiz.mensaje = e.target.value; actualizarPreview(); }
    if (e.target.id === 'wiz-promo'){ wiz.promo  = e.target.value; actualizarPreview(); }
    if (e.target.id === 'wiz-link') { wiz.enlace = e.target.value; actualizarPreview(); }
  });

  function actualizarPreview(){
    const zona = document.querySelector('.wa-phone');
    if (zona) zona.outerHTML = preview(), lucide.createIcons();
  }

  document.addEventListener('submit', e=>{
    const nota = e.target.closest('[data-nota]');
    if (nota){
      e.preventDefault();
      const id = nota.dataset.nota, txt = nota.querySelector('input').value.trim();
      if (!txt) return;
      const c = contactos().find(x=>x.id===id);
      edit[id] = edit[id] || {etiquetas:c.etiquetas, notas:[]};
      edit[id].notas.push({fecha:'hoy', texto:txt});
      guardar(K_EDIT, edit); abrirFicha(id);
      return toast('Nota guardada 📝');
    }
    const etiq = e.target.closest('[data-etiqueta]');
    if (etiq){
      e.preventDefault();
      const id = etiq.dataset.etiqueta, txt = etiq.querySelector('input').value.trim();
      if (!txt) return;
      const c = contactos().find(x=>x.id===id);
      edit[id] = edit[id] || {etiquetas:c.etiquetas, notas:c.notas};
      if (!edit[id].etiquetas.includes(txt)) edit[id].etiquetas.push(txt);
      guardar(K_EDIT, edit); abrirFicha(id); renderContactos();
      return toast('Etiqueta añadida 🏷️');
    }
  });

  function renderTodo(){ renderContactos(); renderCampanas(); renderAcademia(); }
  return { renderTodo, cerrarFicha, cerrarWizard };
})();