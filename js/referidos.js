/* ================================================================
   NEXO · REFERIDOS (Fase 6) — sección 19 del sistema
   Enlace único · ciclo antifraude de comisiones · árbol de red
   ================================================================ */
const Referidos = (() => {

  const K = 'nexo_referidos', KC = 'nexo_ref_codigo', KP = 'nexo_plan_avanzado';
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
  const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* código personal único */
  let codigo = localStorage.getItem(KC) || ('EM-' + Math.random().toString(36).slice(2, 6).toUpperCase());
  localStorage.setItem(KC, codigo);
  const URL_REF = 'https://nexo.bo/r/' + codigo;

  /* datos semilla la primera vez */
  if (!localStorage.getItem(K)){
    guardar(K, [
      { id:'RF-01', nombre:'ElectroSur',   fecha:'02 may', plan:'Local · USD 29',  estado:'pagada',    comision:29, nivel:1 },
      { id:'RF-02', nombre:'Café Andino',  fecha:'14 may', plan:'Local · USD 29',  estado:'aprobada',  comision:29, nivel:1 },
      { id:'RF-03', nombre:'SportZone',    fecha:'21 may', plan:'Local+ · USD 499',estado:'pendiente', comision:29, nivel:2, referidoPor:'ElectroSur' },
      { id:'RF-04', nombre:'Dulce Lina',   fecha:'23 may', plan:'Local · USD 29',  estado:'registrado',comision:0,  nivel:1 },
    ]);
  }
  let lista = leer(K, []);

  const NOMBRES = ['Ferretería Central','Boutique Aura','Panadería Delis','TecniCell','Pet Shop Maxi','Librería Norte','Zapatería Río','Verdulería Sol'];
  const EST = {
    registrado:{ badge:'neutro',  txt:'Registrado · sin pagar' },
    pendiente: { badge:'ambar',   txt:'Pendiente' },
    aprobada:  { badge:'curso',   txt:'Aprobada' },
    pagada:    { badge:'ok',      txt:'Pagada' },
  };

  /* ---------- render principal ---------- */
  function render(){
    const activos  = lista.filter(r => r.estado !== 'registrado').length;
    const total    = lista.reduce((s, r) => s + r.comision, 0);
    const porCobrar= lista.filter(r => ['pendiente','aprobada'].includes(r.estado)).reduce((s, r) => s + r.comision, 0);
    const pagadas  = lista.filter(r => r.estado === 'pagada').reduce((s, r) => s + r.comision, 0);

    document.getElementById('ref-stat-activos').textContent  = activos;
    document.getElementById('ref-stat-total').textContent    = 'USD ' + total;
    document.getElementById('ref-stat-porCobrar').textContent= 'USD ' + porCobrar;
    document.getElementById('ref-stat-pagadas').textContent  = 'USD ' + pagadas;

    document.getElementById('ref-url').value = URL_REF;
    document.getElementById('btn-wa-ref').href =
      'https://wa.me/?text=' + encodeURIComponent('¡Únete a NEXO! 🚀 Crea tu negocio digital y fideliza tus clientes. Regístrate con mi enlace: ' + URL_REF);

    document.getElementById('tbody-referidos').innerHTML = lista.map(r => {
      const accion = {
        registrado: `<button class="btn" style="padding:6px 10px;font-size:12px" data-refpagar="${r.id}"><i data-lucide="credit-card"></i>Registrar pago $29</button>`,
        pendiente:  `<button class="btn" style="padding:6px 10px;font-size:12px" data-refaprobar="${r.id}"><i data-lucide="check"></i>Aprobar</button>`,
        aprobada:   `<button class="btn" style="padding:6px 10px;font-size:12px" data-refcobrar="${r.id}"><i data-lucide="wallet"></i>Marcar pagada</button>`,
        pagada:     `<span class="mono" style="font-size:11px;color:var(--ok)">✓ en tu saldo</span>`,
      }[r.estado];
      return `<tr>
        <td>${r.nombre}${r.nivel === 2 ? ` <span class="badge neutro">sub-referido</span>` : ''}</td>
        <td class="td-num">${r.fecha}</td><td>${r.plan}</td>
        <td class="td-num">${r.estado === 'registrado' ? 'Pendiente' : 'Pagado'}</td>
        <td class="td-num">${r.comision ? 'USD ' + r.comision : '—'}</td>
        <td><span class="badge ${EST[r.estado].badge}">${EST[r.estado].txt}</span></td>
        <td>${accion}</td></tr>`;
    }).join('');

    renderArbol();
    lucide.createIcons();
  }

  /* ---------- árbol visual (regla 42: el ecosistema) ---------- */
  function renderArbol(){
    const nodo = (r) => `
      <li><div class="arbol-nodo ${r.estado === 'pagada' ? 'ganancia' : ''}">
        <span class="av-gr av-${r.nivel === 2 ? 3 : 1}" style="width:30px;height:30px;font-size:11px">${r.nombre.slice(0,2).toUpperCase()}</span>
        <div><strong>${r.nombre}</strong><p class="nota mono">${r.nivel === 2 ? 'vía ' + r.referidoPor : 'referido directo'} · USD ${r.comision}</p></div>
        ${r.estado === 'pagada' ? '<span class="badge ok">pagada</span>' : `<span class="badge ${EST[r.estado].badge}">${EST[r.estado].txt}</span>`}
      </div>
      ${hijosHTML(r.nombre)}
      </li>`;
    const hijosHTML = (padre) => {
      const hijos = lista.filter(r => r.referidoPor === padre);
      return hijos.length ? `<ul>${hijos.map(nodo).join('')}</ul>` : '';
    };
    const nivel1 = lista.filter(r => !r.referidoPor);
    document.getElementById('arbol-ref').innerHTML = `
      <ul class="arbol">
        <li><div class="arbol-nodo root">
          <span class="av-gr" style="width:30px;height:30px;font-size:11px;background:linear-gradient(135deg,var(--celeste),#fff2);color:#fff">TÚ</span>
          <div><strong>Empresario ${codigo}</strong><p class="nota mono" style="color:rgba(227,236,251,.6)">raíz de la red</p></div>
        </div>
        ${nivel1.map(nodo).join('')}
        </li>
      </ul>`;
  }

  /* ---------- ciclo antifraude de comisiones ---------- */
  function pagarActivacion(id){
    const r = lista.find(x => x.id === id);
    r.estado = 'pendiente'; r.comision = 29; r.fecha = 'hoy';
    guardar(K, lista); render();
    toast(`✅ ${r.nombre} pagó su activación → comisión USD 29 generada (pendiente de aprobación)`);
    avisar('badge-dollar-sign', 'Comisión generada', `${r.nombre} activó su plan. USD 29 pendientes de aprobación.`);
  }
  function aprobar(id){
    const r = lista.find(x => x.id === id);
    r.estado = 'aprobada';
    guardar(K, lista); render();
    toast(`Comisión de ${r.nombre} aprobada — lista para cobrar`);
  }
  function cobrar(id){
    const r = lista.find(x => x.id === id);
    r.estado = 'pagada';
    guardar(K, lista); render();
    toast(`💰 USD 29 abonados a tu saldo por ${r.nombre}`);
    avisar('wallet', 'Comisión pagada', `USD 29 de ${r.nombre} fueron abonados a tu saldo.`);
  }

  function simular(){
    const libre = NOMBRES.filter(n => !lista.some(r => r.nombre === n));
    if (!libre.length){ toast('Ya simulaste todos los registros de demo 🙂'); return; }
    const nombre = libre[Math.floor(Math.random() * libre.length)];
    lista.unshift({ id:'RF-' + Date.now(), nombre, fecha:'hoy', plan:'Local · USD 29', estado:'registrado', comision:0, nivel:1 });
    guardar(K, lista); render();
    toast(`📥 ${nombre} se registró con tu enlace — SIN comisión hasta que pague`);
    avisar('user-plus', 'Nuevo referido registrado', `${nombre} usó tu enlace. Aún sin comisión (antifraude).`);
  }

  function copiar(){
    navigator.clipboard?.writeText(URL_REF)
      .then(()=>toast('Enlace copiado al portapapeles 🔗'))
      .catch(()=>toast('Enlace: ' + URL_REF));
  }
  function verQR(){
    document.getElementById('qr-img').src =
      'https://api.qrserver.com/v1/create-qr-code/?size=210x210&margin=8&data=' + encodeURIComponent(URL_REF);
    document.getElementById('qr-link').textContent = URL_REF;
    document.body.classList.add('qr-visible');
  }

  /* ---------- Plan Avanzado del Negocio Local (regla 20) ---------- */
  function bannerPlan(){
    const b = document.getElementById('banner-upgrade');
    if (!b) return;
    if (localStorage.getItem(KP) === '1'){
      b.className = 'banner-upgrade activo';
      b.innerHTML = `<i data-lucide="badge-check"></i>
        <div><strong>Plan Avanzado activo</strong><p>Ya puedes referir otros negocios y ganar USD 29 por cada activación.</p></div>`;
    } else {
      b.className = 'banner-upgrade';
      b.innerHTML = `<i data-lucide="rocket"></i>
        <div style="flex:1;min-width:220px"><strong>¿Quieres referir otros negocios y ganar comisiones?</strong>
          <p>Activa el Plan Avanzado y desbloquea el sistema de referidos + herramientas empresariales.</p></div>
        <button class="btn btn-primario" id="btn-activar-plan"><i data-lucide="zap"></i>Activar · USD 499/mes</button>`;
    }
    lucide.createIcons();
    const btn = document.getElementById('btn-activar-plan');
    if (btn) btn.addEventListener('click', ()=>document.body.classList.add('plan-visible'));
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-refpagar]');   if (p) return pagarActivacion(p.dataset.refpagar);
    const a = e.target.closest('[data-refaprobar]'); if (a) return aprobar(a.dataset.refaprobar);
    const c = e.target.closest('[data-refcobrar]');  if (c) return cobrar(c.dataset.refcobrar);
    if (e.target.closest('#btn-simular-ref')) return simular();
    if (e.target.closest('#btn-copiar-ref'))  return copiar();
    if (e.target.closest('#btn-qr-ref'))      return verQR();
    if (e.target.id === 'qr-modal')           return document.body.classList.remove('qr-visible');
    if (e.target.id === 'plan-modal')         return document.body.classList.remove('plan-visible');
  });

  document.getElementById('btn-pagar-plan').addEventListener('click', ()=>{
    localStorage.setItem(KP, '1');
    document.body.classList.remove('plan-visible');
    bannerPlan();
    toast('🚀 Plan Avanzado activado — sistema de referidos desbloqueado');
    avisar('rocket', 'Plan Avanzado activo', 'Ya puedes referir negocios y ganar USD 29 por activación.');
  });

  render();
  bannerPlan();
  return { render };
})();