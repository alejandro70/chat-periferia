# Plan técnico: ayuda e indicador de procesamiento

**Entrada:** [especificación aprobada](./spec.md) y constitución del proyecto.

## Decisiones

- **PD-001:** usar HTML, CSS y JavaScript nativos para un panel accesible con
  los tres identificadores aprobados. No agregar framework ni API de listado.
- **PD-002:** al seleccionar, limpiar historial y resultados, descartar el
  identificador de sesión y enviar un mensaje de procesamiento al chat existente.
  El servidor crea una sesión nueva cuando no recibe identificador.
- **PD-003:** mantener un estado central de solicitud activa que proteja todos
  los puntos de entrada, anuncie la espera y muestre una animación accesible;
  restaurar el estado incluso en errores y respetar reducción de movimiento.
- **PD-004:** conservar el flujo de decisiones y descargas, sin borrar sesiones
  o archivos previos. La escritura normal de resultados conserva sus reglas.

## Validación

Usar pruebas focalizadas del cliente con respuestas controladas, sin modelo
externo, para selección, aislamiento, limpieza, espera, bloqueo, error y flujos
existentes. Ejecutar compilación y suite existentes y verificar la interfaz
con teclado y navegador cuando esté disponible.
