import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserRepository } from './repository.js';
import { ConflictError, User, UserInput, UserPatch } from './types.js';

const UNIQUE_VIOLATION = '23505';

export class SupabaseUserRepository implements UserRepository {
  constructor(private readonly db: SupabaseClient) {}

  static fromEnv(): SupabaseUserRepository {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error('Faltan variables de Supabase');
    return new SupabaseUserRepository(createClient(url, key, { auth: { persistSession: false } }));
  }

  private fail(error: { code?: string; message: string }): never {
    if (error.code === UNIQUE_VIOLATION) throw new ConflictError('correo ya existe');
    throw new Error(error.message);
  }

  async list() {
    const { data, error } = await this.db.from('usuarios').select('*').is('eliminado_en', null).order('creado_en');
    if (error) this.fail(error);
    return data as User[];
  }

  async get(id: string) {
    const { data, error } = await this.db.from('usuarios').select('*').eq('id', id).is('eliminado_en', null).maybeSingle();
    if (error) this.fail(error);
    return (data as User | null) ?? null;
  }

  async create(input: UserInput) {
    const { data, error } = await this.db.from('usuarios').insert(input).select().single();
    if (error) this.fail(error);
    return data as User;
  }

  async update(id: string, patch: UserPatch) {
    const { data, error } = await this.db.from('usuarios').update(patch).eq('id', id).is('eliminado_en', null).select().maybeSingle();
    if (error) this.fail(error);
    return (data as User | null) ?? null;
  }

  async softDelete(id: string) {
    const { data, error } = await this.db
      .from('usuarios').update({ eliminado_en: new Date().toISOString() }).eq('id', id).is('eliminado_en', null).select('id');
    if (error) this.fail(error);
    return (data?.length ?? 0) > 0;
  }

  async listDeleted() {
    const { data, error } = await this.db.from('usuarios').select('*').not('eliminado_en', 'is', null).order('eliminado_en', { ascending: false });
    if (error) this.fail(error);
    return data as User[];
  }

  async restore(id: string) {
    const { data, error } = await this.db
      .from('usuarios').update({ eliminado_en: null }).eq('id', id).not('eliminado_en', 'is', null).select().maybeSingle();
    if (error) this.fail(error);
    return (data as User | null) ?? null;
  }
}
