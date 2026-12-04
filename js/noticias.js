/* ================================================================
   NEXO · NOTICIAS — red social comercial global (Fase 4)
   Feed de publicaciones de negocios y usuarios:
   ❤️ me gusta · 💬 comentarios · 🔁 compartir · 🚩 reportar
   ================================================================ */

const Noticias = (() => {

  const K_MIAS = 'nexo_feed_mias';      // publicaciones creadas por el usuario
  const K_REAC = 'nexo_reacciones_feed'; // likes y comentarios del usuario
  const K_BLOQ = 'nexo_bloqueados';      // autores bloqueados

  const leer   = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const guardar = (k, v)  => localStorage.setItem(k, JSON.stringify(v));

  let mias       = leer(K_MIAS, []);
  let reacciones = leer(K_REAC, {});
  let bloqueados = leer(K_BLOQ, []);
  let filtro     = 'Todos';
  let tipoNuevo  = 'texto';

  const rol     = localStorage.getItem('nexo_rol') || 'cliente';
  const usuario = localStorage.getItem('nexo_usuario') || 'Invitado';
  const perfilNeg = Object.assign({}, PERFIL_DEF, JSON.parse(localStorage.getItem('nexo_perfil_negocio') || '{}'));
  const iniciales = n => n.trim().split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
  const reacDe = id => reacciones[id] || (reacciones[id] = {gustado:false, comentarios:[]});

  /* ---------- todas las publicaciones visibles ---------- */
  function todas(){
    return mias.concat(FEED_BASE).filter(p => !bloqueados.includes(p.autor));
  }

  /* ---------- render del feed ---------- */
  function render(){
    /* caja "crear" */
    const soyNegocio = rol === 'negocio';
    document.getElementById('fc-abrir').innerHTML =
      soyNegocio
        ? `📢 Publica algo de <b>${perfilNeg.nombre}</b>…`
        : `¿Qué quieres compartir hoy, <b>${usuario}</b>?`;
    document.getElementById('fc-avatar').textContent = iniciales(soyNegocio ? perfilNeg.nombre : usuario);

    /* filtros */
    const filtros = ['Todos', 'Negocios', 'Clientes', 'Promociones'];
    document.getElementById('feed-filtros').innerHTML =
      filtros.map(f => `<button class="chip${f===filtro?' activo':''}" data-nwfiltro="${f}">${f}</button>`).join('')
      + `<span class="contador">${todas().length} publicaciones</span>`;

    /* nota de bloqueados */
    const nota = document.getElementById('feed-bloqueados');
    nota.hidden = !bloqueados.length;
    if (bloqueados.length)
      nota.innerHTML = `🔒 Tienes ${bloqueados.length} usuario(s) bloqueado(s): sus publicaciones están ocultas.
        <button class="tp-link" data-desbloquear>Todos</button>`;

    /* filtrado */
    const lista = todas().filter(p => {
      if (filtro === 'Negocios')     return p.tipoAutor === 'negocio';
      if (filtro === 'Clientes')     return p.tipoAutor !== 'negocio';
      if (filtro === 'Promociones')  return p.tipo === 'promo';
      return true;
    });

    document.getElementById('feed-lista').innerHTML = lista.length
      ? lista.map(post => {
          const r = reacDe(post.id);
          const likes = (post.likes || 0) + (r.gustado ? 1 : 0);
          const comentarios = (post.comentarios || []).concat(r.comentarios);
          const esNegocio = post.tipoAutor === 'negocio';
          return `
          <article class="post">
            <header class="post-cab">
              <span class="av-gr av-${post.av}">${post.avatar}</span>
              <div>
                <strong>${esNegocio ? `<a class="tp-link" href="negocio.html">${post.autor}</a>` : post.autor}
                  ${esNegocio ? '<span class="badge curso">Negocio</span>' : `<span class="badge neutro">${post.rol === 'Empresario' ? 'Empresario' : 'Cliente'}</span>`}</strong>
                <p class="post-rol">${post.rol} · ${post.hace}</p>
              </div>
              <div class="post-more-wrap">
                <button class="btn-ico" data-toggle-menu="${post.id}" aria-label="Opciones"><i data-lucide="more-horizontal"></i></button>
                <div class="post-menu" id="menu-${post.id}" hidden>
                  <button data-reportar="${post.id}"><i data-lucide="flag"></i>Reportar publicación</button>
                  <button data-bloquear="${post.autor}"><i data-lucide="user-x"></i>Bloquear a ${post.autor}</button>
                </div>
              </div>
            </header>

            ${post.tipo === 'compartido' ? `
              <p class="post-txt"><i data-lucide="repeat-2" style="width:14px;height:14px;color:var(--azul)"></i> <b>${post.autor}</b> compartió:</p>
              <div class="post-quote">
                <p class="post-quote-autor">Publicación original de <b>${post.compartidoDe}</b></p>
                <p>“${post.compartidoTexto}…”</p>
              </div>`
            : `<p class="post-txt">${post.texto}</p>
               <div class="post-media"><i data-lucide="${post.media}"></i></div>`}

            <div class="post-acciones">
              <button class="pa-btn ${r.gustado ? 'gustado' : ''}" data-like="${post.id}">
                <i data-lucide="heart"></i><span>${likes}</span></button>
              <button class="pa-btn" data-comentar="${post.id}"><i data-lucide="message-circle"></i>Comentar${comentarios.length ? ` (${comentarios.length})` : ''}</button>
              <button class="pa-btn" data-compartir="${post.id}"><i data-lucide="send"></i>Compartir</button>
            </div>

            <div class="post-comentarios">
              ${comentarios.map(c => `<p class="comentario"><b>${c.autor}</b> ${c.texto} <span class="mono">${c.hora || ''}</span></p>`).join('')}
            </div>
            <form class="form-comentario" hidden data-form="${post.id}">
              <input type="text" placeholder="Escribe un comentario…" data-input="${post.id}" required>
              <button class="btn btn-primario" type="submit"><i data-lucide="send"></i></button>
            </form>
          </article>`;
        }).join('')
      : '<p class="vacio" style="padding:40px">No hay publicaciones para este filtro.</p>';
    lucide.createIcons();
  }

  /* ---------- modal crear publicación ---------- */
  function abrirModal(){
    tipoNuevo = 'texto';
    document.querySelectorAll('[data-nwtipo]').forEach(b => b.classList.toggle('activo', b.dataset.nwtipo === 'texto'));
    document.getElementById('nw-texto').value = '';
    document.body.classList.add('nw-visible');
  }
  function cerrarModal(){ document.body.classList.remove('nw-visible'); }

  function publicar(e){
    e.preventDefault();
    const texto = document.getElementById('nw-texto').value.trim();
    if (!texto){ toast('Escribe algo para publicar 🙂'); return; }
    const media = {texto:'image', promo:'megaphone', video:'video'}[tipoNuevo];
    const soyNegocio = rol === 'negocio';
    mias.unshift({
      id: 'NW-' + Date.now(),
      avatar: iniciales(soyNegocio ? perfilNeg.nombre : usuario),
      av: soyNegocio ? 1 : 2,
      autor: soyNegocio ? perfilNeg.nombre : usuario,
      tipoAutor: soyNegocio ? 'negocio' : rol,
      rol: soyNegocio ? 'Negocio Local · ' + perfilNeg.categoria : (rol === 'empresario' ? 'Empresario' : 'Cliente'),
      hace: 'ahora', tipo: tipoNuevo, media, texto,
      likes: 0, comentarios: []
    });
    guardar(K_MIAS, mias);
    cerrarModal();
    filtro = 'Todos';
    render();
    toast('¡Publicado! Todos los usuarios de NEXO pueden verlo 🌎');
  }

  /* ---------- acciones del feed ---------- */
  function compartir(id){
    const orig = todas().find(p => p.id === id);
    if (!orig) return;
    const soyNegocio = rol === 'negocio';
    mias.unshift({
      id: 'SH-' + Date.now(),
      avatar: iniciales(soyNegocio ? perfilNeg.nombre : usuario),
      av: soyNegocio ? 1 : 2,
      autor: soyNegocio ? perfilNeg.nombre : usuario,
      tipoAutor: soyNegocio ? 'negocio' : rol,
      rol: soyNegocio ? 'Negocio Local' : (rol === 'empresario' ? 'Empresario' : 'Cliente'),
      hace: 'ahora', tipo: 'compartido', media: orig.media, texto: '',
      compartidoDe: orig.autor, compartidoTexto: orig.texto.slice(0, 140),
      likes: 0, comentarios: []
    });
    guardar(K_MIAS, mias);
    render();
    toast('Compartido en tu perfil — todos lo verán 🔁');
  }

  function toggleLike(id){
    const r = reacDe(id);
    r.gustado = !r.gustado;
    guardar(K_REAC, reacciones);
    render();
  }

  function comentar(id, texto){
    reacDe(id).comentarios.push({autor: usuario, texto, hora: 'ahora'});
    guardar(K_REAC, reacciones);
    render();
    toast('Comentario publicado 💬');
  }

  function bloquear(autor){
    if (!bloqueados.includes(autor)) bloqueados.push(autor);
    guardar(K_BLOQ, bloqueados);
    document.querySelectorAll('.post-menu').forEach(m => m.hidden = true);
    render();
    toast(`Bloqueaste a ${autor} — ya no verás sus publicaciones`);
  }

  function desbloquearTodos(){
    bloqueados = [];
    guardar(K_BLOQ, bloqueados);
    render();
    toast('Usuarios desbloqueados');
  }

  /* ---------- eventos (delegados: sobreviven a los re-renders) ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const like = t.closest('[data-like]');
    if (like){ toggleLike(like.dataset.like); return; }

    const com = t.closest('[data-comentar]');
    if (com){
      const f = document.querySelector(`[data-form="${com.dataset.comentar}"]`);
      f.hidden = !f.hidden;
      if (!f.hidden) f.querySelector('input').focus();
      return;
    }
    const comp = t.closest('[data-compartir]');
    if (comp){ compartir(comp.dataset.compartir); return; }

    const menu = t.closest('[data-toggle-menu]');
    if (menu){
      document.querySelectorAll('.post-menu').forEach(m => { if (m.id !== 'menu-' + menu.dataset.toggleMenu) m.hidden = true; });
      const m = document.getElementById('menu-' + menu.dataset.toggleMenu);
      m.hidden = !m.hidden;
      return;
    }
    if (t.closest('.post-menu')){ /* clic dentro del menú: no cerrar */ }
    else document.querySelectorAll('.post-menu').forEach(m => m.hidden = true);

    if (t.closest('[data-reportar]')){ toast('Publicación reportada — el equipo la revisará 🚩'); return; }
    const blq = t.closest('[data-bloquear]');
    if (blq){ bloquear(blq.dataset.bloquear); return; }
    if (t.closest('[data-desbloquear]')){ desbloquearTodos(); return; }

    const tipo = t.closest('[data-nwtipo]');
    if (tipo){
      tipoNuevo = tipo.dataset.nwtipo;
      document.querySelectorAll('[data-nwtipo]').forEach(b => b.classList.remove('activo'));
      tipo.classList.add('activo');
      return;
    }
    const fil = t.closest('[data-nwfiltro]');
    if (fil){ filtro = fil.dataset.nwfiltro; render(); return; }

    if (t.closest('#fc-abrir')) abrirModal();
  });

  document.addEventListener('submit', e => {
    const form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input');
    if (!input.value.trim()) return;
    comentar(form.dataset.form, input.value.trim());
  });

  document.getElementById('nw-form').addEventListener('submit', publicar);

  return { render, abrirModal, cerrarModal };
})();