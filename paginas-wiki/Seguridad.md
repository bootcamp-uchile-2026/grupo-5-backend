# Seguridad

Resumen de las medidas de seguridad de la API. Detalle completo en
[`docs/seguridad.md`](https://github.com/bootcamp-uchile-2026/grupo-5-backend/blob/main/docs/seguridad.md).

| Área | Medida |
|---|---|
| **HTTPS** | Caddy con certificado de Let's Encrypt en `https://3-131-220-134.sslip.io`; redirige HTTP a HTTPS |
| **Contraseñas** | bcrypt (10 rondas); nunca en respuestas ni logs |
| **Sesión** | JWT de 2 h y refresh de 7 días. Web en cookies HttpOnly con protección CSRF; Mobile con header Bearer |
| **Autorización** | Guard global (toda ruta exige sesión salvo `@Public()`) y roles CLIENTE, LIBRERO y ADMIN |
| **Cuentas** | Un ADMIN puede deshabilitar una cuenta: no inicia sesión ni renueva la sesión (`403 USUARIO_DESHABILITADO`) |
| **Fuerza bruta** | Login, registro y recuperación de contraseña: 10 intentos por minuto por IP (`429 DEMASIADAS_SOLICITUDES`) |
| **Headers** | Helmet: HSTS, `nosniff`, `X-Frame-Options`, sin `X-Powered-By` |
| **Entradas** | DTOs con `class-validator` y rechazo de campos no declarados; consultas parametrizadas |
| **Imágenes** | Solo JPG, PNG o WEBP de hasta 2 MB, validados por su contenido |
| **Logs** | Tokens, contraseñas, secretos y tarjetas se escriben como `***`. Ver [Logging y trazabilidad](Logging-y-Trazabilidad) |
| **Secretos** | Solo en el `.env` del servidor (fuera de Git). La API valida la configuración al arrancar |
| **Base de datos** | Solo escucha en `127.0.0.1` del servidor |
| **Imagen Docker** | Dos etapas, sin código fuente ni `.env`; se ejecuta como usuario `node`, no root |
| **Dependencias** | `npm audit`: de 11 vulnerabilidades (2 críticas) a 3 moderadas internas de TypeORM, aceptadas |

## Activar y demostrar HTTPS

```bash
# En el servidor, con los puertos 80 y 443 abiertos y DOMINIO=3-131-220-134.sslip.io en el .env
docker compose --profile https up -d
curl -sI https://3-131-220-134.sslip.io/health   # HTTP/2 200
```

Paso a paso en
[`docs/despliegue.md`](https://github.com/bootcamp-uchile-2026/grupo-5-backend/blob/main/docs/despliegue.md#4-https-con-lets-encrypt-y-sslipio).
