## ADDED Requirements
### Requirement: Listar y ver usuarios
`GET /api/users` SHALL devolver 200 con los usuarios no eliminados (incluidos los no activos). `GET /api/users/:id` SHALL devolver 200, o 404 si no existe o está eliminado.

#### Scenario: Lista excluye eliminados
- **WHEN** existe un usuario eliminado
- **THEN** no aparece en la lista y su detalle responde 404

### Requirement: Crear usuario
`POST /api/users` SHALL devolver 201 con el usuario creado, 400 si falta un campo obligatorio o el correo es inválido, y 409 si el correo ya existe en un usuario visible.

#### Scenario: Correo duplicado
- **WHEN** se crea un usuario con un correo ya usado por uno visible
- **THEN** responde 409

### Requirement: Editar usuario
`PATCH /api/users/:id` SHALL devolver 200 al editar datos o estatus, 400 por datos inválidos, 404 si no existe o está eliminado y 409 si el correo choca con otro visible.

#### Scenario: Cambio de estatus
- **WHEN** se envía `{"estatus": false}` a un usuario existente
- **THEN** responde 200 y el usuario sigue en la lista

### Requirement: Eliminar con soft delete
`DELETE /api/users/:id` SHALL marcar `eliminado_en` y responder 204, o 404 si no existe o ya está eliminado.

#### Scenario: Soft delete
- **WHEN** se elimina un usuario
- **THEN** desaparece de la lista y su fila permanece en la base

### Requirement: Errores sin filtración
Los errores inesperados SHALL responder 500 sin detalles internos ni claves.

#### Scenario: Fallo de base
- **WHEN** el acceso a datos lanza una excepción
- **THEN** responde 500 con un mensaje genérico
