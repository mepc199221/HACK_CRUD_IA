import { randomUUID } from 'node:crypto';
import { ConflictError, User, UserInput, UserPatch } from './types.js';

/** Acceso a datos. Ninguna operacion borra fisicamente: softDelete marca eliminado_en. */
export interface UserRepository {
  list(): Promise<User[]>;
  get(id: string): Promise<User | null>;
  create(input: UserInput): Promise<User>;
  update(id: string, patch: UserPatch): Promise<User | null>;
  softDelete(id: string): Promise<boolean>;
  listDeleted(): Promise<User[]>;
  restore(id: string): Promise<User | null>;
}

/** Implementacion en memoria para tests; imita el indice unico parcial de la base. */
export class InMemoryUserRepository implements UserRepository {
  readonly rows: User[] = [];

  private emailTaken(correo: string, exceptId?: string): boolean {
    return this.rows.some((u) => u.eliminado_en === null && u.id !== exceptId && u.correo.toLowerCase() === correo.toLowerCase());
  }

  async list() { return this.rows.filter((u) => u.eliminado_en === null); }

  async get(id: string) { return this.rows.find((u) => u.id === id && u.eliminado_en === null) ?? null; }

  async create(input: UserInput) {
    if (this.emailTaken(input.correo)) throw new ConflictError('correo ya existe');
    const now = new Date().toISOString();
    const user: User = { id: randomUUID(), ...input, creado_en: now, actualizado_en: now, eliminado_en: null };
    this.rows.push(user);
    return user;
  }

  async update(id: string, patch: UserPatch) {
    const user = await this.get(id);
    if (!user) return null;
    if (patch.correo && this.emailTaken(patch.correo, id)) throw new ConflictError('correo ya existe');
    Object.assign(user, patch, { actualizado_en: new Date().toISOString() });
    return user;
  }

  async softDelete(id: string) {
    const user = await this.get(id);
    if (!user) return false;
    user.eliminado_en = new Date().toISOString();
    return true;
  }

  async listDeleted() { return this.rows.filter((u) => u.eliminado_en !== null); }

  async restore(id: string) {
    const user = this.rows.find((u) => u.id === id && u.eliminado_en !== null);
    if (!user) return null;
    if (this.emailTaken(user.correo, id)) throw new ConflictError('correo ya existe');
    user.eliminado_en = null;
    user.actualizado_en = new Date().toISOString();
    return user;
  }
}
