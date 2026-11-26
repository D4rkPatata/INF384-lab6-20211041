# Plan de implementación: Cursos habilitados

- [ ] 1. Implementar `POST /habilitados`
  - Crear `src/routes/habilitados.js`: validación (arreglo de strings, límite 100) y cálculo con `Set`
  - Montar el router en `src/app.js` en `/habilitados`
  - Ajustar `express.json({ limit: '100kb' })` en `src/app.js`
  - Intercept 400/413 para cuerpo inválido o demasiado grande
  - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.3, 4.1, 4.2, 4.3, 4.4_

- [ ] 2. Tests de `POST /habilitados`
  - `tests/habilitados.test.js`: un test por criterio de aceptación (1.1 a 1.6)
  - Tests de validación: 2.1, 2.2, 2.3, 4.1, 4.2, 4.3, 4.4
  - `tests/seguridad.test.js`: test que fuerza un 500 (sin stack ni rutas) y test de inyección en `:codigo`
  - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4_

- [ ] 3. Corregir hallazgo del stack trace en 500
  - Revisar middleware de errores en `src/app.js` para que el cuerpo sea exactamente `{"error": "error interno del servidor"}` en cualquier escenario
  - Ya está cubierto por tests de seguridad; este task es la verificación de que los tests en rojo pasan a verde
  - _Requisitos: 3.1, 3.2, 3.3_

- [ ] 4. Gates de CI en `ci.yml`
  - Gate 1: `jest --coverage` con umbral de líneas 80 %
  - Gate 2: `npm audit --audit-level=high`
  - Gate 3: `gitleaks detect` (o equivalente) para secretos
  - Verificar que el último run en main quede en verde
  - _Requisitos: 5.1, 6.1, 7.1_

- [ ] 5. Evidencia: runs fallidos y corregidos
  - Subir la implementación de `/habilitados` sin tests → run fallido por cobertura
  - Agregar tests → run corregido
  - Registrar ambos links en TRAZABILIDAD.md
  - _Requisitos: 5.1_

- [ ] 6. Completar `TRAZABILIDAD.md`
  - Tabla requisito → gate/test → evidencia (run fallido y corregido, o test que falla antes)
  - Sección de cambios a la propuesta de Kiro (mínimo 2)
  - _Requisitos: todos (es el entregable E4)_
