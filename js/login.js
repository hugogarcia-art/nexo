lucide.createIcons();

let toastTimer;
function toast(msg){
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('visible'), 2800);
}
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-toast]');
  if (b) toast(b.dataset.toast);
});

/* Roles */
let rolElegido = 'cliente';
document.querySelectorAll('#roles .rol').forEach(b=>{
  b.addEventListener('click', ()=>{
    document.querySelectorAll('#roles .rol').forEach(x=>x.classList.remove('activo'));
    b.classList.add('activo');
    rolElegido = b.dataset.rol;
  });
});

/* Toggle login ↔ registro */
document.getElementById('ir-registro').addEventListener('click', e=>{ e.preventDefault(); toggleVistas(true); });
document.getElementById('ir-login').addEventListener('click', e=>{ e.preventDefault(); toggleVistas(false); });
function toggleVistas(aRegistro){
  document.getElementById('vista-login').hidden = aRegistro;
  document.getElementById('vista-registro').hidden = !aRegistro;
}

/* Cuentas registradas (en Fase 10 esto vive en la base de datos) */
const usuarios = () => JSON.parse(localStorage.getItem('nexo_usuarios') || '[]');

/* LOGIN */
document.getElementById('form-login').addEventListener('submit', e=>{
  e.preventDefault();
  const id = document.getElementById('login-user').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;
  const u = usuarios().find(x => x.email.toLowerCase() === id || x.tel === id || x.nombre.toLowerCase() === id);
  if (u && u.pass !== pass){ toast('Contraseña incorrecta para esta cuenta'); return; }
  const nombre = u ? u.nombre : (document.getElementById('login-user').value.trim() || 'Invitado');
  localStorage.setItem('nexo_rol', rolElegido);
  localStorage.setItem('nexo_usuario', nombre);
  location.href = 'panel.html';
});

/* REGISTRO (regla 36: aceptar términos antes de funciones comerciales) */
document.getElementById('form-registro').addEventListener('submit', e=>{
  e.preventDefault();
  const nombre = document.getElementById('reg-nombre').value.trim();
  const tel    = document.getElementById('reg-tel').value.trim();
  const email  = document.getElementById('reg-email').value.trim();
  const pass   = document.getElementById('reg-pass').value;
  const pass2  = document.getElementById('reg-pass2').value;
  if (pass.length < 6){ toast('La contraseña debe tener al menos 6 caracteres'); return; }
  if (pass !== pass2){ toast('Las contraseñas no coinciden'); return; }
  if (usuarios().some(x => x.email.toLowerCase() === email.toLowerCase())){ toast('Ese email ya tiene una cuenta'); return; }
  const lista = usuarios();
  lista.push({ nombre, tel, email, pass });
  localStorage.setItem('nexo_usuarios', JSON.stringify(lista));
  toast(`¡Cuenta creada, ${nombre.split(' ')[0]}! Ya puedes iniciar sesión`);
  document.getElementById('form-registro').reset();
  toggleVistas(false);
  document.getElementById('login-user').value = email;
});

/* Recuperación demo — borra las cuentas registradas para volver a entrar */
document.getElementById('reset-demo').addEventListener('click', e=>{
  e.preventDefault();
  localStorage.removeItem('nexo_usuarios');
  toast('Cuentas demo borradas ✓ Ahora puedes entrar con cualquier dato');
});