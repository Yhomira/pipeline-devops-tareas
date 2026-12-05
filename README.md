# Pipeline DevOps: Lista de Tareas

Proyecto final de Electiva 1: Introducción a DevOps (ITLA).

**Integrante:** Yhomira De la Rosa (20241826@itla.edu.do)

## Descripción

Aplicación web de lista de tareas con un pipeline DevOps completo: control de versiones, integración continua, pruebas automatizadas, análisis estático, contenedores, publicación de imágenes y monitoreo con alertas.

## Enlaces

- Repositorio: https://github.com/Yhomira/pipeline-devops-tareas
- Frontend en GitHub Pages: https://yhomira.github.io/pipeline-devops-tareas/
- Imagen Docker: `ghcr.io/yhomira/pipeline-devops-tareas:latest`

## Tecnologías

| Área | Herramienta |
|---|---|
| Frontend | HTML, CSS y JavaScript |
| Backend | Node.js y Express |
| Base de datos | SQLite (better-sqlite3) |
| Pruebas | Jest y Supertest |
| Análisis estático | ESLint 9 |
| CI/CD | GitHub Actions |
| Contenedores | Docker y Docker Compose |
| Registro de imágenes | GitHub Container Registry (ghcr.io) |
| Monitoreo | Prometheus y Alertmanager |

## Estructura del proyecto

```
.github/workflows/ci.yml   Pipeline de CI/CD
monitoring/                Configuración de Prometheus y Alertmanager
public/                    Frontend
src/app.js                 API y endpoints de salud y métricas
src/server.js              Arranque del servidor
tests/app.test.js          Pruebas automatizadas
Dockerfile                 Imagen de la aplicación
docker-compose.yml         App + Prometheus + Alertmanager
eslint.config.js           Reglas de análisis estático
jest.config.js             Umbral mínimo de cobertura
```

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | /health | Estado de la aplicación |
| GET | /metrics | Métricas en JSON |
| GET | /metrics/prometheus | Métricas en formato Prometheus |
| GET | /api/tareas | Lista las tareas |
| POST | /api/tareas | Crea una tarea (campo `titulo`) |
| PATCH | /api/tareas/:id | Alterna completada |
| DELETE | /api/tareas/:id | Elimina una tarea |

## Cómo ejecutarlo

```
npm install
npm test
npm run lint
npm start
```

La aplicación queda en http://localhost:3000. Para guardar las tareas en un archivo, define la variable `DB_PATH` (por ejemplo `tareas.db`) antes de `npm start`. Sin esa variable usa una base de datos en memoria.

Con Docker:

```
docker compose up -d --build
```

- Aplicación: http://localhost:3000
- Prometheus: http://localhost:9090
- Alertmanager: http://localhost:9093

## Documentación

- [Guía de instalación](docs/INSTALACION.md)
- [Documentación del pipeline](docs/PIPELINE.md)
- [Manual de operaciones](docs/OPERACIONES.md)