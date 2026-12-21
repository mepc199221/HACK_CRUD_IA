import { describe, expect, it } from 'vitest';
import type { ErrorEvent } from '@sentry/node';
import { beforeSend, initSentry, scrubText } from '../../src/sentry.js';

const mail = `ana@${'ejemplo'}.${'test'}`;

describe('sentry', () => {
  it('enmascara correos en texto', () => {
    expect(scrubText(`fallo para ${mail}!`)).toBe('fallo para [EMAIL]!');
  });
  it('beforeSend limpia cuerpo, usuario y correos', () => {
    const event = {
      type: undefined,
      message: `error ${mail}`,
      user: { email: mail },
      request: { data: { correo: mail }, cookies: { a: 'b' } },
      exception: { values: [{ value: `duplicado ${mail}` }] },
    } as unknown as ErrorEvent;
    const out = beforeSend(event);
    expect(JSON.stringify(out)).not.toContain('ejemplo');
    expect(out.user).toBeUndefined();
    expect(out.request?.data).toBeUndefined();
  });
  it('queda inactivo sin DSN', () => {
    delete process.env.SENTRY_DSN;
    expect(initSentry()).toBe(false);
  });
});
