import { createHandlers } from './handlers.js';
import { SupabaseUserRepository } from './supabase-repository.js';
import { UserService } from './service.js';

let cached: ReturnType<typeof createHandlers> | undefined;

/** Handlers reales (Supabase). Se crean al primer uso para no fallar al importar sin entorno. */
export function handlers() {
  cached ??= createHandlers(new UserService(SupabaseUserRepository.fromEnv()));
  return cached;
}
