/* ================================================================
   NEXO · FASE 7 — "Vender productos online sin inventario"
   Usuario → ve cuánto ganaría → KYC (carnet + facial) → paga $29
   → se convierte en Negocio Local → comisión al Empresario.
   Con backend: KYC con proveedor especializado + POST /api/activaciones
   ================================================================ */
const Vendedor = (() => {

  const leer   = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const usuario = () => localStorage.getItem('nexo_usuario') || 'Invitado';
  const rol     = () => localStorage.getItem('nexo_rol') || 'cliente';
  const fmt = n => 'Bs ' + n.toLocaleString('es-ES');

  let wiz = null, stream = null;

  /* ============================================================
     1 · PANTALLA PRINCIPAL (estado según rol / activación)
     ============================================================ */
  let calcId = (PRODUCTOS_REVENTA[0] || {}).id || '', calcPrecio = 0;

  function render(){
    const cont = document.getElementById('ven-cuerpo');
    if (!cont) return;

    /* --- YA ES NEGOCIO LOCAL --- */
    if (rol() === 'negocio'){
      cont.innerHTML = `
        <div class="banner-upgrade activo">
          <i data-lucide="badge-check"></i>
          <div><strong>¡Ya eres Negocio Local! 🎉</strong>
            <p>Tu tienda online, CRM, inventario de reventa e IA están activos. Plan USD 29/mes.</p></div>
          <a class="btn btn-primario" href="#" onclick="irAPantalla('neg-inicio','Negocio Local','Dashboard');return false"><i data-lucide="layout-dashboard"></i>Ir a mi Dashboard</a>
        </div>`;
      lucide.createIcons();
      return;
    }

    /* --- TODAVÍA ES CLIENTE: hero + calculadora + beneficios --- */
    const p = PRODUCTOS_REVENTA.find(x => x.id === calcId) || PRODUCTOS_REVENTA[0];
    if (p && !calcPrecio) calcPrecio = p.sugerido;
    const margen = p ? calcPrecio - p.mayorista : 0;

    cont.innerHTML = `
      <div class="ven-hero">
        <div>
          <h2>Vende productos online sin tener inventario 🚀</h2>
          <p>Agrega productos del marketplace a TU tienda, fija tu precio y gana el margen de cada venta. Sin local, sin stock, sin riesgo. El proveedor (empresario) se encarga de la entrega.</p>
          <button class="btn btn-claro" id="btn-empezar"><i data-lucide="rocket"></i>Activar mi tienda · USD 29</button>
        </div>
        <span class="ven-hero-ico"><i data-lucide="store"></i></span>
      </div>

      <div class="panel" style="margin-bottom:20px">
        <header class="panel-cab"><h2>💰 Calculadora: ¿cuánto ganarías?</h2>
          <span class="panel-meta">antes de activarte, haz números</span></header>
        <div class="calc-fila">
          <div class="campo" style="margin:0"><label>Producto del marketplace</label>
            <select id="calc-prod">${PRODUCTOS_REVENTA.map(x =>
              `<option value="${x.id}" ${x.id===calcId?'selected':''}>${x.nombre} — mayorista Bs ${x.mayorista}</option>`).join('')}</select></div>
          <div class="campo" style="margin:0"><label>Tu precio de venta (Bs)</label>
            <input type="number" id="calc-precio" min="1" step="1" value="${calcPrecio}"></div>
        </div>
        <div class="metricas tres" style="margin:16px 0 0">
          <div class="metrica"><span class="m-cifra" style="font-size:30px;color:var(--ok)" id="calc-u">—</span><span class="m-etiqueta">Ganas por unidad</span></div>
          <div class="metrica"><span class="m-cifra" style="font-size:30px" id="calc-10">—</span><span class="m-etiqueta">Con 10 ventas</span></div>
          <div class="metrica"><span class="m-cifra" style="font-size:30px;color:var(--azul)" id="calc-mes">—</span><span class="m-etiqueta">Con 30 ventas/mes</span></div>
        </div>
        <p class="nota" style="margin-top:12px;font-size:12.5px;color:var(--tinta-suave)">* El proveedor entrega el producto y tú te quedas el margen. Ejemplo basado en precios reales del marketplace.</p>
      </div>

      <div class="info-grid">
        <div class="info-caja"><i data-lucide="boxes"></i><div><strong>Inventario digital ilimitado</strong><span>El stock lo gestiona el proveedor</span></div></div>
        <div class="info-caja"><i data-lucide="users"></i><div><strong>CRM + campañas</strong><span>Fideliza a tus clientes con recompensas</span></div></div>
        <div class="info-caja"><i data-lucide="sparkles"></i><div><strong>Asistente IA</strong><span>Responde consultas y cotiza por ti</span></div></div>
        <div class="info-caja"><i data-lucide="megaphone"></i><div><strong>Academia de Campañas</strong><span>Meta Ads paso a paso con videos y PDFs</span></div></div>
      </div>`;
    lucide.createIcons();
    calcularCalc();
  }

  function calcularCalc(){
    const p = PRODUCTOS_REVENTA.find(x => x.id === calcId);
    if (!p) return;
    calcPrecio = parseFloat(document.getElementById('calc-precio').value) || 0;
    const m = calcPrecio - p.mayorista;
    document.getElementById('calc-u').textContent   = fmt(Math.max(0, m));
    document.getElementById('calc-10').textContent  = fmt(Math.max(0, m) * 10);
    document.getElementById('calc-mes').textContent = fmt(Math.max(0, m) * 30);
  }

  /* ============================================================
     2 · WIZARD KYC — 4 pasos
     ============================================================ */
  const PASOS = ['Tus datos', 'Documento', 'Verificación facial', 'Pago'];

  function iniciarWizard(){
    wiz = { paso: 1, nombre: usuario(), tel: '', ciudad: '', nacimiento: '',
            docTipo: 'CI', docNum: '', fotoDoc: null, facialOk: false,
            camOk: false, grabando: false };
    pintar();
    document.body.classList.add('ven-visible');
  }
  const cerrar = () => { detenerCamara(); document.body.classList.remove('ven-visible'); };

  function indicador(){
    return `<div class="wizard-ind">${PASOS.map((p, i) => `
      <span class="wi ${wiz.paso > i+1 ? 'hecho' : wiz.paso === i+1 ? 'actual' : ''}">${wiz.paso > i+1 ? '✓' : i+1}</span>
      <span class="wi-txt ${wiz.paso === i+1 ? 'actual' : ''}">${p}</span>
      ${i < 3 ? '<span class="wi-linea"></span>' : ''}`).join('')}</div>`;
  }
  const cab = () => `<header class="modal-cab"><h2>Activar mi tienda online</h2>
    <button type="button" class="btn-ico" onclick="Vendedor.cerrar()" aria-label="Cerrar"><i data-lucide="x"></i></button></header>`;

  function pintar(){
    const w = document.getElementById('ven-wizard');

    /* ---- PASO 1 · DATOS ---- */
    if (wiz.paso === 1){
      w.innerHTML = cab() + indicador() + `
      <div class="modal-cuerpo">
        <div class="campo"><label>Nombre completo</label><input type="text" id="wv-nombre" value="${wiz.nombre}"></div>
        <div class="campo"><label>Teléfono / WhatsApp</label><input type="text" id="wv-tel" placeholder="+591 7…" value="${wiz.tel}"></div>
        <div class="campo"><label>Ciudad</label><input type="text" id="wv-ciudad" placeholder="Ej: Santa Cruz" value="${wiz.ciudad}"></div>
        <div class="campo"><label>Fecha de nacimiento</label><input type="date" id="wv-nac" value="${wiz.nacimiento}"></div>
      </div>
      <footer class="modal-pie"><button class="btn btn-primario btn-bloque" data-ven-sig><i data-lucide="arrow-right"></i>Continuar</button></footer>`;
    }

    /* ---- PASO 2 · DOCUMENTO ---- */
    if (wiz.paso === 2){
      w.innerHTML = cab() + indicador() + `
      <div class="modal-cuerpo">
        <div class="campo"><label>Tipo de documento</label>
          <select id="wv-doctipo"><option ${wiz.docTipo==='CI'?'selected':''}>CI</option><option ${wiz.docTipo==='Pasaporte'?'selected':''}>Pasaporte</option></select></div>
        <div class="campo"><label>Número de documento</label><input type="text" id="wv-docnum" placeholder="Ej: 1234567 SC" value="${wiz.docNum}"></div>
        <div class="campo"><label>Foto del documento</label>
          <div class="kyc-drop" id="kyc-drop">
            ${wiz.fotoDoc
              ? `<img src="${wiz.fotoDoc}" alt="Documento">
                 <p class="nota mono">documento cargado ✓</p>`
              : `<i data-lucide="id-card"></i><p><b>Sube la foto de tu ${'carnet'}</b></p>
                 <p class="nota">Arrastra una imagen o haz clic para elegirla (demo)</p>`}
            <input type="file" id="wv-foto" accept="image/*" hidden>
          </div></div>
      </div>
      <footer class="modal-pie" style="display:flex;gap:10px">
        <button class="btn btn-sec" data-ven-ant><i data-lucide="arrow-left"></i>Atrás</button>
        <button class="btn btn-primario" style="flex:1;justify-content:center" data-ven-sig><i data-lucide="arrow-right"></i>Continuar</button>
      </footer>`;
    }

    /* ---- PASO 3 · FACIAL ---- */
    if (wiz.paso === 3){
      w.innerHTML = cab() + indicador() + `
      <div class="modal-cuerpo">
        <p class="nota" style="margin-bottom:12px">Graba un video corto de tu rostro junto a tu documento, para verificar que eres una persona real (regla antifraude).</p>
        <div class="kyc-cam" id="kyc-cam">
          <video id="kyc-video" autoplay playsinline muted></video>
          <div class="kyc-marco"></div>
          <div class="kyc-count" id="kyc-count" hidden>5</div>
          ${wiz.facialOk ? `<div class="kyc-listo"><i data-lucide="badge-check"></i><p>¡Rostro verificado!</p></div>` : ''}
        </div>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
          <button class="btn btn-sec" id="btn-cam" ${wiz.facialOk ? 'disabled' : ''}><i data-lucide="video"></i>Encender cámara</button>
          <button class="btn btn-primario" id="btn-grabar" ${wiz.facialOk ? 'disabled' : ''}><i data-lucide="circle-dot"></i>Grabar verificación</button>
          <button class="btn btn-sec" id="btn-sim-facial" ${wiz.facialOk ? 'disabled' : ''}><i data-lucide="wand-2"></i>Sin cámara (demo)</button>
        </div>
        <p class="pago-nota"><i data-lucide="shield-check"></i>En producción este paso usa un proveedor KYC especializado (regla 5). Tu video nunca se almacena en el frontend.</p>
      </div>
      <footer class="modal-pie" style="display:flex;gap:10px">
        <button class="btn btn-sec" data-ven-ant><i data-lucide="arrow-left"></i>Atrás</button>
        <button class="btn btn-primario" style="flex:1;justify-content:center" data-ven-sig ${wiz.facialOk ? '' : 'disabled'}><i data-lucide="arrow-right"></i>Ir al pago</button>
      </footer>`;
      if (!wiz.facialOk && wiz.camOk) iniciarCamara();
    }

    /* ---- PASO 4 · REVISIÓN + PAGO ---- */
    if (wiz.paso === 4){
      w.innerHTML = cab() + indicador() + `
      <div class="modal-cuerpo">
        <h3 class="modal-sep">Revisa tus datos</h3>
        <div class="mt-calc">
          <div class="mt-calc-fila"><span>Titular</span><b>${wiz.nombre}</b></div>
          <div class="mt-calc-fila"><span>Documento</span><b>${wiz.docTipo} ${wiz.docNum}</b></div>
          <div class="mt-calc-fila"><span>Ciudad</span><b>${wiz.ciudad}</b></div>
          <div class="mt-calc-fila"><span>Verificación facial</span><b style="color:var(--ok)">aprobada ✓</b></div>
        </div>
        <div class="mt-calc" style="background:var(--azul-suave);border-color:var(--azul)">
          <div class="mt-calc-fila"><span>Activación Negocio Local</span><b class="mono">USD 29 · mensual</b></div>
          <div class="mt-calc-fila"><span>Se abona al empresario que te refirió</span><b class="mono" style="color:var(--azul)">100% (USD 29)</b></div>
        </div>
        <label class="fila-consentimiento">
          <input type="checkbox" id="wv-terminos">
          <span>Acepto los <b>términos y condiciones</b> y confirmo que mis datos y verificación son reales (regla 36).</span>
        </label>
        <div class="campana-envio" id="wv-progreso" hidden>
          <div class="barra"><i id="wv-barra"></i></div><span class="mono" id="wv-pct">0%</span>
        </div>
      </div>
      <footer class="modal-pie" style="display:flex;gap:10px">
        <button class="btn btn-sec" data-ven-ant><i data-lucide="arrow-left"></i>Atrás</button>
        <button class="btn btn-primario" style="flex:1;justify-content:center" id="wv-pagar" data-ven-pagar><i data-lucide="credit-card"></i>Pagar USD 29 y activar</button>
      </footer>`;
    }
    lucide.createIcons();
  }

  /* ---------- validaciones por paso ---------- */
  function validar(){
    if (wiz.paso === 1){
      wiz.nombre    = document.getElementById('wv-nombre').value.trim();
      wiz.tel       = document.getElementById('wv-tel').value.trim();
      wiz.ciudad    = document.getElementById('wv-ciudad').value.trim();
      wiz.nacimiento= document.getElementById('wv-nac').value;
      if (!wiz.nombre || !wiz.tel || !wiz.ciudad){ toast('Completa nombre, teléfono y ciudad'); return false; }
    }
    if (wiz.paso === 2){
      wiz.docTipo = document.getElementById('wv-doctipo').value;
      wiz.docNum  = document.getElementById('wv-docnum').value.trim();
      if (!wiz.docNum){ toast('Escribe el número de tu documento'); return false; }
      if (!wiz.fotoDoc){ toast('Sube la foto de tu documento (o usa el modo demo del paso siguiente)'); return false; }
    }
    return true;
  }

  /* ---------- cámara facial ---------- */
  async function iniciarCamara(){
    try{
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      const v = document.getElementById('kyc-video');
      if (v){ v.srcObject = stream; wiz.camOk = true; }
    }catch(e){ toast('Sin acceso a cámara — usa el botón «Sin cámara (demo)»'); }
  }
  function detenerCamara(){ if (stream){ stream.getTracks().forEach(t => t.stop()); stream = null; } }

  function grabarFacial(){
    if (!wiz.camOk){ toast('Primero enciende la cámara 🙂'); return; }
    const btn = document.getElementById('btn-grabar');
    btn.disabled = true;
    const count = document.getElementById('kyc-count');
    let n = 5; count.hidden = false; count.textContent = n;
    const iv = setInterval(() => {
      n--; count.textContent = n;
      if (n <= 0){
        clearInterval(iv); count.hidden = true;
        analizarFacial();
      }
    }, 900);
  }

  function analizarFacial(){
    const listo = document.getElementById('kyc-cam');
    detenerCamara();
    wiz.facialOk = true;
    listo.innerHTML = `
      <div class="kyc-analizando" id="kyc-analizando"><div class="escribiendo"><i></i><i></i><i></i></div><p>Analizando rostro y documento…</p></div>`;
    setTimeout(() => {
      pintar();
      toast('✅ Verificación facial aprobada');
    }, 1800);
  }

  function simularFacial(){
    wiz.facialOk = true;
    pintar();
    toast('✅ Verificación simulada aprobada (demo)');
  }

  /* ---------- PAGO + ACTIVACIÓN (el corazón de la Fase 7) ---------- */
  function pagar(){
    if (!document.getElementById('wv-terminos').checked){ toast('Debes aceptar los términos y condiciones'); return; }
    const btn = document.getElementById('wv-pagar');
    btn.disabled = true;
    const caja = document.getElementById('wv-progreso');
    const barra = document.getElementById('wv-barra');
    const pct = document.getElementById('wv-pct');
    caja.hidden = false;
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(100, p + Math.ceil(Math.random() * 12));
      barra.style.width = p + '%'; pct.textContent = p + '%';
      if (p >= 100){
        clearInterval(iv);
        activar();
      }
    }, 150);
  }

  function activar(){
    const hoyISO = new Date().toISOString().slice(0, 10);
    const renov = new Date(); renov.setDate(renov.getDate() + 30);

    /* 1. cambio de rol → el menú cambia solo (regla 33) */
    localStorage.setItem('nexo_rol', 'negocio');
    localStorage.setItem('nexo_usuario', wiz.nombre);

    /* 2. KYC + suscripción (regla 35) */
    guardar('nexo_kyc', { nombre: wiz.nombre, doc: wiz.docTipo + ' ' + wiz.docNum, fecha: hoyISO });
    guardar('nexo_suscripcion', { plan: 'Local', desde: hoyISO, renovacion: renov.toISOString().slice(0, 10) });

    /* 3. perfil comercial inicial */
    if (!localStorage.getItem('nexo_perfil_negocio'))
      guardar('nexo_perfil_negocio', { nombre: wiz.nombre, categoria: 'Tienda online (reventa)', ciudad: wiz.ciudad, whatsapp: wiz.tel });

    /* 4. ★ LOS 29 USD → COMISIÓN AL EMPRESARIO (100%, regla 19 + original) */
    const refs = leer('nexo_referidos', []);
    if (!refs.some(r => r.nombre === wiz.nombre)){
      refs.unshift({ id: 'RF-' + Date.now(), nombre: wiz.nombre, fecha: 'hoy',
        plan: 'Local · USD 29', estado: 'pendiente', comision: 29, nivel: 1 });
      guardar('nexo_referidos', refs);
    }

    /* 5. notificaciones (regla 34) */
    avisar('store', '¡Tienda activada!', 'Ya eres Negocio Local. Tu plan renueva el ' + renov.toLocaleDateString('es-ES'));
    avisar('badge-dollar-sign', 'Comisión generada', 'Tu activación de USD 29 fue acreditada al empresario referente (pendiente de aprobación).');

    /* 6. pantalla de éxito */
    document.getElementById('ven-wizard').innerHTML = `
      <div class="exito">
        <span class="exito-ico"><i data-lucide="party-popper"></i></span>
        <h2>¡Ya tienes tu tienda online!</h2>
        <p class="mono">${wiz.nombre} · Negocio Local activo</p>
        <div class="exito-datos">
          <div><span class="m-cifra" style="font-size:24px;color:var(--ok)">✓</span><span class="m-etiqueta">Verificación KYC</span></div>
          <div><span class="m-cifra" style="font-size:24px;color:var(--azul)">USD 29</span><span class="m-etiqueta">Comisión al empresario</span></div>
        </div>
        <p class="exito-txt">Tu menú acaba de cambiar: ahora tienes Inventario, Marketplace de reventa, CRM, campañas y Asistente IA. Tu primera misión: agrega 3 productos a tu tienda 🚀</p>
        <button class="btn btn-primario btn-bloque" onclick="location.reload()"><i data-lucide="layout-dashboard"></i>Entrar a mi panel de Negocio</button>
      </div>`;
    lucide.createIcons();
  }

  /* ============================================================
     3 · SUSCRIPCIÓN DEL NEGOCIO (parche regla 35, en Ajustes)
     ============================================================ */
  function renderSuscripcion(){
    const cont = document.getElementById('bloque-suscripcion');
    if (!cont) return;
    if (rol() !== 'negocio'){ cont.innerHTML = ''; return; }

    if (!localStorage.getItem('nexo_suscripcion')){
      const renov = new Date(); renov.setDate(renov.getDate() + 30);
      guardar('nexo_suscripcion', { plan: 'Local', desde: new Date().toISOString().slice(0,10), renovacion: renov.toISOString().slice(0,10) });
    }
    const sus = leer('nexo_suscripcion');
    const avanzado = localStorage.getItem('nexo_plan_avanzado') === '1';
    const renov = new Date(sus.renovacion + 'T12:00:00');
    const dias = Math.max(0, Math.ceil((renov - Date.now()) / 864e5));

    cont.innerHTML = `
      <div class="form-bloque" style="max-width:none">
        <h2>Mi suscripción</h2>
        <p>Plan, renovación y estado de tu cuenta de Negocio Local.</p>
        <div class="mt-calc" style="margin-bottom:14px">
          <div class="mt-calc-fila"><span>Plan actual</span>
            <b>${avanzado ? 'Avanzado · USD 499/mes' : 'Local · USD 29/mes'}</b></div>
          <div class="mt-calc-fila"><span>Estado</span>
            <b style="color:var(--ok)">${dias > 0 ? 'Activo ✓' : 'Período de gracia (3 días)'}</b></div>
          <div class="mt-calc-fila"><span>Próxima renovación</span>
            <b class="mono">${renov.toLocaleDateString('es-ES')} · en ${dias} días</b></div>
          <div class="mt-calc-fila"><span>Verificación KYC</span><b>Aprobada ✓</b></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${avanzado ? '' : `<button class="btn btn-primario" onclick="document.body.classList.add('plan-visible')"><i data-lucide="rocket"></i>Subir a Plan Avanzado</button>`}
          <button class="btn btn-sec" id="btn-cancelar-sub"><i data-lucide="circle-off"></i>Cancelar suscripción</button>
        </div>
      </div>`;
    lucide.createIcons();

    /* cancelación en 2 pasos */
    const btn = document.getElementById('btn-cancelar-sub');
    btn.addEventListener('click', () => {
      if (!btn.dataset.arma){
        btn.dataset.arma = '1';
        btn.innerHTML = '<i data-lucide="triangle-alert"></i>¿Confirmar cancelación?';
        btn.style.color = 'var(--alerta)';
        lucide.createIcons();
        return;
      }
      localStorage.removeItem('nexo_suscripcion');
      localStorage.removeItem('nexo_plan_avanzado');
      localStorage.setItem('nexo_rol', 'cliente');
      avisar('user-x', 'Suscripción cancelada', 'Volviste a ser Usuario. Tus datos se conservan.');
      toast('Suscripción cancelada — volves al plan gratuito');
      setTimeout(() => location.reload(), 800);
    });
  }
  /* si activa el Plan Avanzado desde el modal existente, refrescar el bloque */
  document.getElementById('btn-pagar-plan')?.addEventListener('click', () => setTimeout(renderSuscripcion, 100));

  /* ============================================================
     4 · EVENTOS
     ============================================================ */
  document.addEventListener('click', e => {
    if (e.target.closest('#btn-empezar')) return iniciarWizard();
    if (e.target.closest('[data-ven-sig]')){ if (validar()){ wiz.paso++; pintar(); } return; }
    if (e.target.closest('[data-ven-ant]')){ wiz.paso--; pintar(); return; }
    if (e.target.closest('[data-ven-pagar]')) return pagar();
    if (e.target.closest('#btn-cam')) return iniciarCamara();
    if (e.target.closest('#btn-grabar')) return grabarFacial();
    if (e.target.closest('#btn-sim-facial')) return simularFacial();
    if (e.target.id === 'kyc-drop' || e.target.closest('#kyc-drop'))
      return document.getElementById('wv-foto')?.click();
    if (e.target.id === 'ven-modal') return cerrar();
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'calc-prod'){
      calcId = e.target.value;
      const p = PRODUCTOS_REVENTA.find(x => x.id === calcId);
      calcPrecio = p.sugerido;
      document.getElementById('calc-precio').value = calcPrecio;
      calcularCalc();
    }
    if (e.target.id === 'wv-foto' && e.target.files[0]){
      const fr = new FileReader();
      fr.onload = ev => { wiz.fotoDoc = ev.target.result; pintar(); };
      fr.readAsDataURL(e.target.files[0]);
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'calc-precio') calcularCalc();
  });

  /* foto de documento con un clic también habilita "demo" si arrastra cualquier cosa */
  document.addEventListener('dragover', e => { if (e.target.closest('#kyc-drop')) e.preventDefault(); });
  document.addEventListener('drop', e => {
    const drop = e.target.closest('#kyc-drop');
    if (!drop) return;
    e.preventDefault();
    const f = e.target.files?.[0] || e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')){
      const fr = new FileReader();
      fr.onload = ev => { wiz.fotoDoc = ev.target.result; pintar(); };
      fr.readAsDataURL(f);
    }
  });

  render();
  renderSuscripcion();
  return { render, cerrar, iniciarWizard };
})();