## ADDED Requirements
### Requirement: Esquema de usuarios
La base SHALL almacenar usuarios con `id` generado por la base, `correo`, `nombre`, `pais` obligatorios, `estatus` activo/no activo y `eliminado_en` nulo cuando es visible.

#### Scenario: Alta válida
- **WHEN** se inserta un usuario con correo, nombre y país
- **THEN** la base asigna un `id` único y `eliminado_en` queda vacío

### Requirement: Correo único entre visibles
El correo SHALL ser único (sin distinguir mayúsculas) entre usuarios no eliminados.

#### Scenario: Correo repetido visible
- **WHEN** se crea un usuario con un correo de otro usuario visible
- **THEN** la base rechaza la operación por unicidad

#### Scenario: Correo de usuario oculto
- **WHEN** se crea un usuario con el correo de un usuario con `eliminado_en` no nulo
- **THEN** la creación se permite

### Requirement: Permisos mínimos
La tabla SHALL tener RLS activo y la API SHALL tener solo permisos select, insert y update, sin delete.

#### Scenario: Borrado físico
- **WHEN** el rol de la API intenta DELETE sobre `usuarios`
- **THEN** la base lo rechaza
