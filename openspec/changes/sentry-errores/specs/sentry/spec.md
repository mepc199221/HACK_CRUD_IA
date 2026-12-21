## ADDED Requirements
### Requirement: Reportar solo fallos inesperados
El sistema SHALL enviar a Sentry los errores 500 y SHALL NOT enviar validaciones (400, 404, 409) ni eventos desde los tests.

#### Scenario: Validación
- **WHEN** una petición responde 400
- **THEN** no se envía evento

### Requirement: Sin datos personales
Los eventos SHALL NOT incluir correos ni cuerpos de petición.

#### Scenario: Correo en el mensaje
- **WHEN** un evento contiene un correo
- **THEN** `beforeSend` lo reemplaza antes de enviarlo
