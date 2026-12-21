## ADDED Requirements
### Requirement: Pruebas antes del despliegue
El pipeline SHALL ejecutar lint, tests de código y tests de endpoints, y SHALL desplegar solo si pasan y solo desde `main` en un push.

#### Scenario: Test en rojo
- **WHEN** un test falla en `main`
- **THEN** el job `deploy` no se ejecuta

### Requirement: Sin despliegue automático de Vercel
Vercel SHALL NOT desplegar por integración con git.

#### Scenario: Push con tests rotos
- **WHEN** se hace push con tests fallando
- **THEN** Vercel no publica
