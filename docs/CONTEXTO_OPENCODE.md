# Contexto para continuar en OpenCode (y guardar en Engram)

Resumen del proyecto **Oplesk · Hack CRUD con IA** al 21-dic-2026. Úsalo al abrir la sesión: léelo, llama a `mem_context` y guarda las decisiones de la sección 3 con `mem_save`. No guardes claves ni correos.

## 1. Estado

- **Repo:** https://github.com/mepc199221/HACK_CRUD_IA (cuenta GitHub `mepc199221`, público). Rama por defecto `main`.
- **App:** https://oplesk-crud-teal.vercel.app (Vercel, proyecto `oplesk-crud`). Versión `v1.1.3`.
- **Stack:** Vercel Functions (TypeScript) en `/api`, lógica en `src/`, Supabase Postgres, Vitest, ESLint, GitHub Actions, Sentry, OpenSpec.
- **Hecho:** CRUD con soft delete, vista mobile first con loaders y sección de autor, CI (`test` → `deploy`), migración aplicada, Sentry en la API con hotfix `v1.1.3`, GitFlow con 24 PRs y 7 tags, reporte con capturas en `docs/entrega/REPORTE_ENTREGA.md`.
- **Pendiente:**
  1. OpenRouter: API key exclusiva + guardrail (solo `deepseek/deepseek-v4.1-flash-1017`, ZDR, email en Redact, ~5 USD) y preset `oplesk-crud` (floor, p50 ≥ 50 tok/s, fp8, reasoning high, temp 1.0, top_p 1.0, top_k 0, 3 proveedores fp8+ZDR). Evidencias: rechazo de otro modelo, respuesta `[EMAIL]`, log del proveedor.
  2. Langfuse: proyecto + Broadcast en OpenRouter con Privacy Mode (revisar la Base URL de la región), una petición de prueba y responder las 4 preguntas del reporte (sección 10.3).
  3. Engram: instalar (en Windows, binario de Releases), `engram setup opencode`, guardar ≥ 3 decisiones, cerrar y abrir otra sesión para demostrar la recuperación, `engram sync` y subir `.engram/` (revisar antes con `engram tui`).
  4. Herdr: escritorio + Herdr Mobile por SSH con llave (Tailscale fuera de la red); una captura de cada uno.
  5. Opcional: Sentry en el navegador (proyecto `oplesk-crud-frontend`, sin Session Replay).
- **Dónde completar:** `docs/entrega/REPORTE_ENTREGA.md`, sección 10 (tablas con `_(pendiente)_` y casillas `[ ]` por cada respuesta o captura que pide el reto). Guardar las capturas nuevas en `docs/entrega/img/`.
- **Limpieza sugerida:** la tabla tiene 2 usuarios visibles con correos que parecen reales, no creados por el agente. Hay que eliminarlos o reemplazarlos por datos ficticios.

## 2. Identificadores (no son secretos)

| Cosa | Valor |
|---|---|
| Supabase | proyecto `CrudIA`, ref `bnsragyggcrnqkhjuwth`, región us-east-1 |
| Vercel | proyecto `oplesk-crud`, alias `oplesk-crud-teal.vercel.app` |
| Sentry | organización `archcode`, proyecto `oplesk-crud` |
| Variables de producción en Vercel | `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SENTRY_DSN` |
| Secrets de GitHub | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` |

Los valores secretos no están en el repo ni aquí. Se pasan por variables de entorno.

## 3. Decisiones para guardar en Engram

1. **Soft delete con `eliminado_en`.** Nunca `DELETE` sobre usuarios (el rol de la API no tiene el permiso y ESLint prohíbe `.delete()`). Un índice único parcial sobre `lower(correo)` donde `eliminado_en is null` permite reutilizar el correo de un usuario oculto. "No activo" no es "eliminado".
2. **Lógica separada del acceso a datos.** `api/` solo traduce HTTP; `src/` tiene validación, servicio y repositorios (Supabase y en memoria), así los tests no tocan la base real.
3. **El deploy depende de los tests.** El job `deploy` usa `needs: test` y solo corre en push a `main`; `vercel.json` desactiva el deploy por git. Se pasa la versión del paquete como `SENTRY_RELEASE`.
4. **GitFlow estricto con Conventional Commits.** `feature/*` → `develop` → `release/*` → `main`; `hotfix/*` sale de `main`; después de cada release o hotfix hay un back-merge a `develop` (rama `sync/*`). No se borran ramas. `main` y `develop` están protegidas por el check `test`.
5. **Sentry solo para fallos 500.** Sin DSN el SDK queda inactivo (tests y local). `beforeSend` enmascara correos y borra cuerpos; "no guardar IP" activo. Trazas al 100% en local y 10% en producción.
6. **Validar en el servidor, incluidos caracteres de control.** Un NUL en el texto causaba un 500 (OPLESK-CRUD-2); ahora da 400 (hotfix v1.1.3). Antes, un id que no es UUID daba 500 (ahora 404, v1.0.1).
7. **Vista mobile first.** CSS base para móvil y `min-width` en 600, 768 y 1024 px; la lista es fichas apiladas en móvil y tabla desde 768 px; botones táctiles de 44 px.
8. **Correos de prueba generados por partes** (p. ej. `` `${n}@${'ejemplo'}.test` ``) para que la redacción de OpenRouter no los convierta en `[EMAIL]` dentro del código.

## 4. Gotchas del entorno

- **Dos cuentas de GitHub en `gh`.** El repo es de `mepc199221`; la cuenta activa por defecto puede ser otra. Los comandos usan `GH_TOKEN=$(gh auth token -u mepc199221)`. El repo tiene un `credential.helper` local para hacer push con esa cuenta. Para tocar workflows hace falta el scope `workflow` (ya concedido).
- **Windows + Git Bash.** Rutas con espacios entre comillas. La CLI de Supabase y la de Vercel se usan con `npx`; la de Sentry está en `~/.local/bin/sentry`.
- **Claves `sb_secret_` de Supabase:** solo se ven completas al crearlas; la CLI y la API las devuelven enmascaradas después. Si se pierde una, crear otra.
- **Vercel:** el alias `oplesk-crud.vercel.app` pertenece a otro proyecto; la URL propia es `oplesk-crud-teal.vercel.app`. Borrar variables de entorno por CLI exige aprobación humana.
- **Sentry SDK v11** ya no expone `sendDefaultPii`; no envía PII por defecto y `beforeSend` refuerza el filtrado.
- **Windows y las pruebas con tsx:** usar rutas relativas al importar `.ts`.
- La rama `feature/demo-deploy-bloqueado` es evidencia (test roto a propósito); **no se fusiona ni se borra**.

## 5. Comandos útiles

```bash
npm run lint && npm run typecheck && npm run test:unit && npm run test:api
gh pr create --base develop            # features; release/hotfix van a main y luego sync a develop
openspec status --change <nombre>      # tareas en openspec/changes/*/tasks.md
```

## 6. Reglas para el agente

Las de `AGENTS.md`: soft delete siempre, secretos solo en variables de entorno, no leer `.env`, datos ficticios, migraciones nuevas para cada cambio de esquema, commits convencionales, pedir permiso antes de añadir dependencias, correr lint y tests antes de dar algo por terminado, `mem_context` al abrir y `mem_session_summary` al cerrar.

## 7. Primer prompt sugerido en OpenCode

> Lee `docs/CONTEXTO_OPENCODE.md` y `AGENTS.md`. Consulta Engram con `mem_context`, guarda las decisiones de la sección 3 con `mem_save` y luego ayúdame con los pendientes de la sección 1, empezando por OpenRouter y Langfuse.
