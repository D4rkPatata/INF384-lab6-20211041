# Diseño: Cursos habilitados

## Visión general

Se agrega `POST /habilitados` a la API existente. La validación de entrada ocurre antes de cualquier cómputo, con límites de tamaño que hacen imposible repetir el hallazgo 1. El cálculo usa el repositorio en memoria, ya cargado.

## Componentes

| Componente | Responsabilidad |
| --- | --- |
| `src/routes/habilitados.js` | Valida el cuerpo (forma, tipos, cantidad) y calcula los habilitados con un `Set`. |
| `src/data/repositorio.js` | Sin cambios: se reutilizan `listar()` y `obtener(codigo)`. |
| `src/app.js` | Monta el router en `/habilitados` y limita el cuerpo con `express.json({ limit: '100kb' })`. |
| Middleware de errores (en `src/app.js`) | Ya existente; garantiza el 500 genérico del requisito 3.1. Se amplía para cubrir el error de payload de `express.json` con un 400 (requisito 2.3 / 4.4). |
| `.github/workflows/ci.yml` | Gates: secretos, SCA, tests + cobertura. |

## Contrato

`POST /habilitados` con `{"aprobados": ["1INF25", "1INF27", "1INF49"]}` → `200`:

```json
{
  "habilitados": [
    { "id": "1INF30", "name": "Programación 3", "credits": 5.0, "cycle": 6, "type": "obligatorio" }
  ]
}
```

El pedido no define la forma del cuerpo de respuesta. Se envuelve el arreglo en un objeto `{"habilitados": [...]}` para poder añadir metadatos después (`total`, `avisos`) sin romper el contrato.

## Algoritmo

```js
const aprobadosSet = new Set(aprobados);
const habilitados = repositorio.listar().filter((curso) =>
  !aprobadosSet.has(curso.id)
  && curso.prerequisites.every((req) => aprobadosSet.has(req)),
);
```

Con 87 cursos y a lo sumo 3 requisitos por curso, el costo es despreciable. El límite de 100 códigos y el `Set` evitan que el tamaño del input amplifique el cómputo (hallazgo 1: 5 000 códigos × recorrido de la malla).

## Validación de entrada (orden de chequeos, todos antes de calcular)

1. Cuerpo presente y JSON válido → si no, `400` (lo rechaza `express.json`, con manejo del error de parseo).
2. `aprobados` es un arreglo y todo elemento es string → si no, `400` (hallazgo 3).
3. Longitud ≤ 100 → si no, `400`.
4. Códigos inexistentes se ignoran, no son error (la malla tiene 87 cursos; pedir más es legítimo).

El límite del cuerpo a 100 KB está en `express.json({ limit: '100kb' })` y se aplica a todas las rutas, no solo a `/habilitados`.

## Manejo de errores

| Caso | Respuesta |
| --- | --- |
| Cuerpo no es JSON válido | `400 { "error": "cuerpo debe ser JSON válido" }` |
| Cuerpo > 100 KB | `400 { "error": "cuerpo demasiado grande" }` (error de `body-parser` interceptado) |
| `aprobados` ausente, no es arreglo, o tiene un no-string | `400 { "error": "aprobados debe ser un arreglo de strings" }` |
| Más de 100 códigos | `400 { "error": "aprobados admite como máximo 100 códigos" }` |
| Cualquier error no controlado | `500 { "error": "error interno del servidor" }` — sin stack, sin rutas, sin nombre de host |

Para el requisito 3.3 no se necesita código nuevo: `GET /cursos/:codigo` consulta el `Map` y responde `404` para `1INF30<script>` sin reflejar el valor. Un test lo fija como regresión.

## Gates de CI (`.github/workflows/ci.yml`)

### Gate 1 — Tests + cobertura

- **Umbral:** cobertura de líneas ≥ 80 % (`jest --coverage` con `coverageThreshold global lines 80`). Si un archivo nuevo baja el global por debajo del umbral, `jest` sale con código 1 y el job falla.
- **Bloquea o avisa:** bloquea. Un PR que no llega al 80 % no puede llegar a main.
- **Etapa:** corre en cada push y pull request, en paralelo con los otros dos gates (no hay dependencia entre ellos).
- **Por qué:** es el único gate que puede verificar los requisitos funcionales 1.x, la validación 2.x y 4.x y la no-fuga 3.x; los tests son la evidencia de trazabilidad del laboratorio. Bloquea porque la política de TI fija 80 % como mínimo duro.
- **Requisitos que cubre:** 5.1 y, con tests, 1.x, 2.1–2.3, 3.1–3.3, 4.1–4.4.

### Gate 2 — SCA (composición de software)

- **Umbral:** cero vulnerabilidades alta o crítica (`npm audit --audit-level=high`); medias y bajas se listan en el log pero no fallan el job.
- **Bloquea o avisa:** bloquea con alta/crítica; avisa (log) con media/baja.
- **Etapa:** corre tras `npm ci` en cada push y pull request, en paralelo con tests y secretos.
- **Por qué:** la política de TI prohíbe que una dependencia con vulnerabilidad alta/crítica llegue a main. El SCA corre sobre el `package-lock.json` instalado exactamente igual que en producción, y tras `npm ci` para que audite el árbol real de dependencias, no el caché local del desarrollador.
- **Requisitos que cubre:** 6.1.

### Gate 3 — Detección de secretos

- **Umbral:** cero secretos (`gitleaks detect --no-banner --exit-code 1`). Un solo hallazgo falla el job.
- **Bloquea o avisa:** bloquea.
- **Etapa:** corre primero en el pipeline (no necesita `npm ci` ni red de paquetes), en cada push y pull request.
- **Por qué:** un secreto en un commit exige rotación de credenciales aunque se elimine después, así que debe detectarse antes de que el cambio llegue a main; al no necesitar dependencias, correrlo primero evita gastar minutos de CI en un commit contaminado.
- **Requisitos que cubre:** 7.1.

## Estrategia de pruebas

- `tests/habilitados.test.js` (supertest) con un test por criterio de aceptación: 1.1 a 1.6 y los de validación 2.1, 2.2 (medido con `Date.now()` antes y después), 2.3, 4.1, 4.2, 4.3, 4.4.
- `tests/seguridad.test.js`: test de regresión que fuerza un error interno (stub de una ruta que lanza) y verifica que el 500 sea exactamente `{"error": "error interno del servidor"}` sin stack ni rutas; test de `GET /cursos/1INF30<script>` que espera 404 y que el cuerpo no refleje el payload (3.3).
- Los runs fallidos/corregidos para cobertura se generan subiendo la implementación sin tests y luego con tests (ver TRAZABILIDAD.md).
