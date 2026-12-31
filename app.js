/**
 * Tamil Calculator Interactive App
 */
(function () {
  'use strict';

  const {
    OP_SYMBOLS,
    numberToTamilInfo
  } = window.TamilNumbers;
  const calculatorUI = window.CalculatorUI;

  const STORAGE_KEYS = {
    theme: 'tamil-calc-theme',
    hints: 'tamil-calc-hints',
    history: 'tamil-calc-history',
    language: 'tamil-calc-language'
  };

  // App state
  const state = {
    current: '0',
    previous: null,
    operator: null,
    waitingForOperand: false,
    justEvaluated: false,
    errorMessage: null,
    errorKey: null,
    expressionTokens: [],
    showHints: safeGet(STORAGE_KEYS.hints) !== 'false',
    theme: safeGet(STORAGE_KEYS.theme) || 'light',
    language: safeGet(STORAGE_KEYS.language) || 'ta-IN',
    history: loadHistory()
  };

  // DOM references
  const expressionLine = document.getElementById('expressionLine');
  const primaryOutput = document.getElementById('primaryOutput');
  const secondaryOutput = document.getElementById('secondaryOutput');
  const toastEl = document.getElementById('toast');
  const historyList = document.getElementById('historyList');
  const workspaceGrid = document.querySelector('.workspace-grid');
  const historyPanel = document.getElementById('historyPanel');
  const historyToggleBtn = document.getElementById('historyToggleBtn');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const mobileHistoryLayout = window.matchMedia('(max-width: 820px)');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const toggleHintsBtn = document.getElementById('toggleHintsBtn');
  const speakBtn = document.getElementById('speakBtn');
  const copyBtn = document.getElementById('copyBtn');
  const languageSelect = document.getElementById('languageSelect');
  const languageLabel = document.getElementById('languageLabel');
  const languageLabelText = document.getElementById('languageLabelText');
  const localizedBrandName = document.getElementById('localizedBrandName');
  const historyTitle = document.getElementById('historyTitle');
  const numberGuide = document.getElementById('numberGuide');
  const numberGuideGrid = document.getElementById('numberGuideGrid');
  const numBtns = Array.from(document.querySelectorAll('.key-num[data-digit]'));
  const opBtns = Array.from(document.querySelectorAll('.key-op[data-op]'));
  const toolTabs = Array.from(document.querySelectorAll('.tool-tab[data-tool]'));
  const scientificKeys = document.getElementById('scientificKeys');
  const keypad = document.querySelector('.keypad');
  const unitPanel = document.getElementById('unitPanel');
  const percentagePanel = document.getElementById('percentagePanel');
  const unitCategory = document.getElementById('unitCategory');
  const unitValue = document.getElementById('unitValue');
  const unitFrom = document.getElementById('unitFrom');
  const unitTo = document.getElementById('unitTo');
  const unitResult = document.getElementById('unitResult');

  let toastTimer = null;
  const localeConverters = new Map();
  let speechRequestId = 0;
  let speechWorker = null;
  const pendingSpeechRequests = new Map();
  let languageRequestId = 0;
  let activeToolMode = 'basic';
  let activeToolAnswer = null;

  const LANGUAGE_OPTIONS = [
    'am-ET', 'ar-SA', 'az-AZ', 'bn-BD', 'cs-CZ', 'da-DK', 'de-DE', 'el-GR',
    'en-IN', 'en-GB', 'en-US', 'es-ES', 'es-MX', 'eu-ES', 'fa-IR', 'fi-FI',
    'fil-PH', 'fr-FR', 'gu-IN', 'ha-NG', 'he-IL', 'hi-IN', 'hr-HR', 'hu-HU',
    'id-ID', 'it-IT', 'ja-JP', 'ka-GE', 'kk-KZ', 'kn-IN', 'ko-KR', 'lt-LT',
    'lv-LV', 'mr-IN', 'ms-MY', 'nb-NO', 'nl-NL', 'pa-IN', 'pl-PL', 'pt-BR',
    'pt-PT', 'ro-RO', 'ru-RU', 'sr-Cyrl-RS', 'sr-Latn-RS', 'sv-SE', 'sw-KE',
    'ta-IN', 'te-IN', 'th-TH', 'tr-TR', 'uk-UA', 'ur-PK', 'vi-VN', 'yo-NG',
    'zh-Hans-CN', 'zh-Hant-TW'
  ];

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }

  function text(key) {
    return calculatorUI.get(state.language, key);
  }

  function applyInterfaceLanguage() {
    localizedBrandName.textContent = calculatorUI.getAppName(state.language);
    localizedBrandName.lang = state.language;
    localizedBrandName.hidden = state.language.toLowerCase().split('-')[0] === 'en';

    languageLabel.title = text('language');
    languageLabelText.textContent = text('language');
    languageSelect.setAttribute('aria-label', text('language'));

    toggleHintsBtn.title = text('hints');
    toggleHintsBtn.setAttribute('aria-label', text('hints'));
    historyToggleBtn.title = text('historyToggle');
    historyToggleBtn.setAttribute('aria-label', text('historyToggle'));
    themeToggleBtn.title = text('theme');
    themeToggleBtn.setAttribute('aria-label', text('theme'));
    speakBtn.title = text('speak');
    speakBtn.setAttribute('aria-label', text('speak'));
    copyBtn.title = text('copy');
    copyBtn.setAttribute('aria-label', text('copy'));

    historyPanel.setAttribute('aria-label', text('history'));
    historyTitle.textContent = text('history');
    clearHistoryBtn.textContent = text('clear');
    clearHistoryBtn.setAttribute('aria-label', text('clear'));
  }

  function getSpeechWorker() {
    if (speechWorker) return speechWorker;
    const worker = new Worker(new URL('tts-worker.js', document.baseURI), { type: 'module' });
    worker.addEventListener('message', ({ data }) => {
      const pending = pendingSpeechRequests.get(data.id);
      if (!pending) return;
      pendingSpeechRequests.delete(data.id);
      if (data.type === 'audio') {
        pending.resolve(data.audio);
      } else {
        const error = new Error(data.message || data.code || 'Offline speech failed');
        error.code = data.code;
        pending.reject(error);
      }
    });
    worker.addEventListener('error', (event) => {
      const failure = new Error(event.message || 'Offline speech worker failed');
      pendingSpeechRequests.forEach(({ reject }) => reject(failure));
      pendingSpeechRequests.clear();
      worker.terminate();
      if (speechWorker === worker) speechWorker = null;
    });
    speechWorker = worker;
    return worker;
  }

  function synthesizeOfflineSpeech(locale, speechText) {
    return new Promise((resolve, reject) => {
      const worker = getSpeechWorker();
      const id = ++speechRequestId;
      pendingSpeechRequests.set(id, { resolve, reject });
      worker.postMessage({ type: 'synthesize', id, locale, text: speechText });
    });
  }

  function resolveConverterLocale(locale) {
    if (locale.startsWith('zh-')) {
      return /(?:-Hant|-TW|-HK|-MO)/i.test(locale) ? 'zh-Hant-TW' : 'zh-Hans-CN';
    }
    if (locale.startsWith('pt-')) return locale.toLowerCase().startsWith('pt-br') ? 'pt-BR' : 'pt-PT';
    if (locale.startsWith('sr-')) {
      return /Latn/i.test(locale) ? 'sr-Latn-RS' : 'sr-Cyrl-RS';
    }
    if (LANGUAGE_OPTIONS.includes(locale)) return locale;
    const base = locale.split('-')[0];
    if (LANGUAGE_OPTIONS.some((candidate) => candidate === base)) return base;
    return base;
  }

  function getLanguageLabel(locale) {
    try {
      const display = new Intl.DisplayNames([locale], { type: 'language' });
      return display.of(locale.split('-')[0]) || locale;
    } catch {
      return locale;
    }
  }

  function loadFileLocaleConverter(locale) {
    const exportName = locale.replace(/-([a-z\d])/gi, (_, letter) => letter.toUpperCase());
    const existingConverter = window.n2words && window.n2words[exportName];
    if (typeof existingConverter === 'function') {
      return Promise.resolve({ toCardinal: existingConverter });
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(`vendor/n2words/${locale}.umd.js`, document.baseURI).href;
      script.onload = () => {
        script.remove();
        const converter = window.n2words && window.n2words[exportName];
        if (typeof converter === 'function') {
          resolve({ toCardinal: converter });
        } else {
          reject(new Error(`Number words are unavailable for ${locale}`));
        }
      };
      script.onerror = () => {
        script.remove();
        reject(new Error(`Could not load number words for ${locale}`));
      };
      document.head.appendChild(script);
    });
  }

  async function loadLanguageConverter(locale) {
    const converterLocale = resolveConverterLocale(locale);
    if (localeConverters.has(converterLocale)) return localeConverters.get(converterLocale);

    const candidates = [converterLocale];
    const base = converterLocale.split('-')[0];
    if (base !== converterLocale) candidates.push(base);

    for (const candidate of candidates) {
      try {
        const module = location.protocol === 'file:'
          ? await loadFileLocaleConverter(candidate)
          : await import(new URL(`vendor/n2words/${candidate}.js`, document.baseURI).href);
        if (typeof module.toCardinal === 'function') {
          localeConverters.set(converterLocale, module);
          return module;
        }
      } catch {
        // Try the next supported bare/base locale.
      }
    }
    return null;
  }

  function normalizeNumericString(value) {
    if (value === null || value === undefined || value === '') return '0';
    return String(value).replace(/,/g, '').trim();
  }

  function formatLocaleNumber(value, useGrouping = true) {
    const number = Number(normalizeNumericString(value));
    if (!Number.isFinite(number)) return String(value);
    try {
      return new Intl.NumberFormat(state.language, {
        useGrouping,
        numberingSystem: 'latn',
        maximumFractionDigits: 12
      }).format(number);
    } catch {
      return String(value);
    }
  }

  function getNativeNumberingSystem(locale) {
    const language = locale.split('-')[0].toLowerCase();
    const systems = {
      ar: 'arab',
      bn: 'beng',
      fa: 'arabext',
      gu: 'gujr',
      hi: 'deva',
      kn: 'knda',
      km: 'khmr',
      lo: 'laoo',
      mr: 'deva',
      my: 'mymr',
      ne: 'deva',
      or: 'orya',
      pa: 'guru',
      th: 'thai',
      te: 'telu',
      ur: 'arab'
    };
    return systems[language];
  }

  function nativeLocaleDigits(value) {
    const normalized = normalizeNumericString(value);
    const number = Number(normalized);
    if (!Number.isFinite(number)) return String(value);
    if (state.language.startsWith('ta')) {
      return numberToTamilInfo(normalized).tamilDigits.replace(/,/g, '');
    }
    try {
      const numberingSystem = getNativeNumberingSystem(state.language);
      return new Intl.NumberFormat(state.language, {
        useGrouping: false,
        ...(numberingSystem ? { numberingSystem } : {}),
        maximumFractionDigits: 12
      }).format(number);
    } catch {
      return String(value);
    }
  }

  function nativeLocaleFormatted(value) {
    if (state.language.startsWith('ta')) {
      return numberToTamilInfo(normalizeNumericString(value)).tamilDigits;
    }
    const number = Number(normalizeNumericString(value));
    if (!Number.isFinite(number)) return String(value);
    try {
      const numberingSystem = getNativeNumberingSystem(state.language);
      return new Intl.NumberFormat(state.language, {
        useGrouping: true,
        ...(numberingSystem ? { numberingSystem } : {}),
        maximumFractionDigits: 12
      }).format(number);
    } catch {
      return String(value);
    }
  }

  function numberToLocaleInfo(value) {
    const converterLocale = resolveConverterLocale(state.language);
    if (converterLocale.startsWith('ta') || state.language.startsWith('ta-')) {
      const tamilInfo = numberToTamilInfo(value);
      return {
        words: tamilInfo.tamilWords,
        formatted: formatLocaleNumber(value, true),
        nativeDigits: nativeLocaleDigits(value),
        localizedFormatted: tamilInfo.tamilDigits
      };
    }

    const converter = localeConverters.get(converterLocale);
    let words = formatLocaleNumber(value, false);
    if (converter) {
      try {
        words = converter.toCardinal(normalizeNumericString(value));
      } catch {
        // Intl formatting remains a safe fallback for unsupported ranges.
      }
    }

    return {
      words,
      formatted: formatLocaleNumber(value, true),
      nativeDigits: nativeLocaleDigits(value),
      localizedFormatted: nativeLocaleFormatted(value)
    };
  }

  function populateLanguageSelect() {
    const locales = new Set(LANGUAGE_OPTIONS);
    locales.add(state.language);
    languageSelect.innerHTML = '';
    Array.from(locales)
      .sort((a, b) => getLanguageLabel(a).localeCompare(getLanguageLabel(b)))
      .forEach((locale) => {
        const option = document.createElement('option');
        option.value = locale;
        option.textContent = `${getLanguageLabel(locale)} — ${locale}`;
        option.selected = locale === state.language;
        languageSelect.appendChild(option);
      });
  }

  async function setLanguage(locale) {
    const requestToken = ++languageRequestId;
    state.language = locale;
    resetState();
    document.documentElement.lang = locale;
    document.documentElement.dir = /^(ar|fa|he|ur)(-|$)/i.test(locale) ? 'rtl' : 'ltr';
    safeSet(STORAGE_KEYS.language, locale);
    applyInterfaceLanguage();
    render();
    resetToolInputs();
    await loadLanguageConverter(locale);
    if (requestToken !== languageRequestId) return;
    if (state.errorKey) state.errorMessage = text(state.errorKey);
    if (activeToolMode === 'units' || activeToolMode === 'percent') {
      resetToolInputs();
    } else {
      render();
    }
    renderHistory();
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.history);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((entry) => entry
          && typeof entry === 'object'
          && Array.isArray(entry.tokens)
          && entry.tokens.every((token) => typeof token === 'string' || typeof token === 'number')
          && (typeof entry.result === 'string' || typeof entry.result === 'number'))
        .slice(0, 30);
    } catch {
      return [];
    }
  }

  function saveHistory() {
    safeSet(STORAGE_KEYS.history, JSON.stringify(state.history.slice(0, 30)));
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 1800);
  }

  // Precise arithmetic helper (mitigates JS float artifacts like 0.1 + 0.2)
  function compute(aStr, bStr, op) {
    const a = Number(aStr);
    const b = Number(bStr);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return { errorKey: 'calcError' };
    }

    let result;
    switch (op) {
      case '+':
        result = a + b;
        break;
      case '-':
        result = a - b;
        break;
      case '*':
        result = a * b;
        break;
      case '/':
        if (b === 0) {
          return { errorKey: 'divZero' };
        }
        result = a / b;
        break;
      case '^':
        result = Math.pow(a, b);
        break;
      default:
        return { value: bStr };
    }

    if (!Number.isFinite(result)) {
      return { errorKey: 'overflow' };
    }

    // Preserve exact integer precision for safe +, -, * results
    if ((op === '+' || op === '-' || op === '*')
      && Number.isSafeInteger(a)
      && Number.isSafeInteger(b)
      && Number.isSafeInteger(result)) {
      return { value: String(Object.is(result, -0) ? 0 : result) };
    }

    // Round cleanly to 12 significant decimal places to remove binary float noise
    const cleaned = Number.parseFloat(result.toPrecision(12));
    return { value: String(Object.is(cleaned, -0) ? 0 : cleaned) };
  }

  function operatorSymbol(token) {
    return token === '^' ? '^' : (token in OP_SYMBOLS ? OP_SYMBOLS[token] : token);
  }

  function inputDigit(digit) {
    if (state.errorMessage) {
      resetState();
    }

    if (state.justEvaluated && !state.operator) {
      state.current = digit;
      state.expressionTokens = [];
      state.justEvaluated = false;
    } else if (state.waitingForOperand) {
      state.current = digit;
      state.waitingForOperand = false;
    } else if (state.current === '0') {
      state.current = digit;
    } else if (state.current === '-0') {
      state.current = `-${digit}`;
    } else {
      const digitCount = state.current.replace(/[^0-9]/g, '').length;
      if (digitCount >= 12) {
        showToast(text('maxDigits'));
        return;
      }
      state.current += digit;
    }

    render();
  }

  function inputDecimal() {
    if (state.errorMessage) {
      resetState();
    }

    if (state.justEvaluated && !state.operator) {
      state.current = '0.';
      state.expressionTokens = [];
      state.justEvaluated = false;
    } else if (state.waitingForOperand) {
      state.current = '0.';
      state.waitingForOperand = false;
    } else if (!state.current.includes('.')) {
      state.current += '.';
    }

    render();
  }

  function inputOperator(nextOp) {
    if (state.errorMessage) {
      resetState();
    }

    // Allow changing operator before entering the next operand
    if (state.operator && state.waitingForOperand) {
      state.operator = nextOp;
      state.expressionTokens[state.expressionTokens.length - 1] = nextOp;
      render();
      return;
    }

    if (state.previous !== null && state.operator) {
      const outcome = compute(state.previous, state.current, state.operator);
      if (outcome.errorKey) {
        setError(outcome.errorKey);
        return;
      }
      state.previous = outcome.value;
      state.current = outcome.value;
      state.expressionTokens = [outcome.value, nextOp];
    } else {
      const cleanCurr = normalizeEntered(state.current);
      state.previous = cleanCurr;
      state.current = cleanCurr;
      state.expressionTokens = [cleanCurr, nextOp];
    }

    state.operator = nextOp;
    state.waitingForOperand = true;
    state.justEvaluated = false;
    render();
  }

  function normalizeEntered(str) {
    if (!str || str === '-' || str === '.') return '0';
    if (str.endsWith('.')) return str.slice(0, -1) || '0';
    return str;
  }

  function handleEquals() {
    if (state.errorMessage) {
      resetState();
      render();
      return;
    }

    if (state.operator === null || state.previous === null) {
      // Just format current cleanly
      state.current = normalizeEntered(state.current);
      state.justEvaluated = true;
      render();
      return;
    }

    const left = state.previous;
    const right = state.waitingForOperand ? state.previous : normalizeEntered(state.current);
    const op = state.operator;

    const outcome = compute(left, right, op);
    if (outcome.errorKey) {
      setError(outcome.errorKey);
      return;
    }

    const exprTokens = [left, op, right];
    state.history.unshift({
      tokens: exprTokens,
      result: outcome.value,
      timestamp: Date.now()
    });
    state.history = state.history.slice(0, 30);
    saveHistory();

    state.expressionTokens = exprTokens;
    state.current = outcome.value;
    state.previous = null;
    state.operator = null;
    state.waitingForOperand = false;
    state.justEvaluated = true;

    render();
    renderHistory();
  }

  function handlePercent() {
    if (state.errorMessage) return;
    const val = Number(normalizeEntered(state.current));
    const result = state.previous !== null && (state.operator === '+' || state.operator === '-')
      ? Number(state.previous) * (val / 100)
      : val / 100;
    const cleaned = Number.parseFloat(result.toPrecision(12));
    state.current = String(Object.is(cleaned, -0) ? 0 : cleaned);
    if (state.justEvaluated && !state.operator) {
      state.expressionTokens = [];
      state.justEvaluated = false;
    }
    state.waitingForOperand = false;
    render();
  }

  function handleNegate() {
    if (state.errorMessage) return;
    if (state.current === '0' || state.current === '0.') return;
    if (state.current.startsWith('-')) {
      state.current = state.current.slice(1);
    } else {
      state.current = `-${state.current}`;
    }
    if (state.justEvaluated && !state.operator) {
      state.expressionTokens = [];
      state.justEvaluated = false;
    }
    render();
  }

  function handleBackspace() {
    if (state.errorMessage) {
      resetState();
      render();
      return;
    }
    if (state.waitingForOperand || state.justEvaluated) {
      return;
    }
    if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith('-'))) {
      state.current = '0';
    } else {
      state.current = state.current.slice(0, -1);
    }
    render();
  }

  function resetState() {
    state.current = '0';
    state.previous = null;
    state.operator = null;
    state.waitingForOperand = false;
    state.justEvaluated = false;
    state.errorMessage = null;
    state.errorKey = null;
    state.expressionTokens = [];
    activeToolAnswer = null;
  }

  function setError(errorKey) {
    state.errorKey = errorKey;
    state.errorMessage = text(errorKey);
    state.previous = null;
    state.operator = null;
    state.waitingForOperand = false;
    state.justEvaluated = true;
    render();
  }

  function updateNumberKeys() {
    numBtns.forEach((btn) => {
      const d = Number(btn.dataset.digit);
      const info = numberToLocaleInfo(String(d));
      const wordEl = btn.querySelector('.key-word');
      const subEl = btn.querySelector('.key-sub');
      const localizedDigit = nativeLocaleDigits(String(d));
      const nativeHintEl = btn.querySelector('.key-native-hint');
      btn.querySelector('.key-hint').textContent = String(d);
      nativeHintEl.textContent = localizedDigit;
      nativeHintEl.hidden = localizedDigit === String(d);
      wordEl.textContent = info.words;
      btn.setAttribute('aria-label', localizedDigit === String(d)
        ? `${d} ${info.words}`
        : `${d}, ${localizedDigit} ${info.words}`);
      if (subEl) subEl.textContent = '';
    });
  }

  function render() {
    activeToolAnswer = null;
    updateNumberKeys();

    // Active operator highlight
    opBtns.forEach((btn) => {
      const isActive = state.operator === btn.dataset.op && state.waitingForOperand;
      btn.classList.toggle('is-active', isActive);
    });

    // Expression preview
    const activeExpressionTokens = state.operator !== null && state.previous !== null
      ? [
        state.previous,
        state.operator,
        ...(state.waitingForOperand ? [] : [state.current])
      ]
      : state.expressionTokens;
    if (activeExpressionTokens.length > 0) {
      const eqSuffix = state.justEvaluated && !state.errorMessage ? ' =' : '';
      const westernExpression = activeExpressionTokens.map((token) =>
        token in OP_SYMBOLS || token === '^' ? operatorSymbol(token) : numberToLocaleInfo(token).formatted
      ).join(' ');
      const localizedExpression = activeExpressionTokens.map((token) =>
        token in OP_SYMBOLS || token === '^' ? operatorSymbol(token) : numberToLocaleInfo(token).localizedFormatted
      ).join(' ');

      expressionLine.textContent = '';
      const westernSpan = document.createElement('span');
      westernSpan.className = 'expression-western';
      westernSpan.textContent = `${westernExpression}${eqSuffix}`;
      expressionLine.appendChild(westernSpan);

      if (localizedExpression !== westernExpression) {
        const localizedSpan = document.createElement('span');
        localizedSpan.className = 'expression-native';
        localizedSpan.textContent = `${localizedExpression}${eqSuffix}`;
        expressionLine.appendChild(localizedSpan);
      }
    } else {
      expressionLine.textContent = '';
    }

    // Error state
    if (state.errorMessage) {
      primaryOutput.textContent = text(state.errorKey);
      primaryOutput.className = 'primary-output is-error is-long';
      secondaryOutput.textContent = '';
      return;
    }

    const info = numberToLocaleInfo(state.current);
    const mainText = info.words;
    primaryOutput.textContent = mainText;
    primaryOutput.className = 'primary-output';
    if (mainText.length > 38) {
      primaryOutput.classList.add('is-xlong');
    } else if (mainText.length > 22) {
      primaryOutput.classList.add('is-long');
    }

    secondaryOutput.textContent = '';
    const westernNumber = document.createElement('span');
    westernNumber.className = 'secondary-western';
    westernNumber.textContent = info.formatted;
    secondaryOutput.appendChild(westernNumber);

    if (info.localizedFormatted !== info.formatted) {
      const localizedNumber = document.createElement('span');
      localizedNumber.className = 'secondary-native';
      localizedNumber.textContent = info.localizedFormatted;
      secondaryOutput.appendChild(localizedNumber);
    }
  }

  function renderToolAnswer(expression, result, detail = '') {
    activeToolAnswer = { expression, result, detail, mode: activeToolMode };
    expressionLine.textContent = '';
    const expressionSpan = document.createElement('span');
    expressionSpan.className = 'expression-western';
    expressionSpan.textContent = expression;
    expressionLine.appendChild(expressionSpan);

    primaryOutput.textContent = result;
    primaryOutput.className = 'primary-output';
    if (result.length > 38) {
      primaryOutput.classList.add('is-xlong');
    } else if (result.length > 22) {
      primaryOutput.classList.add('is-long');
    }
    secondaryOutput.textContent = detail;
  }

  function renderHistory() {
    numberGuideGrid.textContent = '';
    let hasDistinctLocalizedDigits = false;
    for (let digit = 0; digit <= 9; digit += 1) {
      const info = numberToLocaleInfo(String(digit));
      const item = document.createElement('div');
      item.className = 'number-guide-item';
      item.textContent = `${info.localizedFormatted} = ${digit}`;
      numberGuideGrid.appendChild(item);
      hasDistinctLocalizedDigits = hasDistinctLocalizedDigits
        || info.localizedFormatted !== info.formatted;
    }
    numberGuide.hidden = !hasDistinctLocalizedDigits;

    if (state.history.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'history-empty';
      const emptyTitle = document.createElement('span');
      emptyTitle.className = 'empty-ta';
      emptyTitle.textContent = text('empty');
      const emptyHint = document.createElement('span');
      emptyHint.className = 'empty-en';
      emptyHint.textContent = text('emptyHint');
      emptyDiv.append(emptyTitle, emptyHint);
      historyList.replaceChildren(emptyDiv);
      return;
    }

    historyList.replaceChildren();
    state.history.forEach((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';
      const resInfo = numberToLocaleInfo(entry.result);

      const exprDiv = document.createElement('div');
      exprDiv.className = 'hist-expr';
      const localizedExpression = entry.tokens.map((token) =>
        token in OP_SYMBOLS || token === '^' ? operatorSymbol(token) : numberToLocaleInfo(token).localizedFormatted
      ).join(' ');
      const westernExpression = entry.tokens.map((token) =>
        token in OP_SYMBOLS || token === '^' ? operatorSymbol(token) : numberToLocaleInfo(token).formatted
      ).join(' ');
      exprDiv.textContent = localizedExpression;

      const resDiv = document.createElement('div');
      resDiv.className = 'hist-result-ta';
      resDiv.textContent = resInfo.words;

      const metaDiv = document.createElement('div');
      metaDiv.className = 'hist-meta';
      metaDiv.textContent = `${localizedExpression} = ${resInfo.localizedFormatted}`;
      const westernMetaText = `${westernExpression} = ${resInfo.formatted}`;
      const westernMetaDiv = document.createElement('div');
      westernMetaDiv.className = 'hist-western';
      westernMetaDiv.textContent = westernMetaText;

      btn.appendChild(exprDiv);
      btn.appendChild(resDiv);
      btn.appendChild(metaDiv);
      if (westernMetaText !== metaDiv.textContent) {
        btn.appendChild(westernMetaDiv);
      }

      btn.addEventListener('click', () => {
        state.errorMessage = null;
        state.errorKey = null;
        state.current = entry.result;
        state.previous = null;
        state.operator = null;
        state.waitingForOperand = false;
        state.justEvaluated = true;
        state.expressionTokens = entry.tokens;
        render();
        showToast(text('historyLoaded'));
      });

      historyList.appendChild(btn);
    });
  }

  const UNIT_DEFINITIONS = {
    length: {
      nm: 1e-9, 'µm': 1e-6, mm: 0.001, cm: 0.01, m: 1, km: 1000,
      in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, nmi: 1852
    },
    mass: {
      'µg': 1e-6, mg: 0.001, g: 1, kg: 1000, tonne: 1000000,
      oz: 28.349523125, lb: 453.59237, stone: 6350.29318
    },
    volume: {
      'mL': 0.001, L: 1, 'm³': 1000, tsp: 0.00492892159375,
      tbsp: 0.01478676478125, 'US fl oz': 0.0295735295625,
      cup: 0.2365882365, 'US pt': 0.473176473, 'US qt': 0.946352946,
      'US gal': 3.785411784, 'Imp gal': 4.54609
    },
    area: {
      'mm²': 1e-6, 'cm²': 0.0001, 'm²': 1, 'km²': 1000000,
      hectare: 10000, are: 100, cent: 40.468564224, acre: 4046.8564224,
      'in²': 0.00064516, 'ft²': 0.09290304, 'yd²': 0.83612736,
      'mi²': 2589988.110336
    },
    time: {
      ns: 1e-9, 'µs': 1e-6, ms: 0.001, s: 1, min: 60, h: 3600,
      day: 86400, week: 604800, yr: 31557600
    },
    speed: {
      'cm/s': 0.01, 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704,
      'ft/s': 0.3048, knot: 1852 / 3600
    },
    frequency: { Hz: 1, kHz: 1000, MHz: 1e6, GHz: 1e9 },
    pressure: {
      Pa: 1, kPa: 1000, bar: 100000, mbar: 100, atm: 101325,
      psi: 6894.757293168, 'mmHg': 133.322387415
    },
    energy: {
      J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600,
      kWh: 3600000, eV: 1.602176634e-19
    },
    power: { W: 1, kW: 1000, MW: 1e6, hp: 745.699871582 },
    data: {
      bit: 0.125, B: 1, kB: 1000, MB: 1e6, GB: 1e9, TB: 1e12,
      KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776
    }
  };
  const UNIT_DISPLAY_NAMES = {
    nmi: 'nmi (nautical mile)',
    yr: 'year (365.25 days)',
    hectare: 'Hectares (ha)',
    are: 'Ares (a)',
    cent: 'Cents (1/100 acre)'
  };

  function preciseNumber(value) {
    if (!Number.isFinite(value)) return null;
    return String(Number.parseFloat(value.toPrecision(12)));
  }

  function populateUnitOptions(shouldUpdate = true) {
    const category = unitCategory.value;
    const units = category === 'temperature'
      ? ['°C', '°F', 'K']
      : Object.keys(UNIT_DEFINITIONS[category]);
    const previousFrom = unitFrom.value;
    const previousTo = unitTo.value;
    [unitFrom, unitTo].forEach((select) => {
      select.replaceChildren();
      units.forEach((unit) => {
        const option = document.createElement('option');
        option.value = unit;
        option.textContent = UNIT_DISPLAY_NAMES[unit] || unit;
        select.appendChild(option);
      });
    });
    unitFrom.value = units.includes(previousFrom) ? previousFrom : units[0];
    unitTo.value = units.includes(previousTo) ? previousTo : units[Math.min(1, units.length - 1)];
    if (shouldUpdate) updateUnitResult();
  }

  function convertTemperature(value, from, to) {
    const celsius = from === '°C' ? value : from === '°F' ? (value - 32) * (5 / 9) : value - 273.15;
    return to === '°C' ? celsius : to === '°F' ? celsius * (9 / 5) + 32 : celsius + 273.15;
  }

  function updateUnitResult() {
    const value = Number(unitValue.value);
    if (unitValue.value.trim() === '' || !Number.isFinite(value)) {
      unitResult.textContent = 'Enter a valid number';
      if (activeToolMode === 'units') {
        renderToolAnswer('Unit conversion', 'Enter a valid number');
      }
      return;
    }
    const converted = unitCategory.value === 'temperature'
      ? convertTemperature(value, unitFrom.value, unitTo.value)
      : value * UNIT_DEFINITIONS[unitCategory.value][unitFrom.value]
        / UNIT_DEFINITIONS[unitCategory.value][unitTo.value];
    const result = preciseNumber(converted);
    unitResult.textContent = result === null
      ? 'Result out of range'
      : `${unitValue.value} ${unitFrom.value} = ${result} ${unitTo.value}`;
    if (activeToolMode === 'units') {
      renderToolAnswer(
        `${unitValue.value} ${unitFrom.value} =`,
        result === null ? 'Result out of range' : result,
        result === null ? '' : unitTo.value
      );
    }
  }

  function updatePercentageResults(event) {
    const read = (id) => {
      const input = document.getElementById(id);
      return input.value.trim() === '' ? NaN : Number(input.value);
    };
    const resultOf = read('percentRate') * read('percentBase') / 100;
    const ratioBase = read('percentWhole');
    const ratio = ratioBase === 0 ? NaN : read('percentPart') / ratioBase * 100;
    const changeBase = read('percentOld');
    const change = changeBase === 0 ? NaN : (read('percentNew') - changeBase) / Math.abs(changeBase) * 100;
    document.getElementById('percentOfResult').textContent =
      preciseNumber(resultOf) === null ? 'Enter valid numbers' : `= ${preciseNumber(resultOf)}`;
    document.getElementById('percentRatioResult').textContent =
      preciseNumber(ratio) === null ? 'Enter valid numbers (total cannot be zero)' : `= ${preciseNumber(ratio)}%`;
    document.getElementById('percentChangeResult').textContent =
      preciseNumber(change) === null ? 'Enter valid numbers (starting value cannot be zero)' : `= ${preciseNumber(change)}%`;

    if (activeToolMode !== 'percent') return;

    const changedInput = event && event.target ? event.target.id : '';
    const rate = read('percentRate');
    const base = read('percentBase');
    const part = read('percentPart');
    const whole = read('percentWhole');
    const oldVal = read('percentOld');
    const newVal = read('percentNew');

    let expression = Number.isFinite(rate) && Number.isFinite(base)
      ? `${rate}% of ${base} =`
      : 'Percentage calculation';
    let result = preciseNumber(resultOf);
    let detail = '';
    if (changedInput === 'percentPart' || changedInput === 'percentWhole') {
      expression = Number.isFinite(part) && Number.isFinite(whole)
        ? `${part} is what % of ${whole} =`
        : 'Percentage ratio';
      result = preciseNumber(ratio);
      detail = result === null ? '' : '%';
    } else if (changedInput === 'percentOld' || changedInput === 'percentNew') {
      expression = Number.isFinite(oldVal) && Number.isFinite(newVal)
        ? `Change from ${oldVal} to ${newVal} =`
        : 'Percentage change';
      result = preciseNumber(change);
      detail = result === null ? '' : '%';
    }
    renderToolAnswer(expression, result === null ? 'Enter valid numbers' : result, detail);
  }

  function applyScientificFunction(name) {
    if (state.errorMessage) return;
    if (name === 'power') {
      inputOperator('^');
      return;
    }
    const operand = normalizeEntered(state.current);
    let value = Number(normalizeEntered(state.current));
    if (name === 'pi') value = Math.PI;
    else if (name === 'e') value = Math.E;
    else if (name === 'sqrt') value = Math.sqrt(value);
    else if (name === 'square') value *= value;
    else if (name === 'reciprocal') {
      if (value === 0) {
        setError('divZero');
        return;
      }
      value = 1 / value;
    } else if (name === 'sin') value = Math.sin(value * Math.PI / 180);
    else if (name === 'cos') value = Math.cos(value * Math.PI / 180);
    else if (name === 'tan') {
      const radians = value * Math.PI / 180;
      if (Math.abs(Math.cos(radians)) < 1e-12) {
        setError('calcError');
        return;
      }
      value = Math.tan(radians);
    } else if (name === 'log') value = Math.log10(value);
    else if (name === 'ln') value = Math.log(value);
    else if (name === 'factorial') {
      if (!Number.isInteger(value) || value < 0 || value > 170) {
        setError('calcError');
        return;
      }
      let factorial = 1;
      for (let factor = 2; factor <= value; factor += 1) factorial *= factor;
      value = factorial;
    }

    const result = preciseNumber(value);
    if (result === null) {
      setError('calcError');
      return;
    }
    state.current = result;
    state.previous = null;
    state.operator = null;
    state.waitingForOperand = false;
    state.justEvaluated = true;
    state.expressionTokens = [];
    render();
    const expression = name === 'pi' ? 'π =' : name === 'e' ? 'e =' :
      name === 'sqrt' ? `√(${operand}) =` :
        name === 'square' ? `(${operand})² =` :
          name === 'reciprocal' ? `1/(${operand}) =` :
            name === 'factorial' ? `${operand}! =` :
              `${name}(${operand}${['sin', 'cos', 'tan'].includes(name) ? '°' : ''}) =`;
    renderToolAnswer(expression, result);
  }

  function resetToolInputs() {
    unitCategory.value = 'length';
    unitValue.value = '1';
    populateUnitOptions(false);
    unitFrom.value = 'm';
    unitTo.value = 'km';
    updateUnitResult();

    document.getElementById('percentRate').value = '15';
    document.getElementById('percentBase').value = '200';
    document.getElementById('percentPart').value = '30';
    document.getElementById('percentWhole').value = '200';
    document.getElementById('percentOld').value = '100';
    document.getElementById('percentNew').value = '125';
    updatePercentageResults();
  }

  function setToolMode(mode) {
    const modeChanged = activeToolMode !== mode;
    activeToolMode = mode;
    toolTabs.forEach((button) => {
      const active = button.dataset.tool === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    scientificKeys.hidden = mode !== 'scientific';
    unitPanel.hidden = mode !== 'units';
    percentagePanel.hidden = mode !== 'percent';
    keypad.hidden = mode === 'units' || mode === 'percent';
    if (modeChanged) {
      resetState();
      render();
      resetToolInputs();
    }
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    safeSet(STORAGE_KEYS.theme, theme);
  }

  function applyHints(show) {
    state.showHints = show;
    document.body.classList.toggle('hide-hints', !show);
    toggleHintsBtn.setAttribute('aria-pressed', String(show));
    safeSet(STORAGE_KEYS.hints, String(show));
  }

  function syncHistoryPanelWithViewport() {
    const isMobile = mobileHistoryLayout.matches;
    if (isMobile) {
      workspaceGrid.classList.remove('history-collapsed');
      historyPanel.classList.toggle('is-open', true);
      historyToggleBtn.setAttribute('aria-expanded', 'true');
    } else {
      historyPanel.classList.remove('is-open');
      const isExpanded = !workspaceGrid.classList.contains('history-collapsed');
      historyToggleBtn.setAttribute('aria-expanded', String(isExpanded));
    }
  }

  function pulseKey(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.add('is-pressed');
    setTimeout(() => el.classList.remove('is-pressed'), 110);
  }

  // Event listeners
  numBtns.forEach((btn) => {
    btn.addEventListener('click', () => inputDigit(btn.dataset.digit));
  });

  opBtns.forEach((btn) => {
    btn.addEventListener('click', () => inputOperator(btn.dataset.op));
  });

  document.querySelector('[data-action="decimal"]').addEventListener('click', inputDecimal);
  document.querySelector('[data-action="clear"]').addEventListener('click', () => {
    resetState();
    render();
  });
  document.querySelector('[data-action="backspace"]').addEventListener('click', handleBackspace);
  document.querySelector('[data-action="negate"]').addEventListener('click', handleNegate);
  document.querySelector('[data-action="percent"]').addEventListener('click', handlePercent);
  document.querySelector('[data-action="equals"]').addEventListener('click', handleEquals);

  toolTabs.forEach((button) => {
    button.addEventListener('click', () => setToolMode(button.dataset.tool));
  });
  scientificKeys.addEventListener('click', (event) => {
    const button = event.target.closest('[data-scientific]');
    if (button) applyScientificFunction(button.dataset.scientific);
  });
  unitCategory.addEventListener('change', () => populateUnitOptions(true));
  [unitValue, unitFrom, unitTo].forEach((element) => {
    element.addEventListener('input', updateUnitResult);
    element.addEventListener('change', updateUnitResult);
  });
  percentagePanel.addEventListener('input', updatePercentageResults);

  languageSelect.addEventListener('change', () => {
    setLanguage(languageSelect.value);
  });

  themeToggleBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  toggleHintsBtn.addEventListener('click', () => {
    applyHints(!state.showHints);
  });

  historyToggleBtn.addEventListener('click', () => {
    if (mobileHistoryLayout.matches) {
      const isOpen = historyPanel.classList.toggle('is-open');
      historyToggleBtn.setAttribute('aria-expanded', String(isOpen));
      return;
    }
    const isCollapsed = workspaceGrid.classList.toggle('history-collapsed');
    historyToggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
  });

  clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    saveHistory();
    renderHistory();
    showToast(text('historyCleared'));
  });

  function copyFallback(value) {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand('copy');
    } finally {
      textarea.remove();
    }
  }

  function capitalizeFirst(value, locale) {
    if (!value) return value;
    const [first, ...rest] = Array.from(String(value));
    if (!first) return value;
    try {
      return first.toLocaleUpperCase(locale) + rest.join('');
    } catch {
      return first.toUpperCase() + rest.join('');
    }
  }

  function getActiveOutputText(forSpeech = false) {
    if (state.errorMessage) return state.errorMessage;
    if (activeToolAnswer && (activeToolMode === 'units' || activeToolMode === 'percent')) {
      const suffix = activeToolAnswer.detail ? ` ${activeToolAnswer.detail}` : '';
      return forSpeech
        ? `${activeToolAnswer.result}${suffix}`
        : `${activeToolAnswer.expression} ${activeToolAnswer.result}${suffix}`.trim();
    }
    const info = numberToLocaleInfo(state.current);
    if (activeToolAnswer && activeToolMode === 'scientific') {
      return forSpeech ? activeToolAnswer.result : `${activeToolAnswer.expression} ${activeToolAnswer.result}`.trim();
    }
    return forSpeech
      ? info.words
      : `${capitalizeFirst(info.words, state.language)} — ${info.localizedFormatted}`;
  }

  copyBtn.addEventListener('click', async () => {
    const copyText = getActiveOutputText(false);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(copyText);
      } else if (!copyFallback(copyText)) {
        throw new Error('Clipboard API unavailable');
      }
      showToast(text('copied'));
    } catch {
      try {
        if (copyFallback(copyText)) {
          showToast(text('copied'));
          return;
        }
      } catch {
        // Fall through to failure toast
      }
      showToast(text('copyFail'));
    }
  });

  speakBtn.addEventListener('click', async () => {
    if (speakBtn.disabled) return;
    speakBtn.disabled = true;
    let audioContext = null;
    const speechText = getActiveOutputText(true);

    try {
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) throw new Error('Web Audio is not available');

      audioContext = new AudioContextConstructor();
      await audioContext.resume();
      const audio = await synthesizeOfflineSpeech(state.language, speechText);
      const audioBuffer = await audioContext.decodeAudioData(audio);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);

      const playbackEnded = new Promise((resolve, reject) => {
        source.addEventListener('ended', resolve, { once: true });
        try {
          source.start();
          showToast(text('speaking'));
        } catch (error) {
          reject(error);
        }
      });
      await playbackEnded;
    } catch (error) {
      if (error.code !== 'unsupported') {
        console.error('Speech playback failed:', error);
      }
      showToast(text('noSpeech'));
    } finally {
      if (audioContext && audioContext.state !== 'closed') {
        try {
          await audioContext.close();
        } catch (error) {
          console.error('Could not close the offline speech audio context:', error);
        }
      }
      speakBtn.disabled = false;
    }
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLElement
      && (e.target.matches('input, textarea, select') || e.target.isContentEditable)) {
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;

    if (key >= '0' && key <= '9') {
      e.preventDefault();
      inputDigit(key);
      pulseKey(`.key-num[data-digit="${key}"]`);
    } else if (key === '.') {
      e.preventDefault();
      inputDecimal();
      pulseKey('[data-action="decimal"]');
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      e.preventDefault();
      inputOperator(key);
      pulseKey(`.key-op[data-op="${key}"]`);
    } else if (key === '%') {
      e.preventDefault();
      handlePercent();
      pulseKey('[data-action="percent"]');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      handleEquals();
      pulseKey('[data-action="equals"]');
    } else if (key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
      pulseKey('[data-action="backspace"]');
    } else if (key === 'Escape' || key === 'Delete') {
      e.preventDefault();
      resetState();
      render();
      pulseKey('[data-action="clear"]');
    }
  });

  // Initialize
  applyTheme(state.theme);
  applyHints(state.showHints);
  syncHistoryPanelWithViewport();
  mobileHistoryLayout.addEventListener('change', syncHistoryPanelWithViewport);
  document.documentElement.lang = state.language;
  document.documentElement.dir = /^(ar|fa|he|ur)(-|$)/i.test(state.language) ? 'rtl' : 'ltr';
  populateLanguageSelect();
  populateUnitOptions();
  updatePercentageResults();
  setToolMode('basic');
  loadLanguageConverter(state.language).then(() => {
    applyInterfaceLanguage();
    render();
    renderHistory();
  });
  applyInterfaceLanguage();
  render();
  renderHistory();
})();
