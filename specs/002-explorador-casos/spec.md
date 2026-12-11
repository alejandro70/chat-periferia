# Especificación: explorador de casos

**Identificador:** 002-explorador-casos  
**Estado:** BORRADOR  
**Clarificación:** RESUELTA  
**Fuente:** `reto-01/fixtures/reto-01/casos/` y decisiones de alcance de la usuaria.

Esta especificación define una vista de exploración para consultar la estructura y los valores documentados en los fixtures de los casos que la app ya soporta. Es complementaria a [la especificación de registro como proveedor](../001-registro-proveedor/spec.md); no cambia su flujo de procesamiento ni amplía el alcance de casos admitidos.

## Problema y valor

La app permite procesar casos desde el chat, pero no ofrece una sección donde la usuaria pueda inspeccionar directamente cómo se compone cada caso. El explorador permitirá entender qué datos de solicitud, campos de plantilla y soportes exigidos contiene un caso, antes de decidir si desea continuar con el flujo de registro.

### Objetivos

1. Permitir seleccionar y explorar cada caso Excel/PDF que procesa la app.
2. Presentar su estructura y los valores existentes en los archivos JSON del caso, conservando su significado, contenido y orden.
3. Mantener la exploración separada del procesamiento y sin modificar los fixtures.

### Fuera de alcance

- Explorar `pa-logistica-istmo` y cualquier caso de formato portal.
- Iniciar procesamiento, mapeo de campos, generación de formularios, armado de paquetes, confirmaciones o correcciones desde el explorador.
- Editar o guardar cambios en los fixtures.
- Explorar el maestro, el glosario, los archivos de soporte o los documentos generados como parte de esta característica.
- Incorporar una API pública independiente para consultar los casos.

## Actores y escenarios

- **Analista administrativa:** selecciona un caso y revisa la información y estructura documentada antes de iniciar, si lo desea, una conversación de procesamiento.

Escenario principal: la analista abre la sección Explorador, elige uno de los casos soportados y consulta los datos de solicitud, la plantilla y la lista de soportes exigidos. Puede cambiar de caso y volver a consultar cualquiera de los tres.

Escenario alternativo: una fuente JSON está ausente, no se puede leer o no tiene una estructura válida; la interfaz comunica el problema claramente y no inventa ni presenta como completo el contenido no disponible.

## Requisitos funcionales

- **FR-001 — Acceso al explorador:** ofrecer una sección identificable como Explorador de casos en la interfaz web existente, separada del historial y controles del chat. P0.
- **FR-002 — Selección de casos:** permitir elegir y distinguir `co-industrias-delta`, `hn-agroexport-sula` y `ec-corp-andina`. Estos son los únicos casos incluidos. No mostrar ni permitir seleccionar `pa-logistica-istmo`. P0.
- **FR-003 — Datos de solicitud:** para el caso elegido, presentar todos los campos y valores de `solicitud.json`, incluidos los valores anidados o de lista si existieran. En los fixtures actuales esto comprende `id`, `de`, `para`, `asunto`, `fecha`, `pais`, `cliente`, `formato`, `cuerpo` y `adjuntos`. Conservar el contenido textual y hacer legibles los saltos de línea del cuerpo. P0.
- **FR-004 — Estructura de plantilla:** presentar todos los campos de la plantilla del caso, manteniendo su orden de origen e incluyendo todos los metadatos presentes. Para Excel, mostrar `etiqueta`, `hoja`, `celda_etiqueta` y `celda_valor`; para PDF, mostrar `etiqueta` y `obligatorio`. P0.
- **FR-005 — Soportes exigidos:** presentar todos los elementos de `soportes-exigidos.json` del caso, manteniendo sus identificadores y el orden de origen. P0.
- **FR-006 — Navegación entre casos:** permitir cambiar el caso seleccionado sin iniciar el chat ni procesar el caso. La vista debe identificar claramente a qué caso pertenecen los datos mostrados. P0.
- **FR-007 — Solo lectura:** la interfaz no ofrecerá acciones para alterar datos ni persistirá cambios en los archivos fuente. P0.
- **FR-008 — Errores de lectura o estructura:** comunicar de forma comprensible qué parte del caso no pudo mostrarse si falta, no se puede leer o no cumple la estructura esperada. No sustituir los datos ausentes o inválidos con valores inferidos. Si otras partes del caso son legibles, permitir consultarlas e identificar claramente la parte incompleta. P0.

## Reglas de negocio

- **BR-001 — Casos autorizados:** el explorador se limita a los tres casos Excel/PDF enumerados en FR-002. Que exista un fixture de portal no lo hace elegible.
- **BR-002 — Fidelidad a la fuente:** los valores visibles provienen de los JSON del caso seleccionado y se muestran sin transformación semántica, omisión de campos ni inferencia. Se puede dar formato visual a valores de texto, pero su contenido debe permanecer íntegro.
- **BR-003 — Aislamiento funcional:** consultar la estructura no equivale a procesar un caso y no debe cambiar el estado de sesión, los resultados del chat ni los artefactos generados.
- **BR-004 — Fixtures inmutables:** los archivos de `reto-01/fixtures/reto-01/casos/` son fuentes de solo lectura y no se modifican como resultado de la navegación.

