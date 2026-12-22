import * as Sentry from '@sentry/node';

const EMAIL_RE = /[^\s@"'<>,;]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

export function scrubText(text: string): string {
  return text.replace(EMAIL_RE, '[EMAIL]');
}

/** Quita cuerpos de peticion y enmascara correos antes de enviar el evento. */
export function beforeSend<T extends Sentry.ErrorEvent>(event: T): T {
  if (event.request) { delete event.request.data; delete event.request.cookies; }
  delete event.user;
  if (event.message) event.message = scrubText(event.message);
  for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = scrubText(ex.value);
  return event;
}

let started = false;

export function initSentry(): boolean {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return false; // sin DSN (tests, local) el SDK queda inactivo
  if (!started) {
    const environment = process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? 'development';
    Sentry.init({
      dsn,
      environment,
      // Local: todas las trazas para poder verificar. Produccion: 10%.
      tracesSampleRate: environment === 'production' ? 0.1 : 1.0,
      release: process.env.SENTRY_RELEASE ?? process.env.npm_package_version,
      // v11 ya no expone sendDefaultPii: no se envia PII por defecto. beforeSend refuerza el filtrado.
      beforeSend,
    });
    started = true;
  }
  return true;
}

/** Reporta un error inesperado y espera a que salga antes de responder. */
export async function reportError(error: unknown): Promise<void> {
  if (!initSentry()) return;
  Sentry.captureException(error);
  await Sentry.flush(2000);
}
