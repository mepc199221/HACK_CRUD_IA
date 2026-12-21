const form = document.getElementById('form');
const rows = document.getElementById('rows');
const errorBox = document.getElementById('error');
const cancel = document.getElementById('cancel');
let users = [];

async function api(method, path = '', body) {
  const res = await fetch('/api/users' + path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error ' + res.status);
  return data;
}

function cell(text) { const td = document.createElement('td'); td.textContent = text; return td; }

function render() {
  rows.replaceChildren(...users.map((u) => {
    const tr = document.createElement('tr');
    tr.append(cell(u.correo), cell(u.nombre), cell(u.pais), cell(u.estatus ? 'Activo' : 'No activo'));
    if (!u.estatus) tr.classList.add('off');
    const td = document.createElement('td');
    const edit = document.createElement('button'); edit.textContent = 'Editar'; edit.onclick = () => startEdit(u);
    const del = document.createElement('button'); del.textContent = 'Eliminar'; del.onclick = () => remove(u);
    td.append(edit, ' ', del);
    tr.append(td);
    return tr;
  }));
}

async function load() {
  try { users = await api('GET'); errorBox.textContent = ''; render(); }
  catch (e) { errorBox.textContent = e.message; }
}

function startEdit(u) {
  form.id.value = u.id; form.correo.value = u.correo; form.nombre.value = u.nombre;
  form.pais.value = u.pais; form.estatus.value = String(u.estatus);
  document.getElementById('save').textContent = 'Guardar'; cancel.hidden = false;
}

function reset() { form.reset(); form.id.value = ''; document.getElementById('save').textContent = 'Crear'; cancel.hidden = true; }

async function remove(u) {
  if (!confirm('¿Eliminar a ' + u.nombre + '?')) return;
  try { await api('DELETE', '/' + u.id); await load(); } catch (e) { errorBox.textContent = e.message; }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const data = { correo: form.correo.value, nombre: form.nombre.value, pais: form.pais.value, estatus: form.estatus.value === 'true' };
  try {
    if (form.id.value) await api('PATCH', '/' + form.id.value, data); else await api('POST', '', data);
    reset(); await load();
  } catch (e) { errorBox.textContent = e.message; }
});
cancel.addEventListener('click', reset);
load();
