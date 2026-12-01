/**
 * Glass UI — Librería modular de Web Components (Vanilla JS + Shadow DOM)
 * Componentes incluidos:
 *  - <glass-toggle>
 *  - <glass-hold-btn>
 */
(() => {
  // Audio táctil sutil (Web Audio API, sin archivos externos)
  let audioCtx = null;
  function playTick(freq = 520, duration = 0.035, gainVal = 0.04) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  /* =========================================================================
   * 1. <glass-toggle> — Interruptor ON/OFF Premium Glass
   * Atributos: checked, label-on="ON", label-off="OFF", disabled
   * Evento: "toggle" -> e.detail = { checked: boolean }
   * ========================================================================= */
  class GlassToggle extends HTMLElement {
    static get observedAttributes() {
      return ['checked', 'label-on', 'label-off', 'disabled'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._rendered = false;
    }

    get checked() {
      return this.hasAttribute('checked');
    }

    set checked(val) {
      if (val) this.setAttribute('checked', '');
      else this.removeAttribute('checked');
    }

    connectedCallback() {
      if (!this._rendered) {
        this._render();
        this._rendered = true;
      }
      this._sync();
    }

    attributeChangedCallback() {
      if (this._rendered) this._sync();
    }

    _render() {
      const dots = Array.from({ length: 15 }, () => `<span class="dot"></span>`).join('');
      this.shadowRoot.innerHTML = `
        <style>
          :host {
            display: inline-block;
            vertical-align: middle;
            user-select: none;
            -webkit-tap-highlight-color: transparent;
            --glass-accent: #ff6a00;
            --glass-accent-rgb: 255, 106, 0;
          }

          .track {
            position: relative;
            width: 196px;
            height: 76px;
            border-radius: 999px;
            border: 1px solid rgba(255, 255, 255, 0.08);
            background: linear-gradient(180deg, #0b0b0e 0%, #141419 100%);
            box-shadow:
              inset 0 6px 14px rgba(0, 0, 0, 0.85),
              inset 0 -2px 6px rgba(255, 255, 255, 0.04),
              0 10px 26px rgba(0, 0, 0, 0.55);
            cursor: pointer;
            padding: 0;
            outline: none;
            overflow: hidden;
            transition: border-color 0.35s ease, box-shadow 0.35s ease;
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
          }

          .track:focus-visible {
            box-shadow:
              inset 0 6px 14px rgba(0, 0, 0, 0.85),
              0 0 0 2px rgba(var(--glass-accent-rgb), 0.7);
          }

          .track[aria-disabled="true"] {
            opacity: 0.45;
            cursor: not-allowed;
          }

          /* Resplandor ambiental interno */
          .ambient {
            position: absolute;
            inset: 0;
            background:
              radial-gradient(circle at 65% 50%, rgba(var(--glass-accent-rgb), 0.42) 0%, rgba(var(--glass-accent-rgb), 0.14) 45%, transparent 75%);
            opacity: 0;
            transition: opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1);
            pointer-events: none;
          }

          .track[aria-checked="true"] {
            border-color: rgba(var(--glass-accent-rgb), 0.28);
            box-shadow:
              inset 0 6px 16px rgba(0, 0, 0, 0.75),
              0 0 24px rgba(var(--glass-accent-rgb), 0.14),
              0 12px 28px rgba(0, 0, 0, 0.6);
          }

          .track[aria-checked="true"] .ambient {
            opacity: 1;
          }

          /* Etiquetas ON / OFF */
          .label {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            font-size: 16px;
            font-weight: 700;
            letter-spacing: 0.08em;
            pointer-events: none;
            transition: opacity 0.3s ease, color 0.3s ease, text-shadow 0.35s ease;
          }

          .label-on {
            left: 26px;
            color: #ffffff;
            opacity: 0;
            text-shadow:
              0 0 8px rgba(255, 255, 255, 0.85),
              0 0 18px rgba(var(--glass-accent-rgb), 0.95),
              0 0 32px rgba(var(--glass-accent-rgb), 0.65);
          }

          .label-off {
            right: 24px;
            color: rgba(255, 255, 255, 0.35);
            opacity: 1;
          }

          .track[aria-checked="true"] .label-on { opacity: 1; }
          .track[aria-checked="true"] .label-off { opacity: 0; }

          /* Perilla de cristal translúcido */
          .thumb {
            position: absolute;
            top: 6px;
            left: 6px;
            width: 102px;
            height: 62px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 9px 0 13px;
            box-sizing: border-box;
            background: linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(255, 255, 255, 0.16);
            box-shadow:
              inset 0 1px 1px rgba(255, 255, 255, 0.25),
              inset 0 -3px 8px rgba(0, 0, 0, 0.45),
              0 4px 14px rgba(0, 0, 0, 0.6);
            transform: translateX(0);
            transition:
              transform 0.38s cubic-bezier(0.34, 1.35, 0.64, 1),
              background 0.35s ease,
              border-color 0.35s ease,
              box-shadow 0.35s ease;
          }

          .track[aria-checked="true"] .thumb {
            transform: translateX(80px);
            background: linear-gradient(
              145deg,
              rgba(var(--glass-accent-rgb), 0.52) 0%,
              rgba(170, 58, 8, 0.42) 60%,
              rgba(90, 26, 4, 0.55) 100%
            );
            border-color: rgba(255, 168, 96, 0.48);
            box-shadow:
              inset 0 1px 2px rgba(255, 220, 185, 0.45),
              inset 0 -4px 10px rgba(60, 14, 0, 0.65),
              0 0 22px rgba(var(--glass-accent-rgb), 0.42),
              0 6px 16px rgba(0, 0, 0, 0.65);
          }

          /* Matriz de puntos táctiles */
          .dots {
            display: grid;
            grid-template-columns: repeat(5, 4px);
            grid-template-rows: repeat(3, 4px);
            gap: 4px;
          }

          .dot {
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.18);
            box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.6);
            transition: background 0.3s ease, box-shadow 0.3s ease;
          }

          .track[aria-checked="true"] .dot {
            background: rgba(255, 196, 140, 0.58);
            box-shadow:
              inset 0 1px 1px rgba(100, 28, 0, 0.6),
              0 0 4px rgba(var(--glass-accent-rgb), 0.55);
          }

          /* Núcleo circular con textura estriada */
          .core {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background:
              repeating-linear-gradient(
                45deg,
                rgba(0, 0, 0, 0.38) 0px,
                rgba(0, 0, 0, 0.38) 2px,
                rgba(255, 255, 255, 0.04) 2px,
                rgba(255, 255, 255, 0.04) 4px
              ),
              radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.12), rgba(0, 0, 0, 0.72));
            border: 1px solid rgba(0, 0, 0, 0.55);
            box-shadow:
              inset 0 3px 8px rgba(0, 0, 0, 0.85),
              0 1px 1px rgba(255, 255, 255, 0.16);
            transition: background 0.35s ease, box-shadow 0.35s ease;
          }

          .track[aria-checked="true"] .core {
            background:
              repeating-linear-gradient(
                45deg,
                rgba(36, 10, 0, 0.62) 0px,
                rgba(36, 10, 0, 0.62) 2px,
                rgba(255, 130, 45, 0.12) 2px,
                rgba(255, 130, 45, 0.12) 4px
              ),
              radial-gradient(circle at 35% 30%, rgba(160, 62, 12, 0.55), rgba(32, 10, 2, 0.88));
            box-shadow:
              inset 0 4px 10px rgba(0, 0, 0, 0.85),
              0 1px 2px rgba(255, 190, 130, 0.28);
          }
        </style>

        <button class="track" role="switch" type="button" aria-checked="false">
          <span class="ambient"></span>
          <span class="label label-on"></span>
          <span class="label label-off"></span>
          <span class="thumb">
            <span class="dots">${dots}</span>
            <span class="core"></span>
          </span>
        </button>
      `;

      this._btn = this.shadowRoot.querySelector('.track');
      this._labelOn = this.shadowRoot.querySelector('.label-on');
      this._labelOff = this.shadowRoot.querySelector('.label-off');

      this._btn.addEventListener('click', () => {
        if (this.hasAttribute('disabled')) return;
        this.checked = !this.checked;
        playTick(this.checked ? 640 : 420);
        this.dispatchEvent(new CustomEvent('toggle', {
          detail: { checked: this.checked },
          bubbles: true,
          composed: true
        }));
      });
    }

    _sync() {
      const isChecked = this.checked;
      const isDisabled = this.hasAttribute('disabled');
      this._btn.setAttribute('aria-checked', String(isChecked));
      this._btn.setAttribute('aria-disabled', String(isDisabled));
      this._btn.disabled = isDisabled;
      this._labelOn.textContent = this.getAttribute('label-on') || 'ON';
      this._labelOff.textContent = this.getAttribute('label-off') || 'OFF';
    }
  }

  /* =========================================================================
   * 2. <glass-hold-btn> — Botón Mantener Presionado (Hold to Confirm)
   * Atributos: label="MANTENER", done-label="LISTO", mode="primary|success|danger",
   *            duration="1500", disabled
   * Evento: "confirm" -> e.detail = { mode, label }
   * ========================================================================= */
  class GlassHoldBtn extends HTMLElement {
    static get observedAttributes() {
      return ['label', 'done-label', 'mode', 'duration', 'disabled'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._rendered = false;
      this._raf = null;
      this._holding = false;
      this._completed = false;
      this._progress = 0;
      this._startTime = 0;
    }

    connectedCallback() {
      if (!this._rendered) {
        this._render();
        this._rendered = true;
      }
      this._sync();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
    }

    attributeChangedCallback() {
      if (this._rendered) this._sync();
    }

    _getPalette(mode) {
      if (mode === 'danger') return { hex: '#ff3b30', rgb: '255, 59, 48' };
      if (mode === 'success') return { hex: '#10b981', rgb: '16, 185, 129' };
      return { hex: '#ff6a00', rgb: '255, 106, 0' };
    }

    _render() {
      const dots = Array.from({ length: 15 }, (_, i) => `<span class="dot" data-i="${i}"></span>`).join('');
      this.shadowRoot.innerHTML = `
        <style>
          :host {
            display: inline-block;
            vertical-align: middle;
            user-select: none;
            -webkit-tap-highlight-color: transparent;
            --accent: #ff6a00;
            --accent-rgb: 255, 106, 0;
          }

          .wrap {
            position: relative;
            width: 248px;
            height: 76px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }

          .btn {
            position: relative;
            width: 100%;
            height: 100%;
            border-radius: 999px;
            border: 1px solid rgba(255, 255, 255, 0.08);
            background: linear-gradient(180deg, #0b0b0e 0%, #141419 100%);
            box-shadow:
              inset 0 6px 14px rgba(0, 0, 0, 0.85),
              0 10px 26px rgba(0, 0, 0, 0.55);
            cursor: pointer;
            padding: 6px;
            box-sizing: border-box;
            outline: none;
            display: flex;
            align-items: center;
            justify-content: space-between;
            overflow: hidden;
            transition: transform 0.16s ease, box-shadow 0.3s ease;
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
          }

          .btn:active:not(:disabled) {
            transform: scale(0.985);
          }

          .btn:disabled {
            opacity: 0.45;
            cursor: not-allowed;
          }

          .btn:focus-visible {
            box-shadow: 0 0 0 2px rgba(var(--accent-rgb), 0.75);
          }

          /* Glow dinámico interior */
          .glow {
            position: absolute;
            inset: 0;
            background: radial-gradient(circle at 25% 50%, rgba(var(--accent-rgb), 0.45) 0%, transparent 72%);
            opacity: 0.12;
            pointer-events: none;
            transition: opacity 0.2s ease;
          }

          /* Borde SVG luminoso */
          .ring {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            overflow: visible;
          }

          .ring-path {
            fill: none;
            stroke: var(--accent);
            stroke-width: 2.5;
            stroke-linecap: round;
            filter: drop-shadow(0 0 6px var(--accent));
          }

          /* Texto izquierdo */
          .text-box {
            position: relative;
            z-index: 2;
            padding-left: 20px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            pointer-events: none;
          }

          .label {
            color: #ffffff;
            font-size: 14px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            text-shadow: 0 0 12px rgba(var(--accent-rgb), 0.45);
            transition: text-shadow 0.2s ease;
          }

          .hint {
            font-size: 10px;
            letter-spacing: 0.06em;
            color: rgba(255, 255, 255, 0.42);
            margin-top: 2px;
          }

          /* Cápsula táctil derecha */
          .capsule {
            position: relative;
            z-index: 2;
            width: 98px;
            height: 62px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 8px 0 12px;
            box-sizing: border-box;
            background: linear-gradient(
              145deg,
              rgba(var(--accent-rgb), 0.22) 0%,
              rgba(255, 255, 255, 0.04) 100%
            );
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(var(--accent-rgb), 0.3);
            box-shadow:
              inset 0 1px 1px rgba(255, 255, 255, 0.25),
              inset 0 -3px 8px rgba(0, 0, 0, 0.55);
            transition: background 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          }

          .btn.holding .capsule,
          .btn.done .capsule {
            background: linear-gradient(
              145deg,
              rgba(var(--accent-rgb), 0.52) 0%,
              rgba(var(--accent-rgb), 0.22) 100%
            );
            border-color: rgba(var(--accent-rgb), 0.65);
            box-shadow:
              inset 0 1px 2px rgba(255, 255, 255, 0.4),
              0 0 20px rgba(var(--accent-rgb), 0.45);
          }

          .dots {
            display: grid;
            grid-template-columns: repeat(5, 4px);
            grid-template-rows: repeat(3, 4px);
            gap: 4px;
          }

          .dot {
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.16);
            transition: background 0.12s ease, box-shadow 0.12s ease;
          }

          .dot.lit {
            background: #ffffff;
            box-shadow: 0 0 6px var(--accent), 0 0 10px var(--accent);
          }

          .core {
            width: 42px;
            height: 42px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background:
              repeating-linear-gradient(
                45deg,
                rgba(0, 0, 0, 0.52) 0px,
                rgba(0, 0, 0, 0.52) 2px,
                rgba(255, 255, 255, 0.06) 2px,
                rgba(255, 255, 255, 0.06) 4px
              ),
              radial-gradient(circle at 35% 30%, rgba(var(--accent-rgb), 0.35), rgba(10, 10, 12, 0.92));
            border: 1px solid rgba(0, 0, 0, 0.6);
            box-shadow:
              inset 0 3px 8px rgba(0, 0, 0, 0.85),
              0 1px 1px rgba(255, 255, 255, 0.2);
          }

          .check {
            width: 18px;
            height: 18px;
            stroke: #ffffff;
            stroke-width: 2.8;
            fill: none;
            stroke-linecap: round;
            stroke-linejoin: round;
            opacity: 0;
            transform: scale(0.5);
            transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
            filter: drop-shadow(0 0 6px var(--accent));
          }

          .btn.done .check {
            opacity: 1;
            transform: scale(1);
          }
        </style>

        <div class="wrap">
          <button class="btn" type="button">
            <span class="glow"></span>
            <span class="text-box">
              <span class="label"></span>
              <span class="hint">MANTENER</span>
            </span>
            <span class="capsule">
              <span class="dots">${dots}</span>
              <span class="core">
                <svg class="check" viewBox="0 0 24 24">
                  <polyline points="5 13 10 18 19 7"></polyline>
                </svg>
              </span>
            </span>
          </button>
          <svg class="ring" viewBox="0 0 248 76" preserveAspectRatio="none">
            <rect class="ring-path" x="1.5" y="1.5" width="245" height="73" rx="36.5" ry="36.5"></rect>
          </svg>
        </div>
      `;

      this._btn = this.shadowRoot.querySelector('.btn');
      this._glow = this.shadowRoot.querySelector('.glow');
      this._labelEl = this.shadowRoot.querySelector('.label');
      this._hintEl = this.shadowRoot.querySelector('.hint');
      this._dots = Array.from(this.shadowRoot.querySelectorAll('.dot'));
      this._ring = this.shadowRoot.querySelector('.ring-path');
      this._perimeter = this._ring.getTotalLength();
      this._ring.style.strokeDasharray = `${this._perimeter}`;
      this._ring.style.strokeDashoffset = `${this._perimeter}`;

      const startHold = (e) => {
        if (this.hasAttribute('disabled') || this._completed) return;
        if (e.type === 'pointerdown' && e.button !== 0) return;
        e.preventDefault();
        this._holding = true;
        this._btn.classList.add('holding');
        const duration = Math.max(300, Number(this.getAttribute('duration')) || 1500);
        this._startTime = performance.now() - this._progress * duration;
        playTick(360, 0.03, 0.03);
        cancelAnimationFrame(this._raf);
        this._tick();
      };

      const stopHold = () => {
        if (!this._holding) return;
        this._holding = false;
        this._btn.classList.remove('holding');
        if (!this._completed) {
          cancelAnimationFrame(this._raf);
          this._rewind();
        }
      };

      this._btn.addEventListener('pointerdown', startHold);
      window.addEventListener('pointerup', stopHold);
      window.addEventListener('pointercancel', stopHold);
      this._btn.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold(e);
      });
      this._btn.addEventListener('keyup', (e) => {
        if (e.key === ' ' || e.key === 'Enter') stopHold();
      });
    }

    _tick() {
      const duration = Math.max(300, Number(this.getAttribute('duration')) || 1500);
      const elapsed = performance.now() - this._startTime;
      this._progress = Math.min(1, elapsed / duration);
      this._applyProgress(this._progress);

      if (this._progress >= 1) {
        this._finish();
        return;
      }
      if (this._holding) {
        this._raf = requestAnimationFrame(() => this._tick());
      }
    }

    _rewind() {
      this._progress = Math.max(0, this._progress - 0.06);
      this._applyProgress(this._progress);
      if (this._progress > 0 && !this._holding) {
        this._raf = requestAnimationFrame(() => this._rewind());
      }
    }

    _applyProgress(p) {
      this._ring.style.strokeDashoffset = `${this._perimeter * (1 - p)}`;
      this._glow.style.opacity = `${0.12 + p * 0.78}`;
      const litCount = Math.round(p * this._dots.length);
      this._dots.forEach((d, idx) => d.classList.toggle('lit', idx < litCount));
      if (p > 0 && p < 1) {
        this._hintEl.textContent = `${Math.round(p * 100)}%`;
      } else if (p === 0) {
        this._hintEl.textContent = 'MANTENER';
      }
    }

    _finish() {
      this._holding = false;
      this._completed = true;
      this._btn.classList.remove('holding');
      this._btn.classList.add('done');
      this._labelEl.textContent = this.getAttribute('done-label') || 'CONFIRMADO';
      this._hintEl.textContent = 'COMPLETADO';
      playTick(820, 0.08, 0.06);

      this.dispatchEvent(new CustomEvent('confirm', {
        detail: {
          mode: this.getAttribute('mode') || 'primary',
          label: this.getAttribute('label') || 'MANTENER'
        },
        bubbles: true,
        composed: true
      }));

      // Reset automático suave tras 1.4s para permitir reutilización
      setTimeout(() => {
        this._completed = false;
        this._progress = 0;
        this._btn.classList.remove('done');
        this._applyProgress(0);
        this._sync();
      }, 1400);
    }

    _sync() {
      const mode = this.getAttribute('mode') || 'primary';
      const { hex, rgb } = this._getPalette(mode);
      this.style.setProperty('--accent', hex);
      this.style.setProperty('--accent-rgb', rgb);
      this._btn.disabled = this.hasAttribute('disabled');
      if (!this._completed) {
        this._labelEl.textContent = this.getAttribute('label') || 'ACTIVAR';
      }
    }
  }

  if (!customElements.get('glass-toggle')) customElements.define('glass-toggle', GlassToggle);
  if (!customElements.get('glass-hold-btn')) customElements.define('glass-hold-btn', GlassHoldBtn);
})();
/* ===== <glass-progress-btn> ===== */
(() => {
      // Motor de audio táctil ligero (Web Audio API, sin archivos externos)
      let sharedAudioCtx = null;

      function getAudioContext() {
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return null;
          if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
          if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
          return sharedAudioCtx;
        } catch (_) {
          return null;
        }
      }

      function playStartSound() {
        const ctx = getAudioContext();
        if (!ctx) return;
        try {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(520, now + 0.065);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.045, now + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
        } catch (_) {}
      }

      function playCompleteSound() {
        const ctx = getAudioContext();
        if (!ctx) return;
        try {
          const now = ctx.currentTime;
          const notes = [523.25, 659.25, 783.99]; // Acorde limpio C5-E5-G5
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const t = now + idx * 0.055;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.linearRampToValueAtTime(0.05, t + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.36);
          });
        } catch (_) {}
      }

      /* =======================================================================
       * <glass-progress-btn> — Botón de Descarga / Carga animado (Shadow DOM)
       * Atributos:
       *   label="DESCARGAR", loading-label="CARGANDO", done-label="COMPLETADO",
       *   icon="download|upload|sync", mode="primary|success|info",
       *   duration="2200", manual, disabled
       * Métodos públicos:
       *   setProgress(0..100)
       * Eventos:
       *   "start"    -> e.detail = { mode, label, icon }
       *   "complete" -> e.detail = { mode, label, icon }
       * ======================================================================= */
      class GlassProgressBtn extends HTMLElement {
        static get observedAttributes() {
          return ['label', 'loading-label', 'done-label', 'icon', 'mode', 'duration', 'manual', 'disabled'];
        }

        constructor() {
          super();
          this.attachShadow({ mode: 'open' });
          this._rendered = false;
          this._state = 'idle'; // 'idle' | 'loading' | 'done'
          this._progress = 0;   // 0..100
          this._raf = null;
          this._resetTimer = null;
          this._compressTimer = null;
          this._startTime = 0;
        }

        connectedCallback() {
          if (!this._rendered) {
            this._render();
            this._rendered = true;
          }
          this._syncAttributes();
        }

        disconnectedCallback() {
          cancelAnimationFrame(this._raf);
          clearTimeout(this._resetTimer);
          clearTimeout(this._compressTimer);
        }

        attributeChangedCallback() {
          if (this._rendered) this._syncAttributes();
        }

        /**
         * Permite controlar el progreso externamente (0 a 100),
         * ideal cuando se usa el atributo `manual` con descargas o subidas reales.
         */
        setProgress(value) {
          const num = Math.max(0, Math.min(100, Number(value) || 0));
          clearTimeout(this._resetTimer);
          cancelAnimationFrame(this._raf);

          if (num <= 0 && this._state !== 'loading') {
            this._resetToIdle();
            return;
          }

          if (this._state === 'idle') {
            this._enterLoadingState(false);
          }

          this._progress = num;
          this._applyProgressUI(num);

          if (num >= 100 && this._state !== 'done') {
            this._complete();
          }
        }

        _getPalette(mode) {
          if (mode === 'success') {
            return { hex: '#10b981', light: '#6ee7b7', deep: '#064e3b', rgb: '16, 185, 129', lightRgb: '110, 231, 183' };
          }
          if (mode === 'info') {
            return { hex: '#00d2ff', light: '#7dd3fc', deep: '#083344', rgb: '0, 210, 255', lightRgb: '125, 211, 252' };
          }
          return { hex: '#ff6a00', light: '#ffaa5c', deep: '#6b2100', rgb: '255, 106, 0', lightRgb: '255, 170, 92' };
        }

        _getIconMarkup(iconName) {
          if (iconName === 'upload') {
            return `
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline class="arrow-part" points="17 8 12 3 7 8"></polyline>
              <line class="arrow-part" x1="12" y1="3" x2="12" y2="15"></line>
            `;
          }
          if (iconName === 'sync') {
            return `
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
              <path d="M16 16h5v5"></path>
            `;
          }
          // Default: download
          return `
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline class="arrow-part" points="7 10 12 15 17 10"></polyline>
            <line class="arrow-part" x1="12" y1="15" x2="12" y2="3"></line>
          `;
        }

        _render() {
          const dots = Array.from({ length: 15 }, () => `<span class="dot"></span>`).join('');

          this.shadowRoot.innerHTML = `
            <style>
              :host {
                display: inline-block;
                vertical-align: middle;
                user-select: none;
                -webkit-user-select: none;
                -webkit-tap-highlight-color: transparent;
                --accent: #ff6a00;
                --accent-light: #ffaa5c;
                --accent-deep: #6b2100;
                --accent-rgb: 255, 106, 0;
                --accent-light-rgb: 255, 170, 92;
                --p: 0;
              }

              .btn {
                position: relative;
                width: 292px;
                max-width: 90vw;
                height: 78px;
                border-radius: 999px;
                border: 1px solid rgba(255, 255, 255, 0.08);
                background: linear-gradient(180deg, #0b0b0e 0%, #141419 100%);
                box-shadow:
                  inset 0 6px 14px rgba(0, 0, 0, 0.88),
                  inset 0 -2px 6px rgba(255, 255, 255, 0.04),
                  0 14px 32px rgba(0, 0, 0, 0.65),
                  0 0 calc(16px + var(--p) * 20px) rgba(var(--accent-rgb), calc(0.06 + var(--p) * 0.24));
                padding: 7px 7px 7px 24px;
                box-sizing: border-box;
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                outline: none;
                overflow: hidden;
                font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
                transition:
                  transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.3s ease,
                  box-shadow 0.3s ease;
              }

              .btn:hover:not(:disabled) {
                border-color: rgba(var(--accent-rgb), 0.26);
              }

              .btn:focus-visible {
                box-shadow:
                  inset 0 6px 14px rgba(0, 0, 0, 0.88),
                  0 0 0 2px rgba(var(--accent-rgb), 0.75),
                  0 14px 32px rgba(0, 0, 0, 0.65);
              }

              .btn:disabled {
                opacity: 0.45;
                cursor: not-allowed;
              }

              /* Micro-compresión táctil al iniciar */
              .btn.compressing {
                transform: scale(0.955, 0.945);
              }

              /* Pulso de confirmación al completar */
              .btn.done {
                border-color: rgba(var(--accent-light-rgb), 0.55);
                animation: doneBounce 0.5s cubic-bezier(0.22, 1, 0.36, 1);
              }

              @keyframes doneBounce {
                0% { transform: scale(0.97); }
                45% { transform: scale(1.025); }
                100% { transform: scale(1); }
              }

              /* Reflejo especular fino en el cristal superior */
              .specular {
                position: absolute;
                top: 1px;
                left: 24px;
                right: 24px;
                height: 1px;
                background: linear-gradient(
                  90deg,
                  transparent 0%,
                  rgba(255, 255, 255, 0.16) 30%,
                  rgba(var(--accent-light-rgb), calc(0.25 + var(--p) * 0.5)) 70%,
                  transparent 100%
                );
                pointer-events: none;
                z-index: 4;
              }

              /* ==============================================================
                 BARRA DE PROGRESO LUMINOSA LÍQUIDA
                 ============================================================== */
              .liquid-track {
                position: absolute;
                inset: 0;
                border-radius: 999px;
                overflow: hidden;
                pointer-events: none;
                z-index: 1;
              }

              .liquid-fill {
                position: absolute;
                top: 0;
                bottom: 0;
                left: 0;
                width: 0%;
                background: linear-gradient(
                  90deg,
                  rgba(var(--accent-rgb), 0.12) 0%,
                  rgba(var(--accent-rgb), 0.32) 68%,
                  rgba(var(--accent-light-rgb), 0.52) 100%
                );
                box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.22);
                opacity: 0;
                transition: opacity 0.25s ease;
                will-change: width;
              }

              .btn.loading .liquid-fill,
              .btn.done .liquid-fill {
                opacity: 1;
              }

              /* Onda / flujo luminoso interno moviéndose continuamente */
              .liquid-wave {
                position: absolute;
                inset: 0;
                background:
                  linear-gradient(
                    110deg,
                    transparent 0%,
                    rgba(255, 255, 255, 0.08) 22%,
                    rgba(var(--accent-light-rgb), 0.28) 45%,
                    transparent 70%
                  );
                background-size: 220% 100%;
                animation: liquidFlow 1.6s linear infinite;
              }

              @keyframes liquidFlow {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
              }

              /* Destello brillante en el borde frontal de la barra líquida */
              .liquid-edge {
                position: absolute;
                top: 4px;
                bottom: 4px;
                right: -1px;
                width: 3px;
                border-radius: 999px;
                background: #ffffff;
                box-shadow:
                  0 0 8px #ffffff,
                  0 0 16px var(--accent),
                  0 0 28px var(--accent);
                opacity: 0;
                transition: opacity 0.2s ease;
              }

              .btn.loading .liquid-edge {
                opacity: 1;
              }

              /* Destello flash de confirmación */
              .flash {
                position: absolute;
                inset: 0;
                border-radius: 999px;
                background: radial-gradient(
                  circle at 55% 50%,
                  rgba(255, 255, 255, 0.5) 0%,
                  rgba(var(--accent-light-rgb), 0.35) 45%,
                  transparent 78%
                );
                opacity: 0;
                pointer-events: none;
                z-index: 3;
              }

              .btn.done .flash {
                animation: confirmFlash 0.65s ease-out forwards;
              }

              @keyframes confirmFlash {
                0% { opacity: 0.92; transform: scale(0.94); }
                100% { opacity: 0; transform: scale(1.12); }
              }

              /* ==============================================================
                 ZONA IZQUIERDA: TEXTO + PORCENTAJE DINÁMICO
                 ============================================================== */
              .label-zone {
                position: relative;
                z-index: 2;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: center;
                min-width: 132px;
                text-align: left;
                pointer-events: none;
              }

              .main-label {
                font-size: 13.5px;
                font-weight: 800;
                letter-spacing: 0.085em;
                text-transform: uppercase;
                color: #ffffff;
                line-height: 1.15;
                text-shadow:
                  0 0 calc(10px + var(--p) * 12px) rgba(var(--accent-rgb), calc(0.45 + var(--p) * 0.5)),
                  0 0 22px rgba(var(--accent-rgb), calc(0.2 + var(--p) * 0.35));
                transition: text-shadow 0.25s ease;
              }

              .sub-label {
                margin-top: 4px;
                font-size: 10px;
                font-weight: 600;
                letter-spacing: 0.11em;
                text-transform: uppercase;
                color: rgba(255, 255, 255, calc(0.42 + var(--p) * 0.45));
                font-variant-numeric: tabular-nums;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                transition: color 0.25s ease;
              }

              .btn.loading .sub-label {
                color: #ffffff;
                text-shadow: 0 0 10px rgba(var(--accent-rgb), 0.9);
              }

              .status-dot {
                width: 5px;
                height: 5px;
                border-radius: 50%;
                background: var(--accent-light);
                box-shadow: 0 0 8px var(--accent);
                opacity: calc(0.4 + var(--p) * 0.6);
              }

              /* ==============================================================
                 ZONA DERECHA: CÁPSULA TÁCTIL (PUNTOS 5x3 + NÚCLEO ESTRIADO)
                 ============================================================== */
              .capsule {
                position: relative;
                z-index: 2;
                width: 106px;
                height: 62px;
                border-radius: 999px;
                padding: 0 8px 0 13px;
                box-sizing: border-box;
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-shrink: 0;
                background: linear-gradient(
                  145deg,
                  rgba(var(--accent-rgb), calc(0.28 + var(--p) * 0.32)) 0%,
                  color-mix(in srgb, var(--accent-deep) 68%, transparent) 60%,
                  rgba(var(--accent-rgb), calc(0.18 + var(--p) * 0.24)) 100%
                );
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                border: 1px solid rgba(var(--accent-light-rgb), calc(0.32 + var(--p) * 0.42));
                box-shadow:
                  inset 0 1px 1.5px rgba(255, 255, 255, 0.3),
                  inset 0 -3px 8px rgba(0, 0, 0, 0.55),
                  0 0 calc(12px + var(--p) * 18px) rgba(var(--accent-rgb), calc(0.18 + var(--p) * 0.34)),
                  0 6px 14px rgba(0, 0, 0, 0.55);
                transition: border-color 0.25s ease, box-shadow 0.25s ease;
              }

              /* Matriz de 15 puntos táctiles (5x3) */
              .dots {
                display: grid;
                grid-template-columns: repeat(5, 4px);
                grid-template-rows: repeat(3, 4px);
                gap: 4px;
              }

              .dot {
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.16);
                box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.65);
                transition: background 0.15s ease, box-shadow 0.15s ease;
              }

              .dot.lit {
                background: #ffffff;
                box-shadow:
                  0 0 5px #ffffff,
                  0 0 9px var(--accent);
              }

              /* Núcleo circular con textura diagonal estriada */
              .core {
                position: relative;
                width: 44px;
                height: 44px;
                border-radius: 50%;
                display: grid;
                place-items: center;
                background:
                  radial-gradient(circle at 65% 65%, rgba(var(--accent-rgb), calc(0.2 + var(--p) * 0.28)), transparent 70%),
                  repeating-linear-gradient(
                    -45deg,
                    rgba(0, 0, 0, 0.56) 0px,
                    rgba(0, 0, 0, 0.56) 2px,
                    rgba(var(--accent-light-rgb), 0.13) 2px,
                    rgba(var(--accent-light-rgb), 0.13) 4px
                  ),
                  #0d0a08;
                border: 1px solid rgba(0, 0, 0, 0.58);
                box-shadow:
                  inset 0 4px 10px rgba(0, 0, 0, 0.88),
                  inset 0 -2px 4px rgba(var(--accent-rgb), 0.22),
                  0 1px 1.5px rgba(255, 255, 255, 0.2);
                overflow: hidden;
              }

              .action-icon,
              .check-icon {
                position: absolute;
                width: 19px;
                height: 19px;
                fill: none;
                stroke: rgba(255, 245, 238, 0.85);
                stroke-width: 2.1;
                stroke-linecap: round;
                stroke-linejoin: round;
                filter: drop-shadow(0 0 6px rgba(var(--accent-rgb), 0.65));
                transition: opacity 0.22s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
              }

              .check-icon {
                stroke: #ffffff;
                stroke-width: 2.8;
                opacity: 0;
                transform: scale(0.5);
                filter: drop-shadow(0 0 7px #ffffff) drop-shadow(0 0 14px var(--accent));
              }

              .check-icon polyline {
                stroke-dasharray: 28;
                stroke-dashoffset: 28;
              }

              .btn.done .action-icon {
                opacity: 0;
                transform: scale(0.55);
              }

              .btn.done .check-icon {
                opacity: 1;
                transform: scale(1.08);
              }

              .btn.done .check-icon polyline {
                animation: drawCheck 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
              }

              @keyframes drawCheck {
                to { stroke-dashoffset: 0; }
              }

              /* Animaciones del ícono durante la carga */
              .btn.loading[data-icon="download"] .action-icon {
                animation: floatDown 0.85s ease-in-out infinite;
              }

              .btn.loading[data-icon="upload"] .action-icon {
                animation: floatUp 0.85s ease-in-out infinite;
              }

              .btn.loading[data-icon="sync"] .action-icon {
                animation: spinSmooth 1.05s linear infinite;
              }

              @keyframes floatDown {
                0%, 100% { transform: translateY(-1.5px); }
                50% { transform: translateY(2.5px); }
              }

              @keyframes floatUp {
                0%, 100% { transform: translateY(1.5px); }
                50% { transform: translateY(-2.5px); }
              }

              @keyframes spinSmooth {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            </style>

            <button class="btn" type="button" data-icon="download" aria-live="polite">
              <span class="specular" aria-hidden="true"></span>

              <!-- Capa de progreso líquida -->
              <span class="liquid-track" aria-hidden="true">
                <span class="liquid-fill">
                  <span class="liquid-wave"></span>
                  <span class="liquid-edge"></span>
                </span>
              </span>

              <!-- Flash de confirmación -->
              <span class="flash" aria-hidden="true"></span>

              <!-- Zona izquierda: etiqueta y progreso -->
              <span class="label-zone">
                <span class="main-label">DESCARGAR</span>
                <span class="sub-label">
                  <span class="status-dot"></span>
                  <span class="sub-text">CLICK PARA INICIAR</span>
                </span>
              </span>

              <!-- Zona derecha: cápsula táctil -->
              <span class="capsule" aria-hidden="true">
                <span class="dots">${dots}</span>
                <span class="core">
                  <svg class="action-icon" viewBox="0 0 24 24"></svg>
                  <svg class="check-icon" viewBox="0 0 24 24">
                    <polyline points="4 12.5 9.5 18 20 6.5"></polyline>
                  </svg>
                </span>
              </span>
            </button>
          `;

          this._btn = this.shadowRoot.querySelector('.btn');
          this._liquidFill = this.shadowRoot.querySelector('.liquid-fill');
          this._mainLabel = this.shadowRoot.querySelector('.main-label');
          this._subText = this.shadowRoot.querySelector('.sub-text');
          this._actionIcon = this.shadowRoot.querySelector('.action-icon');
          this._dots = Array.from(this.shadowRoot.querySelectorAll('.dot'));

          this._btn.addEventListener('click', () => this._handleClick());
        }

        _handleClick() {
          if (this.hasAttribute('disabled') || this._state !== 'idle') return;

          // Micro-compresión táctil antes de desplegar la barra líquida
          this._btn.classList.add('compressing');
          playStartSound();

          clearTimeout(this._compressTimer);
          this._compressTimer = setTimeout(() => {
            this._btn.classList.remove('compressing');
            this._enterLoadingState(true);
          }, 120);
        }

        _enterLoadingState(autoSimulate) {
          this._state = 'loading';
          this._progress = 0;
          this._btn.classList.remove('done');
          this._btn.classList.add('loading');
          this._mainLabel.textContent = this.getAttribute('loading-label') || 'CARGANDO';
          this._applyProgressUI(0);

          this.dispatchEvent(new CustomEvent('start', {
            detail: {
              mode: this.getAttribute('mode') || 'primary',
              label: this.getAttribute('label') || 'DESCARGAR',
              icon: this.getAttribute('icon') || 'download'
            },
            bubbles: true,
            composed: true
          }));

          // Si no está en modo manual, iniciar simulación fluida a 60fps
          if (autoSimulate && !this.hasAttribute('manual')) {
            this._startTime = performance.now();
            this._tick();
          }
        }

        _tick() {
          if (this._state !== 'loading') return;
          const duration = Math.max(400, Number(this.getAttribute('duration')) || 2200);
          const elapsed = performance.now() - this._startTime;
          const raw = Math.min(1, elapsed / duration);

          // Curva orgánica con ligera desaceleración natural al final
          const eased = raw < 0.85
            ? (raw / 0.85) * 0.9
            : 0.9 + ((raw - 0.85) / 0.15) * 0.1;

          this._progress = Math.min(100, eased * 100);
          this._applyProgressUI(this._progress);

          if (raw >= 1) {
            this._complete();
            return;
          }
          this._raf = requestAnimationFrame(() => this._tick());
        }

        _applyProgressUI(pct) {
          const clamped = Math.max(0, Math.min(100, pct));
          const ratio = clamped / 100;
          this.style.setProperty('--p', ratio.toFixed(4));
          this._liquidFill.style.width = `${clamped.toFixed(2)}%`;

          // Encender los 15 puntos táctiles progresivamente
          const litCount = Math.round(ratio * this._dots.length);
          for (let i = 0; i < this._dots.length; i++) {
            this._dots[i].classList.toggle('lit', i < litCount);
          }

          if (this._state === 'loading') {
            this._subText.textContent = `${Math.round(clamped)}% COMPLETADO`;
          }
        }

        _complete() {
          cancelAnimationFrame(this._raf);
          this._state = 'done';
          this._progress = 100;
          this._applyProgressUI(100);

          this._btn.classList.remove('loading');
          this._btn.classList.add('done');
          this._mainLabel.textContent = this.getAttribute('done-label') || 'COMPLETADO';
          this._subText.textContent = 'LISTO';

          playCompleteSound();
          if (navigator.vibrate) {
            try { navigator.vibrate([18, 35, 22]); } catch (_) {}
          }

          this.dispatchEvent(new CustomEvent('complete', {
            detail: {
              mode: this.getAttribute('mode') || 'primary',
              label: this.getAttribute('label') || 'DESCARGAR',
              icon: this.getAttribute('icon') || 'download'
            },
            bubbles: true,
            composed: true
          }));

          // Regresar suavemente al estado inicial tras 1.8s
          clearTimeout(this._resetTimer);
          this._resetTimer = setTimeout(() => {
            this._resetToIdle();
          }, 1800);
        }

        _resetToIdle() {
          cancelAnimationFrame(this._raf);
          clearTimeout(this._resetTimer);
          this._state = 'idle';
          this._progress = 0;
          this._btn.classList.remove('loading', 'done', 'compressing');
          this._applyProgressUI(0);
          this._mainLabel.textContent = this.getAttribute('label') || 'DESCARGAR';
          this._subText.textContent = 'CLICK PARA INICIAR';
        }

        _syncAttributes() {
          const mode = this.getAttribute('mode') || 'primary';
          const icon = this.getAttribute('icon') || 'download';
          const palette = this._getPalette(mode);

          this.style.setProperty('--accent', palette.hex);
          this.style.setProperty('--accent-light', palette.light);
          this.style.setProperty('--accent-deep', palette.deep);
          this.style.setProperty('--accent-rgb', palette.rgb);
          this.style.setProperty('--accent-light-rgb', palette.lightRgb);

          this._btn.disabled = this.hasAttribute('disabled');
          this._btn.setAttribute('data-icon', icon);
          this._actionIcon.innerHTML = this._getIconMarkup(icon);

          if (this._state === 'idle') {
            this._mainLabel.textContent = this.getAttribute('label') || 'DESCARGAR';
            this._subText.textContent = 'CLICK PARA INICIAR';
          } else if (this._state === 'loading') {
            this._mainLabel.textContent = this.getAttribute('loading-label') || 'CARGANDO';
          } else if (this._state === 'done') {
            this._mainLabel.textContent = this.getAttribute('done-label') || 'COMPLETADO';
          }
        }
      }

      if (!customElements.get('glass-progress-btn')) {
        customElements.define('glass-progress-btn', GlassProgressBtn);
      }
    })();

