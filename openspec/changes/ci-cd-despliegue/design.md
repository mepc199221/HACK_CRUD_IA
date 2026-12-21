## Context
GitHub Actions con Node LTS y Vercel CLI (`pull`, `build --prod`, `deploy --prebuilt --prod`).
## Decisions
- Un solo workflow con dos jobs. Secrets: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID.
## Open Questions
(ninguna)
