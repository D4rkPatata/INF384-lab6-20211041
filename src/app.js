const path = require('path');
const express = require('express');
const repositorio = require('./data/repositorio');

const app = express();

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Router de cursos: GET /cursos y GET /cursos/:codigo
app.use('/cursos', require('./routes/cursos'));

// Router de habilitados: POST /habilitados
app.use('/habilitados', require('./routes/habilitados'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', cursos: repositorio.listar().length });
});

// Middleware de manejo de errores: respuesta genérica para errores no controlados.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Cuerpo > 100 KB (limit de express.json) o JSON inválido
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'cuerpo demasiado grande' });
  }
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'cuerpo debe ser JSON válido' });
  }

  // Req 3.1/3.2 — 500 genérico, sin stack ni rutas
  console.error(err);
  return res.status(500).json({ error: 'error interno del servidor' });
});

module.exports = app;
