/* Shared language controller for every page of the Iman Golriz website.
   URL ?lang=xx is authoritative; otherwise use the saved visitor preference. */
(function () {
  'use strict';
  const LANGUAGES = ['fa','en','ar','fr','es','ru','de','zh','ko','ja','it','az','tr','ka','hy','sv'];
  const STORAGE_KEY = 'imanGolrizLanguage';
  const RTL = new Set(['fa', 'ar']);
  const LIMINISM_TITLES = {
    fa: "مکتب لیمینیسم چیست؟ مبانی و مفاهیم بنیادین | ایمان گلریز",
    ar: "ما هي مدرسة الليمينيزم؟ الأسس والمفاهيم | إيمان غولريز",
    fr: "Qu’est-ce que le Liminisme ? Fondements et concepts | Iman Golriz",
    en: "What Is Liminism? Foundations and Key Concepts | Iman Golriz",
    es: "¿Qué es el Liminismo? Fundamentos y conceptos clave | Iman Golriz",
    ru: "Что такое лиминизм? Основы и ключевые понятия | Иман Голриз",
    de: "Was ist Liminismus? Grundlagen und zentrale Begriffe | Iman Golriz",
    zh: "什么是利米尼主义？基础与核心概念 | 伊曼·戈尔里兹",
    ko: "리미니즘이란? 기초와 핵심 개념 | 이만 골리즈",
    ja: "リミニズムとは何か？基礎と主要概念 | イマン・ゴルリズ",
    it: "Che cos’è il Liminismo? Fondamenti e concetti | Iman Golriz",
    az: "Liminizm nədir? | İman Golriz",
    tr: "Liminizm nedir? | Iman Golriz",
    ka: "რა არის ლიმინიზმი? | იმან გოლრიზი",
    hy: "Ի՞նչ է Լիմինիզմը։ | Իման Գոլրիզ",
    sv: "Vad är Liminism? | Iman Golriz"
  };

  function validLanguage(value) {
    return LANGUAGES.includes(String(value || '').toLowerCase());
  }

  function languageFromLocation() {
    const queryLanguage = new URLSearchParams(window.location.search).get('lang');
    if (validLanguage(queryLanguage)) return queryLanguage.toLowerCase();
    try {
      const savedLanguage = window.localStorage.getItem(STORAGE_KEY);
      if (validLanguage(savedLanguage)) return savedLanguage.toLowerCase();
    } catch (error) {
      // Storage may be disabled; the site still works using the URL/default.
    }
    return 'en';
  }

  function preserveLanguageOnLinks(language) {
    document.querySelectorAll('a[href]').forEach(function (link) {
      if (link.closest('.language-bar')) return;
      const rawHref = link.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#')) return;
      try {
        const url = new URL(rawHref, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (!url.pathname.startsWith('/')) return;
        url.searchParams.set('lang', language);
        link.setAttribute('href', url.pathname + url.search + url.hash);
      } catch (error) {
        // Leave malformed or unsupported links untouched.
      }
    });
  }

  function updateLanguageControls(language) {
    const selector = document.getElementById('langSelect');
    if (selector) selector.value = language;

    document.querySelectorAll('.language-bar a[href]').forEach(function (link) {
      let code = '';
      try {
        code = new URL(link.getAttribute('href'), window.location.href).searchParams.get('lang') || '';
      } catch (error) {}
      if (code === language) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active-language');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('active-language');
      }
    });
  }

  function applyLanguage(language, options) {
    const active = validLanguage(language) ? String(language).toLowerCase() : 'en';
    const settings = options || {};
    document.documentElement.lang = active;
    document.documentElement.dir = RTL.has(active) ? 'rtl' : 'ltr';
    if (window.location.pathname.replace(/\\/+$/, '') === '/liminism') {
      document.title = LIMINISM_TITLES[active] || LIMINISM_TITLES.en;
    }
    document.body.classList.remove(...LANGUAGES);
    document.body.classList.add(active);

    LANGUAGES.forEach(function (code) {
      document.querySelectorAll('.lang-' + code + ', .content-' + code).forEach(function (section) {
        if (code === active) {
          section.style.removeProperty('display');
          section.removeAttribute('hidden');
          section.setAttribute('aria-hidden', 'false');
        } else {
          section.style.setProperty('display', 'none', 'important');
          section.setAttribute('hidden', '');
          section.setAttribute('aria-hidden', 'true');
        }
      });
    });

    try {
      window.localStorage.setItem(STORAGE_KEY, active);
    } catch (error) {
      // Continue without persistence if storage is unavailable.
    }

    if (settings.updateUrl !== false) {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', active);
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }

    updateLanguageControls(active);
    preserveLanguageOnLinks(active);
    return active;
  }

  function initialize() {
    const active = applyLanguage(languageFromLocation());
    const selector = document.getElementById('langSelect');
    if (selector && !selector.dataset.sharedLanguageBound) {
      selector.dataset.sharedLanguageBound = 'true';
      selector.addEventListener('change', function () {
        applyLanguage(selector.value);
      });
    }

    document.querySelectorAll('.language-bar a[href]').forEach(function (link) {
      if (link.dataset.sharedLanguageBound) return;
      link.dataset.sharedLanguageBound = 'true';
      link.addEventListener('click', function () {
        let code = '';
        try {
          code = new URL(link.getAttribute('href'), window.location.href).searchParams.get('lang') || '';
        } catch (error) {}
        if (validLanguage(code)) {
          try { window.localStorage.setItem(STORAGE_KEY, code); } catch (error) {}
        }
      });
    });

    return active;
  }

  initialize();
  window.addEventListener('pageshow', initialize);
  window.addEventListener('popstate', initialize);
})();