import { describe, expect, it } from 'vitest';
import { parseCreate, parsePatch } from '../../src/validation.js';
import { ValidationError } from '../../src/types.js';

// Correos armados por partes para que el agente no los vea como [EMAIL].
const mail = (n: string) => `${n}@${'ejemplo'}.${'test'}`;

describe('parseCreate', () => {
  it('normaliza y aplica estatus activo por defecto', () => {
    expect(parseCreate({ correo: ` ${mail('Ana')} `, nombre: ' Ana ', pais: 'CL' })).toEqual({
      correo: mail('ana'), nombre: 'Ana', pais: 'CL', estatus: true,
    });
  });
  it.each([
    [{ nombre: 'a', pais: 'b' }],
    [{ correo: 'sin-arroba', nombre: 'a', pais: 'b' }],
    [{ correo: mail('a'), pais: 'b' }],
    [{ correo: mail('a'), nombre: 'a' }],
    [{ correo: mail('a'), nombre: 'a', pais: 'b', estatus: 'si' }],
    [null],
  ])('rechaza %j', (body) => {
    expect(() => parseCreate(body)).toThrow(ValidationError);
  });
});

describe('parsePatch', () => {
  it('acepta cambios parciales', () => {
    expect(parsePatch({ estatus: false })).toEqual({ estatus: false });
  });
  it('rechaza vacio o invalido', () => {
    expect(() => parsePatch({})).toThrow(ValidationError);
    expect(() => parsePatch({ correo: 'x' })).toThrow(ValidationError);
    expect(() => parsePatch({ nombre: '  ' })).toThrow(ValidationError);
  });
});
