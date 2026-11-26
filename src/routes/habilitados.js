const express = require('express');
const repositorio = require('../data/repositorio');

const router = express.Router();

// POST /habilitados
// Body: { "aprobados": ["1INF25", "1INF27", ...] }
router.post('/', (req, res) => {
  const { aprobados } = req.body ?? {};

  // Req 4.4 — campo aprobados ausente
  if (aprobados === undefined) {
    return res.status(400).json({ error: 'aprobados debe ser un arreglo de strings' });
  }

  // Req 4.1 / 4.2 — debe ser arreglo de strings
  if (!Array.isArray(aprobados) || aprobados.some((x) => typeof x !== 'string')) {
    return res.status(400).json({ error: 'aprobados debe ser un arreglo de strings' });
  }

  // Req 2.1 — límite de 100 códigos
  if (aprobados.length > 100) {
    return res.status(400).json({ error: 'aprobados admite como máximo 100 códigos' });
  }

  // Req 4.3 — códigos inexistentes se ignoran; el Set incluye todos los recibidos
  const aprobadosSet = new Set(aprobados);

  // Req 1.2–1.5: no aprobado + todos sus requisitos en aprobados
  const habilitados = repositorio.listar()
    .filter((curso) =>
      !aprobadosSet.has(curso.id) &&
      curso.prerequisites.every((req) => aprobadosSet.has(req)),
    )
    .map((curso) => ({
      id: curso.id,
      name: curso.name,
      credits: curso.credits,
      cycle: curso.cycle,
      type: curso.type,
    }));

  return res.json({ habilitados });
});

module.exports = router;
