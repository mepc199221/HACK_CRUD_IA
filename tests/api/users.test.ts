import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHandlers } from '../../src/handlers.js';
import { InMemoryUserRepository, UserRepository } from '../../src/repository.js';
import { UserService } from '../../src/service.js';

const mail = (n: string) => `${n}@${'ejemplo'}.${'test'}`;
const BASE = 'http://localhost/api/users';
const req = (method: string, path = '', body?: unknown) =>
  new Request(BASE + path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
const valid = (n: string) => ({ correo: mail(n), nombre: n, pais: 'CL' });

let h: ReturnType<typeof createHandlers>;
beforeEach(() => { h = createHandlers(new UserService(new InMemoryUserRepository())); });

describe('POST /api/users', () => {
  it('201 crea', async () => {
    const res = await h.create(req('POST', '', valid('ana')));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ nombre: 'ana', estatus: true, eliminado_en: null });
  });
  it('400 datos invalidos y JSON roto', async () => {
    expect((await h.create(req('POST', '', { nombre: 'x' }))).status).toBe(400);
    expect((await h.create(new Request(BASE, { method: 'POST', body: '{' }))).status).toBe(400);
  });
  it('409 correo repetido', async () => {
    await h.create(req('POST', '', valid('ana')));
    expect((await h.create(req('POST', '', valid('ana')))).status).toBe(409);
  });
});

describe('POST con caracteres de control (hotfix v1.1.3)', () => {
  it('400 en vez de 500 y no se reporta a Sentry', async () => {
    const report = vi.fn();
    const hh = createHandlers(new UserService(new InMemoryUserRepository()), report);
    const res = await hh.create(req('POST', '', { ...valid('ana'), nombre: `A${String.fromCharCode(0)}B` }));
    expect(res.status).toBe(400);
    expect(report).not.toHaveBeenCalled();
  });
});

describe('GET /api/users', () => {
  it('200 lista solo no eliminados', async () => {
    const a = await (await h.create(req('POST', '', valid('ana')))).json();
    await h.create(req('POST', '', valid('beto')));
    await h.remove(req('DELETE', `/${a.id}`));
    const list = await (await h.list()).json();
    expect(list.map((u: { nombre: string }) => u.nombre)).toEqual(['beto']);
  });
});

describe('GET /api/users/:id', () => {
  it('200 y 404', async () => {
    const a = await (await h.create(req('POST', '', valid('ana')))).json();
    expect((await h.get(req('GET', `/${a.id}`))).status).toBe(200);
    expect((await h.get(req('GET', '/no-existe'))).status).toBe(404);
  });
});

describe('PATCH /api/users/:id', () => {
  it('200 edita estatus, 400, 404 y 409', async () => {
    const a = await (await h.create(req('POST', '', valid('ana')))).json();
    const b = await (await h.create(req('POST', '', valid('beto')))).json();
    const ok = await h.update(req('PATCH', `/${a.id}`, { estatus: false }));
    expect(ok.status).toBe(200);
    expect((await ok.json()).estatus).toBe(false);
    expect((await h.update(req('PATCH', `/${a.id}`, { correo: 'mal' }))).status).toBe(400);
    expect((await h.update(req('PATCH', '/no-existe', { nombre: 'x' }))).status).toBe(404);
    expect((await h.update(req('PATCH', `/${b.id}`, { correo: mail('ana') }))).status).toBe(409);
  });
});

describe('DELETE /api/users/:id', () => {
  it('204 y luego 404', async () => {
    const a = await (await h.create(req('POST', '', valid('ana')))).json();
    const res = await h.remove(req('DELETE', `/${a.id}`));
    expect(res.status).toBe(204);
    expect(await res.text()).toBe('');
    expect((await h.remove(req('DELETE', `/${a.id}`))).status).toBe(404);
  });
});

describe('errores inesperados', () => {
  it('500 generico sin filtrar detalles y reporta una vez', async () => {
    const broken = { list: async () => { throw new Error('clave sb_secret_123 caida'); } } as unknown as UserRepository;
    const report = vi.fn();
    const res = await createHandlers(new UserService(broken), report).list();
    expect(res.status).toBe(500);
    expect(await res.text()).not.toContain('sb_secret');
    expect(report).toHaveBeenCalledTimes(1);
  });
  it('no reporta validaciones ni 404', async () => {
    const report = vi.fn();
    const hh = createHandlers(new UserService(new InMemoryUserRepository()), report);
    await hh.create(req('POST', '', {}));
    await hh.get(req('GET', '/x'));
    expect(report).not.toHaveBeenCalled();
  });
});
