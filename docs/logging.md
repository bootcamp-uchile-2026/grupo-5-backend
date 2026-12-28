# Logging y trazabilidad

La API registra cada petición y cada error con [Winston](https://github.com/winstonjs/winston)
(integrado a NestJS con `nest-winston`). Ningún módulo usa `console.log`: todos escriben con el
`Logger` de NestJS, que delega en Winston.

## Dónde quedan los registros

| Destino | Formato | Contenido |
|---|---|---|
| Consola (`docker compose logs api`) | Una línea legible | Todos los eventos desde `LOG_LEVEL` |
| `LOG_DIR/leeconnos-AAAA-MM-DD.log` | JSON, un evento por línea | Todos los eventos desde `LOG_LEVEL` |
| `LOG_DIR/leeconnos-error-AAAA-MM-DD.log` | JSON, un evento por línea | Solo los errores (5xx y fallas internas) |

**Rotación diaria:** cada día comienza un archivo nuevo (fecha local del servidor). Los de días
anteriores se comprimen (`.gz`) y se borran pasados `LOG_RETENCION` (14 días por defecto). En Docker,
`LOG_DIR` es `/app/logs`, montado en el volumen `logs`, así que los archivos sobreviven a cada cambio de
versión.

| Variable | Por defecto | Uso |
|---|---|---|
| `LOG_LEVEL` | `info` | Nivel mínimo: `error`, `warn`, `info`, `http`, `verbose`, `debug` |
| `LOG_DIR` | `logs` | Carpeta de los archivos (`/app/logs` en Docker) |
| `LOG_RETENCION` | `14d` | Cuánto se conservan los archivos antiguos (`14d`, `30d`...) |
| `LOG_ARCHIVOS` | `true` | `false` para escribir solo en consola |

## Trazabilidad con `x-request-id`

1. `RequestLoggerMiddleware` asigna a cada petición un identificador: el `x-request-id` que envía el
   cliente (si es válido: hasta 100 caracteres `A-Z a-z 0-9 . _ -`) o un UUID nuevo. Lo devuelve en el
   header `x-request-id` de la respuesta y en el campo `requestId` de todo error.
2. El id se guarda en `RequestContext` (`AsyncLocalStorage`). El logger lo agrega a **todos** los eventos
   generados durante esa petición, también a los que escriben los services (correos, imágenes, pagos),
   no solo a los del middleware.
3. Cada petición deja al menos dos eventos: la entrada (`-->` método, ruta y body) y la salida (`<--`
   código de respuesta y duración en ms). Si falla, el filtro global agrega un evento `warn` (4xx) o
   `error` (5xx, con el stack).

Ejemplo de una petición en el archivo:

```json
{"body":{"refreshToken":"***"},"context":"HTTP","level":"info","message":"--> POST /auth/refresh","metodo":"POST","requestId":"prueba-refresh","ruta":"/auth/refresh","timestamp":"2026-12-08T03:21:04.078Z"}
{"context":"ExceptionsHandler","error":"TOKEN_INVALIDO","estado":401,"level":"warn","message":"POST /auth/refresh -> 401 TOKEN_INVALIDO: El token es inválido o expiró","metodo":"POST","requestId":"prueba-refresh","ruta":"/auth/refresh","timestamp":"2026-12-08T03:21:04.081Z"}
```

### Seguir una petición

Cuando Web o Mobile reportan un error, basta el `requestId` de la respuesta:

```bash
# En el servidor, dentro de la carpeta del despliegue
docker compose exec api sh -c 'grep -h "<requestId>" /app/logs/leeconnos-*.log'
# Archivos de días anteriores (comprimidos)
docker compose exec api sh -c 'zgrep -h "<requestId>" /app/logs/*.gz'
```

## Información sensible

Antes de escribir cualquier evento se ocultan (`***`) los valores de los campos cuyo nombre indica una
credencial, en cualquier nivel del objeto: contraseñas, tokens (`accessToken`, `refreshToken`,
`idToken`, `token`, `tokenPedido`...), secretos, `authorization`, cookies, número de tarjeta y CVV. Lo
mismo se aplica a los parámetros del query string de la ruta (`?token=***`).

Además:

- Los correos sin servidor SMTP solo escriben su enlace (que lleva un token) fuera de producción.
- Un `x-request-id` con saltos de línea o caracteres raros se descarta, para que no se puedan inyectar
  líneas falsas en los logs.
- El stack de los errores queda solo en los logs; nunca se envía al cliente.

El ocultamiento está cubierto por pruebas unitarias (`src/common/logging/*.spec.ts`).
