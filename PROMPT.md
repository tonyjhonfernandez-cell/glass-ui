Para la interfaz usa mi librería Glass UI importando en `<head>`:
<script src="https://tonyjhonfernandez-cell.github.io/glass-ui/glass-ui.js" defer></script>

Componentes disponibles (Web Components con Shadow DOM, no requieren CSS adicional):
- `<glass-toggle checked label-on="ON" label-off="OFF"></glass-toggle>` -> evento `toggle` (`e.detail.checked`)
- `<glass-hold-btn label="Eliminar" done-label="Eliminado" mode="primary|success|danger" duration="1500"></glass-hold-btn>` -> evento `confirm` (`e.detail.mode`, `e.detail.label`)- `<glass-progress-btn label="DESCARGAR" loading-label="DESCARGANDO" done-label="DESCARGADO" icon="download|upload|sync" mode="primary|success|info" duration="2200" manual></glass-progress-btn>` -> eventos `start` y `complete` (`e.detail.mode`, `label`, `icon`); método `setProgress(0..100)` con `manual`

División Shop:
- `<glass-product-card name="" subtitle="" price="S/ 99" old-price="" badge="" rating="4.8" image="url" theme="light|warm|dark" cta="Añadir"></glass-product-card>` -> eventos `add-to-cart` (`e.detail.title`, `price`, `subtitle`) y `favorite` (`e.detail.title`, `active`)
- `<market-tactile-icon housing="light|dark" size="180" count="0" active></market-tactile-icon>` -> evento `market-click` (`e.detail.active`, `count`); prop `.count`, método `pulse()`; se enciende verde si `active` o `count>0`
- `<market-pill-nav variant="dark-wave|vibrant|light" layout="desktop|mobile" accent="#e11d38" active="inicio" items="id:Label:icon:1|..."></market-pill-nav>` (icon: home|search|plus|bag|user; 4º campo 1 = punto de aviso; también JSON) -> eventos `nav-change` (`e.detail.id`, `label`, `index`) y `brand-click` (`e.detail.variant`, `active`)

División Artisan (crema/espresso/caramelo):
- `<artisan-search-bar placeholder="" value="">` -> `search-change` (`e.detail.query`)
- `<artisan-category-pills active="Todos" items="Todos:grid|Latte:glass|...">` (icon: grid|cup|glass|drop|leaf) -> `category-change` (`e.detail.category`)
- `<artisan-popout-card item-id="" src="" fit="circle|cutout" name="" rating="" meta="" price="9.5" editable selected>` -> `card-select`, `quick-add` (`e.detail.id`), `image-upload` (`id`, `file`, `url`)
- `<artisan-curved-hero src="" fit="circle|cutout" favorite editable alt="">` -> `back-click`, `favorite-toggle` (`active`), `image-upload` (`file`, `url`)
- `<artisan-variant-stepper sizes="Pequeño:160 ml:0|Mediano:240 ml:3.5" selected="" qty="1" about="" meta-label="Volumen">` -> `variant-change` (`size`, `meta`, `deltaPrice`), `qty-change` (`qty`)
- `<artisan-checkout-bar count="0" label="Comprar ahora">` -> `bag-click`, `buy-now`

División Icon Foundry (SVG animado):
- `<foundry-icon icon="carrier-bird" size="64" accent="#94A3B8" ink="#F3F4F6" duration="1.5" label="">` -> anima en hover/focus/tap; evento `icon-click` (`e.detail.icon`)
