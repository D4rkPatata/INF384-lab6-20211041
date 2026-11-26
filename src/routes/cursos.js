const express = require('express');
const repositorio = require('../data/repositorio');

const router = express.Router();

// GET /cursos?ciclo=N
router.get('/', (req, res) => {
  const { ciclo } = req.query;

  if (ciclo !== undefined) {
    const cicloNum = Number(ciclo);

    if (!Number.isInteger(cicloNum) || cicloNum < 5 || cicloNum > 10) {
      return res.status(400).json({ error: 'ciclo debe ser un entero entre 5 y 10' });
    }

    const cursos = repositorio.listarPorCiclo(cicloNum).map(formatearCurso);
    return res.json(cursos);
  }

  const cursos = repositorio.listar().map(formatearCurso);
  return res.json(cursos);
});

// GET /cursos/:codigo
router.get('/:codigo', (req, res) => {
  const curso = repositorio.obtener(req.params.codigo);

  if (!curso) {
    return res.status(404).json({ error: 'curso no encontrado' });
  }

  const prerequisitosResueltos = curso.prerequisites.map((id) => {
    const req = repositorio.obtener(id);
    return { id, name: req ? req.name : id };
  });

  return res.json({
    id: curso.id,
    name: curso.name,
    credits: curso.credits,
    cycle: curso.cycle,
    type: curso.type,
    prerequisites: prerequisitosResueltos,
  });
});

/**
 * Proyecta un curso al formato de listado (sin prerequisites).
 */
function formatearCurso(curso) {
  return {
    id: curso.id,
    name: curso.name,
    credits: curso.credits,
    cycle: curso.cycle,
    type: curso.type,
  };
}

module.exports = router;
