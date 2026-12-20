// Aura Clash Input Web Component (<aura-input>) + Native Input/Textarea Typing FX
// Usage:
//   <script type="module" src="/game-nostalgia-world/aura-clash-ui/input/input.js"></script>
//   <aura-input placeholder="Type a command" label="Command"></aura-input>

import { AuraCore } from '../core.js';

const SUPPORTED_TYPES = new Set(['text', 'email', 'search', 'url', 'tel', 'password']);

export class AuraInput extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() {
    return ['value', 'placeholder', 'disabled', 'readonly', 'label', 'type', 'name', 'maxlength', 'autocomplete', 'spellcheck'];
  }

  constructor() {
    super();
    this._internals = this.attachInternals ? this.attachInternals() : null;
    this._shadow = this.attachShadow({ mode: 'open' });
    this._combo = 0;
    this._lastTypeAt = 0;
    this._prevLen = 0;
    this._render();
  }

  _render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || '';
    const value = this.getAttribute('value') || '';
    const rawType = (this.getAttribute('type') || 'text').toLowerCase();
    const type = SUPPORTED_TYPES.has(rawType) ? rawType : 'text';
    const maxLen = this.getAttribute('maxlength');
    const autoComplete = this.getAttribute('autocomplete') || 'off';
    const spellcheck = this.getAttribute('spellcheck') || 'false';

    this._shadow.innerHTML = `
      <style>
        :host {
          display: inline-flex;
          flex-direction: column;
          gap: 5px;
          width: var(--aura-input-width, 100%);
          max-width: 100%;
          box-sizing: border-box;
          font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
        }
        .aura-lbl {
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--skp-dim, #7d6a55);
          padding-left: 2px;
        }
        .aura-lbl[hidden] { display: none; }
        .aura-field-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }
        input {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 13px;
          border: var(--pp-bw2, 2px) solid var(--pp-line, #3b2c20);
          border-radius: min(var(--skp-r, 12px), 12px);
          background: var(--pp-card, #fffaf0);
          color: var(--skp-ink, #2b2018);
          box-shadow: var(--pp-sh-s, 0 2px 0 rgba(59, 44, 32, 0.16));
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          outline: none;
          caret-color: var(--skp-fill, #b5482b);
          transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
        }
        input::placeholder {
          color: var(--skp-dim, #7d6a55);
          opacity: 0.72;
        }
        input:focus {
          border-color: var(--skp-fill, #b5482b);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--skp-fill, #b5482b) 22%, transparent), var(--pp-sh-s, 0 2px 0 rgba(59, 44, 32, 0.16));
        }
        input.is-kick {
          transform: scale(0.992, 1.015);
        }
        input:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
      </style>
      <label class="aura-lbl" part="label"${label ? '' : ' hidden'}>${this._esc(label)}</label>
      <div class="aura-field-wrap">
        <input
          part="input"
          type="${type}"
          value="${this._esc(value)}"
          placeholder="${this._esc(placeholder)}"
          aria-label="${this._esc(label || placeholder || 'Text input')}"
          autocomplete="${this._esc(autoComplete)}"
          spellcheck="${this._esc(spellcheck)}"
          ${maxLen ? `maxlength="${this._esc(maxLen)}"` : ''}
          ${this.hasAttribute('disabled') ? 'disabled' : ''}
          ${this.hasAttribute('readonly') ? 'readonly' : ''}
        />
      </div>
    `;

    this._lbl = this._shadow.querySelector('.aura-lbl');
    this._inp = this._shadow.querySelector('input');
    this._prevLen = this._inp.value.length;
    if (this._internals) this._internals.setFormValue(this._inp.value);

    this._inp.addEventListener('focus', () => {
      AuraCore.triggerAuraTypingEffect(this._inp, 'focus', 0);
      this.dispatchEvent(new FocusEvent('focus', { bubbles: false }));
    });

    this._inp.addEventListener('blur', () => {
      this._combo = 0;
      this.dispatchEvent(new FocusEvent('blur', { bubbles: false }));
    });

    this._inp.addEventListener('input', (e) => {
      const curLen = this._inp.value.length;
      if (this._internals) this._internals.setFormValue(this._inp.value);
      const now = performance.now();
      if (curLen >= this._prevLen) {
        this._combo = (now - this._lastTypeAt < 1100) ? this._combo + 1 : 1;
        this._lastTypeAt = now;
        AuraCore.triggerAuraTypingEffect(this._inp, 'type', this._combo);
      } else {
        this._combo = 0;
        AuraCore.triggerAuraTypingEffect(this._inp, 'delete', 0);
      }
      this._prevLen = curLen;
      this._inp.classList.remove('is-kick');
      void this._inp.offsetWidth;
      this._inp.classList.add('is-kick');
      clearTimeout(this._kickT);
      this._kickT = setTimeout(() => this._inp && this._inp.classList.remove('is-kick'), 110);
      if (e && e.stopPropagation) e.stopPropagation();
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    });

    this._inp.addEventListener('change', (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });

    this._inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        AuraCore.triggerAuraTypingEffect(this._inp, 'enter', this._combo);
      }
    });
  }

  _esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  attributeChangedCallback(name, _, val) {
    if (!this._inp) return;
    if (name === 'value') {
      this.value = val ?? '';
    } else if (name === 'placeholder') {
      this._inp.placeholder = val ?? '';
    } else if (name === 'disabled') {
      this._inp.disabled = this.hasAttribute('disabled');
    } else if (name === 'readonly') {
      this._inp.readOnly = this.hasAttribute('readonly');
    } else if (name === 'label') {
      if (this._lbl) {
        this._lbl.textContent = val || '';
        this._lbl.hidden = !val;
      }
      this._inp.setAttribute('aria-label', val || this.placeholder || 'Text input');
    } else if (name === 'type') {
      const t = (val || 'text').toLowerCase();
      this._inp.type = SUPPORTED_TYPES.has(t) ? t : 'text';
    } else if (name === 'maxlength') {
      if (val) this._inp.setAttribute('maxlength', val);
      else this._inp.removeAttribute('maxlength');
    }
  }

  get value() { return this._inp ? this._inp.value : (this.getAttribute('value') || ''); }
  set value(v) {
    const str = String(v ?? '');
    if (this._inp) {
      this._inp.value = str;
      this._prevLen = str.length;
      if (this._internals) this._internals.setFormValue(str);
    } else {
      this.setAttribute('value', str);
    }
  }
  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(v) { this.setAttribute('placeholder', v ?? ''); }
  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v ?? ''); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', !!v); }
  focus(opts) { if (this._inp) this._inp.focus(opts); }
  blur() { if (this._inp) this._inp.blur(); }
  select() { if (this._inp) this._inp.select(); }
  setSelectionRange(...args) { if (this._inp) this._inp.setSelectionRange(...args); }
}

