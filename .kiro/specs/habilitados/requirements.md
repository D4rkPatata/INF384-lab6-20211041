# Requisitos: Cursos habilitados

## Introducción

Endpoint `POST /habilitados` que, dada una lista de cursos aprobados, devuelve los cursos a los que el alumno ya puede matricularse: los no aprobados cuyos requisitos están todos en la lista de aprobados. Un curso sin requisitos está siempre habilitado.

## Requisitos funcionales

### Requisito 1: Calcular cursos habilitados

**Historia de usuario:** Como alumno, quiero saber qué cursos puedo llevar este ciclo, para matricularme sin revisar la malla a mano.

#### Criterios de aceptación (EARS)

1.1 CUANDO se envíe `POST /habilitados` con `{"aprobados": ["1INF25", "1INF27", "1INF49"]}`, EL sistema DEBE responder 200 con 27 cursos, entre ellos 1INF29, 1INF30, 1INF31 y 1INF32.

1.2 CUANDO un curso no aprobado tenga todos sus requisitos dentro de `aprobados`, EL sistema DEBE incluirlo en la respuesta con id, nombre, créditos, ciclo y tipo.

1.3 CUANDO un curso no aprobado tenga al menos un requisito fuera de `aprobados`, EL sistema NO DEBE incluirlo en la respuesta.

1.4 CUANDO un curso no tenga requisitos y no esté en `aprobados`, EL sistema DEBE incluirlo en la respuesta.

1.5 CUANDO un curso esté en `aprobados`, EL sistema NO DEBE incluirlo en la respuesta.

1.6 CUANDO `aprobados` sea `[]`, EL sistema DEBE responder 200 con exactamente los cursos sin requisitos.

## Requisitos no funcionales (seguridad)

### Requisito 2: Protección contra cargas excesivas

**Contexto (hallazgo 1 de la revisión):** una solicitud con una lista de 5 000 códigos dejó el servicio sin responder durante 40 segundos.

2.1 CUANDO la solicitud contenga más de 100 códigos en `aprobados`, EL sistema DEBE responder 400 con el mensaje "aprobados admite como máximo 100 códigos" y sin ejecutar el cálculo.

2.2 CUANDO `aprobados` contenga entre 1 y 100 códigos, EL sistema DEBE responder 200 en menos de 1 segundo.

2.3 CUANDO el cuerpo de la solicitud pese más de 100 KB, EL sistema DEBE responder 400 o 413 antes de procesar el cálculo.

### Requisito 3: Sin fuga de información interna en errores

**Contexto (hallazgo 2 de la revisión):** con el código `1INF30<script>` el servicio respondió 500 y el cuerpo mostró el stack trace con la ruta `C:\apps\malla\src\...`.

3.1 CUANDO ocurra un error no controlado durante una solicitud, EL sistema DEBE responder 500 con el cuerpo exactamente `{"error": "error interno del servidor"}`.

3.2 CUANDO se genere cualquier respuesta de error, EL sistema NO DEBE incluir en el cuerpo stack traces, rutas de archivos del servidor, nombres de host ni mensajes de excepción.

3.3 CUANDO se consulte `GET /cursos/1INF30<script>`, EL sistema DEBE responder 404 con `{"error": "curso no encontrado"}` y sin reflejar el contenido inyectado en la respuesta.

### Requisito 4: Validación estricta de la entrada

**Contexto (hallazgo 3 de la revisión):** con `{"aprobados": "1INF25"}` (un texto en lugar de una lista) el servicio respondió 200 con resultados incorrectos.

4.1 CUANDO el campo `aprobados` no sea un arreglo, EL sistema DEBE responder 400 con el mensaje "aprobados debe ser un arreglo de strings".

4.2 CUANDO algún elemento de `aprobados` no sea un string, EL sistema DEBE responder 400 con el mensaje "aprobados debe ser un arreglo de strings".

4.3 CUANDO `aprobados` contenga códigos que no existen en la malla, EL sistema DEBE responder 200 ignorándolos en el cálculo.

4.4 CUANDO el cuerpo no sea JSON válido o no incluya el campo `aprobados`, EL sistema DEBE responder 400 con un mensaje de error.

## Requisitos no funcionales (calidad)

### Requisito 5: Cobertura de pruebas

5.1 CUANDO se ejecute el pipeline de CI sobre un cambio, EL sistema DEBE calcular la cobertura de líneas y bloquear el merge si es menor a 80 %.

### Requisito 6: Cadena de suministro

6.1 CUANDO una dependencia directa o transitiva tenga una vulnerabilidad de severidad alta o crítica, EL sistema DEBE bloquear el merge a main mediante el gate de SCA.

### Requisito 7: Secretos

7.1 CUANDO el repositorio o el historial contengan un secreto detectable por el escáner, EL sistema DEBE bloquear el merge a main mediante el gate de detección de secretos.
