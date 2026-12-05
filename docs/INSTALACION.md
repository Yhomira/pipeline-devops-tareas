# Guía de instalación

## Requisitos

| Herramienta | Versión | Para qué se usa |
|---|---|---|
| Node.js | 20 o superior | Ejecutar la aplicación y las pruebas |
| Git | Cualquiera reciente | Clonar el repositorio |
| Docker Desktop | Cualquiera reciente | Contenedores y monitoreo |
| Herramientas de C++ | Visual Studio con "Desarrollo para el escritorio con C++" | Solo en Windows, para compilar `better-sqlite3` |

## 1. Clonar el repositorio

```
git clone https://github.com/Yhomira/pipeline-devops-tareas.git
cd pipeline-devops-tareas
```

## 2. Instalar dependencias

```
npm install
```

En Windows, si falla con `Could not find any Visual Studio installation`, instala la carga de trabajo "Desarrollo para el escritorio con C++" desde el Visual Studio Installer, abre una terminal nueva y repite el comando.

## 3. Verificar el código

```
npm run lint
npm test
```

Deben pasar las 10 pruebas y la cobertura debe superar el umbral configurado en `jest.config.js`.

## 4. Ejecutar la aplicación

```
npm start
```

Abre http://localhost:3000. Para conservar las tareas entre reinicios, define `DB_PATH` antes de arrancar:

```
$env:DB_PATH = "tareas.db"
npm start
```

Antes de correr `npm test`, quita la variable (`Remove-Item Env:DB_PATH`). Si no, las pruebas usan el archivo real y fallan.

## 5. Ejecutar con Docker y monitoreo

```
docker compose up -d --build
docker compose ps
```

| Servicio | Dirección |
|---|---|
| Aplicación | http://localhost:3000 |
| Prometheus | http://localhost:9090 |
| Alertmanager | http://localhost:9093 |

Para apagar todo:

```
docker compose down
```

## 6. Configurar GitHub

1. Crear un repositorio público en GitHub y subir el proyecto.
2. En **Settings → Pages → Source**, elegir **GitHub Actions**.
3. En **Settings → Actions → General → Workflow permissions**, verificar que el workflow pueda escribir paquetes.
4. Cada push a `main` ejecuta el pipeline, publica la imagen en ghcr.io y despliega el frontend en Pages.

## Problemas comunes

| Síntoma | Causa y solución |
|---|---|
| `port is already allocated` | Otro programa usa el puerto 3000. Detén `npm start` o el contenedor viejo con `docker rm -f <nombre>` |
| Prometheus muestra `no such host` | La app aún arranca. Esperar 15 segundos y recargar |
| Descarga de imagen cortada (`unexpected EOF`) | Problema de red. Repetir `docker compose up -d` |
| Las pruebas fallan solo en tu PC | Está definida la variable `DB_PATH`. Quitarla |