## Requisitos no funcionales y restricciones

- **NFR-001 — Compatibilidad con la app:** la característica se presenta en la interfaz existente y respeta las restricciones tecnológicas ya aprobadas para el proyecto en NFR-001 de `specs/001-registro-proveedor/spec.md`; no requiere un framework nuevo.
- **NFR-002 — Fuente local y alcance de datos:** el explorador usa únicamente los archivos de fixture locales de los casos permitidos. No obtiene contenido de servicios externos ni presenta el maestro u otros datos fuera de los JSON del caso.
- **NFR-003 — Seguridad de presentación:** tratar los valores de los fixtures como datos, no como contenido ejecutable; mostrarlos sin interpretar HTML o scripts incluidos en texto.
- **NFR-004 — Usabilidad accesible:** la selección y navegación están disponibles mediante teclado, tienen nombres accesibles y comunican los estados de carga y error a tecnologías de asistencia.
- **NFR-005 — Resiliencia:** un error al leer una parte no debe impedir consultar otras partes válidas del caso ni los demás casos.

## Casos límite

- **EC-001:** se solicita o intenta abrir un identificador de caso no incluido en FR-002; no se presenta contenido de otro caso y se comunica que el caso no está disponible en el explorador.
- **EC-002:** falta un JSON, el archivo no es legible o contiene JSON malformado; mostrar un error para esa parte sin rellenar datos por inferencia.
- **EC-003:** el JSON se puede parsear, pero no tiene la estructura esperada; indicar que esa parte no se puede visualizar, sin presentarla como válida.
- **EC-004:** una solicitud contiene texto multilínea o listas; conservar el contenido completo y presentarlo de forma legible y segura.
- **EC-005:** la usuaria cambia repetidamente entre casos; los datos visibles corresponden siempre al caso seleccionado y no se mezclan entre casos.

## Criterios de aceptación

- **AC-001 — Casos disponibles** (FR-001, FR-002, FR-006, BR-001): desde la interfaz, se puede seleccionar y distinguir cada uno de `co-industrias-delta`, `hn-agroexport-sula` y `ec-corp-andina`. `pa-logistica-istmo` no aparece como caso explorable ni se procesa desde esta sección.
- **AC-002 — Datos de solicitud** (FR-003, BR-002): para cada caso soportado, la vista presenta todos los campos de su `solicitud.json` con los valores exactos de la fuente; el texto de `cuerpo` conserva su contenido y saltos de línea, y `adjuntos` muestra sus elementos.
- **AC-003 — Plantillas** (FR-004, BR-002): la vista presenta todos los campos de plantilla de cada caso en el orden de origen. En los dos casos Excel se ven sus etiquetas, hojas y celdas de etiqueta y valor; en el PDF se ven etiquetas y condición `obligatorio`, sin omitir campos opcionales.
- **AC-004 — Soportes exigidos** (FR-005, BR-002): la lista visible de cada caso contiene exactamente los elementos de su `soportes-exigidos.json`, en el mismo orden y con los mismos identificadores.
- **AC-005 — Navegación sin procesamiento** (FR-006, FR-007, BR-003): cambiar o consultar casos no crea una sesión de chat, no genera formulario ni paquete, no cambia el historial y no requiere enviar un mensaje.
- **AC-006 — Solo lectura de fixtures** (FR-007, BR-004): después de explorar los tres casos, los archivos de fixture permanecen sin cambios.
- **AC-007 — Fallos parciales y errores** (FR-008, NFR-005, EC-001 a EC-003): ante una parte ausente o inválida se comunica el error correspondiente, no se inventan sus datos y se pueden consultar las demás partes válidas y los otros casos.
- **AC-008 — Texto seguro y accesible** (NFR-003, NFR-004, EC-004, EC-005): el texto de los fixtures se presenta como texto, no se ejecuta; la usuaria puede cambiar de caso con teclado y la interfaz comunica el caso y los estados de error/carga con nombres o anuncios accesibles.

## Supuestos

- Los fixtures existentes describen los únicos casos que deben explorarse en esta característica y contienen datos ficticios.
- La estructura que se desea inspeccionar es la de los archivos JSON de cada caso: solicitud, plantilla y soportes exigidos. No incluye una visualización de los archivos adjuntos referenciados ni del maestro.
- La sección es de consulta y no sustituye ni automatiza el flujo de chat ya existente.

## Preguntas abiertas para clarificación

No quedan preguntas bloqueantes identificadas para esta versión.

### Decisiones registradas

| ID | Decisión de la usuaria y efecto en el alcance |
|---|---|
| **OQ-001** | Mostrar estructura y valores de los datos, no limitarse a nombres de archivos o campos. |
| **OQ-002** | Incluir solo los casos Excel/PDF soportados; excluir el caso portal. |
| **OQ-003** | Presentar la característica como una sección Explorador en la interfaz web, con selector de caso y vista navegable; no requerir una API independiente. |
