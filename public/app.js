const form = document.getElementById('form');
const rows = document.getElementById('rows');
const errorBox = document.getElementById('error');
const saveBtn = document.getElementById('save');
const cancelBtn = document.getElementById('cancel');
const reloadBtn = document.getElementById('reload');
const emptyBox = document.getElementById('empty');
const dialog = document.getElementById('confirm');
let users = [];

async function api(method, path = '', body, headers = {}, base = '/api/users') {
  const res = await fetch(base + path, {
    method,
    headers: body ? { 'content-type': 'application/json', ...headers } : headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status >= 500) window.Sentry?.captureException(new Error('API respondio ' + res.status + ' en ' + method));
  if (!res.ok) throw new Error(data.error || 'No se pudo completar la acción (error ' + res.status + ')');
  return data;
}

/** Muestra el loader en un botón mientras dura la acción y lo deja listo otra vez al terminar. */
async function withLoader(button, action) {
  button.disabled = true;
  button.classList.add('is-busy');
  try { return await action(); }
  finally { button.disabled = false; button.classList.remove('is-busy'); }
}

function toast(message, isError = false) {
  const el = document.createElement('div');
  el.className = 'toast' + (isError ? ' toast--error' : '');
  el.textContent = message;
  document.getElementById('toasts').append(el);
  setTimeout(() => el.remove(), 3500);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

function renderSkeleton() {
  emptyBox.hidden = true;
  rows.replaceChildren(...Array.from({ length: 4 }, () => {
    const tr = el('tr', 'skeleton');
    for (const c of ['c-who', 'c-pais', 'c-status', 'c-actions']) { const td = el('td', c); td.append(el('span')); tr.append(td); }
    return tr;
  }));
}

function renderCounters() {
  const active = users.filter((u) => u.estatus).length;
  document.getElementById('count-total').textContent = users.length;
  document.getElementById('count-active').textContent = active;
  document.getElementById('count-off').textContent = users.length - active;
}

function renderRows() {
  renderCounters();
  emptyBox.hidden = users.length > 0;
  rows.replaceChildren(...users.map((u) => {
    const tr = el('tr');
    tr.dataset.id = u.id;

    const who = el('div', 'who');
    const label = el('div');
    label.append(el('strong', '', u.nombre), el('small', '', u.correo));
    who.append(el('span', 'avatar', initials(u.nombre)), label);
    const tdWho = el('td', 'c-who'); tdWho.append(who);

    const tdStatus = el('td', 'c-status');
    tdStatus.append(el('span', 'pill ' + (u.estatus ? 'pill--on' : 'pill--off'), u.estatus ? 'Activo' : 'No activo'));

    const edit = el('button', 'btn btn--ghost btn--sm', 'Editar'); edit.type = 'button'; edit.onclick = () => startEdit(u);
    const del = el('button', 'btn btn--ghost btn--sm', 'Eliminar'); del.type = 'button'; del.onclick = () => remove(u, tr, del);
    const actions = el('div', 'row-actions'); actions.append(edit, del);
    const tdActions = el('td', 'c-actions'); tdActions.append(actions);

    tr.append(tdWho, el('td', 'c-pais', u.pais), tdStatus, tdActions);
    return tr;
  }));
}

async function load(button) {
  const run = async () => {
    renderSkeleton();
    try { users = await api('GET'); errorBox.textContent = ''; renderRows(); }
    catch (e) { rows.replaceChildren(); errorBox.textContent = e.message; toast(e.message, true); }
  };
  return button ? withLoader(button, run) : run();
}

function startEdit(u) {
  form.id.value = u.id; form.correo.value = u.correo; form.nombre.value = u.nombre;
  form.pais.value = u.pais; form.estatus.value = String(u.estatus);
  document.getElementById('form-title').textContent = 'Editar ficha';
  saveBtn.querySelector('.btn__label').textContent = 'Guardar cambios';
  cancelBtn.hidden = false;
  form.correo.focus();
}

function resetForm() {
  form.reset(); form.id.value = ''; errorBox.textContent = '';
  document.getElementById('form-title').textContent = 'Nueva ficha';
  saveBtn.querySelector('.btn__label').textContent = 'Crear usuario';
  cancelBtn.hidden = true;
}

function askConfirmation(user) {
  document.getElementById('confirm-text').textContent =
    user.nombre + ' desaparecerá de la lista. Su ficha seguirá guardada en la base de datos.';
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
    dialog.returnValue = 'cancel';
    dialog.showModal();
  });
}

