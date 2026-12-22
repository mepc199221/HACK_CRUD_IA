/** Configuracion publica para el navegador. El DSN de Sentry es publico por diseno; viene del entorno, no del repositorio. */
export const GET = () =>
  new Response(
    JSON.stringify({
      sentryDsn: process.env.SENTRY_DSN ?? null,
      environment: process.env.VERCEL_ENV ?? 'development',
      release: process.env.SENTRY_RELEASE ?? process.env.npm_package_version ?? null,
    }),
    { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' } },
  );
