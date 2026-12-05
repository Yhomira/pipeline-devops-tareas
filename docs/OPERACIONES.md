# Manual de operaciones

## Servicios y puertos

| Servicio | Puerto | Para qué sirve |
|---|---|---|
| Aplicación | 3000 | Frontend y API |
| Prometheus | 9090 | Recolecta métricas y evalúa alertas |
| Alertmanager | 9093 | Recibe y agrupa las alertas |

## Operación diaria

| Tarea | Comando |
|---|---|
| Levantar todo | `docker compose up -d --build` |
| Ver el estado | `docker compose ps` |
| Ver los logs de la app | `docker compose logs app` |
| Seguir los logs en vivo | `docker compose logs -f app` |
| Reiniciar la app | `docker compose restart app` |
| Apagar todo | `docker compose down` |

## Monitoreo

### Salud de la aplicación

`GET /health` devuelve `{"estado":"ok"}`. El contenedor también tiene un `HEALTHCHECK` que consulta esa ruta cada 30 segundos.

### Logs

Cada solicitud se registra en una línea JSON con nivel, método, ruta, estado y duración en milisegundos:

```
{"nivel":"info","metodo":"GET","ruta":"/health","estado":200,"ms":2}
```

Se consultan con `docker compose logs app`.

### Métricas

| Métrica | Tipo | Significado |
|---|---|---|
| `app_solicitudes_total` | contador | Solicitudes recibidas |
| `app_errores_total` | contador | Respuestas con estado 500 o más |
| `app_tareas` | medidor | Tareas guardadas |

Se pueden ver en http://localhost:3000/metrics (JSON) y http://localhost:3000/metrics/prometheus (formato Prometheus). Prometheus las lee cada 5 segundos.

## Alertas

| Alerta | Condición | Severidad |
|---|---|---|
| `AppCaida` | La app no responde durante 15 segundos seguidos | critical |

Estados en http://localhost:9090/alerts: **Inactive** (todo bien), **Pending** (la condición se cumple, falta tiempo) y **Firing** (alerta activa). Las alertas activas aparecen en Alertmanager (http://localhost:9093).

### Probar la alerta

1. `docker compose stop app`
2. Esperar 30 segundos y abrir http://localhost:9090/alerts: `AppCaida` pasa a **Firing**.
3. `docker compose start app`: la alerta se apaga sola.

### Qué hacer cuando suena `AppCaida`

1. Ejecutar `docker compose ps` para ver si el contenedor `app` está detenido.
2. Ver la causa con `docker compose logs app`.
3. Reiniciar con `docker compose restart app`.
4. Confirmar en http://localhost:9090/targets que `tareas-app` vuelve a **UP**.

## Base de datos

- Con la variable `DB_PATH` definida, las tareas se guardan en ese archivo SQLite. Sin ella se usa una base en memoria y los datos se pierden al reiniciar.
- Con `docker-compose.yml` la app no define `DB_PATH`, así que usa una base en memoria: las tareas se pierden al reiniciar el contenedor. Mejora futura: definir `DB_PATH` y montar un volumen para guardarlas.

## Despliegue

- Cada push a `main` publica la imagen en ghcr.io y despliega el frontend en GitHub Pages.
- Para ejecutar la última imagen publicada: `docker pull ghcr.io/yhomira/pipeline-devops-tareas:latest`.
- GitHub Pages solo sirve el frontend estático. La API corre en el contenedor.

## Solución de problemas

| Problema | Qué hacer |
|---|---|
| Pipeline en rojo en `Revisión estática` | Ejecutar `npm run lint` y corregir lo que indique |
| Pipeline en rojo en `Pruebas con cobertura` | Ejecutar `npm test`: una prueba falló o la cobertura bajó del umbral |
| Pipeline en rojo en `Construir imagen Docker` | Revisar el `Dockerfile` y el log del paso |
| Prometheus muestra `DOWN` | Verificar que `app` esté corriendo con `docker compose ps` |
| Puerto ocupado | Detener lo que use el puerto 3000 o eliminar el contenedor viejo con `docker rm -f` |