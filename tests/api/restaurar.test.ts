import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHandlers } from '../../src/handlers.js';
import { InMemoryUserRepository } from '../../src/repository.js';
import { UserService } from '../../src/service.js';

const TOKEN = 'token-de-prueba';
const mail = (n: string) => `${n}@${'ejemplo'}.${'test'}`;
const user = (n: string) => ({ correo: mail(n), nombre: n, pais: 'CL' });
const admin = (method: string, path: string, token: string | null = TOKEN) =>
  new Request('http://localhost/api/admin' + path, { method, headers: token ? { 'x-admin-token': token } : {} });
const post = (body: unknown) => new Request('http://localhost/api/users', { method: 'POST', body: JSON.stringify(body) });
const del = (id: string) => new Request('http://localhost/api/users/' + id, { method: 'DELETE' });

let h: ReturnType<typeof createHandlers>;
const report = vi.fn();
beforeEach(() => { report.mockClear(); h = createHandlers(new UserService(new InMemoryUserRepository()), report, TOKEN); });

async function archived(n: string) {
  const created = await (await h.create(post(user(n)))).json();
  await h.remove(del(created.id));
  return created.id as string;
}

describe('proteccion con token de administracion', () => {
  it('401 sin token, con token incorrecto o sin token configurado', async () => {
    expect((await h.listDeleted(admin('GET', '/archivados', null))).status).toBe(401);
    expect((await h.listDeleted(admin('GET', '/archivados', 'otro'))).status).toBe(401);
    expect((await h.restore(admin('POST', '/restaurar/x', 'otro'))).status).toBe(401);
    const sinConfigurar = createHandlers(new UserService(new InMemoryUserRepository()), report);
    expect((await sinConfigurar.listDeleted(admin('GET', '/archivados'))).status).toBe(401);
  });
  it('un 401 no se reporta a Sentry', async () => {
    await h.listDeleted(admin('GET', '/archivados', null));
    expect(report).not.toHaveBeenCalled();
  });
});

describe('archivados y restaurar', () => {
  it('lista solo los archivados', async () => {
    await h.create(post(user('visible')));
    const id = await archived('oculta');
    const lista = await (await h.listDeleted(admin('GET', '/archivados'))).json();
    expect(lista.map((u: { id: string }) => u.id)).toEqual([id]);
  });
  it('restaurar devuelve el usuario a la lista publica', async () => {
    const id = await archived('ana');
    const res = await h.restore(admin('POST', '/restaurar/' + id));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ id, eliminado_en: null });
    const visibles = await (await h.list()).json();
    expect(visibles).toHaveLength(1);
  });
  it('404 si no esta archivado o el id no es UUID', async () => {
    const visible = await (await h.create(post(user('luis')))).json();
    expect((await h.restore(admin('POST', '/restaurar/' + visible.id))).status).toBe(404);
    expect((await h.restore(admin('POST', '/restaurar/no-es-uuid'))).status).toBe(404);
  });
  it('409 si su correo ya lo usa otro usuario visible', async () => {
    const id = await archived('eva');
    await h.create(post(user('eva')));
    expect((await h.restore(admin('POST', '/restaurar/' + id))).status).toBe(409);
  });
});
