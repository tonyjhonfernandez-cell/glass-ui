Para la interfaz usa mi librería Glass UI importando en `<head>`:
<script src="https://tonyjhonfernandez-cell.github.io/glass-ui/glass-ui.js" defer></script>

Componentes disponibles (Web Components con Shadow DOM, no requieren CSS adicional):
- `<glass-toggle checked label-on="ON" label-off="OFF"></glass-toggle>` -> evento `toggle` (`e.detail.checked`)
- `<glass-hold-btn label="Eliminar" done-label="Eliminado" mode="primary|success|danger" duration="1500"></glass-hold-btn>` -> evento `confirm` (`e.detail.mode`, `e.detail.label`)- `<glass-progress-btn label="DESCARGAR" loading-label="DESCARGANDO" done-label="DESCARGADO" icon="download|upload|sync" mode="primary|success|info" duration="2200" manual></glass-progress-btn>` -> eventos `start` y `complete` (`e.detail.mode`, `label`, `icon`); método `setProgress(0..100)` con `manual`

División Shop:
- `<glass-product-card title="" subtitle="" price="S/ 99" old-price="" badge="" rating="4.8" image="url" theme="light|warm|dark" cta="Añadir"></glass-product-card>` -> eventos `add-to-cart` (`e.detail.title`, `price`, `subtitle`) y `favorite` (`e.detail.title`, `active`)
- `<market-tactile-icon housing="light|dark" size="180" count="0" active></market-tactile-icon>` -> evento `market-click` (`e.detail.active`, `count`); prop `.count`, método `pulse()`; se enciende verde si `active` o `count>0`
