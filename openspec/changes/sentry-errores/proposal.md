## Why
Observar errores de la app (navegador y funciones) sin enviar datos personales.
## What Changes
- Módulo de Sentry con `sendDefaultPii` desactivado, `beforeSend` que filtra correos, environment y release.
- Solo se reportan errores 500, con `await Sentry.flush(2000)`.
- Error controlado y corrección vía hotfix v1.0.1.
## Capabilities
### New Capabilities
- `sentry`: reporte de errores inesperados.
### Modified Capabilities
(ninguna)
## Impact
`src/sentry.ts`, handlers de `api/`, `public/`.
