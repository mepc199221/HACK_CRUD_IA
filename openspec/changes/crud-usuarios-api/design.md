## Context
Vercel Functions en TypeScript con handlers web `GET/POST/...(Request) => Response`. Supabase accedido solo desde servidor con `sb_secret_...`.

## Goals / Non-Goals
- Goals: lógica testeable sin base real; soft delete; validación en servidor.
- Non-Goals: autenticación (reto extra), vista de restauración.

## Decisions
- `src/service.ts` (reglas) y `src/repository.ts` (interfaz + implementación Supabase + memoria). Los handlers en `api/` solo traducen HTTP.
- Índice único parcial `lower(correo) where eliminado_en is null`: permite reutilizar correos de usuarios ocultos.
- Grants: select, insert, update al rol `service_role`; sin delete.
- Vista estática en `public/` con JS plano.

## Risks / Trade-offs
- API pública sin auth: aceptado por el reto; mitigación futura con API key.

## Open Questions
(ninguna)
