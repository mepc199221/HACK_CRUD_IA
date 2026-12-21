## Why
No se debe desplegar si fallan lint o tests.
## What Changes
- Workflow `.github/workflows/ci.yml`: job `test` y job `deploy` con `needs: test`, solo en push a `main`.
- `vercel.json` con `git.deploymentEnabled: false`.
- Protección de ramas exigiendo el check `test`.
## Capabilities
### New Capabilities
- `ci-cd`: pipeline de pruebas y despliegue.
### Modified Capabilities
(ninguna)
## Impact
`.github/workflows`, `vercel.json`, secrets de GitHub.
