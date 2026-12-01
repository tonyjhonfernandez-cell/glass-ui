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