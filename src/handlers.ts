import { UserService } from './service.js';
import { ConflictError, NotFoundError, ValidationError } from './types.js';

export type ErrorReporter = (error: unknown) => Promise<void> | void;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function idFrom(request: Request): string {
  return decodeURIComponent(new URL(request.url).pathname.split('/').filter(Boolean).pop() ?? '');
}

async function readBody(request: Request): Promise<unknown> {
  try { return await request.json(); } catch { throw new ValidationError('JSON invalido'); }
}

/** Traduce errores de dominio a HTTP. Solo los inesperados (500) se reportan. */
async function guard(run: () => Promise<Response>, report?: ErrorReporter): Promise<Response> {
  try {
    return await run();
  } catch (e) {
    if (e instanceof ValidationError) return json(400, { error: e.message });
    if (e instanceof NotFoundError) return json(404, { error: e.message });
    if (e instanceof ConflictError) return json(409, { error: e.message });
    try { await report?.(e); } catch { /* el reporte nunca rompe la respuesta */ }
    return json(500, { error: 'Error interno' });
  }
}

export function createHandlers(service: UserService, report?: ErrorReporter) {
  return {
    list: () => guard(async () => json(200, await service.list()), report),
    create: (r: Request) => guard(async () => json(201, await service.create(await readBody(r))), report),
    get: (r: Request) => guard(async () => json(200, await service.get(idFrom(r))), report),
    update: (r: Request) => guard(async () => json(200, await service.update(idFrom(r), await readBody(r))), report),
    remove: (r: Request) => guard(async () => { await service.remove(idFrom(r)); return new Response(null, { status: 204 }); }, report),
  };
}
