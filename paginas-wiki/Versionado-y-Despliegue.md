# Versionado y despliegue

El servidor nunca compila código: ejecuta una imagen versionada de Docker Hub y se actualiza cambiando la
versión de esa imagen. El paso a paso completo está en
[`docs/despliegue.md`](https://github.com/bootcamp-uchile-2026/grupo-5-backend/blob/main/docs/despliegue.md).

```mermaid
flowchart LR
    P["package.json<br/>0.5.1"] --> T["tag de Git<br/>v0.5.1"]
    T --> A["GitHub Actions<br/>pruebas e2e"]
    A --> I["Docker Hub<br/>leeconnos-backend:0.5.1"]
    I --> S["Servidor<br/>API_VERSION=0.5.1"]
```

## Versiones estables

| Versión | Tag | Contenido |
|---|---|---|
| 0.5.1 | `v0.5.1` | Versión de la Entrega Final: documentación al día, resultados de pruebas y problemas conocidos |
| 0.5.0 | `v0.5.0` | Entrega final: logs en archivos con rotación diaria, seguridad (límite de intentos, Helmet, tokens ocultos en logs), deshabilitar usuarios, HTTPS |
| 0.4.3 | `v0.4.3` y `hito-3` | Correos de "pregunta al librero" con la ruta del perfil del Front |
| 0.4.2 | `v0.4.2` | Ejemplos de error propios en Swagger |
| 0.4.1 | `v0.4.1` | Envío real de correos por SMTP |
| 0.4.0 | `v0.4.0` | Cierre del Hito 3: migraciones, imágenes, cookies HttpOnly, direcciones, preguntas al librero |
| 0.3.0 | — | Hito 3, primera parte: lo que UX diseñó y la API no tenía |
| 0.2.0 | — (no se creó el tag `hito-2`) | Flujos core sobre PostgreSQL |
| 0.0.1 | `hito-1` | Base del proyecto, datos en memoria |

Se sigue [versionado semántico](https://semver.org/lang/es/): el tercer número para correcciones, el segundo
para funcionalidades nuevas.

## Publicar una versión

1. Subir la versión en `package.json` e integrarla a `main`.
2. `git tag v0.5.1 && git push origin v0.5.1` (siempre sobre `main`)
3. GitHub Actions comprueba que el tag coincide con `package.json`, corre las pruebas e2e y publica la imagen. Requiere
   los secrets `DOCKERHUB_USERNAME` y `DOCKERHUB_TOKEN`; sin ellos se publica a mano con `scripts/publicar-imagen.sh`.

## Actualizar el servidor

```bash
sed -i 's/^API_VERSION=.*/API_VERSION=0.5.1/' .env
docker compose pull api && docker compose up -d api
curl http://localhost:3000/health   # "version":"0.5.1"
```

La base (`pgdata`), las imágenes (`uploads`) y los logs (`logs`) viven en volúmenes y se conservan. Las migraciones de la nueva
versión se aplican al arrancar.

## Servidor

| Componente | Detalle |
|---|---|
| Máquina | AWS EC2, Ubuntu, IP elástica 3.131.220.134 |
| Contenedores | `api` (imagen de Docker Hub), `db` (`postgres:16.16-alpine`), `https` (Caddy) |
| Puertos abiertos | 22 (SSH), 80 y 443 (HTTPS con Caddy) y 3000 (API por HTTP, solo durante la transición). El 5432 nunca |
| HTTPS | `https://3-131-220-134.sslip.io`, certificado de Let's Encrypt renovado por Caddy. Ver [Seguridad](Seguridad) |
