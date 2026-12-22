# Proyecto: CRUD de usuarios (Oplesk)

## Stack
Vercel Functions (/api, TypeScript), Supabase (Postgres), Vitest, ESLint, GitHub Actions, Sentry. Tareas en OpenSpec (`openspec/changes/*/tasks.md`).

## Comandos
npm run lint | npm run test:unit | npm run test:api | vercel dev

## Reglas
- Eliminar es soft delete. Nunca uses DELETE ni .delete() sobre usuarios.
- La clave secreta de Supabase solo se usa en el servidor, desde variables de entorno.
- No leas ni imprimas archivos .env.
- Datos ficticios. Si ves [EMAIL], no lo copies al código: es un dato redactado. Genera correos de test por partes.
- Todo cambio de esquema va en una migración nueva.
- Al abrir la sesión, llama a mem_context en Engram (proyecto `oplesk-crud`) antes de tocar el código.
- Guarda cada decisión con mem_save.
- Antes de cerrar la sesión, llama a mem_session_summary.
- Los errores 500 se reportan a Sentry, sin correos ni cuerpos de la petición.
- GitFlow: trabaja en feature/* desde develop. Nunca hagas commit directo en main o develop.
- Antes de dar una tarea por terminada, ejecuta lint y tests y muestra el resultado.
- No desactives ni borres tests para que pase el CI. Pregunta antes de añadir dependencias.

## Convenciones de commits y ramas
- Commits en Conventional Commits: `tipo(alcance): descripción en imperativo` (feat, fix, docs, test, refactor, ci, chore). Un cambio lógico por commit; el cuerpo explica el porqué.
- Ramas: `feature/<tema-en-kebab-case>`, `release/<x.y.z>`, `hotfix/<tema>`, `docs/<tema>`. Todo entra por pull request; no se borran las ramas.
- Código limpio: nombres que revelan intención, funciones pequeñas con una sola responsabilidad, sin comentarios que repitan el código.
