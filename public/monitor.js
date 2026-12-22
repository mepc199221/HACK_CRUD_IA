import { beforeBreadcrumb, beforeSend } from './scrub.js';

/** Sentry en el navegador. Sin DSN en el servidor (local, tests) queda inactivo. */
async function start() {
  if (!window.Sentry) return;
  const config = await fetch('/api/config').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  if (!config.sentryDsn) return;
  window.Sentry.init({
    dsn: config.sentryDsn,
    environment: config.environment,
    release: config.release ?? undefined,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend,
    beforeBreadcrumb,
  });
}

start();
