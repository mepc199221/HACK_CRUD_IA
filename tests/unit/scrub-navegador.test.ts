import { describe, expect, it } from 'vitest';
// @ts-expect-error modulo JS del navegador, sin tipos
import { beforeBreadcrumb, beforeSend, scrubText } from '../../public/scrub.js';

const correo = `ana@${'ejemplo'}.${'test'}`;

describe('filtro de Sentry en el navegador', () => {
  it('enmascara correos en texto', () => {
    expect(scrubText(`falla con ${correo}`)).toBe('falla con [EMAIL]');
  });
  it('quita cuerpo, cookies y usuario, y enmascara mensaje, excepcion y migas', () => {
    const event = beforeSend({
      message: `error de ${correo}`,
      request: { data: { correo }, cookies: { a: '1' }, url: 'https://x.test/' },
      user: { email: correo },
      exception: { values: [{ value: `fallo ${correo}` }] },
      breadcrumbs: [{ message: `click ${correo}` }],
    });
    expect(event.request.data).toBeUndefined();
    expect(event.request.cookies).toBeUndefined();
    expect(event.user).toBeUndefined();
    expect(JSON.stringify(event)).not.toContain(correo);
    expect(event.exception.values[0].value).toBe('fallo [EMAIL]');
  });
  it('enmascara la miga de pan antes de guardarla', () => {
    expect(beforeBreadcrumb({ message: correo }).message).toBe('[EMAIL]');
  });
});
