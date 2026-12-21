## ADDED Requirements
### Requirement: Vista web del CRUD
La vista SHALL permitir crear, listar, ver, editar y eliminar usuarios consumiendo solo `/api`, sin acceso directo a la base.

#### Scenario: Eliminar desde la vista
- **WHEN** el usuario pulsa eliminar en una fila
- **THEN** la fila desaparece de la lista

#### Scenario: Usuario no activo
- **WHEN** un usuario tiene estatus no activo
- **THEN** sigue visible con su estatus indicado
