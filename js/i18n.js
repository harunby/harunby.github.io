// i18n.js — Bilingual support (de/bs)
const I18n = {
  currentLang: 'de',
  translations: {},

  async init() {
    this.currentLang = localStorage.getItem('lang') || 'de';
    await this.loadTranslations(this.currentLang);
    this.applyTranslations();
    this.updateLangButton();
  },

  async loadTranslations(lang) {
    try {
      // Resolve from site root to work on all pages
      const origin = window.location.origin;
      const pathParts = window.location.pathname.split('/');
      pathParts.pop(); // remove filename or trailing segment
      const basePath = pathParts.join('/') || '';
      const res = await fetch(`${origin}${basePath}/data/${lang}.json`);
      this.translations = await res.json();
    } catch (e) {
      console.warn('i18n: Could not load translations for', lang, e);
    }
  },

  get(key) {
    const keys = key.split('.');
    let val = this.translations;
    for (const k of keys) {
      if (val && typeof val === 'object') val = val[k];
      else return key;
    }
    return val || key;
  },

  applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = this.get(key);
      if (typeof val === 'string') el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.get(el.getAttribute('data-i18n-placeholder'));
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = this.get(el.getAttribute('data-i18n-html'));
    });
  },

  async toggle() {
    this.currentLang = this.currentLang === 'de' ? 'bs' : 'de';
    localStorage.setItem('lang', this.currentLang);
    await this.loadTranslations(this.currentLang);
    this.applyTranslations();
    this.updateLangButton();
    // Dispatch event for dynamic components (prayer times, etc.)
    window.dispatchEvent(new CustomEvent('langchange', { detail: this.currentLang }));
  },

  updateLangButton() {
    const btn = document.getElementById('lang-toggle');
    if (btn) btn.textContent = this.currentLang === 'de' ? 'BS' : 'DE';
  }
};

window.I18n = I18n;
