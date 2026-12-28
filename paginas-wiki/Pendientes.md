# Pendientes

Estado en la versión 0.5.1 (Entrega Final). Las tareas se siguen en el tablero de GitHub Projects del equipo.

## Hecho para la entrega final

- [x] API publicada con HTTPS (Let's Encrypt y sslip.io).
- [x] Logs en archivos con rotación diaria, `x-request-id` y sin datos sensibles.
- [x] Límite de intentos en login y registro, headers de seguridad (Helmet) y dependencias actualizadas.
- [x] Deshabilitar usuarios (HU13).
- [x] Rutas antiguas duplicadas eliminadas.

## Problemas conocidos y pendientes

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

## Mejoras futuras

- Reemplazar los dummy de pago y envío por integraciones de prueba (sandbox) de proveedores reales.
- Respaldo automático de la base y monitoreo del servidor.
- Pruebas unitarias por módulo, además de las e2e.
- Publicar Web y API bajo un mismo dominio, para no depender de cookies entre sitios.
