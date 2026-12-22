---
name: gitflow-subir
description: Usar al subir cambios, abrir un pull request, fusionar, hacer una release o un hotfix. Valida la rama actual, dice a qué rama va el PR y qué aprobaciones y pasos siguen, respetando el orden de GitFlow.
---
1. **Valida la rama.** Ejecuta `bash .agents/skills/gitflow-subir/validar-rama.sh`. Si sale con error, para: no hay commit ni push hasta corregir el nombre. Nunca trabajes en `main` ni `develop`.
2. **Antes de subir.** `git status` limpio, `npm run lint`, `npm run test:unit` y `npm run test:api` en verde, y sin `.env*` ni claves en el diff (`git diff --cached`). Los commits siguen Conventional Commits y terminan con la línea de coautoría.
3. **Comprueba la cuenta.** `gh repo view --json viewerPermission`. Si no es `WRITE` o `ADMIN`, cambia con `gh auth switch -u <dueño>`, haz la operación y vuelve a la cuenta original.
4. **Sube y abre el PR a la base que indicó el script:**
   - `feature/*` y `docs/*` → `develop`.
   - `release/x.y.z` → `main`, y después sync a `develop`.
   - `hotfix/*` → `main`, y después `develop`.
   - `sync/main-*` → `develop`.
   - Usa `git push -u origin <rama>` y `gh pr create --base <BASE>`. El cuerpo explica qué cambia y por qué.
5. **Aprobaciones.** Los checks obligatorios son el job `test` (lint, tests de código y de endpoints) en `main` y en `develop`. No exigen reviewers, así que la aprobación es la del usuario: muéstrale el PR y su estado y pide confirmación antes de fusionar. Fusionar en `main` despliega a producción; confírmalo siempre.
6. **Fusiona** solo con `gh pr merge <n> --merge` y con `test` en verde. No uses `--squash` ni `--delete-branch`: las ramas son evidencia.
7. **Después de fusionar en `main` (release o hotfix):**
   - Verifica que el job `deploy` salió en verde.
   - Crea el tag anotado de la versión sobre `main` (`git tag -a vX.Y.Z -m "..."` y `git push origin vX.Y.Z`).
   - Abre el PR de sync `main` → `develop` y fusiónalo con las mismas reglas. `develop` nunca debe quedar detrás de `main`.
8. **Verifica el cierre.** `git log origin/develop..origin/main` y `git log origin/main..origin/develop` deben estar vacíos, salvo la rama `feature/demo-deploy-bloqueado`, que no se fusiona nunca.
9. **Orden de una versión:** `feature/*` → `develop` → `release/x.y.z` desde `develop` → PR a `main` → tag → sync a `develop`. Un hotfix sale de `main`, vuelve a `main` con tag de patch y luego a `develop`.
10. Guarda la decisión con `mem_save` si cambiaste una regla del flujo.
