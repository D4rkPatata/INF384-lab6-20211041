# Plan de implementación: Cursos habilitados

- [x] 1. Implementar `POST /habilitados`
  - Crear `src/routes/habilitados.js`: validación (arreglo de strings, límite 100) y cálculo con `Set`
  - Montar el router en `src/app.js` en `/habilitados`
  - Ajustar `express.json({ limit: '100kb' })` en `src/app.js`
  - Intercept 400/413 para cuerpo inválido o demasiado grande
  - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.3, 4.1, 4.2, 4.3, 4.4_

- [x] 2. Tests de `POST /habilitados`
  - `tests/habilitados.test.js`: un test por criterio de aceptación (1.1 a 1.6)
  - Tests de validación: 2.1, 2.2, 2.3, 4.1, 4.2, 4.3, 4.4
  - `tests/seguridad.test.js`: test que fuerza un 500 (sin stack ni rutas) y test de inyección en `:codigo`
  - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4_

- [x] 3. Corregir hallazgo del stack trace en 500
  - Middleware de errores en `src/app.js` intercepta entity.too.large (413), entity.parse.failed (400) y lanza 500 genérico sin stack ni rutas
  - Tests en seguridad.test.js verifican los tres casos en verde
  - _Requisitos: 3.1, 3.2, 3.3_

- [x] 4. Gates de CI en `ci.yml`
  - Gate 1: `jest --coverage` con umbral de líneas 80 %
  - Gate 2: `npm audit --audit-level=high`
  - Gate 3: `gitleaks detect` (gitleaks-action@v2)
  - Último run en main en verde: https://github.com/D4rkPatata/INF384-lab6-20211041/actions/runs/45903728562
  - _Requisitos: 5.1, 6.1, 7.1_

- [x] 5. Evidencia: runs fallidos y corregidos
  - Run rojo por cobertura: https://github.com/D4rkPatata/INF384-lab6-20211041/actions/runs/45902942524
  - Run rojo por SCA (lodash): https://github.com/D4rkPatata/INF384-lab6-20211041/actions/runs/45903346699
  - Run verde final: https://github.com/D4rkPatata/INF384-lab6-20211041/actions/runs/45903728562
  - _Requisitos: 5.1, 6.1_

- [x] 6. Completar `TRAZABILIDAD.md`
  - Tabla requisito → gate/test → evidencia (run fallido y corregido, o test que falla antes)
  - Sección de cambios a la propuesta de Kiro (mínimo 2)
  - _Requisitos: todos (es el entregable E4)_

- [x] 7. Frontend para `POST /habilitados`
  - Agregar sección en `public/index.html`: textarea con códigos aprobados (uno por línea o separados por coma), botón y tabla de resultados
  - El frontend envía `{"aprobados": [...]}` y muestra `habilitados` en la tabla existente
  - Manejar errores 400/413 mostrando el mensaje de la API
  - _Requisitos: 1.1–1.6 (uso funcional del endpoint)_
