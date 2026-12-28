# Pendientes

Estado en la versión 0.5.0 (Entrega Final). Las tareas se siguen en el tablero de GitHub Projects del equipo.

## Hecho para la entrega final

- [x] Logs en archivos con rotación diaria, `x-request-id` y sin datos sensibles.
- [x] Límite de intentos en login y registro, headers de seguridad (Helmet) y dependencias actualizadas.
- [x] Deshabilitar usuarios (HU13).
- [x] Configuración y documentación de HTTPS con Let's Encrypt y sslip.io.

## Antes de la entrega

- [ ] Activar HTTPS en el servidor (puertos 80 y 443) y pasar Web y Mobile a la URL `https://`.
- [ ] Configurar en el servidor las credenciales de Google y Facebook que entregue Mobile.
- [ ] Configurar los secrets `DOCKERHUB_USERNAME` y `DOCKERHUB_TOKEN` en GitHub para publicar desde Actions.
- [ ] Crear el tag de Git de la Entrega Final.

## Mejoras futuras

- Reemplazar los dummy de pago y envío por integraciones de prueba (sandbox) de proveedores reales.
- Pantallas de administración (gestión de libros, cupones y usuarios) junto con UX/UI y Frontend.
- Respaldo automático de la base y monitoreo del servidor.
- Pruebas unitarias por módulo, además de las e2e.
- Publicar Web y API bajo un mismo dominio, para no depender de cookies entre sitios.
