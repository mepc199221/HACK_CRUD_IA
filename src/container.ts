import { createHandlers } from './handlers.js';
import { reportError } from './sentry.js';
import { SupabaseUserRepository } from './supabase-repository.js';
import { UserService } from './service.js';

let cached: ReturnType<typeof createHandlers> | undefined;

/** Handlers reales (Supabase + Sentry). Se crean al primer uso para no fallar al importar sin entorno. */
export function handlers() {
  cached ??= createHandlers(new UserService(SupabaseUserRepository.fromEnv()), reportError, process.env.ADMIN_TOKEN);
  return cached;
}
