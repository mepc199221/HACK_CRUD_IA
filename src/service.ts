import { UserRepository } from './repository.js';
import { NotFoundError, User } from './types.js';
import { parseCreate, parsePatch } from './validation.js';

export class UserService {
  constructor(private readonly repo: UserRepository) {}

  list(): Promise<User[]> { return this.repo.list(); }

  async get(id: string): Promise<User> {
    const user = await this.repo.get(id);
    if (!user) throw new NotFoundError('usuario no encontrado');
    return user;
  }

  create(body: unknown): Promise<User> { return this.repo.create(parseCreate(body)); }

  async update(id: string, body: unknown): Promise<User> {
    const user = await this.repo.update(id, parsePatch(body));
    if (!user) throw new NotFoundError('usuario no encontrado');
    return user;
  }

  async remove(id: string): Promise<void> {
    if (!(await this.repo.softDelete(id))) throw new NotFoundError('usuario no encontrado');
  }
}
