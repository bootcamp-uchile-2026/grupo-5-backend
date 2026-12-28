# LeeConNos — Wiki del Backend

API REST de **LeeConNos**, la tienda online de una librería independiente que traslada al mundo digital la
recomendación personalizada de sus libreros.

> Estado para la **Entrega Final** · versión **0.5.1** · Equipo 5 — Legión Atenea · Bootcamp DCC UChile.

| Recurso | Enlace |
|---|---|
| Swagger (contratos vigentes) | https://3-131-220-134.sslip.io/docs |
| URL base de la API | https://3-131-220-134.sslip.io |
| Repositorio | https://github.com/bootcamp-uchile-2026/grupo-5-backend |
| Imagen Docker | [`montseastica/leeconnos-backend`](https://hub.docker.com/r/montseastica/leeconnos-backend) en Docker Hub |

## Empezar aquí

| Si quieres... | Ve a |
|---|---|
| Levantar el proyecto en tu máquina | [Cómo ejecutar el proyecto](Como-Ejecutar-el-Proyecto) |
| Entender cómo está armada la API | [Arquitectura general](Arquitectura-General) |
| Ver qué servicios hay y su estado | [Servicios](Servicios) |
| Integrarte desde Web o Mobile (sesión, permisos) | [Autenticación y autorización](Autenticacion-y-Autorizacion) |
| Subir portadas o imágenes de la galería | [Imágenes](Imagenes) |
| Conocer las medidas de seguridad y HTTPS | [Seguridad](Seguridad) |
| Revisar los logs o seguir una petición | [Logging y trazabilidad](Logging-y-Trazabilidad) |
| Ver las tablas, el diagrama y las migraciones | [Modelo de datos y migraciones](Modelo-de-Datos-y-Migraciones) |
| Publicar una versión o actualizar el servidor | [Versionado y despliegue](Versionado-y-Despliegue) |
| Contribuir (ramas, commits, Pull Requests) | [Flujo de ramas y contribución](Flujo-de-Ramas-y-Contribucion) |
| Entender el porqué de las decisiones | [Decisiones técnicas](Decisiones-Tecnicas) |
| Ver los resultados de las pruebas | [Pruebas y validación](Pruebas-y-Validacion) |
| Conocer los problemas conocidos y lo pendiente | [Pendientes](Pendientes) |

## Estado en números

| Métrica | Valor |
|---|---|
| Versión | 0.5.1 (`package.json`, tag `v0.5.1`, imagen `0.5.1`) |
| Módulos de dominio | 19 |
| Operaciones en Swagger | 100 |
| Tablas | 24, creadas por 8 migraciones de TypeORM |
| Pruebas | 74 e2e contra PostgreSQL real (también en GitHub Actions) y 9 unitarias |

## Qué es funcional y qué es dummy

| Estado | Módulos |
|---|---|
| **Funcional sobre PostgreSQL** | auth (JWT, cookies HttpOnly, refresh, logout, verificación de correo, recuperación de contraseña, Google y Facebook), usuarios, catálogo con filtros, imágenes, carrito, direcciones guardadas, cupones, pedidos (con cuenta o invitado), reseñas, libreros y preguntas al librero, recomendaciones, listas de deseos, club de lectura, newsletter |
| **Dummy con reglas predecibles** | costo de envío, pago y seguimiento |

Las reglas de los dummy (qué tarjeta aprueba, qué comuna no tiene cobertura, etc.) están en
[Servicios](Servicios).
