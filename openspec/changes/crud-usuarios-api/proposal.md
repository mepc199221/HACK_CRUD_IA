## Why
El reto Oplesk exige un CRUD de usuarios publicado en Vercel sobre Supabase, con soft delete y validación en servidor.

## What Changes
- Tabla `usuarios` en Supabase con RLS, grants mínimos (sin delete) y correo único entre no eliminados.
- API serverless `/api/users` y `/api/users/:id` con lógica separada del acceso a datos.
- Vista web simple que consume solo `/api`.
- Tests unitarios y de endpoints con repositorio en memoria.

## Capabilities
### New Capabilities
- `usuarios-datos`: esquema, soft delete, unicidad de correo, permisos.
- `usuarios-api`: endpoints REST y códigos HTTP.
- `usuarios-vista`: interfaz web del CRUD.

### Modified Capabilities
(ninguna)

## Impact
Nuevos: `supabase/migrations`, `api/`, `src/`, `public/`, `tests/`.
