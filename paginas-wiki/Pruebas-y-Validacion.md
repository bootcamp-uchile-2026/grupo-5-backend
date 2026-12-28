# Pruebas y validación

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

Los problemas conocidos están en [Pendientes](Pendientes).
