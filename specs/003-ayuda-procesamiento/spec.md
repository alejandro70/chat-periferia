# Especificación: ayuda e indicador de procesamiento

**Identificador:** 003-ayuda-procesamiento  
**Estado:** APROBADA por el usuario  
**Clarificación:** RESUELTA

## Alcance

Agregar a la interfaz de chat un indicador animado de espera y un botón de ayuda
para seleccionar e iniciar un caso soportado. Esta función es independiente
del explorador de casos de solo lectura y no modifica su alcance.

## Requisitos funcionales

- **FR-001:** mostrar un indicador animado y un estado de espera accesible durante
  cada solicitud del chat, incluidas las confirmaciones y correcciones. Ocultarlo
  cuando la solicitud y la actualización de la interfaz terminen o fallen.
- **FR-002:** ofrecer un botón de ayuda que abra una lista accesible con los tres
  casos procesables: `co-industrias-delta`, `hn-agroexport-sula` y
  `ec-corp-andina`. No ofrecer el caso de portal.
- **FR-003:** seleccionar un caso inicia su procesamiento mediante el flujo
  existente y una sesión nueva, sin reutilizar el identificador ni el contexto
  conversacional o de decisiones del caso anterior.
- **FR-004:** al seleccionar el caso, limpiar inmediatamente el historial y los
  controles y enlaces de resultados anteriores, incluso si la nueva solicitud
  falla; comunicar el error y permitir continuar.
- **FR-005:** impedir seleccionar otro caso mientras una solicitud esté en curso.
  Mantener los controles coherentes durante el procesamiento y restaurarlos al
  finalizar o fallar.
- **FR-006:** conservar el flujo ordinario de chat, las confirmaciones,
  correcciones y descargas dentro de la sesión activa.
- **FR-007:** mantener los fixtures sin cambios y no eliminar archivos ni
  sesiones anteriores como efecto de limpiar la interfaz.

## Criterios de aceptación

- **AC-001:** la ayuda enumera exactamente los tres casos soportados, se puede
  utilizar con teclado y no ofrece el caso de portal.
- **AC-002:** elegir cada caso inicia su procesamiento en una sesión nueva y
  muestra únicamente el historial, decisiones y enlaces correspondientes a
  dicha sesión; el contenido previo desaparece antes de terminar la solicitud.
- **AC-003:** si falla el inicio, se informa el error, la salida anterior sigue
  limpia y la interfaz vuelve a permitir nuevas solicitudes.
- **AC-004:** durante una solicitud ordinaria o decisión se muestra el
  indicador animado accesible y no puede iniciarse otro caso; al terminar o
  fallar se oculta y los controles vuelven a estar disponibles.
- **AC-005:** las confirmaciones, correcciones y descargas siguen funcionando
  para la sesión activa; no se modifican los fixtures ni se eliminan resultados
  o sesiones anteriores por limpiar la pantalla.

## Decisiones de clarificación

| ID | Decisión |
|---|---|
| **OQ-001** | La ayuda presenta los tres casos Excel/PDF en un diálogo o panel y excluye el portal. |
| **OQ-002** | Impedir seleccionar otro caso mientras haya una solicitud activa. |
| **OQ-003** | Cada selección reinicia todo el contexto de la sesión, no solo el texto. |
| **OQ-004** | El indicador aparece durante cualquier solicitud del chat o decisión; se acepta una animación equivalente a GIF. |
| **OQ-005** | Limpiar la salida anterior inmediatamente, aunque falle el nuevo inicio. |
| **OQ-006** | La ayuda y el explorador de solo lectura permanecen separados. |

No quedan preguntas bloqueantes identificadas.