async function remove(user, row, button) {
  if (!(await askConfirmation(user))) return;
  try {
    await withLoader(button, () => api('DELETE', '/' + user.id));
    row.classList.add('leaving');
    await new Promise((r) => setTimeout(r, 420));
    users = users.filter((u) => u.id !== user.id);
    renderRows();
    toast('Usuario eliminado: ' + user.nombre);
  } catch (e) { toast(e.message, true); }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!form.reportValidity()) return;
  const data = { correo: form.correo.value, nombre: form.nombre.value, pais: form.pais.value, estatus: form.estatus.value === 'true' };
  const editing = Boolean(form.id.value);
  try {
    await withLoader(saveBtn, () => (editing ? api('PATCH', '/' + form.id.value, data) : api('POST', '', data)));
    toast(editing ? 'Cambios guardados' : 'Usuario creado');
    resetForm();
    await load();
  } catch (e) { errorBox.textContent = e.message; toast(e.message, true); }
});
cancelBtn.addEventListener('click', resetForm);
reloadBtn.addEventListener('click', () => load(reloadBtn));
const adminForm = document.getElementById('admin-form');
const adminToken = document.getElementById('admin-token');
const adminError = document.getElementById('admin-error');
const archiveRows = document.getElementById('archive-rows');
const archiveWrap = document.getElementById('archive-wrap');
const archiveEmpty = document.getElementById('archive-empty');
const adminHeaders = () => ({ 'x-admin-token': adminToken.value });

function renderArchive(archived) {
  archiveWrap.hidden = archived.length === 0;
  archiveEmpty.hidden = archived.length > 0;
  archiveRows.replaceChildren(...archived.map((u) => {
    const who = el('div', 'who');
    const label = el('div');
    label.append(el('strong', '', u.nombre), el('small', '', u.correo));
    who.append(el('span', 'avatar', initials(u.nombre)), label);
    const tdWho = el('td', 'c-who'); tdWho.append(who);
    const restore = el('button', 'btn btn--ghost btn--sm', 'Restaurar'); restore.type = 'button';
    restore.onclick = () => restoreUser(u, restore);
    const actions = el('div', 'row-actions'); actions.append(restore);
    const tdActions = el('td', 'c-actions'); tdActions.append(actions);
    const tr = el('tr');
    tr.append(tdWho, el('td', 'c-pais', u.pais), el('td', 'c-status', new Date(u.eliminado_en).toLocaleDateString('es')), tdActions);
    return tr;
  }));
}

async function loadArchive(button) {
  adminError.textContent = '';
  try {
    const archived = await withLoader(button, () => api('GET', '/archivados', undefined, adminHeaders(), '/api/admin'));
    renderArchive(archived);
  } catch (e) { archiveWrap.hidden = true; archiveEmpty.hidden = true; adminError.textContent = e.message; }
}

async function restoreUser(user, button) {
  try {
    await withLoader(button, () => api('POST', '/restaurar/' + user.id, undefined, adminHeaders(), '/api/admin'));
    toast('Usuario restaurado: ' + user.nombre);
    await Promise.all([load(), loadArchive(document.getElementById('admin-load'))]);
  } catch (e) { toast(e.message, true); }
}

adminForm.addEventListener('submit', (ev) => { ev.preventDefault(); loadArchive(document.getElementById('admin-load')); });
load();