if (typeof customElements !== 'undefined' && !customElements.get('aura-input')) {
  customElements.define('aura-input', AuraInput);
}

// Also wire Aura Clash typing VFX onto all native text <input> and <textarea> elements on the page
export function attachAuraInputFx(root = document) {
  if (!root || window.__gnAuraTypingEngineBound) return;
  window.__gnAuraTypingEngineBound = true;
  window._gnAuraNativeInputHooked = true;

  const TEXT_TYPES = new Set(['', 'text', 'search', 'email', 'url', 'tel', 'password', 'number']);
  const isNativeTextControl = (e) => {
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
    // Skip events originating inside <aura-input> Shadow DOM (already handled by AuraInput itself)
    if (path.some((n) => n && n.tagName === 'AURA-INPUT')) return null;
    const el = e.target;
    if (!(el instanceof HTMLElement)) return null;
    if (el.id === 'fb-trap' || el.readOnly || el.disabled) return null;
    if (el.tagName === 'TEXTAREA' || el.isContentEditable) return el;
    if (el.tagName === 'INPUT') {
      const t = (el.getAttribute('type') || el.type || 'text').toLowerCase();
      return TEXT_TYPES.has(t) ? el : null;
    }
    return null;
  };

  const kickBox = (el, cls) => {
    el.classList.remove('aura-inp-focus-pop', 'aura-inp-key-kick');
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._gnKickT);
    el._gnKickT = setTimeout(() => el.classList.remove(cls), 180);
  };

  let lastSfxAt = 0;
  const playTick = (kind = 'tick') => {
    const now = performance.now();
    if (now - lastSfxAt < 42) return;
    lastSfxAt = now;
    try { if (typeof window.kuraPlaySfx === 'function') window.kuraPlaySfx(kind); } catch (_) {}
  };

  document.addEventListener('focusin', (e) => {
    const el = isNativeTextControl(e);
    if (!el) return;
    el._auraPrevLen = String(el.value || '').length;
    el._auraCombo = 0;
    if (!AuraCore.isCalmMode()) {
      kickBox(el, 'aura-inp-focus-pop');
      playTick('kachi');
    }
    AuraCore.triggerAuraTypingEffect(el, 'focus', 0);
  }, true);

  document.addEventListener('input', (e) => {
    const el = isNativeTextControl(e);
    if (!el) return;
    const curLen = String(el.value || '').length;
    const prevLen = typeof el._auraPrevLen === 'number' ? el._auraPrevLen : Math.max(0, curLen - 1);
    const now = performance.now();
    if (!AuraCore.isCalmMode()) {
      kickBox(el, 'aura-inp-key-kick');
      playTick('tick');
    }
    if (curLen >= prevLen) {
      el._auraCombo = (now - (el._auraLastAt || 0) < 1100) ? (el._auraCombo || 0) + 1 : 1;
      el._auraLastAt = now;
      AuraCore.triggerAuraTypingEffect(el, 'type', el._auraCombo);
    } else {
      el._auraCombo = 0;
      AuraCore.triggerAuraTypingEffect(el, 'delete', 0);
    }
    el._auraPrevLen = curLen;
  }, true);

  document.addEventListener('keydown', (e) => {
    const el = isNativeTextControl(e);
    if (e.key === 'Enter' && el) {
      if (!AuraCore.isCalmMode()) playTick('pon');
      AuraCore.triggerAuraTypingEffect(el, 'enter', el._auraCombo || 0);
    }
  }, true);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => attachAuraInputFx(document), { once: true });
  } else {
    attachAuraInputFx(document);
  }
}

export default AuraInput;
