const f = require('../src/util/formato');

describe('formato (utilidades de presentación)', () => {
  test('formatearNombre capitaliza cada palabra', () => {
    expect(f.formatearNombre('programación avanzada')).toBe('Programación Avanzada');
  });

  test('formatearCreditos formatea con un decimal', () => {
    expect(f.formatearCreditos(3.5)).toBe('3.5 créditos');
    expect(f.formatearCreditos(5)).toBe('5.0 créditos');
  });

  test('formatearCiclo devuelve "Electivo" cuando el ciclo es null', () => {
    expect(f.formatearCiclo(null)).toBe('Electivo');
    expect(f.formatearCiclo(undefined)).toBe('Electivo');
  });

  test('formatearCiclo devuelve "Ciclo N" para un número', () => {
    expect(f.formatearCiclo(6)).toBe('Ciclo 6');
  });

  test('formatearTipo devuelve "Obligatorio" para obligatorio', () => {
    expect(f.formatearTipo('obligatorio')).toBe('Obligatorio');
    expect(f.formatearTipo('electivo')).toBe('Electivo');
  });

  test('resumenCurso incluye id y créditos formateados', () => {
    const resumen = f.resumenCurso({ id: '1INF30', name: 'Programación 3', credits: 5.0 });
    expect(resumen).toContain('1INF30');
    expect(resumen).toContain('5.0 créditos');
  });

  test('totalCreditos suma correctamente', () => {
    expect(f.totalCreditos([{ credits: 3.5 }, { credits: 2.5 }])).toBeCloseTo(6.0);
  });

  test('agruparPorCiclo agrupa por ciclo y ordena por id', () => {
    const cursos = [
      { id: 'B', cycle: 5, credits: 1 },
      { id: 'A', cycle: 5, credits: 1 },
      { id: 'C', cycle: null, credits: 1 },
    ];
    const grupos = f.agruparPorCiclo(cursos);
    expect(grupos['Ciclo 5'].map((c) => c.id)).toEqual(['A', 'B']);
    expect(grupos['Electivo']).toHaveLength(1);
  });

  test('ordenarPorCreditos ordena desc por créditos y asc por id', () => {
    const cursos = [
      { id: 'B', credits: 3 },
      { id: 'A', credits: 5 },
      { id: 'C', credits: 3 },
    ];
    const ordenados = f.ordenarPorCreditos(cursos);
    expect(ordenados[0].id).toBe('A');
    expect(ordenados[1].id).toBe('B');
    expect(ordenados[2].id).toBe('C');
  });

  test('listaRequisitos devuelve "Sin requisitos" para arreglo vacío', () => {
    expect(f.listaRequisitos([])).toBe('Sin requisitos');
  });

  test('listaRequisitos ordena y une los códigos con coma', () => {
    expect(f.listaRequisitos(['1INF30', '1INF25'])).toBe('1INF25, 1INF30');
  });
});
