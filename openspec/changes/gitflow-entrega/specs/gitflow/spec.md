## ADDED Requirements
### Requirement: Cambios solo por pull request
Ningún cambio SHALL entrar directo a `main` ni `develop`, y las ramas fusionadas SHALL conservarse.

#### Scenario: Feature terminada
- **WHEN** termina `feature/*`
- **THEN** se une a `develop` por PR sin borrar la rama

### Requirement: Versiones etiquetadas
Cada versión SHALL marcarse en `main` con tag, y release y hotfix SHALL volver a `develop`.

#### Scenario: Hotfix
- **WHEN** se corrige en `hotfix/*`
- **THEN** se une a `main` y `develop` y se etiqueta `v1.0.1`
