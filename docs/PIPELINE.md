# Documentación del pipeline

El pipeline está en `.github/workflows/ci.yml` y usa GitHub Actions.

## Cuándo se ejecuta

| Evento | Qué corre |
|---|---|
| Pull Request hacia `main` | Job `Build y pruebas` (no publica ni despliega) |
| Push a `main` | `Build y pruebas`, publicación de la imagen y despliegue a Pages |

## Diagrama

```
push / pull request
        |
        v
 Build y pruebas ──(solo en main)──> Despliegue a GitHub Pages
```

## Job 1: Build y pruebas

| Paso | Qué hace | Si falla |
|---|---|---|
| Checkout | Descarga el código | Se detiene |
| Setup Node 20 | Instala Node.js | Se detiene |
| `npm install` | Instala dependencias | Se detiene |
| Revisión estática | `npm run lint` con ESLint | El pipeline queda en rojo |
| Pruebas con cobertura | `npm test` con Jest | Rojo si una prueba falla o la cobertura baja del umbral |
| Construir imagen Docker | `docker build` con el Dockerfile | Rojo si la imagen no compila |
| Iniciar sesión en ghcr.io | Solo en push a `main`, con el token automático `GITHUB_TOKEN` | Rojo |
| Publicar imagen | Sube la imagen con las etiquetas `latest` y el hash del commit | Rojo |

## Job 2: Despliegue a GitHub Pages

- Depende del job 1 (`needs: build-test`): si las pruebas fallan, no se despliega.
- Solo corre en push a `main`.
- Publica la carpeta `public` (el frontend).

## Controles de calidad

| Control | Archivo | Efecto |
|---|---|---|
| Análisis estático | `eslint.config.js` | Detecta errores y malas prácticas |
| Cobertura mínima | `jest.config.js` | Falla si baja de 80% en líneas, sentencias y funciones, o 70% en ramas |
| Prueba de construcción | `Dockerfile` | Falla si la imagen no se puede construir |

## Cómo demostrar el pipeline en rojo y en verde

1. Crear una rama: `git checkout -b prueba-rojo`.
2. En `tests/app.test.js`, cambiar `toBe(201)` por `toBe(202)` en la prueba `POST /api/tareas crea una tarea`.
3. Subir la rama y abrir un Pull Request: el job `Build y pruebas` queda en rojo y el despliegue se omite.
4. Devolver el valor a `201` y hacer push: el Pull Request pasa a verde.
5. Fusionar el Pull Request: el pipeline corre en `main` y despliega a Pages.

## Imagen Docker

- Base: `node:20-slim`.
- Instala Python, make y g++ porque `better-sqlite3` es un módulo nativo que se compila al construir la imagen.
- Se ejecuta con el usuario `node` (sin permisos de administrador) y tiene un `HEALTHCHECK` sobre `/health`.
- Se publica en `ghcr.io/yhomira/pipeline-devops-tareas`.