# Oplesk · Hack CRUD con IA

CRUD de usuarios con **soft delete**, construido con un agente de código con IA (OpenCode) bajo reglas de gobierno: un solo modelo, sin retención de datos, correos redactados, observabilidad, control de errores y sin desplegar si los tests fallan.

| | |
|---|---|
| **Autor** | Miguel Pérez |
| **Teléfono** | 584140157381 |
| **Fecha** | 21 de diciembre de 2026 |
| **Repositorio** | https://github.com/mepc199221/HACK_CRUD_IA |
| **App en producción** | https://oplesk-crud-teal.vercel.app |
| **Reporte de entrega (evidencias y capturas)** | [`docs/entrega/REPORTE_ENTREGA.md`](docs/entrega/REPORTE_ENTREGA.md) |
| **Requerimiento** | [`Requerimiento/Oplesk_Hack_CRUD_con_IA.pdf`](Requerimiento/Oplesk_Hack_CRUD_con_IA.pdf) |
| **Versión** | Ver los [tags](https://github.com/mepc199221/HACK_CRUD_IA/tags) (`v1.0.0` a la última) |

> Todo el detalle de la entrega, con capturas, resultados de las pruebas y respuestas a las preguntas del reto, está en el **[reporte de entrega](docs/entrega/REPORTE_ENTREGA.md)**. Este README resume el proyecto y cómo trabajarlo.

## Contenido

1. [Qué hace](#qué-hace)
2. [Stack](#stack)
3. [API](#api)
4. [Estructura](#estructura)
5. [Desarrollo local](#desarrollo-local)
6. [Base de datos y seguridad](#base-de-datos-y-seguridad)
7. [Pruebas y CI/CD](#pruebas-y-cicd)
8. [GitFlow y versiones](#gitflow-y-versiones)
9. [Gobierno de la IA](#gobierno-de-la-ia)
10. [Observabilidad y errores](#observabilidad-y-errores)
11. [Memoria y control del agente](#memoria-y-control-del-agente)
12. [Flujos y diagramas](#flujos-y-diagramas)
13. [Qué se hizo](#qué-se-hizo)
14. [Rendimiento](#rendimiento)
15. [Costos y estimación del desarrollo](#costos-y-estimación-del-desarrollo)
16. [Estado de la entrega](#estado-de-la-entrega)

## Qué hace

Crear, listar, ver, editar y eliminar usuarios (`id`, `correo`, `nombre`, `pais`, `estatus`) desde una vista web diseñada primero para móvil.

- Eliminar es **soft delete**: se marca `eliminado_en`; el usuario desaparece de la vista y sigue en la base.
- "No activo" no es "eliminado": un usuario no activo sí aparece en la lista.
- El correo es único solo entre usuarios visibles, así que el de un usuario oculto se puede reutilizar.
- El navegador nunca habla con la base: todo pasa por funciones serverless de Vercel.
- Solo datos ficticios.

## Stack

| Capa | Tecnología |
|---|---|
| API | Vercel Functions (TypeScript) |
| Datos | Supabase Postgres (RLS, sin permiso de `delete`) |
| Calidad | Vitest, ESLint, TypeScript |
| CI/CD | GitHub Actions (el deploy depende de los tests) |
| Errores | Sentry (solo fallos 500, sin datos personales) |
| IA | OpenCode con DeepSeek V4.1 Flash 1017 vía OpenRouter (guardrail + preset `oplesk-crud`) |
| Observabilidad de IA | Langfuse (Broadcast de OpenRouter, Privacy Mode) |
| Memoria del agente | Engram (`.engram/`) |
| Control del agente | Herdr (escritorio y móvil) |

## API

| Método y ruta | Acción | Respuestas |
|---|---|---|
| `GET /api/users` | Lista los no eliminados | 200 |
| `POST /api/users` | Crea | 201, 400, 409 |
| `GET /api/users/:id` | Muestra uno | 200, 404 |
| `PATCH /api/users/:id` | Edita datos o estatus | 200, 400, 404, 409 |
| `DELETE /api/users/:id` | Soft delete | 204, 404 |
| `GET /api/admin/archivados` | Lista los archivados (requiere `x-admin-token`) | 200, 401 |
| `POST /api/admin/restaurar/:id` | Restaura un archivado (requiere `x-admin-token`) | 200, 401, 404, 409 |
| `GET /api/config` | Configuración pública para el navegador (DSN de Sentry) | 200 |

La validación vive en el servidor (formato del correo, campos obligatorios, estatus y caracteres de control). Los errores internos nunca se devuelven al cliente.

## Estructura

```
api/            funciones serverless (solo traducen HTTP)
src/            reglas de negocio, validación, servicio, repositorios y Sentry
public/         vista web
supabase/       migraciones
tests/          unit/ y api/ (sin base real)
openspec/       cambios, specs y listado de tareas
docs/           contexto del agente y reporte de entrega (con capturas)
.agents/skills/ skills del agente
.engram/        memoria de Engram exportada
.opencode/      configuración de OpenCode (preset y modelo)
AGENTS.md       reglas del agente · PLAYBOOK.md: fases de trabajo
```

## Desarrollo local

```bash
npm ci
npm run lint
npm run typecheck
npm run test:unit
npm run test:api
vercel dev
```

Variables de entorno (nunca en el repositorio): `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SENTRY_DSN` y `ADMIN_TOKEN` (protege archivados y restaurar; sin ella esas rutas responden 401). Cómo generarlo y activarlo, paso a paso y con capturas: [`docs/ADMIN_TOKEN.md`](docs/ADMIN_TOKEN.md). La clave de Supabase es la `sb_secret_...` y solo se usa en el servidor.

## Base de datos y seguridad

- Migración en `supabase/migrations/20260101000000_crear_usuarios.sql`, aplicada con `supabase db push`.
- RLS activo; el rol de la API tiene `select`, `insert` y `update`, **sin `delete`**.
- Índice único parcial sobre `lower(correo)` donde `eliminado_en is null`.
- ESLint prohíbe `.delete()` sobre usuarios.

## Pruebas y CI/CD

- **31 pruebas**: 21 de código y 10 de endpoints, sin tocar la base real.
- El job `test` ejecuta lint, tipos, tests de código y tests de endpoints. El job `deploy` usa `needs: test` y solo corre en un push a `main`.
- `vercel.json` tiene `git.deploymentEnabled: false`: Vercel no publica por su cuenta.
- `main` y `develop` están protegidas y exigen el check `test`.
- Evidencias de CI en verde y de deploy bloqueado con un test en rojo: secciones 5 y 6 del reporte.

## GitFlow y versiones

- `feature/*` y `docs/*` → `develop` → `release/x.y.z` → `main` (con tag). `hotfix/*` sale de `main` y vuelve a `main` y a `develop`.
- Tras cada release o hotfix hay un PR `sync/*` de `main` a `develop`. Las ramas no se borran.
- Commits en Conventional Commits. Todo entra por pull request.
- El skill [`gitflow-subir`](.agents/skills/gitflow-subir/SKILL.md) valida la rama (`validar-rama.sh`) y dice a qué base va el PR, qué aprobaciones hacen falta y el orden de release, tag y sync.
- La rama `feature/demo-deploy-bloqueado` es la evidencia del CI en rojo y **no se fusiona nunca**.

| Versión | Contenido |
|---|---|
| `v1.0.0` | Primera versión del CRUD |
| `v1.0.1` | Hotfix: un id que no es UUID daba 500, ahora 404 |
| `v1.0.2` | CI, Supabase y deploy |
| `v1.1.0` | Rediseño de la vista |
| `v1.1.1` | Vista mobile first |
| `v1.1.2` | Sentry |
| `v1.1.3` | Hotfix de Sentry: caracteres de control dan 400 |
| `v1.1.4` | Reporte de entrega y contexto del agente |
| `v1.1.5` | Evidencias de Langfuse y guardrail, skill `gitflow-subir` |
| `v1.1.6` | Preset `oplesk-crud`, Engram y Herdr, y README completo |
| `v1.1.7` | Capturas de `engram tui` y de una sesión nueva que recupera la memoria |

## Gobierno de la IA

| Pieza | Configuración |
|---|---|
| Guardrail `oplesk-crud-guardrail` | Solo `deepseek/deepseek-v4.1-flash-1017`, ZDR obligatorio, email en **Redact** (`[EMAIL]`), 5 USD al mes |
| Preset `oplesk-crud` | Orden por precio (floor), p50 mínimo 50 tok/s, solo fp8, razonamiento `high`, temperature 1, top_p 1, top_k 0 |
| Proveedores del preset | Cohere, Tenstorrent y DeepInfra (los tres con fp8 y ZDR) |
| Agente | OpenCode con modelo y `small_model` `@preset/oplesk-crud` (`.opencode/opencode.json`) |

Pruebas hechas: otro modelo → rechazado por el guardrail (404); un correo ficticio → el modelo responde `[EMAIL]`; los logs muestran el proveedor usado. Las claves de OpenRouter y Langfuse nunca están en el repositorio. Detalle y capturas: secciones 10.1 y 10.2 del reporte.

## Observabilidad y errores

- **Langfuse**: OpenRouter envía las trazas con Broadcast (región US, Privacy Mode). Se ven modelo, tokens, coste, proveedor y sesión; no se guardan prompts ni respuestas. Las 4 preguntas del reto están respondidas en la sección 10.3 del reporte.
- **Sentry**: solo se reportan los fallos 500, con `await Sentry.flush(2000)`, `sendDefaultPii` desactivado y `beforeSend` que enmascara correos y borra cuerpos. Cada evento lleva `environment` y `release`. Sentry está integrado en la API, no en el navegador. Error real corregido con hotfix: sección 7 del reporte.

## Memoria y control del agente

- **Engram**: el agente llama a `mem_context` al abrir y guarda decisiones (soft delete, lógica separada, deploy tras tests, GitFlow con sync, guardrail de OpenRouter) y un resumen de sesión. La memoria se exporta a [`.engram/`](.engram/) con `engram sync`, sin claves ni correos.
- **Herdr**: el agente corre dentro de Herdr de escritorio (espacio `oplesk-crud`). El control desde el móvil usa SSH con llave, solo en red privada; fuera de ella se debe usar una VPN como Tailscale y no exponer el puerto 22. Capturas: sección 10.5 del reporte.

## Flujos y diagramas

### Arquitectura de la app

```mermaid
flowchart LR
    N["Navegador<br/>public/ (mobile first)"] -->|"fetch /api/users"| V["Vercel Functions<br/>api/ (solo HTTP)"]
    V --> S["src/<br/>validación y servicio"]
    S --> R["Repositorio"]
    R -->|"sb_secret solo en servidor"| DB[("Supabase Postgres<br/>RLS, sin DELETE")]
    S -.->|"solo errores 500"| SE["Sentry<br/>sin datos personales"]
    T["Tests<br/>repositorio en memoria"] -.-> S
```

El navegador nunca habla con la base. La lógica vive en `src/` para poder probarla con un repositorio en memoria, sin tocar Supabase.

### Soft delete

```mermaid
flowchart TD
    A["DELETE /api/users/:id"] --> B{"¿Existe y está visible?"}
    B -- "No" --> C["404"]
    B -- "Sí" --> D["UPDATE eliminado_en = now()"]
    D --> E["204 sin contenido"]
    E --> F["Desaparece de GET /api/users"]
    E --> G["Sigue en la tabla (eliminado_en lleno)"]
    G --> H["El correo se puede reutilizar<br/>(índice único parcial)"]
```

### Gobierno de la IA y observabilidad

```mermaid
flowchart LR
    U["Tú + OpenCode<br/>modelo @preset/oplesk-crud"] --> G{"Guardrail<br/>1 modelo, ZDR, email Redact, 5 USD"}
    G -- "otro modelo" --> X["404 rechazado"]
    G -- "permitido" --> P["Preset oplesk-crud<br/>price, p50 50, fp8, high"]
    P --> PR["Cohere / Tenstorrent / DeepInfra<br/>fp8 + ZDR"]
    PR --> U
    P -. "Broadcast, Privacy Mode" .-> L["Langfuse<br/>modelo, tokens, coste, tiempo"]
    U <--> E["Engram<br/>memoria del proyecto"]
    M["Herdr Mobile<br/>SSH con llave"] <--> H["Herdr escritorio<br/>espacio oplesk-crud"]
    H <--> U
```

El correo que llega al modelo se redacta como `[EMAIL]`. Privacy Mode hace que Langfuse guarde tokens, costes, tiempos y modelo, pero no los textos.

### CI/CD: el deploy solo sale si pasan los tests

```mermaid
flowchart LR
    A["push o pull request"] --> T["Job test<br/>lint, tipos, unit, endpoints"]
    T -- "falla" --> R["Rojo: deploy omitido"]
    T -- "pasa" --> Q{"¿push a main?"}
    Q -- "No" --> OK["Verde, sin deploy"]
    Q -- "Sí" --> D["Job deploy<br/>needs: test"]
    D --> VC["Vercel producción<br/>release de Sentry = versión"]
```

### GitFlow

```mermaid
gitGraph
    commit id: "v1.0.0" tag: "v1.0.0"
    branch develop
    checkout develop
    branch feature/crud
    commit id: "feat"
    checkout develop
    merge feature/crud
    branch release/1.1.0
    commit id: "bump"
    checkout main
    merge release/1.1.0 tag: "v1.1.0"
    checkout develop
    merge main id: "sync"
    checkout main
    branch hotfix/fallo
    commit id: "fix"
    checkout main
    merge hotfix/fallo tag: "v1.1.1"
    checkout develop
    merge main id: "sync hotfix"
```

### Orden para subir una versión (skill `gitflow-subir`)

```mermaid
sequenceDiagram
    participant Dev as Desarrollo
    participant Val as validar-rama.sh
    participant GH as GitHub
    participant CI as CI (test)
    Dev->>Val: ¿A qué base va mi rama?
    Val-->>Dev: feature/docs a develop; release/hotfix a main
    Dev->>GH: push y PR a la base indicada
    GH->>CI: ejecuta test
    CI-->>GH: verde
    Dev->>GH: confirmación humana y merge sin borrar la rama
    GH->>GH: en main: deploy, tag vX.Y.Z
    Dev->>GH: PR sync main a develop
```

## Qué se hizo

Todo el trabajo salió en una jornada (21 y 22 de diciembre de 2026), en dos roles de IA distintos:

| Rol | Herramienta | Para qué se usó |
|---|---|---|
| **Constructor** | Claude Code (Sonnet 5.5) | Planear, escribir código y tests, migraciones, CI/CD, Sentry, GitFlow, documentación, configuración de OpenRouter, Langfuse, Engram y Herdr, y capturas |
| **Agente del hack** | OpenCode + DeepSeek V4.1 Flash 1017 (vía OpenRouter) | El agente bajo gobierno que pide el reto, con guardrail, preset, trazas y memoria |

Cronología resumida:

1. **Plan** a partir del PDF del reto y estructura del proyecto con OpenSpec.
2. **Datos y API**: migración con soft delete, RLS y permisos mínimos; endpoints con la lógica separada del acceso a datos y 31 pruebas.
3. **Vista web** mobile first, probada en escritorio y móvil.
4. **CI/CD** con deploy condicionado a los tests, y la demostración en rojo en una rama aparte.
5. **Sentry** en la API, un error real de producción (carácter nulo) corregido con un hotfix.
6. **GitFlow** completo: ramas, PRs, tags `v1.0.0` a `v1.1.6`, PRs de sync y el skill `gitflow-subir`.
7. **Gobierno de la IA**: guardrail, preset `oplesk-crud`, Langfuse, Engram y Herdr.

### Hallazgos que costaron tiempo

| Problema | Causa | Solución |
|---|---|---|
| No salían trazas en Langfuse | OpenCode tenía guardada una *management key*, que no sirve para inferencia (`401 User not found`) | Key de inferencia nueva, guardada solo en local |
| Aparecía un segundo modelo (Gemini) | El `small_model` interno de OpenCode quedaba fuera del preset | `small_model` apuntando al mismo preset |
| Una llamada salía por un proveedor fuera de la lista | El `.opencode/opencode.json` del repo pisaba la config global | Se corrigió en el repo y se fijó el modelo por defecto |
| El modelo por defecto era Claude y el guardrail lo bloqueaba | Faltaba `model` en la configuración | `model` fijado a `@preset/oplesk-crud` |
| Los candidatos del reto (Morph, Novita) ya no sirven el modelo | Cambió la oferta de proveedores | Cohere, Tenstorrent y DeepInfra, comprobados con la API de endpoints |
| Herdr no mostraba el agente | Los terminales creados por `hc` no eran un espacio de la ventana | Espacio creado con `herdr-app do space.new` |
| Herdr Mobile no conecta | El servidor SSH de Windows no estaba instalado | Script que instala OpenSSH, autoriza la llave y limita el firewall a red privada |

## Rendimiento

Medido con datos reales de Langfuse (12 al 22 de diciembre) y de la CI.

| Métrica | Valor |
|---|---|
| Generaciones con DeepSeek V4.1 Flash 1017 | 31 |
| Tokens de entrada / salida | 1 823 240 / 12 423 |
| Latencia mediana / p95 / máxima | 1.7 s / 16.4 s / 22.2 s |
| Petición más lenta | 22.2 s, con 215 867 tokens de contexto |
| Velocidad en respuestas con salida relevante | 54 a 82 tokens/s (el preset pide p50 ≥ 50) |
| Proveedor que atendió | Cohere (fp8) en las últimas pruebas |
| Pruebas de código / de endpoints | 21 en 0.37 s / 10 en 0.26 s |
| Job `test` en GitHub Actions | 15 a 24 s |

Lectura:
- Casi todo el consumo es **entrada**: el agente reenvía el contexto en cada turno. La sesión larga llegó a ~215 mil tokens por petición, y esa fue la más lenta.
- Las salidas muy cortas muestran una velocidad baja (5 a 10 tok/s) por la latencia fija, no por el proveedor.
- Con `price` como orden, el preset prioriza al proveedor más barato que cumpla fp8, ZDR y p50.

## Costos y estimación del desarrollo

### Lo que se gastó en IA

| Concepto | Dato | Costo |
|---|---|---|
| **OpenCode + DeepSeek** (OpenRouter, las dos keys del workspace) | 0.0620 + 0.0068 USD de uso acumulado | **≈ 0.069 USD (real)** |
| De eso, visible en Langfuse tras activar Broadcast | 31 generaciones DeepSeek: 0.0130 USD; 2 de Gemini (ya corregido): 0.0008 USD | 0.014 USD |
| Prueba de conexión de Broadcast (`openai/gpt-4-turbo`) | Evento de prueba, no es una petición real | 0.02 USD simulados |
| **Claude Code** (4 sesiones de este proyecto) | 349 respuestas; 261 950 tokens de salida; 794 de entrada sin caché; 597 764 escritos en caché; 59 863 187 leídos de caché | ver abajo |

**Claude Code: cómo se calcula.** Los tokens son exactos (salen del registro local de las sesiones). El precio por millón de tokens de Sonnet 5.5 no se pudo verificar, así que el costo es un **supuesto** con tarifas tipo Sonnet (3 USD entrada, 15 USD salida, 0.30 USD lectura de caché, 3.75 USD escritura de caché):

| Componente | Tokens | Costo supuesto |
|---|---|---|
| Entrada sin caché | 794 | 0.00 USD |
| Salida | 261 950 | 3.93 USD |
| Lectura de caché | 59 863 187 | 17.96 USD |
| Escritura de caché | 597 764 | 2.24 USD |
| **Total** | | **≈ 24.1 USD (supuesto, con la tarifa a confirmar)** |

> Si tu tarifa es distinta, el costo es `entrada×p_in + salida×p_out + lectura×p_cache_r + escritura×p_cache_w`. La lectura de caché domina el volumen (99 % de los tokens) porque cada turno relee el contexto de la sesión.

### Otros costos de la infraestructura

| Servicio | Uso en el proyecto | Costo |
|---|---|---|
| Langfuse | Plan **Hobby** (se ve en su interfaz) | 0 |
| Vercel, Supabase, Sentry, GitHub | Un proyecto pequeño de práctica, sin tráfico real | Normalmente 0 en los planes gratuitos; **plan por verificar** en cada cuenta |
| Engram, Herdr, OpenCode | Software local | 0 |
| OpenRouter | Pago por uso, con tope de 5 USD en el guardrail | 0.069 USD gastados |

### Esfuerzo humano (estimación)

| Fase | Con IA (real, aprox.) | Sin IA (estimado) |
|---|---|---|
| Plan, datos, API y tests | 1.5 h | 8 a 10 h |
| Vista web mobile first | 0.5 h | 4 a 6 h |
| CI/CD, Sentry y hotfix | 1 h | 5 a 6 h |
| GitFlow, PRs y tags | 0.5 h | 3 a 4 h |
| OpenRouter, Langfuse, Engram y Herdr | 1.5 h | 6 a 8 h |
| Reporte, capturas y README | 0.5 h | 4 a 5 h |
| **Total** | **≈ 5.5 h** | **≈ 30 a 39 h** |

Las horas con IA salen de las marcas de tiempo de las sesiones (de las 19:22 a las 23:59 del 21/12, más la continuación del 22/12). Las horas sin IA son una estimación y se pueden ajustar.

### Estimación de costo del desarrollo

| Escenario | Cálculo | Total |
|---|---|---|
| **Con IA (este proyecto)** | IA ≈ 24.2 USD (Claude supuesto + OpenRouter) + 5.5 h de persona | ≈ 24 USD + 5.5 h |
| **Sin IA** | 30 a 39 h de persona | 30 a 39 h |
| **Ahorro de tiempo** | (30 a 39 h) − 5.5 h | **≈ 25 a 33 h (80 a 85 %)** |

Con una tarifa de ejemplo de 20 USD/h, el escenario con IA cuesta ≈ 134 USD (24 + 110) y el escenario sin IA entre 600 y 780 USD. La tarifa es un ejemplo; sustitúyela por la tuya.

### Cómo gastar menos

- Abrir sesiones nuevas del agente al cambiar de tema: el contexto largo es el mayor gasto de entrada.
- Mantener un solo modelo barato, con el preset `oplesk-crud`, y el `small_model` en el mismo preset.
- Poner un tope de gasto en la key de OpenCode, además del guardrail.
- Usar el resumen de Engram para arrancar una sesión en vez de releer archivos.
- Revisar la tarifa del modelo de Claude para pasar de estimación a costo real.

## Estado de la entrega

| Entregable | Pts | Estado |
|---|---|---|
| Guardrail y preset en OpenRouter | 15 | Hecho (capturas y pruebas en el reporte) |
| CRUD en Vercel con soft delete | 15 | Hecho |
| Proyecto por CLI con migraciones | 5 | Hecho |
| CI en verde (lint, tests de código y de endpoints) | 15 | Hecho |
| GitFlow, pull requests y tags | 10 | Hecho |
| Deploy bloqueado con un test en rojo | 5 | Hecho |
| AGENTS.md, PLAYBOOK.md, skills y memoria de Engram | 10 | Hecho (con capturas de `engram tui` y de una sesión nueva) |
| Observabilidad en Langfuse | 10 | Hecho (latencia: mediana 1.7 s, máxima 22.2 s) |
| Sentry con hotfix | 10 | Hecho |
| Herdr en escritorio y móvil | 5 | Escritorio hecho; faltan las capturas del móvil |

Lo que falta por completar, punto por punto, está en la [sección 11 del reporte](docs/entrega/REPORTE_ENTREGA.md#11-qué-falta-para-cerrar).
