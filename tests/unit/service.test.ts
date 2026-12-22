import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryUserRepository } from '../../src/repository.js';
import { UserService } from '../../src/service.js';
import { ConflictError, NotFoundError } from '../../src/types.js';

const mail = (n: string) => `${n}@${'ejemplo'}.${'test'}`;
const body = (n: string) => ({ correo: mail(n), nombre: n, pais: 'CL' });

let repo: InMemoryUserRepository;
let service: UserService;
beforeEach(() => { repo = new InMemoryUserRepository(); service = new UserService(repo); });

describe('soft delete', () => {
  it('oculta el usuario pero la fila sigue en la base', async () => {
    const u = await service.create(body('ana'));
    await service.remove(u.id);
    expect(await service.list()).toHaveLength(99); // DEMO: test roto a propósito
    await expect(service.get(u.id)).rejects.toThrow(NotFoundError);
    expect(repo.rows).toHaveLength(1);
    expect(repo.rows[0].eliminado_en).not.toBeNull();
  });
  it('eliminar dos veces da not found', async () => {
    const u = await service.create(body('ana'));
    await service.remove(u.id);
    await expect(service.remove(u.id)).rejects.toThrow(NotFoundError);
  });
  it('permite reutilizar el correo de un usuario oculto', async () => {
    const u = await service.create(body('ana'));
    await service.remove(u.id);
    await expect(service.create(body('ana'))).resolves.toBeDefined();
  });
});

describe('reglas', () => {
  it('rechaza correo repetido entre visibles (sin distinguir mayusculas)', async () => {
    await service.create(body('ana'));
    await expect(service.create({ ...body('ana'), correo: mail('ANA') })).rejects.toThrow(ConflictError);
  });
  it('un usuario no activo sigue en la lista', async () => {
    const u = await service.create(body('ana'));
    await service.update(u.id, { estatus: false });
    expect((await service.list())[0].estatus).toBe(false);
  });
  it('editar a un correo ajeno da conflicto', async () => {
    await service.create(body('ana'));
    const b = await service.create(body('beto'));
    await expect(service.update(b.id, { correo: mail('ana') })).rejects.toThrow(ConflictError);
  });
  it('editar un id inexistente da not found', async () => {
    await expect(service.update('no-existe', { nombre: 'x' })).rejects.toThrow(NotFoundError);
  });
});
