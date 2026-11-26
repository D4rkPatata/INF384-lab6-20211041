const request = require('supertest');
const app = require('../src/app');

describe('GET /cursos', () => {
  // Req 1.1 — devuelve todos los cursos con los campos requeridos
  test('1.1 devuelve todos los cursos con código, nombre, créditos, ciclo y tipo', async () => {
    const res = await request(app).get('/cursos');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(87);

    for (const curso of res.body) {
      expect(curso).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          credits: expect.any(Number),
          type: expect.stringMatching(/^(obligatorio|electivo)$/),
        }),
      );
      // prerequisites no debe aparecer en el listado
      expect(curso).not.toHaveProperty('prerequisites');
    }
  });

  // Req 1.2 — filtra por ciclo válido
  test('1.2 con ?ciclo=6 devuelve solo los cursos del ciclo 6', async () => {
    const res = await request(app).get('/cursos?ciclo=6');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((c) => c.cycle === 6)).toBe(true);
  });

  // Req 1.3 — ciclo fuera de rango → 400
  test('1.3 con ?ciclo=4 responde 400 con mensaje de error', async () => {
    const res = await request(app).get('/cursos?ciclo=4');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // Req 1.3 — ciclo no entero → 400
  test('1.3 con ?ciclo=abc responde 400 con mensaje de error', async () => {
    const res = await request(app).get('/cursos?ciclo=abc');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // Req 1.3 — ciclo como decimal → 400
  test('1.3 con ?ciclo=5.5 responde 400 con mensaje de error', async () => {
    const res = await request(app).get('/cursos?ciclo=5.5');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('GET /cursos/:codigo', () => {
  // Req 2.1 — código existente con prereqs
  test('2.1 devuelve el curso 1INF30 con sus requisitos resueltos (id + name)', async () => {
    const res = await request(app).get('/cursos/1INF30');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: '1INF30',
      name: 'Programación 3',
      credits: 5.0,
      cycle: 6,
      type: 'obligatorio',
    });
    expect(Array.isArray(res.body.prerequisites)).toBe(true);
    expect(res.body.prerequisites).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: '1INF25', name: 'Programación 2' }),
      ]),
    );
  });

  // Req 2.1 — curso sin requisitos devuelve arreglo vacío
  test('2.1 un curso sin requisitos devuelve prerequisites: []', async () => {
    const res = await request(app).get('/cursos/1INF25');

    expect(res.status).toBe(200);
    expect(res.body.prerequisites).toEqual([]);
  });

  // Req 2.2 — código inexistente → 404
  test('2.2 código inexistente responde 404', async () => {
    const res = await request(app).get('/cursos/XXX999');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});
