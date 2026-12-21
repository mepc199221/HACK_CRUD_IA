import { describe, expect, it, vi } from 'vitest';
import { UserRepository } from '../../src/repository.js';
import { UserService } from '../../src/service.js';
import { NotFoundError } from '../../src/types.js';

describe('id que no es UUID (hotfix v1.0.1)', () => {
  const repo = { get: vi.fn(), update: vi.fn(), softDelete: vi.fn() } as unknown as UserRepository;
  const service = new UserService(repo);

  it('responde not found sin tocar la base', async () => {
    await expect(service.get('abc')).rejects.toThrow(NotFoundError);
    await expect(service.update('abc', { nombre: 'x' })).rejects.toThrow(NotFoundError);
    await expect(service.remove('abc')).rejects.toThrow(NotFoundError);
    expect(repo.get).not.toHaveBeenCalled();
    expect(repo.update).not.toHaveBeenCalled();
    expect(repo.softDelete).not.toHaveBeenCalled();
  });
});
