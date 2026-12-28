# Logging y trazabilidad

La API registra cada petición y cada error con **Winston**, integrado al `Logger` de NestJS. Ningún módulo
usa `console.log`. Detalle completo en
[`docs/logging.md`](https://github.com/bootcamp-uchile-2026/grupo-5-backend/blob/main/docs/logging.md).

## Dónde quedan

| Destino | Contenido |
|---|---|
| Consola (`docker compose logs api`) | Una línea legible por evento |
| `/app/logs/leeconnos-AAAA-MM-DD.log` | Todos los eventos, en JSON |
| `/app/logs/leeconnos-error-AAAA-MM-DD.log` | Solo los errores, en JSON |

- **Rotación diaria:** un archivo nuevo por día; los anteriores se comprimen y se borran a los 14 días
  (`LOG_RETENCION`).
- En Docker, `/app/logs` es el volumen `logs`: los archivos se conservan al cambiar de versión.

## Seguir una petición

Cada respuesta trae el header `x-request-id` (y el campo `requestId` en los errores). Ese mismo id aparece en
**todos** los eventos de la petición: la entrada, la salida, los errores y lo que registran los services.

```bash
docker compose exec api sh -c 'grep -h "<requestId>" /app/logs/leeconnos-*.log'
```

```json
{"context":"HTTP","level":"info","message":"--> POST /auth/refresh","requestId":"prueba-refresh","body":{"refreshToken":"***"},"timestamp":"2026-12-08T03:21:04.078Z"}
{"context":"ExceptionsHandler","level":"warn","message":"POST /auth/refresh -> 401 TOKEN_INVALIDO: El token es inválido o expiró","requestId":"prueba-refresh","timestamp":"2026-12-08T03:21:04.081Z"}
```

El cliente puede enviar su propio `x-request-id` (hasta 100 caracteres `A-Z a-z 0-9 . _ -`); si trae otros
caracteres, la API genera uno nuevo para que no se puedan inyectar líneas falsas.

## Datos sensibles

Contraseñas, tokens, secretos, cookies y datos de tarjeta se escriben como `***`, en cualquier nivel del body
y también en el query string (`?token=***`). Está cubierto por pruebas unitarias.

## Configuración

| Variable | Por defecto |
|---|---|
| `LOG_LEVEL` | `info` |
| `LOG_DIR` | `logs` (`/app/logs` en Docker) |
| `LOG_RETENCION` | `14d` |
| `LOG_ARCHIVOS` | `true` |