/* #####################################################################
 * DIVISIÓN SHOP — componentes de tienda (cristal claro/cálido/oscuro)
 * ##################################################################### */
(() => {
/* =========================================================================
 * <glass-product-card> — Tarjeta de Producto con Cristal Flotante (Shadow DOM)
 * Atributos:
 *   title, subtitle, price, old-price, badge, rating, image,
 *   theme="light|warm|dark", cta="Añadir"
 * Eventos (bubbles: true, composed: true):
 *   "add-to-cart" -> e.detail = { title, price, subtitle }
 *   "favorite"    -> e.detail = { title, active: boolean }
 * ========================================================================= */
class GlassProductCard extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'subtitle', 'price', 'old-price', 'badge', 'rating', 'image', 'theme', 'cta'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._rendered = false;
    this._favorite = false;
    this._addedTimer = null;
  }

  connectedCallback() {
    if (!this._rendered) {
      this._render();
      this._rendered = true;
    }
    this._sync();
  }

  disconnectedCallback() {
    clearTimeout(this._addedTimer);
  }

  attributeChangedCallback() {
    if (this._rendered) this._sync();
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          max-width: 316px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-tap-highlight-color: transparent;
          user-select: none;
          -webkit-user-select: none;
        }

        /* ==============================================================
           CONTENEDOR PRINCIPAL DE LA TARJETA
           ============================================================== */
        .card {
          position: relative;
          width: 100%;
          height: 432px;
          border-radius: 28px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background: linear-gradient(155deg, #d7dde8 0%, #c9c3bc 50%, #a99f96 100%);
          box-shadow:
            0 20px 44px -16px rgba(15, 18, 25, 0.24),
            0 4px 14px -4px rgba(15, 18, 25, 0.1);
          transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.42s ease;
        }

        .card:hover {
          transform: translateY(-4px);
          box-shadow:
            0 28px 54px -16px rgba(15, 18, 25, 0.3),
            0 8px 20px -6px rgba(15, 18, 25, 0.14);
        }

        /* Fallback elegante según tema si la imagen no carga */
        .card[data-theme="warm"] {
          background: linear-gradient(155deg, #dfd2c3 0%, #c6b097 52%, #9a7f67 100%);
        }
        .card[data-theme="dark"] {
          background: linear-gradient(155deg, #2b303a 0%, #1e222a 55%, #12151a 100%);
          box-shadow:
            0 24px 52px -14px rgba(0, 0, 0, 0.62),
            0 0 0 1px rgba(255, 255, 255, 0.08);
        }

        /* ==============================================================
           IMAGEN A SANGRE COMPLETA + ZOOM SUAVE
           ============================================================== */
        .photo {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
          z-index: 0;
        }

        .photo.is-hidden {
          opacity: 0;
        }

        .card:hover .photo {
          transform: scale(1.06);
        }

        /* Velos sutiles en bordes superior e inferior para profundidad natural */
        .scrim {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0) 26%, rgba(0, 0, 0, 0) 56%, rgba(0, 0, 0, 0.28) 100%);
          pointer-events: none;
          z-index: 1;
        }

        /* ==============================================================
           FILA SUPERIOR: BADGE Y BOTÓN FAVORITO
           ============================================================== */
        .top-bar {
          position: relative;
          z-index: 2;
          padding: 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 6px 13px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 600;
          letter-spacing: 0.02em;
          backdrop-filter: blur(18px) saturate(160%);
          -webkit-backdrop-filter: blur(18px) saturate(160%);
          transition: opacity 0.2s ease, background 0.3s ease, color 0.3s ease;
        }

        .badge.is-empty {
          opacity: 0;
          pointer-events: none;
        }

        .fav-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: none;
          padding: 0;
          display: grid;
          place-items: center;
          cursor: pointer;
          outline: none;
          backdrop-filter: blur(18px) saturate(160%);
          -webkit-backdrop-filter: blur(18px) saturate(160%);
          transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.25s ease;
        }

        .fav-btn:hover {
          transform: scale(1.07);
        }

        .fav-btn:active {
          transform: scale(0.92);
        }

        .fav-btn:focus-visible {
          box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85);
        }

        .heart-svg {
          width: 18px;
          height: 18px;
          fill: transparent;
          stroke: currentColor;
          stroke-width: 1.9;
          stroke-linecap: round;
          stroke-linejoin: round;
          transition: fill 0.25s ease, stroke 0.25s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fav-btn.is-active .heart-svg {
          fill: #e11d48;
          stroke: #e11d48;
          transform: scale(1.16);
        }

        /* ==============================================================
           PANEL FLOTANTE INFERIOR DE VIDRIO ESMERILADO
           ============================================================== */
        .glass-panel {
          position: relative;
          z-index: 2;
          margin: 12px;
          padding: 16px 17px 15px;
          border-radius: 22px;
          backdrop-filter: blur(20px) saturate(165%);
          -webkit-backdrop-filter: blur(20px) saturate(165%);
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
          font-weight: 500;
        }

        .subtitle {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .rating {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .rating.is-empty {
          display: none;
        }

        .star-svg {
          width: 13px;
          height: 13px;
          fill: #eab308;
          stroke: none;
        }

        .title {
          margin: 0;
          font-size: 17px;
          font-weight: 600;
          letter-spacing: -0.015em;
          line-height: 1.25;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .bottom-row {
          margin-top: 2px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
        }

        .price-group {
          display: flex;
          flex-direction: column;
          gap: 1px;
          line-height: 1.15;
        }

        .old-price {
          font-size: 11.5px;
          font-weight: 500;
          text-decoration: line-through;
          opacity: 0.58;
        }

        .old-price.is-empty {
          display: none;
        }

        .price {
          font-size: 19px;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        /* Botón táctil CTA */
        .cta-btn {
          height: 40px;
          min-width: 102px;
          padding: 0 16px;
          border-radius: 13px;
          border: none;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: -0.005em;
          cursor: pointer;
          outline: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          flex-shrink: 0;
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
        }

        .cta-btn:hover {
          transform: translateY(-1px);
        }

        .cta-btn:active {
          transform: scale(0.96);
        }

        .cta-btn:focus-visible {
          box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.8);
        }

        .cta-check {
          width: 15px;
          height: 15px;
          fill: none;
          stroke: currentColor;
          stroke-width: 2.5;
          stroke-linecap: round;
          stroke-linejoin: round;
          display: none;
        }

        .cta-btn.is-added .cta-check {
          display: inline-block;
          animation: checkPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes checkPop {
          0% { transform: scale(0.4); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }

        /* ==============================================================
           TEMA 1: LIGHT (CRISTAL CLARO / FROSTED LIGHT)
           ============================================================== */
        .card[data-theme="light"] .badge,
        .card[data-theme="light"] .fav-btn {
          background: rgba(255, 255, 255, 0.68);
          color: #18181b;
          border: 1px solid rgba(255, 255, 255, 0.72);
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.85);
        }

        .card[data-theme="light"] .glass-panel {
          background: rgba(255, 255, 255, 0.68);
          border: 1px solid rgba(255, 255, 255, 0.72);
          box-shadow:
            0 12px 32px rgba(0, 0, 0, 0.14),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          color: #18181b;
        }

        .card[data-theme="light"] .subtitle {
          color: rgba(24, 24, 27, 0.64);
        }

        .card[data-theme="light"] .cta-btn {
          background: #18181b;
          color: #ffffff;
          box-shadow: 0 6px 16px rgba(24, 24, 27, 0.22);
        }

        .card[data-theme="light"] .cta-btn:hover {
          background: #27272a;
        }

        .card[data-theme="light"] .cta-btn.is-added {
          background: #15803d;
          color: #ffffff;
        }

        /* ==============================================================
           TEMA 2: WARM (CRISTAL CÁLIDO / ORGÁNICO)
           ============================================================== */
        .card[data-theme="warm"] .badge,
        .card[data-theme="warm"] .fav-btn {
          background: rgba(250, 244, 235, 0.72);
          color: #2c1e16;
          border: 1px solid rgba(255, 250, 242, 0.76);
          box-shadow: 0 6px 18px rgba(44, 30, 22, 0.12), inset 0 1px 0 rgba(255, 252, 247, 0.88);
        }

        .card[data-theme="warm"] .glass-panel {
          background: rgba(250, 244, 235, 0.72);
          border: 1px solid rgba(255, 250, 242, 0.78);
          box-shadow:
            0 12px 32px rgba(44, 30, 22, 0.16),
            inset 0 1px 0 rgba(255, 253, 248, 0.92);
          color: #2c1e16;
        }

        .card[data-theme="warm"] .subtitle {
          color: rgba(44, 30, 22, 0.66);
        }

        .card[data-theme="warm"] .cta-btn {
          background: #6f3e29;
          color: #fdf9f4;
          box-shadow: 0 6px 16px rgba(111, 62, 41, 0.28);
        }

        .card[data-theme="warm"] .cta-btn:hover {
          background: #5b3220;
        }

        .card[data-theme="warm"] .cta-btn.is-added {
          background: #2f6b4b;
          color: #fdf9f4;
        }

        /* ==============================================================
           TEMA 3: DARK (CRISTAL AHUMADO ELEGANTE / DARK MINIMAL)
           ============================================================== */
        .card[data-theme="dark"] .badge,
        .card[data-theme="dark"] .fav-btn {
          background: rgba(22, 24, 29, 0.62);
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.15);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        }

        .card[data-theme="dark"] .glass-panel {
          background: rgba(22, 24, 29, 0.62);
          border: 1px solid rgba(255, 255, 255, 0.15);
          box-shadow:
            0 16px 36px rgba(0, 0, 0, 0.42),
            inset 0 1px 0 rgba(255, 255, 255, 0.18);
          color: #f8fafc;
        }

        .card[data-theme="dark"] .subtitle {
          color: rgba(248, 250, 252, 0.68);
        }

        .card[data-theme="dark"] .cta-btn {
          background: #f5f4f0;
          color: #14161a;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
        }

        .card[data-theme="dark"] .cta-btn:hover {
          background: #ffffff;
        }

        .card[data-theme="dark"] .cta-btn.is-added {
          background: #22c55e;
          color: #052e16;
        }
      </style>

      <article class="card" data-theme="light">
        <img class="photo" alt="" loading="lazy" />
        <div class="scrim" aria-hidden="true"></div>

        <div class="top-bar">
          <span class="badge"></span>
          <button class="fav-btn" type="button" aria-label="Guardar en favoritos" aria-pressed="false">
            <svg class="heart-svg" viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>

        <div class="glass-panel">
          <div class="meta-row">
            <span class="subtitle"></span>
            <span class="rating">
              <svg class="star-svg" viewBox="0 0 24 24" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              <span class="rating-val"></span>
            </span>
          </div>

          <h3 class="title"></h3>

          <div class="bottom-row">
            <div class="price-group">
              <span class="old-price"></span>
              <span class="price"></span>
            </div>
            <button class="cta-btn" type="button">
              <svg class="cta-check" viewBox="0 0 24 24" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span class="cta-text">Añadir</span>
            </button>
          </div>
        </div>
      </article>
    `;

    this._card = this.shadowRoot.querySelector('.card');
    this._photo = this.shadowRoot.querySelector('.photo');
    this._badge = this.shadowRoot.querySelector('.badge');
    this._favBtn = this.shadowRoot.querySelector('.fav-btn');
    this._subtitle = this.shadowRoot.querySelector('.subtitle');
    this._ratingWrap = this.shadowRoot.querySelector('.rating');
    this._ratingVal = this.shadowRoot.querySelector('.rating-val');
    this._title = this.shadowRoot.querySelector('.title');
    this._oldPrice = this.shadowRoot.querySelector('.old-price');
    this._price = this.shadowRoot.querySelector('.price');
    this._ctaBtn = this.shadowRoot.querySelector('.cta-btn');
    this._ctaText = this.shadowRoot.querySelector('.cta-text');

    // Fallback elegante si la imagen falla al cargar
    this._photo.addEventListener('error', () => {
      this._photo.classList.add('is-hidden');
    });
    this._photo.addEventListener('load', () => {
      this._photo.classList.remove('is-hidden');
    });

    // Evento: favorito
    this._favBtn.addEventListener('click', () => {
      this._favorite = !this._favorite;
      this._favBtn.classList.toggle('is-active', this._favorite);
      this._favBtn.setAttribute('aria-pressed', String(this._favorite));

      this.dispatchEvent(new CustomEvent('favorite', {
        detail: {
          title: this.getAttribute('title') || '',
          active: this._favorite
        },
        bubbles: true,
        composed: true
      }));
    });

    // Evento: añadir al carrito con feedback suave
    this._ctaBtn.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('add-to-cart', {
        detail: {
          title: this.getAttribute('title') || '',
          price: this.getAttribute('price') || '',
          subtitle: this.getAttribute('subtitle') || ''
        },
        bubbles: true,
        composed: true
      }));

      clearTimeout(this._addedTimer);
      this._ctaBtn.classList.add('is-added');
      this._ctaText.textContent = 'Añadido';

      this._addedTimer = setTimeout(() => {
        this._ctaBtn.classList.remove('is-added');
        this._ctaText.textContent = this.getAttribute('cta') || 'Añadir';
      }, 1450);
    });
  }

  _sync() {
    const theme = this.getAttribute('theme') || 'light';
    const validTheme = ['light', 'warm', 'dark'].includes(theme) ? theme : 'light';
    const title = this.getAttribute('title') || 'Producto';
    const subtitle = this.getAttribute('subtitle') || '';
    const price = this.getAttribute('price') || '';
    const oldPrice = this.getAttribute('old-price') || '';
    const badge = this.getAttribute('badge') || '';
    const rating = this.getAttribute('rating') || '';
    const image = this.getAttribute('image') || '';
    const cta = this.getAttribute('cta') || 'Añadir';

    this._card.setAttribute('data-theme', validTheme);
    this._title.textContent = title;
    this._subtitle.textContent = subtitle;
    this._price.textContent = price;

    this._oldPrice.textContent = oldPrice;
    this._oldPrice.classList.toggle('is-empty', !oldPrice);

    this._badge.textContent = badge;
    this._badge.classList.toggle('is-empty', !badge);

    this._ratingVal.textContent = rating;
    this._ratingWrap.classList.toggle('is-empty', !rating);

    if (!this._ctaBtn.classList.contains('is-added')) {
      this._ctaText.textContent = cta;
    }

    if (image) {
      if (this._photo.getAttribute('src') !== image) {
        this._photo.classList.remove('is-hidden');
        this._photo.setAttribute('src', image);
      }
      this._photo.setAttribute('alt', title);
    } else {
      this._photo.classList.add('is-hidden');
    }
  }
}

if (!customElements.get('glass-product-card')) {
  customElements.define('glass-product-card', GlassProductCard);
}
})();
