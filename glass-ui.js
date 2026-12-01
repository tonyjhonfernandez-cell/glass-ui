/*!
 * glass-ui — Web Components de cristal ahumado (Vanilla JS + Shadow DOM, sin dependencias)
 * Componentes: <glass-toggle>, <glass-hold-btn>
 */
(() => {
  'use strict';

  /* ---------- Tokens compartidos ---------- */
  const TOKENS = `
    :host {
      --gu-accent: #ff6a00;
      --gu-accent-soft: rgba(255, 106, 0, .35);
      --gu-glass: linear-gradient(160deg, rgba(255,255,255,.10), rgba(255,255,255,.02) 45%, rgba(0,0,0,.25));
      --gu-glass-bg: rgba(18, 18, 22, .55);
      --gu-edge: rgba(255,255,255,.14);
      --gu-edge-hi: rgba(255,255,255,.38);
      --gu-text: #e9e6e2;
      --gu-muted: rgba(233,230,226,.42);
      --gu-font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      -webkit-tap-highlight-color: transparent;
      font-family: var(--gu-font);
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition-duration: 1ms !important; animation-duration: 1ms !important; }
    }
  `;

  /* Superficie de cristal: relleno ahumado + borde con reflejo superior */
  const GLASS = `
    background: var(--gu-glass), var(--gu-glass-bg);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    backdrop-filter: blur(14px) saturate(140%);
    border: 1px solid var(--gu-edge);
    box-shadow:
      inset 0 1px 0 var(--gu-edge-hi),
      inset 0 -1px 0 rgba(0,0,0,.5),
      inset 0 0 18px rgba(0,0,0,.45),
      0 10px 30px rgba(0,0,0,.55);
  `;

  const make = (css, html) => {
    const t = document.createElement('template');
    t.innerHTML = `<style>${TOKENS}${css}</style>${html}`;
    return t;
  };

  /* ======================================================
   * <glass-toggle checked label-on="ON" label-off="OFF">
   * Evento: toggle → e.detail.checked
   * ==================================================== */
  const toggleTpl = make(`
    :host { display: inline-block; font-size: clamp(14px, 3.6vw, 18px); }
    :host([disabled]) { opacity: .45; pointer-events: none; }
    button {
      all: unset; box-sizing: border-box; position: relative; cursor: pointer;
      width: 9.4em; height: 3.6em; border-radius: 999px; ${GLASS}
      transition: box-shadow .35s ease, border-color .35s ease;
    }
    button:focus-visible { outline: 2px solid var(--gu-accent); outline-offset: 4px; }
    /* reflejo especular */
    button::before {
      content: ""; position: absolute; inset: 1px 12% auto; height: 45%;
      border-radius: 999px; pointer-events: none;
      background: linear-gradient(to bottom, rgba(255,255,255,.16), transparent);
    }
    .label {
      position: absolute; top: 50%; transform: translateY(-50%);
      font-weight: 700; letter-spacing: .18em; font-size: .82em; text-transform: uppercase;
      color: var(--gu-muted); transition: color .35s, text-shadow .35s, opacity .35s;
      user-select: none;
    }
    .on  { left: 1.25em; opacity: 0; }
    .off { right: 1.15em; }
    .knob {
      position: absolute; top: .3em; left: .3em; width: 3em; height: 3em; border-radius: 50%;
      background:
        radial-gradient(circle, rgba(255,255,255,.22) 0 .06em, transparent .075em) 0 0 / .34em .34em,
        radial-gradient(circle at 35% 25%, #3a3a40, #141417 70%);
      border: 1px solid rgba(255,255,255,.18);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.3), inset 0 -2px 5px rgba(0,0,0,.6), 0 4px 10px rgba(0,0,0,.6);
      transition: left .42s cubic-bezier(.6,-0.2,.25,1.25), box-shadow .35s;
    }
    /* núcleo circular con textura diagonal estriada */
    .core {
      position: absolute; inset: 27%; border-radius: 50%;
      background:
        repeating-linear-gradient(45deg, rgba(255,255,255,.16) 0 1px, transparent 1px 3.5px),
        radial-gradient(circle at 40% 30%, #2a2a2f, #0d0d10);
      border: 1px solid rgba(255,255,255,.12);
      box-shadow: inset 0 1px 3px rgba(0,0,0,.8);
      transition: box-shadow .35s, border-color .35s;
    }
    :host([checked]) button {
      border-color: rgba(255,106,0,.55);
      box-shadow: inset 0 1px 0 var(--gu-edge-hi), inset 0 0 18px rgba(255,106,0,.18),
                  0 0 22px var(--gu-accent-soft), 0 10px 30px rgba(0,0,0,.55);
    }
    :host([checked]) .knob { left: calc(100% - 3.3em); }
    :host([checked]) .core {
      border-color: rgba(255,106,0,.8);
      box-shadow: inset 0 0 6px rgba(255,106,0,.6), 0 0 10px var(--gu-accent), 0 0 22px var(--gu-accent-soft);
    }
    :host([checked]) .on {
      opacity: 1; color: #ffd2b0;
      text-shadow: 0 0 4px var(--gu-accent), 0 0 12px var(--gu-accent), 0 0 24px var(--gu-accent-soft);
    }
    :host([checked]) .off { opacity: 0; }
  `, `
    <button part="track" role="switch" aria-checked="false">
      <span class="label on" part="label-on"></span>
      <span class="label off" part="label-off"></span>
      <span class="knob" part="knob"><span class="core"></span></span>
    </button>
  `);

  class GlassToggle extends HTMLElement {
    static get observedAttributes() { return ['checked', 'label-on', 'label-off', 'disabled']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).appendChild(toggleTpl.content.cloneNode(true));
      this._btn = this.shadowRoot.querySelector('button');
      this._on = this.shadowRoot.querySelector('.on');
      this._off = this.shadowRoot.querySelector('.off');
      this._btn.addEventListener('click', () => this.toggle());
    }

    connectedCallback() { this._render(); }
    attributeChangedCallback() { this._render(); }

    get checked() { return this.hasAttribute('checked'); }
    set checked(v) { this.toggleAttribute('checked', Boolean(v)); }

    toggle(force) {
      if (this.hasAttribute('disabled')) return;
      this.checked = force === undefined ? !this.checked : force;
      this.dispatchEvent(new CustomEvent('toggle', {
        detail: { checked: this.checked }, bubbles: true, composed: true,
      }));
    }

    _render() {
      const on = this.getAttribute('label-on') ?? 'ON';
      const off = this.getAttribute('label-off') ?? 'OFF';
      this._on.textContent = on;
      this._off.textContent = off;
      this._btn.setAttribute('aria-checked', String(this.checked));
      this._btn.setAttribute('aria-label', this.getAttribute('aria-label') || `${on} / ${off}`);
      this._btn.disabled = this.hasAttribute('disabled');
    }
  }

  /* ======================================================
   * <glass-hold-btn label="Confirmar" mode="primary|success|danger" duration="1500">
   * Evento: confirm
   * ==================================================== */
  const holdTpl = make(`
    :host {
      --c: var(--gu-accent); --c-soft: var(--gu-accent-soft);
      display: inline-block; font-size: clamp(14px, 3.6vw, 18px);
    }
    :host([mode="success"]) { --c: #2dff9b; --c-soft: rgba(45,255,155,.32); }
    :host([mode="danger"])  { --c: #ff3b4e; --c-soft: rgba(255,59,78,.34); }
    :host([disabled]) { opacity: .45; pointer-events: none; }
    button {
      all: unset; box-sizing: border-box; position: relative; cursor: pointer;
      display: grid; place-items: center; min-width: 12em; height: 3.6em; padding: 0 2em;
      border-radius: 999px; ${GLASS}
      touch-action: none; user-select: none; -webkit-user-select: none;
      transition: transform .15s ease, box-shadow .3s ease;
    }
    button::before {
      content: ""; position: absolute; inset: 1px 10% auto; height: 45%;
      border-radius: 999px; pointer-events: none;
      background: linear-gradient(to bottom, rgba(255,255,255,.15), transparent);
    }
    button:focus-visible { outline: 2px solid var(--c); outline-offset: 4px; }
    button.holding { transform: scale(.975); }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    rect { fill: none; }
    .rail { stroke: rgba(255,255,255,.06); stroke-width: 2; }
    .ring {
      stroke: var(--c); stroke-width: 2.5; stroke-linecap: round;
      stroke-dasharray: 100; stroke-dashoffset: 100; opacity: 0;
      filter: drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 8px var(--c-soft));
    }
    .label {
      position: relative; font-weight: 700; letter-spacing: .14em; font-size: .82em;
      text-transform: uppercase; color: var(--gu-text); transition: color .3s, text-shadow .3s;
    }
    button.holding .label, button.done .label {
      color: #fff; text-shadow: 0 0 6px var(--c), 0 0 16px var(--c-soft);
    }
    button.done {
      border-color: var(--c);
      box-shadow: inset 0 1px 0 var(--gu-edge-hi), inset 0 0 22px var(--c-soft),
                  0 0 28px var(--c-soft), 0 10px 30px rgba(0,0,0,.55);
    }
  `, `
    <button part="button" type="button">
      <svg aria-hidden="true"><rect class="rail"></rect><rect class="ring" pathLength="100"></rect></svg>
      <span class="label" part="label"></span>
    </button>
  `);

  class GlassHoldBtn extends HTMLElement {
    static get observedAttributes() { return ['label', 'disabled']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).appendChild(holdTpl.content.cloneNode(true));
      const $ = (s) => this.shadowRoot.querySelector(s);
      this._btn = $('button');
      this._svg = $('svg');
      this._rects = this.shadowRoot.querySelectorAll('rect');
      this._ring = $('.ring');
      this._label = $('.label');
      this._p = 0;          // progreso 0..1
      this._dir = 0;        // 1 llenando, -1 vaciando
      this._raf = 0;
      this._locked = false;

      const start = (e) => {
        if (e.button > 0) return;
        e.preventDefault();
        if (e.pointerId !== undefined) this._btn.setPointerCapture(e.pointerId);
        this._start();
      };
      const stop = () => this._stop();
      this._btn.addEventListener('pointerdown', start);
      this._btn.addEventListener('pointerup', stop);
      this._btn.addEventListener('pointercancel', stop);
      this._btn.addEventListener('lostpointercapture', stop);
      this._btn.addEventListener('contextmenu', (e) => e.preventDefault());
      this._btn.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); this._start(); }
      });
      this._btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') this._stop(); });
      this._btn.addEventListener('blur', stop);

      this._ro = new ResizeObserver(() => this._layout());
    }

    connectedCallback() { this._render(); this._ro.observe(this._btn); this._layout(); }
    disconnectedCallback() { this._ro.disconnect(); cancelAnimationFrame(this._raf); }
    attributeChangedCallback() { this._render(); }

    get duration() {
      const d = parseInt(this.getAttribute('duration'), 10);
      return Number.isFinite(d) && d > 0 ? d : 1500;
    }

    _render() {
      const label = this.getAttribute('label') || 'Mantener';
      this._label.textContent = label;
      this._btn.setAttribute('aria-label', `${label} (mantener presionado)`);
      this._btn.disabled = this.hasAttribute('disabled');
    }

    /* Ajusta el rect SVG a la cápsula real para que el trazo la recorra completa */
    _layout() {
      const { width: w, height: h } = this._btn.getBoundingClientRect();
      if (!w || !h) return;
      const s = 1.5;
      this._svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      this._rects.forEach((r) => {
        r.setAttribute('x', s); r.setAttribute('y', s);
        r.setAttribute('width', Math.max(0, w - s * 2));
        r.setAttribute('height', Math.max(0, h - s * 2));
        r.setAttribute('rx', (h - s * 2) / 2);
      });
    }

    _start() {
      if (this._locked || this.hasAttribute('disabled')) return;
      this._dir = 1;
      this._btn.classList.add('holding');
      this._loop();
    }

    _stop() {
      if (this._locked || this._dir !== 1) return;
      this._dir = -1;
      this._btn.classList.remove('holding');
      this._loop();
    }

    _loop() {
      cancelAnimationFrame(this._raf);
      let last = performance.now();
      const tick = (now) => {
        const dt = now - last; last = now;
        // vacía 3x más rápido de lo que llena
        this._p += this._dir * dt / this.duration * (this._dir < 0 ? 3 : 1);
        this._p = Math.min(1, Math.max(0, this._p));
        this._ring.style.strokeDashoffset = String(100 - this._p * 100);
        this._ring.style.opacity = this._p > 0 ? '1' : '0';
        if (this._p >= 1) return this._complete();
        if (this._p <= 0 && this._dir < 0) { this._dir = 0; return; }
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }

    _complete() {
      this._locked = true;
      this._dir = 0;
      this._btn.classList.remove('holding');
      this._btn.classList.add('done');
      if (navigator.vibrate) navigator.vibrate(18);
      this.dispatchEvent(new CustomEvent('confirm', {
        detail: { label: this.getAttribute('label'), mode: this.getAttribute('mode') || 'primary' },
        bubbles: true, composed: true,
      }));
      setTimeout(() => {
        this._btn.classList.remove('done');
        this._locked = false;
        this._dir = -1;
        this._loop();
      }, 900);
    }
  }

  if (!customElements.get('glass-toggle')) customElements.define('glass-toggle', GlassToggle);
  if (!customElements.get('glass-hold-btn')) customElements.define('glass-hold-btn', GlassHoldBtn);
})();
