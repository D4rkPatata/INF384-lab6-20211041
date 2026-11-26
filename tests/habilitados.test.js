const request = require('supertest');
const app = require('../src/app');

describe('POST /habilitados', () => {
  describe('requisito 1: cálculo de habilitados', () => {
    // 1.1 — ejemplo del pedido: 27 cursos, incluidos 1INF29/30/31/32
    test('1.1 con 1INF25, 1INF27 y 1INF49 aprobados devuelve 27 cursos', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      expect(res.status).toBe(200);
      expect(res.body.habilitados).toHaveLength(27);

      const ids = res.body.habilitados.map((c) => c.id);
      for (const esperado of ['1INF29', '1INF30', '1INF31', '1INF32']) {
        expect(ids).toContain(esperado);
      }
    });

    // 1.2 — curso con requisitos satisfechos se incluye con todos sus campos
    test('1.2 incluye 1INF32 (requisitos 1INF27 y 1INF25 aprobados) con sus campos', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      const curso = res.body.habilitados.find((c) => c.id === '1INF32');

      expect(curso).toEqual({
        id: '1INF32',
        name: 'Algoritmos Avanzados',
        credits: 2.5,
        cycle: 6,
        type: 'obligatorio',
      });
    });

    // 1.3 — curso con un requisito no aprobado se excluye
    test('1.3 excluye 1CON27 (requisito 1IND90 no aprobado)', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      const ids = res.body.habilitados.map((c) => c.id);
      expect(ids).not.toContain('1CON27');
    });

    // 1.4 — curso sin requisitos, no aprobado, se incluye
    test('1.4 incluye 1ELE01 (sin requisitos, no aprobado)', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      const ids = res.body.habilitados.map((c) => c.id);
      expect(ids).toContain('1ELE01');
    });

    // 1.5 — un curso aprobado no se incluye
    test('1.5 no incluye a 1INF25 aunque esté aprobado y no tenga requisitos', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25'] });

      const ids = res.body.habilitados.map((c) => c.id);
      expect(ids).not.toContain('1INF25');
    });

    // 1.6 — lista vacía: solo cursos sin requisitos
    test('1.6 con [] devuelve exactamente los cursos sin requisitos', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: [] });

      const repositorio = require('../src/data/repositorio');
      const sinReq = repositorio.listar().filter((c) => c.prerequisites.length === 0);

      expect(res.status).toBe(200);
      expect(res.body.habilitados).toHaveLength(sinReq.length);

      const ids = res.body.habilitados.map((c) => c.id);
      const idsEsperados = sinReq.map((c) => c.id);
      expect(ids.sort()).toEqual(idsEsperados.sort());
    });
  });

  describe('requisito 2: protección contra cargas excesivas', () => {
    // 2.1 — más de 100 códigos → 400 con mensaje, sin calcular
    test('2.1 con 101 códigos responde 400 con el mensaje de límite', async () => {
      const aprobados = Array.from({ length: 101 }, (_, i) => `X${String(i).padStart(5, '0')}`);

      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('aprobados admite como máximo 100 códigos');
    });

    // 2.2 — 100 códigos responde en menos de 1 segundo
    test('2.2 con 100 códigos responde 200 en menos de 1 s', async () => {
      const aprobados = Array.from({ length: 100 }, (_, i) => `1INF${String(i).padStart(2, '0')}`);

      const inicio = Date.now();
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados });
      const duracion = Date.now() - inicio;

      expect(res.status).toBe(200);
      expect(duracion).toBeLessThan(1000);
    });

    // 2.3 — cuerpo mayor a 100 KB → 400/413
    test('2.3 con un cuerpo mayor a 100 KB responde 413', async () => {
      const relleno = 'x'.repeat(150 * 1024);
      const res = await request(app)
        .post('/habilitados')
        .set('Content-Type', 'application/json')
        .send(`{"aprobados":["${relleno}"]}`);

      expect([400, 413]).toContain(res.status);
    });
  });

  describe('requisito 4: validación estricta de la entrada', () => {
    // 4.1 — texto en lugar de arreglo (hallazgo 3)
    test('4.1 con aprobados: "1INF25" (string) responde 400', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: '1INF25' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('aprobados debe ser un arreglo de strings');
    });

    // 4.2 — un elemento no string
    test('4.2 con [1, "1INF25"] responde 400', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: [1, '1INF25'] });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('aprobados debe ser un arreglo de strings');
    });

    // 4.3 — códigos inexistentes se ignoran
    test('4.3 con un código inexistente responde 200 y no rompe el cálculo', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', 'XXX999', '1INF27'] });

      expect(res.status).toBe(200);
      expect(res.body.habilitados.map((c) => c.id)).toContain('1INF29');
    });

    // 4.4 — sin el campo aprobados
    test('4.4 sin el campo aprobados responde 400', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('aprobados debe ser un arreglo de strings');
    });

    // 4.4 — JSON inválido
    test('4.4 con JSON inválido responde 400', async () => {
      const res = await request(app)
        .post('/habilitados')
        .set('Content-Type', 'application/json')
        .send('{esto no es json');

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });
});
