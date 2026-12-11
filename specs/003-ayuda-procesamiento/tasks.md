# Tareas: ayuda e indicador de procesamiento

- [x] **T001:** implementar panel de ayuda accesible y lista de casos soportados
  (FR-002, AC-001).
- [x] **T002:** iniciar una sesión nueva y limpiar inmediatamente el estado visual
  previo al seleccionar un caso (FR-003, FR-004, FR-007, AC-002, AC-003).
- [x] **T003:** gestionar espera, animación y bloqueo de solicitudes concurrentes
  con restauración en errores (FR-001, FR-005, AC-004).
- [x] **T004:** preservar chat, confirmaciones, correcciones y descargas y añadir
  pruebas focalizadas de los criterios de aceptación (FR-006, AC-005).
- [x] **T005:** actualizar documentación, ejecutar compilación y pruebas y auditar
  la convergencia con la especificación y la constitución.

## Evidencia

- `npm run build` y `npm test`: compilación correcta y 26 pruebas aprobadas.
- `tests/web.test.ts`: selección de los tres casos, sesión nueva, limpieza
  inmediata, bloqueo, espera, errores y continuidad del chat y decisiones.
- Chrome sin interfaz gráfica, con red simulada: panel, foco de botones,
  animación, estado accesible y restauración de controles comprobados.
- Las pruebas existentes verifican aislamiento de descargas y conservación de
  fixtures; la nueva interfaz no solicita borrar sesiones ni archivos.
