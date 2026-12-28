# Pruebas y problemas conocidos

Resultados de la versión de la Entrega Final, obtenidos el 28-12-2026.

## Pruebas automáticas

| Comprobación | Resultado |
|---|---|
| `npm run lint` y `npm run build` | Sin errores ni advertencias |
| `npm run test` (unitarias) | 9 de 9 |
| `npm run test:e2e` en la base de desarrollo | 74 de 74 |
| `npm run test:e2e` en una base vacía recién migrada | 74 de 74 |

Las pruebas e2e levantan la API completa contra un PostgreSQL real. Cubren:

| Área | Qué se comprueba |
|---|---|
| Cuenta y sesión | Registro con validaciones, login, JWT, cookies HttpOnly, refresh, logout y recuperación de contraseña |
| Permisos | Respuestas 401 y 403 según el rol, y datos de otra persona protegidos |
| Catálogo | Búsqueda, ISBN, filtros, orden y paginación |
| Compra | Carrito, stock, cupones, pedido con cuenta y como invitado, pago y seguimiento |
| Gestión | Productos, imágenes y deshabilitar usuarios |
| Comunidad | Reseñas, libreros, preguntas, lista de deseos y club de lectura |
| Trazabilidad | `x-request-id` en respuestas y errores |
| Base de datos | Las entidades coinciden con las migraciones |

## Comprobaciones en el servidor

Hechas desde internet sobre la 0.5.0 en `https://3-131-220-134.sslip.io`:

| Comprobación | Resultado |
|---|---|
| Certificado de Let's Encrypt válido y `/health` por HTTPS | Correcto |
| HTTP redirige a HTTPS | 308 |
| `GET /listas-deseos/favoritos` sin sesión | 401 |
| Petición con un origen no autorizado | Sin permiso de CORS |
| `x-request-id` enviado por el cliente | Vuelve en la respuesta y queda en el archivo de log |
| Migraciones sobre una copia de la base real | Aplicadas, con los mismos registros |

No se probó desde internet el inicio de sesión de la Web publicada, porque su URL todavía no está disponible.

## Problemas conocidos

| Tema | Estado y qué falta |
|---|---|
| Acceso con Google y Facebook | Implementado; responde `503 PROVEEDOR_NO_CONFIGURADO` hasta tener las credenciales de cada proveedor |
| Pago, costo de envío y seguimiento | Simulados con reglas predecibles; no hay una pasarela real |
| Pantallas de administración | La gestión de productos, usuarios y cupones solo se usa desde Swagger |
| Puerto 3000 por HTTP | Sigue abierto hasta que Web y Mobile usen la dirección HTTPS; después se cierra |
| Origen de la Web en CORS | Falta agregar la URL de la Web publicada en Google Cloud |
| Cuentas de prueba del servidor | Conservan la contraseña de desarrollo, que estuvo publicada en el repositorio; hay que cambiarla |
| Contraseña de la base en el servidor | Falta reemplazarla por una propia; la base solo escucha en `127.0.0.1` |
| Rutas con verbos y sub-recursos | `/cancelar`, `/unirse`, `/seguir`, `/validar`, `GET /pagos/pedido/{id}` y los comentarios del club: cambiarlas exige coordinar con Web y Mobile |
| Servidor | Tiene el repositorio clonado y actualizaciones del sistema pendientes |
| Publicación desde GitHub Actions | Faltan los secrets de Docker Hub; la imagen se publica con `scripts/publicar-imagen.sh` |
| Dependencias | 3 vulnerabilidades moderadas de TypeORM que exigen pasar a la versión 1.x |
