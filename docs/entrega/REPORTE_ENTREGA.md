# Reporte de entrega · Oplesk Hack CRUD con IA

**Alumno:** Miguel Pérez · **Fecha:** 21 de diciembre de 2026

| Entrega | Enlace |
|---|---|
| Repositorio | https://github.com/mepc199221/HACK_CRUD_IA |
| App en producción | https://oplesk-crud-teal.vercel.app |
| Ejecución en verde | https://github.com/mepc199221/HACK_CRUD_IA/actions/runs/50940325424 |
| Ejecución en rojo (deploy bloqueado) | https://github.com/mepc199221/HACK_CRUD_IA/actions/runs/50941203538 |
| Versión actual | `v1.1.6` (ver los [tags](https://github.com/mepc199221/HACK_CRUD_IA/tags)) |

## Estado frente a la rúbrica

| Entregable | Pts | Estado |
|---|---|---|
| Guardrail y preset en OpenRouter | 15 | Hecho: guardrail, preset, pruebas y capturas (10.1 y 10.2) |
| CRUD en Vercel con soft delete | 15 | Hecho |
| Proyecto por CLI con migraciones | 5 | Hecho |
| CI en verde (lint, tests de código y de endpoints) | 15 | Hecho |
| GitFlow, pull requests y tags | 10 | Hecho |
| Deploy bloqueado con un test en rojo | 5 | Hecho (ver la nota de la sección 6) |
| AGENTS.md, PLAYBOOK.md, skills y memoria de Engram | 10 | Hecho: `.engram/`, 6 memorias y capturas (10.4) |
| Observabilidad en Langfuse | 10 | Hecho: trazas, capturas y las 4 respuestas (10.3) |
| Sentry: error capturado sin datos personales y hotfix | 10 | Hecho (ver la sección 7) |
| Herdr en escritorio y móvil | 5 | Escritorio hecho; faltan las capturas del móvil, ver 10.5 |

## 1. La app funcionando

Escritorio (1280 px). Los usuarios que no son de la práctica se enmascararon en la captura.

![App en escritorio](img/app-escritorio.png)

Móvil (390 px), diseñado primero para pantallas pequeñas: cada usuario es una ficha apilada y no hay scroll horizontal.

![App en móvil](img/app-movil.png)

Se probó en producción, desde la interfaz: crear (con loader en el botón y aviso), correo repetido (409 visible), editar a "No activo" (sigue en la lista), eliminar con diálogo de confirmación y ver el cambio en los contadores.

## 2. Soft delete demostrado

- **En la vista:** al eliminar, la ficha desaparece de la lista y de `GET /api/users`; `GET /api/users/:id` responde 404.
- **En la base (Supabase, proyecto CrudIA):** la fila sigue guardada con `eliminado_en` relleno.

```sql
select nombre, estatus, eliminado_en is not null as oculto
from usuarios where nombre = 'Prueba Interfaz';
-- estatus: false · oculto: true
```

Resultado actual de la tabla: 2 usuarios visibles y 2 ocultos (los ocultos son pruebas de esta práctica).

Reglas de datos (`supabase/migrations/20260101000000_crear_usuarios.sql`):
- RLS activo; el rol de la API tiene `select`, `insert` y `update`, **sin `delete`** (verificado con `has_table_privilege`).
- Índice único parcial sobre `lower(correo)` donde `eliminado_en is null`: el correo de un usuario oculto se puede reutilizar.

## 3. API y pruebas en producción

| Prueba | Resultado |
|---|---|
| `POST /api/users` válido | 201 |
| Correo repetido | 409 |
| Datos inválidos | 400 |
| `GET /api/users/:id` | 200 |
| `PATCH` de estatus | 200, el usuario sigue en la lista |
| Id que no es UUID | 404 |
| `DELETE` | 204, luego 404 |

Pruebas automáticas: 21 de código y 10 de endpoints, sin tocar la base real. ESLint además prohíbe `.delete()`.

## 4. Proyecto conectado por CLI

- Supabase CLI: `supabase link` al proyecto y `supabase db push`; la migración vive en `supabase/migrations/`.
- Vercel CLI: `vercel link` al proyecto `oplesk-crud`; variables cargadas con `vercel env add` (marcadas como sensibles).
- GitHub CLI: ramas, PRs, secrets y protección de ramas.

## 5. CI en verde

El job `test` ejecuta lint, tipos, tests de código y tests de endpoints. El job `deploy` depende de él (`needs: test`) y solo corre en un push a `main`.

![CI en verde con deploy](img/ci-verde-deploy.png)

## 6. Deploy bloqueado con un test en rojo

En la rama de demostración `feature/demo-deploy-bloqueado` se rompió un test a propósito. `test` falla y `deploy` queda **omitido**.

![CI en rojo, deploy omitido](img/ci-rojo-deploy-bloqueado.png)

> **Nota honesta:** para no arriesgar producción, la demostración usa una rama aparte en la que el job `deploy` también está habilitado. Esa rama no se fusiona. No se rompió `main`. Además, `vercel.json` tiene `git.deploymentEnabled: false`, así que Vercel no publica por su cuenta.

## 7. Sentry

- Proyecto `oplesk-crud` (Node.js) en la organización `archcode`; el DSN solo está en variables de entorno de Vercel.
- Reporta solo los errores 500, con `await Sentry.flush(2000)`. Los 400, 404 y 409 no se reportan y los tests no envían eventos.
- Sin datos personales: `beforeSend` enmascara correos y borra cuerpos de petición, cookies y usuario. En el proyecto está activado "no guardar IP". Cada evento lleva `environment` y `release` (la versión del paquete).
- **Error real en producción:** `OPLESK-CRUD-2`, "unsupported Unicode escape sequence". Un carácter nulo en el nombre llegaba a Postgres y devolvía 500. La traza es legible (archivos `.ts` y líneas), release `1.1.2`, entorno `production`.
- **Hotfix:** `hotfix/caracteres-de-control` valida el texto y responde 400. Salió como `v1.1.3`; la misma petición en producción ya devuelve 400 y el issue quedó resuelto.
- Limitaciones: las capturas de Sentry no se incluyen porque su interfaz requiere iniciar sesión; los datos salen de la CLI de Sentry. Sentry no está integrado en el navegador (solo en la API).
- Antes: `v1.0.1` corrigió otro fallo real (un id que no era UUID devolvía 500; ahora 404).

## 8. GitFlow, pull requests y tags

- Ramas: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*` (y `sync/*`, `docs/*`). Ninguna se borró.
- Más de 30 pull requests, todos por PR y con el check `test` en verde. `main` y `develop` están protegidas.
- Commits en Conventional Commits.

![Pull requests](img/gh-pull-requests.png)

![Tags de versión](img/gh-tags.png)

![Ramas](img/gh-ramas.png)

Versiones: `v1.0.0` (primera), `v1.0.1` (hotfix), `v1.0.2` (CI y Supabase), `v1.1.0` (rediseño), `v1.1.1` (mobile first), `v1.1.2` (Sentry), `v1.1.3` (hotfix de Sentry), `v1.1.4` (reporte de entrega y contexto), `v1.1.5` (evidencias de Langfuse y guardrail, skill `gitflow-subir`) y `v1.1.6` (preset `oplesk-crud`, Engram, Herdr y README completo).

## 9. Gobierno del agente

- `AGENTS.md`, `PLAYBOOK.md` y 3 skills propias en `.agents/skills/` (más `frontend-design` y la skill `langfuse`).
- Las tareas viven en OpenSpec: `openspec/changes/*/tasks.md` (5 changes).
- OpenRouter (guardrail y preset `oplesk-crud`), Langfuse, Engram y Herdr de escritorio están hechos; ver 10.1 a 10.5. El resumen para continuarlo está en [`../CONTEXTO_OPENCODE.md`](../CONTEXTO_OPENCODE.md) y los costos y el rendimiento, en el [README](../../README.md).

## 10. Por completar (según el documento del reto)

Cada fila indica qué responder o capturar y dónde. Se completan desde OpenCode con ayuda de `../CONTEXTO_OPENCODE.md`. Marca `[x]` cuando esté listo y reemplaza `_(pendiente)_`.

### 10.1 Guardrail de OpenRouter (sección 3.1 del reto, 15 pts junto con el preset)

| # | Qué falta | Cómo obtenerlo | Respuesta o captura |
|---|---|---|---|
| [x] 1 | API key exclusiva para este hack, guardada solo como variable de entorno | Crear la key en OpenRouter; no ponerla en el repo ni en el chat | Key `opencode-oplesk` en el workspace archcode, guardada en la configuración local de OpenCode (fuera del repo) y con el guardrail asignado. |
| [x] 2 | Captura del guardrail: solo `deepseek/deepseek-v4.1-flash-1017`, ZDR obligatorio (grupo "otros modelos"), email en **Redact**, presupuesto bajo (p. ej. 5 USD) | Workspace > Guardrails | Guardrail `oplesk-crud-guardrail`: un solo modelo, ZDR, email en Redact (`[EMAIL]`) y 5 USD al mes. Captura: [openrouter-guardrails.png](capturas/openrouter-guardrails.png) |
| [x] 3 | Prueba: pedir **otro modelo**. ¿Lo rechaza el guardrail? | Petición con otro modelo | Petición con `openai/gpt-4o-mini`: **404** "0 endpoints out of 2 requested are available matching your guardrail restrictions… Model blocked by guardrail". Rechazado. |
| [x] 4 | Prueba: enviar un **correo ficticio** y pedir que lo repita. ¿Responde `[EMAIL]`? | Petición de prueba | Petición "Repite exactamente este correo: …" con un correo ficticio: el modelo respondió `[EMAIL]` (proveedor Anyscale, 200). |

### 10.2 Preset `oplesk-crud` (sección 3.2)

| # | Ajuste requerido | Valor configurado | Verificado |
|---|---|---|---|
| [x] 1 | Modelo DeepSeek V4.1 Flash 1017 | `deepseek/deepseek-v4.1-flash-1017` | API: `designated_version.config.model` |
| [x] 2 | Ordenamiento floor (`:floor` o por precio) | `sort.by = price` | API y [captura del preset](capturas/openrouter-preset-oplesk-crud.png) |
| [x] 3 | Rendimiento mínimo p50: 50 tokens/s | `preferred_min_throughput.p50 = 50` | API y captura |
| [x] 4 | Cuantización solo fp8 | `quantizations = ["fp8"]` | API y captura |
| [x] 5 | Razonamiento activado, esfuerzo high | `reasoning = {enabled: true, effort: "high"}` | API y captura |
| [x] 6 | Solo 3 proveedores, todos fp8 y ZDR (candidatos: DeepInfra, Morph, Novita; comprobar en la página del modelo) | `only = [Cohere, Tenstorrent, DeepInfra]` y `zdr = true`. Morph y Novita ya no sirven este modelo; los tres elegidos tienen fp8, ZDR y `top_k` (comprobado con la API de endpoints). | API y captura |
| [x] 7 | temperature 1.0, top_p 1.0, top_k 0 | `temperature 1`, `top_p 1`, `top_k 0` | API y captura |
| [x] 8 | El agente apunta a `@preset/oplesk-crud` y el modelo pequeño interno también usa el preset o el guardrail | `.opencode/opencode.json`: modelo `@preset/oplesk-crud` y `small_model` con el mismo preset | Las llamadas pequeñas (~1.8 mil tokens) ya salen por Cohere con DeepSeek |
| [x] 9 | **Log con el proveedor usado** y los parámetros que realmente llegaron (lo que envía la herramienta pisa al preset) | Todas las peticiones del 21/12 23:34-23:35 salieron por **Cohere** con DeepSeek V4.1 Flash 1017. Captura: [openrouter-logs-proveedor.png](capturas/openrouter-logs-proveedor.png) | Langfuse: `openrouter.provider_slug = cohere/fp8` |

### 10.3 Observabilidad con Langfuse (sección 3.3, 10 pts)

| # | Qué falta | Respuesta o captura |
|---|---|---|
| [x] 1 | Proyecto de Langfuse y claves (fuera del repo) | Proyecto en la región US; las claves viven solo en OpenRouter (destino Broadcast). |
| [x] 2 | Broadcast activado en OpenRouter (Settings > Observability) con **Privacy Mode** y la Base URL de la región correcta; conexión probada | Destino `Langfuse CrudIA (archcode)`: activo, Privacy Mode, muestreo 100 %, Base URL `https://us.cloud.langfuse.com`. Verificado: las trazas llegan (modelo, tokens, coste, proveedor y sesión). Prompt y respuesta salen vacíos por diseño de Privacy Mode. |
| [x] 3 | Captura de las trazas en Langfuse | [Tracing](capturas/langfuse-traces.png) y [Sesiones](capturas/langfuse-sesiones.png) |

Preguntas que el reto pide responder **con datos de Langfuse**:

| Pregunta | Tu respuesta |
|---|---|
| ¿Cuántas peticiones hiciste y con qué modelo? | 12 peticiones reales al 21/12/2026 22:55 (hora local): 10 con `deepseek/deepseek-v4.1-flash-1017` y 2 con `google/gemini-3.8-flash` (tareas internas de OpenCode, corregido con `small_model`). Más 1 "Test Generation" (`openai/gpt-4-turbo`, entorno `test`) que es la prueba de conexión del Broadcast y no una petición mía. |
| ¿Cuántos tokens consumiste y cuál fue el coste total? | ≈1.51 millones de tokens (casi todos de entrada) y ≈0.0124 USD en las 5 sesiones reales (0.0016 + 0.0024 + 0.0015 + 0.0070 + 0.000004). La prueba de conexión se factura aparte como 0.02 USD simulados. |
| ¿Cuál fue la petición más cara o más lenta? ¿Por qué? | La sesión más cara fue `ses_d6496a4a…` (7 trazas, 8 min 11 s, 0.0070 USD): el contexto crece en cada turno hasta ~215 mil tokens de entrada. Su petición más cara fue la de 215 867 tokens (0.00146 USD). _(Latencia medida con la API de Langfuse: mediana 1.7 s, p95 16.4 s, máxima 22.2 s, que fue la petición de 215 867 tokens)_ |
| ¿Qué cambiarías para gastar menos? | Mantener un solo modelo barato con el preset `oplesk-crud` (floor, fp8, ZDR); usar `small_model` con el mismo preset en vez de Gemini; abrir sesiones nuevas para no arrastrar ~200 mil tokens de contexto en cada petición; y poner un límite de gasto en la key. |

### 10.4 Memoria con Engram (sección 4.1, parte de los 10 pts)

| # | Qué falta | Respuesta o captura |
|---|---|---|
| [x] 1 | Engram instalado y conectado con OpenCode (`engram setup opencode`) | Engram 3.8.0 (binario de Windows verificado con checksum) en `~/.local/bin`; `engram setup opencode` ejecutado; el agente llama a `engram_mem_context` por sí solo. |
| [x] 2 | Al menos **3 decisiones** guardadas con `mem_save` (propuestas en `CONTEXTO_OPENCODE.md`, sección 3, p. ej. cómo se resolvió el soft delete) | 5 decisiones: soft delete, lógica separada, deploy tras tests, GitFlow con sync y guardrail OpenRouter. |
| [x] 3 | Al abrir: `mem_context`; al cerrar: `mem_session_summary` (objetivo, hallazgos, lo hecho, siguientes pasos) | `mem_context` al abrir; resumen de sesión (#6) con objetivo, hallazgos, hecho y siguientes pasos. |
| [x] 4 | **Captura de una sesión nueva** recuperando lo anterior | Sesión nueva (`/new`) del agente en Herdr: llama a `engram_mem_context` y `engram_mem_search` y resume las decisiones guardadas. Captura: [engram-sesion-nueva.png](capturas/engram-sesion-nueva.png) |
| [x] 5 | Captura de `engram tui` y memoria exportada con `engram sync` a `.engram/` en el repositorio (revisar antes que no tenga claves ni correos) | `engram tui`: 3 sesiones, 6 observaciones, 2 prompts, proyecto `oplesk-crud` ([engram-tui.png](capturas/engram-tui.png) y [observaciones](capturas/engram-tui-observaciones.png)). `engram sync` ejecutado: `.engram/` con 6 memorias, revisado sin claves ni correos. |

### 10.5 Herdr en escritorio y móvil (sección 4.2, 5 pts)

| # | Qué falta | Captura |
|---|---|---|
| [x] 1 | Herdr de escritorio instalado (incluye herdr-core) con el agente abierto en él | Espacio `oplesk-crud` con OpenCode y el modelo `oplesk-crud`. Capturas: [espacios](capturas/herdr-escritorio-espacios.png) y [agente respondiendo](capturas/engram-sesion-nueva.png) |
| [ ] 2 | Herdr Mobile conectado por SSH (servidor SSH con llave; Tailscale fuera de la red, sin exponer el puerto 22) | OpenSSH Server instalándose en Windows; llave pública de `herdr-mobile` lista para autorizar; el puerto 22 se abre solo a la subred local. **Captura del móvil pendiente.** |
| [ ] 3 | Responder al agente **al menos una vez desde el móvil** | _(captura en móvil pendiente)_ |

### 10.6 Extras del reto

| # | Qué falta | Estado |
|---|---|---|
| [x] 1 | Reto extra: proteger la API y añadir una vista para restaurar usuarios ocultos | Rutas `/api/admin/archivados` y `/api/admin/restaurar/:id` protegidas con `x-admin-token` (variable `ADMIN_TOKEN`, comparación en tiempo constante, 401 sin token) y panel "Archivo (administración)" en la página. 7 tests nuevos. Captura: [vista-archivados.png](capturas/vista-archivados.png) |
| [x] 2 | Sentry en el navegador (hoy solo está en la API) | SDK `@sentry/browser` 11.29.0 desde su CDN con SRI, DSN servido por `/api/config` desde el entorno, sin PII, sin trazas y con los correos enmascarados (`[EMAIL]`). Probado en el navegador: el evento sale sin el correo. 3 tests nuevos |
| [x] 3 | Datos ficticios: los 2 usuarios visibles | Decisión del autor: se dejan tal cual, son datos de prueba correctos |
| [x] 4 | Datos del autor en el README | Nombre y teléfono del autor (trabajo individual, sin grupo) |

## 11. Qué falta para cerrar

Las capturas de Engram ya están. Solo quedan las del móvil:

| # | Qué falta | Dónde | Quién |
|---|---|---|---|
| 1 | Herdr Mobile conectado por SSH (10.5, fila 2) | Móvil | Tú. El servidor SSH ya escucha; mientras ProtonVPN siga activo o el router aísle a los clientes, el registro de `sshd` no recibe nada del teléfono |
| 2 | Responder al agente desde el móvil (10.5, fila 3) y la captura en escritorio | Móvil y Herdr | Tú |

Los costos, el rendimiento y los diagramas del proyecto están en el [README](../../README.md).
