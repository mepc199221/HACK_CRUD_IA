import { timingSafeEqual } from 'node:crypto';
import { UnauthorizedError } from './types.js';

export const ADMIN_HEADER = 'x-admin-token';

function sameSecret(received: string, expected: string): boolean {
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Exige el token de administracion. Sin token configurado en el servidor se niega todo. */
export function assertAdmin(request: Request, expectedToken: string | undefined): void {
  const received = request.headers.get(ADMIN_HEADER);
  if (!expectedToken || !received || !sameSecret(received, expectedToken)) {
    throw new UnauthorizedError('token de administracion invalido');
  }
}
