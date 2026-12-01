Para la interfaz usa mi librería Glass UI importando en `<head>`:
<script src="https://tonyjhonfernandez-cell.github.io/glass-ui/glass-ui.js" defer></script>

Componentes disponibles (Web Components con Shadow DOM, no requieren CSS adicional):
- `<glass-toggle checked label-on="ON" label-off="OFF"></glass-toggle>` -> evento `toggle` (`e.detail.checked`)
- `<glass-hold-btn label="Eliminar" done-label="Eliminado" mode="primary|success|danger" duration="1500"></glass-hold-btn>` -> evento `confirm` (`e.detail.mode`, `e.detail.label`)