// Aplicación web mínima: lista de tareas en SQLite + endpoints de salud y métricas.
const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');

function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  const db = new Database(process.env.DB_PATH || ':memory:');
  db.exec(`CREATE TABLE IF NOT EXISTS tareas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    completada INTEGER NOT NULL DEFAULT 0
  )`);

  // SQLite guarda "completada" como 0 o 1; la API la devuelve como true o false.
  const aTarea = (fila) => ({ id: fila.id, titulo: fila.titulo, completada: fila.completada === 1 });

  const metricas = { solicitudes: 0, errores: 0, inicio: Date.now() };

  // Registro (log) simple de cada solicitud: base para el monitoreo.
  app.use((req, res, next) => {
    metricas.solicitudes++;
    const t0 = Date.now();
    res.on('finish', () => {
      if (res.statusCode >= 500) metricas.errores++;
      if (process.env.NODE_ENV !== 'test') console.log(JSON.stringify({ nivel: 'info', metodo: req.method, ruta: req.path, estado: res.statusCode, ms: Date.now() - t0 }));
    });
    next();
  });

  app.get('/health', (req, res) => res.json({ estado: 'ok' }));

  app.get('/metrics', (req, res) => res.json({
    solicitudes: metricas.solicitudes,
    errores: metricas.errores,
    tareas: db.prepare('SELECT COUNT(*) AS n FROM tareas').get().n,
    segundosActivo: Math.round((Date.now() - metricas.inicio) / 1000)
  }));

  // Mismas métricas en formato de texto que Prometheus puede leer.
  app.get('/metrics/prometheus', (req, res) => {
    const n = db.prepare('SELECT COUNT(*) AS n FROM tareas').get().n;
    res.type('text/plain').send(
      '# TYPE app_solicitudes_total counter\n' +
      `app_solicitudes_total ${metricas.solicitudes}\n` +
      '# TYPE app_errores_total counter\n' +
      `app_errores_total ${metricas.errores}\n` +
      '# TYPE app_tareas gauge\n' +
      `app_tareas ${n}\n`
    );
  });

  app.get('/api/tareas', (req, res) => {
    const filas = db.prepare('SELECT * FROM tareas ORDER BY id').all();
    res.json(filas.map(aTarea));
  });

  app.post('/api/tareas', (req, res) => {
    const titulo = (req.body && typeof req.body.titulo === 'string') ? req.body.titulo.trim() : '';
    if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });
    const info = db.prepare('INSERT INTO tareas (titulo) VALUES (?)').run(titulo);
    const fila = db.prepare('SELECT * FROM tareas WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(aTarea(fila));
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare('UPDATE tareas SET completada = 1 - completada WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    const fila = db.prepare('SELECT * FROM tareas WHERE id = ?').get(id);
    res.json(aTarea(fila));
  });

  app.delete('/api/tareas/:id', (req, res) => {
    const info = db.prepare('DELETE FROM tareas WHERE id = ?').run(Number(req.params.id));
    if (info.changes === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).end();
  });

  return app;
}

module.exports = { createApp };