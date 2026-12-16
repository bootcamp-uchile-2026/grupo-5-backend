# Modelo de datos y migraciones

PostgreSQL 16 con TypeORM. **La estructura se crea solo con migraciones de TypeORM** (`src/database/migrations`) y los datos
de prueba con `npm run db:seed`; no hay scripts SQL que ejecutar a mano y el ORM nunca sincroniza el esquema
por su cuenta (`synchronize: false`).

El diagrama entidad-relación completo (24 tablas) y las decisiones de modelado están en
[`docs/modelo-datos.md`](https://github.com/bootcamp-uchile-2026/grupo-5-backend/blob/main/docs/modelo-datos.md).

## Migraciones

| # | Migración | Qué hace |
|---|---|---|
| 1 | `EsquemaInicial` | Hito 2: usuarios, libros, carrito, pedidos y pagos |
| 2 | `EsquemaHito3` | Cuenta, ficha ampliada, categorías, reseñas, libreros, listas, club, cupones, newsletter, invitados |
| 3 | `CierreHito3` | Imágenes, direcciones guardadas, preguntas al librero, datos del despacho, versión de sesión |
| 4 | `UsuariosActivos` | Deshabilitar cuentas sin borrarlas (HU13) |
| 5 | `ImagenesRutaRelativa` | URL de imágenes subidas relativas (`/uploads/...`) |
| 6 | `CategoriasMenu` | Las 62 categorías de los menús |
| 7 | `QuitarMigracionesAplicadas` | Elimina la tabla de los scripts SQL antiguos |
| 8 | `ColeccionesFechaPorDefecto` | Default de `colecciones.publicada_en` en la forma de TypeORM |

## Cómo se usan

| Cuándo | Qué pasa |
|---|---|
| Al arrancar la API | Aplica sola las migraciones pendientes (`DB_MIGRAR_AL_INICIAR=true`) |
| Ver el estado | `npm run migration:show` (en el servidor: `docker compose exec api npm run typeorm -- migration:show`) |
| Revertir la última | `npm run migration:revert` |
| Crear una nueva desde las entidades | `npm run migration:generate -- src/database/migrations/NombreDelCambio` (sin cambios en las entidades no propone nada) |
| Cargar datos de prueba | `npm run db:seed` (en producción, `-- --confirmar`) |
| Empezar de cero en local | `npm run db:reset` |

Cada migración tiene su `down`. Las ejecutadas quedan registradas en la tabla `migraciones_typeorm`.

## Datos de prueba

75 libros (todas las categorías del menú, con reseñas), 5 libreros, cupones, un club de lectura y cuentas de
ejemplo: `cliente@`, `librero@` y `admin@leeconnos.cl`, más los libreros de los wireframes. Se cargan con
`npm run db:seed` desde `src/database/semillas`; las contraseñas de desarrollo las conoce el equipo.
