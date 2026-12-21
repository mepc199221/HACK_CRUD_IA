## Context
SDK `@sentry/node` en la API; DSN por variable de entorno; release = versión de package.json.
## Decisions
- `beforeSend` elimina `request.data` y enmascara correos con regex.
- Sin DSN (tests, local) el SDK queda inactivo.
## Open Questions
(ninguna)
