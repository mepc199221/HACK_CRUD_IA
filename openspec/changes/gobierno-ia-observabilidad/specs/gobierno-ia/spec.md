## ADDED Requirements
### Requirement: Un solo modelo con ZDR y redacción
La key del hack SHALL permitir solo `deepseek/deepseek-v4.1-flash-1017`, con ZDR, email en Redact y presupuesto bajo.

#### Scenario: Otro modelo
- **WHEN** se solicita otro modelo
- **THEN** el guardrail lo rechaza

#### Scenario: Correo ficticio
- **WHEN** se envía un correo y se pide repetirlo
- **THEN** el modelo responde `[EMAIL]`

### Requirement: Preset oplesk-crud
El preset SHALL fijar modo floor, p50 mínimo 50 tok/s, fp8, razonamiento high, temperature 1.0, top_p 1.0, top_k 0 y 3 proveedores fp8 con ZDR.

#### Scenario: Log de proveedor
- **WHEN** se hace una petición con el preset
- **THEN** el log muestra un proveedor del preset

### Requirement: Trazabilidad y memoria
Las trazas SHALL llegar a Langfuse sin prompts, y Engram SHALL conservar al menos 3 decisiones recuperables entre sesiones.

#### Scenario: Sesión nueva
- **WHEN** se abre otra sesión
- **THEN** el agente recupera el contexto con `mem_context`
