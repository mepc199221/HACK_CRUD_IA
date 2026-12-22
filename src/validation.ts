import { UserInput, UserPatch, ValidationError } from './types.js';

// Caracteres de control (incluido NUL): Postgres no los acepta en texto y producian un 500.
const hasControlChars = (value: string) => [...value].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') throw new ValidationError(`${field} es obligatorio`);
  if (hasControlChars(value)) throw new ValidationError(`${field} contiene caracteres no permitidos`);
  return value.trim();
}

function email(value: unknown): string {
  const v = text(value, 'correo').toLowerCase();
  if (!EMAIL_RE.test(v)) throw new ValidationError('correo con formato invalido');
  return v;
}

function isObject(body: unknown): body is Record<string, unknown> {
  return typeof body === 'object' && body !== null && !Array.isArray(body);
}

export function parseCreate(body: unknown): UserInput {
  if (!isObject(body)) throw new ValidationError('cuerpo invalido');
  const estatus = body.estatus === undefined ? true : body.estatus;
  if (typeof estatus !== 'boolean') throw new ValidationError('estatus debe ser booleano');
  return { correo: email(body.correo), nombre: text(body.nombre, 'nombre'), pais: text(body.pais, 'pais'), estatus };
}

export function parsePatch(body: unknown): UserPatch {
  if (!isObject(body)) throw new ValidationError('cuerpo invalido');
  const patch: UserPatch = {};
  if ('correo' in body) patch.correo = email(body.correo);
  if ('nombre' in body) patch.nombre = text(body.nombre, 'nombre');
  if ('pais' in body) patch.pais = text(body.pais, 'pais');
  if ('estatus' in body) {
    if (typeof body.estatus !== 'boolean') throw new ValidationError('estatus debe ser booleano');
    patch.estatus = body.estatus;
  }
  if (Object.keys(patch).length === 0) throw new ValidationError('nada que actualizar');
  return patch;
}
