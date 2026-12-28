# Seguridad

Medidas de seguridad de la API de LeeConNos (versión 0.5.1).

## Comunicación cifrada (HTTPS)

La API se publica con HTTPS mediante [Caddy](https://caddyserver.com) como proxy inverso, con un
certificado de **Let's Encrypt** que Caddy obtiene y renueva solo. El dominio es gratuito, de
[sslip.io](https://sslip.io): `3-131-220-134.sslip.io` resuelve a la IP del servidor. Caddy también
redirige las peticiones `http://` a `https://`. Configuración y pasos en
[`despliegue.md`](./despliegue.md#4-https-con-lets-encrypt-y-sslipio).

## Autenticación (JWT)

- Contraseñas guardadas con **bcrypt** (10 rondas); nunca en texto plano ni en las respuestas.
- Al iniciar sesión se entregan un **access token** (2 horas) y un **refresh token** (7 días), firmados
  con `JWT_SECRET` (en producción, de al menos 32 caracteres, o la API no arranca).
- Transporte acordado con Frontend y Mobile:
  - **Web:** cookies `HttpOnly` (`lcn_access`, `lcn_refresh`), que el JavaScript de la página no puede
    leer. Con cookie, las peticiones que modifican datos deben venir de un origen de `CORS_ORIGIN`
    (protección CSRF; si no, `403 ORIGEN_NO_PERMITIDO`).
  - **Mobile y Swagger:** header `Authorization: Bearer <token>`.
- Un guard global exige token en toda ruta que no esté marcada con `@Public()`.
- Cerrar sesión invalida los refresh tokens en todos los dispositivos (`usuarios.version_sesion`).

## Autorización (roles)

| Rol | Puede |
|---|---|
| `CLIENTE` | Comprar, gestionar su cuenta, direcciones, reseñas, listas y clubes |
| `LIBRERO` | Lo anterior, más gestionar libros, imágenes, su perfil y responder preguntas |
| `ADMIN` | Todo, más listar usuarios, habilitarlos o deshabilitarlos y reponer stock |

`RolesGuard` aplica `@Roles(...)`: sin sesión responde **401**, con sesión pero sin el rol **403
PERMISO_DENEGADO**. Las reglas de dueño (por ejemplo, editar solo la propia cuenta) se validan en cada
service.

Una cuenta **deshabilitada** por un ADMIN (`PATCH /usuarios/{id}/estado`) no puede iniciar sesión ni
renovar la sesión (`403 USUARIO_DESHABILITADO`). Su access token ya emitido sigue siendo válido hasta
que vence (máximo 2 horas), porque el guard no consulta la base en cada petición.

## Protección contra abuso

- **Límite de intentos:** registro, login, verificación de correo, recuperación de contraseña y acceso
  con Google o Facebook aceptan `THROTTLE_AUTH_LIMITE` peticiones por minuto y por IP (10 por defecto).
  Al superarlo responden `429 DEMASIADAS_SOLICITUDES`.
- **Headers de seguridad** con [Helmet](https://helmetjs.github.io): `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, sin `X-Powered-By`.
- **Validación de entrada:** DTOs con `class-validator`; se rechazan los campos no declarados
  (`forbidNonWhitelisted`). Pipes que consultan la base responden 404 antes de llegar al service.
- **Consultas parametrizadas** (TypeORM): los valores nunca se concatenan en el SQL.
- **Imágenes:** solo JPG, PNG o WEBP de hasta 2 MB, validadas por sus primeros bytes (no por la
  extensión) y guardadas con un nombre aleatorio.
- **CORS** limitado a los orígenes de `CORS_ORIGIN`.

## Logs sin información sensible

Contraseñas, tokens, secretos, cookies y datos de tarjeta se reemplazan por `***` antes de escribir
cualquier log, también en el query string. Detalle en [`logging.md`](./logging.md).

## Secretos y variables de entorno

- Los secretos (`JWT_SECRET`, claves de la base, SMTP, Google, Facebook) solo viven en el `.env` del
  servidor, que está en `.gitignore` y nunca se sube a GitHub. `.env.example` documenta cada variable
  sin valores reales.
- La API valida las variables al arrancar (`src/config/env.validation.ts`): si falta algo obligatorio
  o un valor es inválido, no levanta.
- La base de datos solo escucha en `127.0.0.1` del servidor; no se expone a internet.

## Imagen Docker

- Construcción en dos etapas: la imagen final solo tiene `dist/`, las dependencias de producción y dos
  scripts de operación; sin código fuente, pruebas ni herramientas de compilación.
- `.dockerignore` excluye `.env*`, `.git`, `.github`, claves `*.pem`, `logs`, `uploads`, `test`, `docs` y
  la wiki: ningún secreto ni archivo innecesario entra a la imagen.
- El contenedor se ejecuta con el usuario sin privilegios `node`, no como root.
- `HEALTHCHECK` contra `/health` para que Docker detecte si la API deja de responder.

## Dependencias

Revisión con `npm audit` el 2026-12-28:

| Antes | Después de `npm audit fix` |
|---|---|
| 11 vulnerabilidades en producción (2 críticas, 5 altas, 4 moderadas) | 3 moderadas |

Las 3 restantes (`typeorm`, `glob` y `minimatch`) vienen de TypeORM y solo se corrigen con TypeORM 1.x, un
cambio mayor que puede romper las migraciones. Se aceptan porque esas librerías solo procesan los
patrones fijos de rutas de migraciones y entidades, nunca datos de los usuarios.

Para revisarlo de nuevo:

```bash
npm audit --omit=dev
```
