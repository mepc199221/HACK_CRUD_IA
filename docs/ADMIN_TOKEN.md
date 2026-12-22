# Guía: generar y activar el `ADMIN_TOKEN`

El panel **Archivo (administración)** y las rutas `/api/admin/*` solo responden si se envía el token correcto en el header `x-admin-token`. Esta guía explica cómo crearlo, activarlo en Vercel y comprobarlo.

> **Regla:** el token nunca va en el repositorio, en un archivo `.env` versionado ni en capturas. En la interfaz se escribe en un campo de contraseña, por eso aparece enmascarado.

## Qué protege

| Ruta | Acción | Sin token o token incorrecto |
|---|---|---|
| `GET /api/admin/archivados` | Lista los usuarios archivados | 401 |
| `POST /api/admin/restaurar/:id` | Devuelve un archivado a la lista | 401 |

Si la variable `ADMIN_TOKEN` no existe en el servidor, **todo se rechaza** con 401. Es el comportamiento seguro por defecto.

## Paso 1. Generar el token

Un valor aleatorio de 256 bits, con Node (ya instalado para el proyecto):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Da una cadena de 43 caracteres. Guárdala en un gestor de contraseñas. Cada persona que lo genere obtiene un valor distinto.

## Paso 2. Guardarlo en Vercel (Production)

### Opción A: por la CLI

```bash
npx vercel login                                   # una sola vez
printf '%s' 'EL_TOKEN_GENERADO' | npx vercel env add ADMIN_TOKEN production --sensitive
npx vercel env ls production                       # debe aparecer ADMIN_TOKEN como "Hidden / Secret"
```

`--sensitive` hace que Vercel oculte el valor después de guardarlo, y recibirlo por la entrada estándar evita dejarlo en el historial del comando.

### Opción B: por el panel de Vercel

1. Abre el proyecto en Vercel y entra en **Settings → Environment Variables**.
2. Pulsa **Add Environment Variable**.
3. **Key:** `ADMIN_TOKEN`. **Value:** el token generado.
4. Marca solo el entorno **Production** y activa **Sensitive**.
5. Pulsa **Save**.

## Paso 3. Volver a desplegar

Las variables nuevas solo las toman los despliegues nuevos. Este proyecto despliega desde GitHub Actions con `vercel pull`, que descarga las variables en cada despliegue. Para relanzar `main` sin cambiar código:

```bash
gh run list --branch main --event push --limit 1      # copia el id de la ejecución
gh run rerun <ID>
```

También sirve cualquier push nuevo a `main` (por ejemplo, la siguiente release).

## Paso 4. Comprobar

Desde la terminal, con el token en una variable de entorno (sin escribirlo en el comando):

```bash
U=https://oplesk-crud-teal.vercel.app/api/admin/archivados
curl -s -o /dev/null -w '%{http_code}\n' $U                                  # 401
curl -s -o /dev/null -w '%{http_code}\n' -H 'x-admin-token: incorrecto' $U   # 401
curl -s -o /dev/null -w '%{http_code}\n' -H "x-admin-token: $ADMIN_TOKEN" $U # 200
```

Resultado esperado: `401`, `401` y `200`.

## Paso 5. Usarlo en la página

1. Abre la app y baja hasta la tarjeta **Archivo (administración)**.

   ![Panel de archivo con el campo de token](entrega/capturas/admin-token-1-panel.png)

2. Con un token incorrecto el panel lo rechaza y no muestra nada.

   ![Token rechazado](entrega/capturas/admin-token-2-rechazado.png)

3. Con el token correcto aparece la lista de archivados y el botón **Restaurar**. Al restaurar, el usuario vuelve a la lista de Fichas.

   ![Acceso con el token válido](entrega/capturas/admin-token-3-acceso.png)

## Rotar o revocar el token

Si el token se compartió o se filtró:

1. Genera uno nuevo (paso 1).
2. Reemplázalo en Vercel: `npx vercel env rm ADMIN_TOKEN production` y vuelve a ejecutar el paso 2 (o edita el valor en el panel).
3. Vuelve a desplegar (paso 3). El token anterior deja de funcionar en cuanto termina el despliegue.

## Pendiente de captura

Las capturas del panel de Vercel (**Settings → Environment Variables**) no están incluidas: ese panel exige iniciar sesión con tu cuenta. Si las necesitas para el reporte, tómalas con el valor oculto (`Sensitive`) y guárdalas como `entrega/capturas/vercel-env-admin-token.png`.
