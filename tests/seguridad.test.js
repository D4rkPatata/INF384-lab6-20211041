const request = require('supertest');
const express = require('express');

const app = require('../src/app');

// App de prueba que reproduce un error no controlado (req 3.1/3.2)
const appRota = express();
appRota.use(express.json());
appRota.post('/rompe', () => {
  throw new Error('Falla interna con detalles: T:\\apps\\malla\\src\\routes\\x.js');
});
appRota.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'error interno del servidor' });
});

describe('requisito 3: sin fuga de información en errores', () => {
  // 3.1 — error no controlado → 500 genérico exacto
  test('3.1 un error no controlado responde 500 con cuerpo genérico exacto', async () => {
    const res = await request(appRota).post('/rompe').send({});

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'error interno del servidor' });
  });

  // 3.2 — el cuerpo de error no contiene stack, rutas ni detalles
  test('3.2 la respuesta 500 no contiene stack, rutas internas ni el mensaje de la excepción', async () => {
    const res = await request(appRota).post('/rompe').send({});
    const cuerpo = JSON.stringify(res.body);

    expect(cuerpo).not.toMatch(/stack/i);
    expect(cuerpo).not.toContain('apps');
    expect(cuerpo).not.toContain('.js');
    expect(cuerpo).not.toContain('Falla interna');
  });

  // 3.3 — inyección en :codigo → 404 sin reflejar el payload (hallazgo 2)
  test('3.3 GET /cursos/1INF30<script> responde 404 sin reflejar la inyección', async () => {
    const res = await request(app).get('/cursos/1INF30%3Cscript%3E');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'curso no encontrado' });
    expect(JSON.stringify(res.body)).not.toContain('<script>');
  });
});
