# Oplesk · Hack CRUD con IA

CRUD de usuarios con **soft delete**, construido con un agente de código con IA bajo reglas de gobierno (un solo modelo, sin retención de datos, observabilidad y control de errores).

| | |
|---|---|
| **Alumno** | Miguel Pérez |
| **Fecha** | 21 de diciembre de 2026 |
| **Grupo** | _(completar)_ |
| **Repositorio** | https://github.com/mepc199221/HACK_CRUD_IA |
| **App** | https://oplesk-crud-teal.vercel.app |
| **Reporte de entrega** | [`docs/entrega/REPORTE_ENTREGA.md`](docs/entrega/REPORTE_ENTREGA.md) |
| **Requerimiento** | [`Requerimiento/Oplesk_Hack_CRUD_con_IA.pdf`](Requerimiento/Oplesk_Hack_CRUD_con_IA.pdf) |

## Qué hace

Crear, listar, ver, editar y eliminar usuarios (`id`, `correo`, `nombre`, `pais`, `estatus`) desde una vista web.

- Eliminar es **soft delete**: se marca `eliminado_en`; el usuario desaparece de la vista y sigue en la base.
- "No activo" no es "eliminado": un usuario no activo sí aparece en la lista.
- El correo es único solo entre usuarios visibles, así que el de un usuario oculto se puede reutilizar.
- El navegador nunca habla con la base: todo pasa por funciones serverless de Vercel.
- Solo datos ficticios.

## Stack

Vercel Functions (TypeScript) · Supabase Postgres (RLS, sin permiso de delete) · Vitest · ESLint · GitHub Actions · Sentry · Langfuse · OpenRouter (DeepSeek V4.1 Flash) · Engram · Herdr.

## API

| Método y ruta | Acción | Respuestas |
|---|---|---|
| `GET /api/users` | Lista los no eliminados | 200 |
| `POST /api/users` | Crea | 201, 400, 409 |
| `GET /api/users/:id` | Muestra uno | 200, 404 |
| `PATCH /api/users/:id` | Edita datos o estatus | 200, 400, 404, 409 |
| `DELETE /api/users/:id` | Soft delete | 204, 404 |

## Estructura

```
api/          funciones serverless (solo traducen HTTP)
src/          reglas de negocio, validación, repositorios, Sentry
public/       vista web
supabase/     migraciones
tests/        unit/ y api/ (sin base real)
openspec/     cambios, specs y listado de tareas
.agents/      skills del agente · AGENTS.md · PLAYBOOK.md
```

## Desarrollo

```bash
npm ci
npm run lint
npm run typecheck
npm run test:unit
npm run test:api
```

Variables de entorno (nunca en el repo): `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SENTRY_DSN`. Para probar en local: `vercel dev`.

## Flujo de trabajo

- **GitFlow**: `feature/*` → `develop` → `release/*` → `main`; `hotfix/*` sale de `main`. Todo entra por pull request y las ramas no se borran.
- **Commits**: Conventional Commits (`tipo(alcance): descripción`).
- **CI**: el job `test` (lint, tipos, tests de código y de endpoints) debe pasar; el deploy a Vercel depende de él y solo sale de `main`.
- **Versiones**: `v1.0.0` (primera versión), `v1.0.2` (CI, Supabase y deploy) y `v1.0.1` (hotfix: un id que no es UUID devolvía 500 y ahora 404).

## Plan y estado

Las tareas viven en OpenSpec (`openspec/changes/*/tasks.md`).

| Change | Estado |
|---|---|
| `crud-usuarios-api` | Código, tests y migración aplicada en Supabase (proyecto CrudIA); desplegado en Vercel |
| `ci-cd-despliegue` | Workflow en verde y deploy desde `main` funcionando; falta la captura del deploy bloqueado |
| `sentry-errores` | API lista; falta DSN, la demostración del error y Sentry en la web |
| `gitflow-entrega` | Ramas, PRs y tags v1.0.0 y v1.0.1 hechos; faltan las capturas |
| `gobierno-ia-observabilidad` | Pendiente: OpenRouter, Langfuse, Engram y Herdr (pasos manuales) |
