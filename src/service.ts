import { UserRepository } from './repository.js';
import { NotFoundError, User } from './types.js';
import { parseCreate, parsePatch } from './validation.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class UserService {
  constructor(private readonly repo: UserRepository) {}

  list(): Promise<User[]> { return this.repo.list(); }

  async get(id: string): Promise<User> {
    this.assertId(id);
    const user = await this.repo.get(id);
    if (!user) throw new NotFoundError('usuario no encontrado');
    return user;
  }

  create(body: unknown): Promise<User> { return this.repo.create(parseCreate(body)); }

  async update(id: string, body: unknown): Promise<User> {
    this.assertId(id);
    const user = await this.repo.update(id, parsePatch(body));
    if (!user) throw new NotFoundError('usuario no encontrado');
    return user;
  }

  async remove(id: string): Promise<void> {
    this.assertId(id);
    if (!(await this.repo.softDelete(id))) throw new NotFoundError('usuario no encontrado');
  }

  listDeleted(): Promise<User[]> { return this.repo.listDeleted(); }

  async restore(id: string): Promise<User> {
    this.assertId(id);
    const user = await this.repo.restore(id);
    if (!user) throw new NotFoundError('usuario archivado no encontrado');
    return user;
  }

  /** Un id que no es UUID no puede existir: 404 sin consultar la base (Postgres lo devolvia como 500). */
  private assertId(id: string): void {
    if (!UUID_RE.test(id)) throw new NotFoundError('usuario no encontrado');
  }
}
