/**
 * Four focused headed Playwright scenarios:
 * 2 positive arithmetic flows and 2 negative/edge flows.
 */

'use strict';

const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const SCREENSHOTS_DIR = process.env.SCREENSHOTS_DIR || path.join(process.cwd(), 'screenshots', 'focused');
const SLOW_MO = Number(process.env.SLOW_MO ?? 100);

async function clickDigit(page, digit) {
  await page.click(`.key-num[data-digit="${digit}"]`);
}

async function enterNumber(page, value) {
  for (const char of String(value)) {
    if (char === '.') {
      await page.click('[data-action="decimal"]');
    } else if (char === '-') {
      await page.click('[data-action="negate"]');
    } else {
      await clickDigit(page, char);
    }
  }
}

async function replaceInputWithKeyboard(page, selector, value) {
  await page.locator(selector).click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(String(value));
}

async function clickOperator(page, operator) {
  await page.click(`.key-op[data-op="${operator}"]`);
}

async function getDisplay(page) {
  return page.evaluate(() => ({
    expression: document.getElementById('expressionLine').innerText.trim(),
    primary: document.getElementById('primaryOutput').textContent.trim(),
    secondary: document.querySelector('#secondaryOutput .secondary-native')?.textContent.trim()
      || document.querySelector('#secondaryOutput .secondary-western')?.textContent.trim()
      || '',
    secondaryText: document.getElementById('secondaryOutput').innerText.trim(),
    western: document.querySelector('#secondaryOutput .secondary-western')?.textContent.trim() || '',
    toast: document.getElementById('toast').textContent.trim(),
    primaryClass: document.getElementById('primaryOutput').className
  }));
}

async function resetApp(page) {
  await page.click('[data-tool="basic"]');
  await page.click('[data-action="clear"]');
  await page.selectOption('#languageSelect', 'ta-IN');
  await page.waitForTimeout(300);
}

const tests = [
  {
    id: 'P16',
    name: 'Positive: 6.5 + 3.5 equals 10',
    positive: true,
    async run(page) {
      await enterNumber(page, '6.5');
      await clickOperator(page, '+');
      await enterNumber(page, '3.5');
      await page.click('[data-action="equals"]');

      const display = await getDisplay(page);
      assert.equal(display.primary, 'பத்து');
      assert.equal(display.secondary, '௧௦');
      assert.equal(display.western, '10');
      assert.equal(display.secondaryText, '10\n௧௦');
      return '6.5 + 3.5 = 10';
    }
  },
  {
    id: 'P17',
    name: 'Positive: Tamil 12 × 5 displays Tamil words and digits',
    positive: true,
    async run(page) {
      await enterNumber(page, '12');
      await clickOperator(page, '*');
      await enterNumber(page, '5');
      await page.click('[data-action="equals"]');

      const display = await getDisplay(page);
      assert.equal(display.primary, 'அறுபது');
      assert.equal(display.secondary, '௬௦');
      assert.equal(display.western, '60');
      assert.equal(display.secondaryText, '60\n௬௦');
      assert.equal(display.expression, '12 × 5 =\n௧௨ × ௫ =');
      for (const [digit, localizedDigit] of [['1', '௧'], ['2', '௨'], ['3', '௩']]) {
        assert.equal(
          await page.locator(`.key-num[data-digit="${digit}"] .key-hint`).innerText(),
          digit
        );
        assert.equal(
          await page.locator(`.key-num[data-digit="${digit}"] .key-native-hint`).innerText(),
          localizedDigit
        );
      }
      return '12 × 5 = அறுபது (௬௦)';
    }
  },
  {
    id: 'P18',
    name: 'Positive: English language produces English number words',
    positive: true,
    async run(page) {
      await page.selectOption('#languageSelect', 'en-US');
      await page.waitForTimeout(300);
      await enterNumber(page, '25');

      const display = await getDisplay(page);
      assert.equal(display.primary, 'twenty-five');
      assert.equal(display.secondary, '25');
      assert.equal(display.secondaryText, '25');
      assert.equal(await page.$eval('#languageSelect', (select) => select.value), 'en-US');
      const keyLabel = await page.$eval('.key-num[data-digit="2"]', (button) => button.getAttribute('aria-label'));
      assert.equal(keyLabel, '2 two');
      const visibleText = (await page.locator('body').innerText())
        .split('\n')
        .filter((line) => !line.includes(' — '))
        .join('\n');
      assert.ok(!/[\u0B80-\u0BFF]/.test(visibleText), `English UI should not display Tamil text: ${visibleText}`);
      assert.equal(await page.locator('#historyTitle').innerText(), 'History');
      assert.equal(await page.locator('#clearHistoryBtn').innerText(), 'Clear');
      return 'English locale: 25 = twenty-five';
    }
  },
  {
    id: 'P19',
    name: 'Positive: selected language persists after reload',
    positive: true,
    async run(page) {
      await page.selectOption('#languageSelect', 'hi-IN');
      await page.waitForTimeout(300);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#languageSelect');
      await page.waitForTimeout(300);

      const language = await page.$eval('#languageSelect', (select) => select.value);
      assert.equal(language, 'hi-IN');
      const localizedZero = await getDisplay(page);
      assert.equal(localizedZero.secondary, '०');
      assert.equal(localizedZero.western, '0');
      assert.equal(localizedZero.secondaryText, '0\n०');
      const localizedKey = await page.$eval('.key-num[data-digit="2"]', (button) => button.getAttribute('aria-label'));
      assert.equal(localizedKey, '2, २ दो');
      for (const [digit, localizedDigit] of [['1', '१'], ['2', '२'], ['3', '३']]) {
        assert.equal(
          await page.locator(`.key-num[data-digit="${digit}"] .key-hint`).innerText(),
          digit
        );
        assert.equal(
          await page.locator(`.key-num[data-digit="${digit}"] .key-native-hint`).innerText(),
          localizedDigit
        );
      }
      assert.equal(await page.locator('#historyTitle').innerText(), 'इतिहास');
      assert.equal(await page.locator('#clearHistoryBtn').innerText(), 'मिटाएँ');
      return 'Reload preserved hi-IN as the default language';
    }
  },
  {
    id: 'P20',
    name: 'Positive: every supported locale has localized interface strings',
    positive: true,
    async run(page) {
      const fallbacks = await page.evaluate(() => {
        const keys = [
          'language', 'history', 'clear', 'empty', 'emptyHint', 'speak', 'copy',
          'hints', 'historyToggle', 'theme', 'divZero', 'calcError', 'overflow',
          'maxDigits', 'copied', 'copyFail', 'noSpeech', 'speaking', 'historyLoaded',
          'historyCleared'
        ];
        return Array.from(document.querySelectorAll('#languageSelect option'))
          .filter((option) => !option.value.startsWith('en'))
          .flatMap((option) => keys
            .filter((key) => window.CalculatorUI.get(option.value, key) === window.CalculatorUI.get('en-US', key))
            .map((key) => `${option.value}:${key}`));
      });

      assert.deepEqual(fallbacks, []);
      return 'All selectable language variants have localized UI strings';
    }
  },
  {
    id: 'P21',
    name: 'Positive: calculation and localized UI verified for every locale',
    positive: true,
    async run(page) {
      const locales = await page.locator('#languageSelect option').evaluateAll((options) =>
        options.map((option) => option.value)
      );
      const speechVoices = await page.evaluate((selectedLocales) => new Promise((resolve, reject) => {
        const worker = new Worker(new URL('tts-worker.js', document.baseURI), { type: 'module' });
        const voices = {};
        worker.addEventListener('message', ({ data }) => {
          if (data.type !== 'checked') return;
          voices[selectedLocales[data.id]] = data.voice;
          if (Object.keys(voices).length === selectedLocales.length) {
            worker.terminate();
            resolve(voices);
          }
        });
        worker.addEventListener('error', (event) => {
          worker.terminate();
          reject(new Error(event.message));
        }, { once: true });
        selectedLocales.forEach((locale, id) => worker.postMessage({ type: 'check', id, locale }));
      }), locales);
      assert.deepEqual(
        Object.keys(speechVoices).filter((locale) => !speechVoices[locale]).sort(),
        []
      );
      assert.equal(speechVoices['ta-IN'], 'ta+f2');
      assert.equal(speechVoices['hi-IN'], 'hi+f2');
      assert.equal(speechVoices['fil-PH'], 'en-us+f2');
      assert.equal(speechVoices['ha-NG'], 'en-us+f2');
      assert.equal(speechVoices['yo-NG'], 'en-us+f2');

      for (const locale of locales) {
        await page.selectOption('#languageSelect', locale);
        await page.waitForFunction((selectedLocale) =>
          document.documentElement.lang === selectedLocale &&
          document.getElementById('historyTitle').textContent ===
            window.CalculatorUI.get(selectedLocale, 'history'),
        locale);

        const expected = await page.evaluate(async (selectedLocale) => {
          if (selectedLocale.startsWith('ta')) {
            return { result: 'மூன்று', digitWord: 'இரண்டு' };
          }
          const converterLocale = selectedLocale.startsWith('zh-')
            ? (selectedLocale.includes('Hant') ? 'zh-Hant-TW' : 'zh-Hans-CN')
            : selectedLocale.startsWith('pt-')
              ? (selectedLocale.toLowerCase().startsWith('pt-br') ? 'pt-BR' : 'pt-PT')
              : selectedLocale.startsWith('sr-')
                ? (selectedLocale.includes('Latn') ? 'sr-Latn-RS' : 'sr-Cyrl-RS')
                : selectedLocale;
          const module = await import(`/node_modules/n2words/src/${converterLocale}.js`);
          return {
            result: module.toCardinal('3'),
            digitWord: module.toCardinal('2')
          };
        }, locale);

        await page.waitForFunction((expectedWords) =>
          document.querySelector('.key-num[data-digit="2"]')
            .getAttribute('aria-label').endsWith(expectedWords.digitWord),
        expected);

        await page.evaluate(() => {
          document.querySelector('[data-action="clear"]').click();
          document.querySelector('.key-num[data-digit="2"]').click();
          document.querySelector('.key-op[data-op="+"]').click();
          document.querySelector('.key-num[data-digit="1"]').click();
          document.querySelector('[data-action="equals"]').click();
        });

        await page.waitForFunction((expectedWords) =>
          document.getElementById('primaryOutput').textContent.trim() === expectedWords.result,
        expected);
        assert.equal(await page.locator('#secondaryOutput .secondary-western').innerText(), '3');
        for (const digit of ['1', '2', '3']) {
          assert.equal(
            await page.locator(`.key-num[data-digit="${digit}"] .key-hint`).innerText(),
            digit,
            `${locale} keypad should retain Western digit ${digit}`
          );
        }
        assert.ok(
          (await page.locator('#expressionLine').innerText()).includes('2 + 1 ='),
          `${locale} expression should include Western digits`
        );
        assert.ok(
          (await page.locator('.history-item').first().innerText()).includes('2 + 1 = 3'),
          `${locale} history should include Western digits`
        );
        assert.equal(await page.locator('#clearHistoryBtn').innerText(),
          await page.evaluate((selectedLocale) => window.CalculatorUI.get(selectedLocale, 'clear'), locale));
        const accessibleLabels = await page.evaluate(() => ({
          hints: document.getElementById('toggleHintsBtn').getAttribute('aria-label'),
          history: document.getElementById('historyToggleBtn').getAttribute('aria-label'),
          theme: document.getElementById('themeToggleBtn').getAttribute('aria-label'),
          speak: document.getElementById('speakBtn').getAttribute('aria-label'),
          copy: document.getElementById('copyBtn').getAttribute('aria-label')
        }));
        const expectedLabels = await page.evaluate((selectedLocale) => ({
          hints: window.CalculatorUI.get(selectedLocale, 'hints'),
          history: window.CalculatorUI.get(selectedLocale, 'historyToggle'),
          theme: window.CalculatorUI.get(selectedLocale, 'theme'),
          speak: window.CalculatorUI.get(selectedLocale, 'speak'),
          copy: window.CalculatorUI.get(selectedLocale, 'copy')
        }), locale);
        assert.deepEqual(accessibleLabels, expectedLabels);

        await page.click('#copyBtn');
        await page.waitForFunction(() =>
          document.getElementById('toast').textContent ===
            window.CalculatorUI.get(document.documentElement.lang, 'copied'));

        await page.click('.history-item');
        assert.equal(await page.locator('#toast').innerText(),
          await page.evaluate((selectedLocale) => window.CalculatorUI.get(selectedLocale, 'historyLoaded'), locale));
        await page.click('#clearHistoryBtn');
        assert.equal(await page.locator('#toast').innerText(),
          await page.evaluate((selectedLocale) => window.CalculatorUI.get(selectedLocale, 'historyCleared'), locale));

        await page.evaluate(() => {
          document.querySelector('[data-action="clear"]').click();
          for (const digit of '1234567890123') {
            document.querySelector(`.key-num[data-digit="${digit}"]`).click();
          }
        });
        assert.equal(await page.locator('#toast').innerText(),
          await page.evaluate((selectedLocale) => window.CalculatorUI.get(selectedLocale, 'maxDigits'), locale));

        await page.evaluate(() => {
          document.querySelector('[data-action="clear"]').click();
          document.querySelector('.key-num[data-digit="1"]').click();
          document.querySelector('.key-op[data-op="/"]').click();
          document.querySelector('.key-num[data-digit="0"]').click();
          document.querySelector('[data-action="equals"]').click();
        });
        await page.waitForFunction((selectedLocale) =>
          document.getElementById('primaryOutput').textContent.trim() ===
            window.CalculatorUI.get(selectedLocale, 'divZero'),
        locale);
      }

      return `Offline speech voice map covers ${locales.length}/${locales.length} selectable locales`;
    }
  },
  {
    id: 'P22',
    name: 'Positive: calculator icon is used for brand and favicon',
    positive: true,
    async run(page) {
      assert.equal(await page.locator('.brand-mark svg').count(), 1);
      assert.equal(await page.locator('.brand-mark').innerText(), '');
      const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
      assert.ok(favicon.startsWith('data:image/svg+xml,'));
      const faviconSvg = decodeURIComponent(favicon.slice(favicon.indexOf(',') + 1));
      assert.ok(faviconSvg.includes('<rect'));
      assert.ok(faviconSvg.includes('<circle'));
      return 'Calculator icon is visible in the brand and encoded in the favicon';
    }
  },
  {
    id: 'P23',
    name: 'Positive: speaker plays for every selectable language',
    positive: true,
    async run(page) {
      const locales = await page.locator('#languageSelect option').evaluateAll((options) =>
        options.map((option) => option.value)
      );
      for (const locale of locales) {
        console.log(`  Speaker check: ${locale}`);
        await page.selectOption('#languageSelect', locale);
        await page.waitForFunction((selectedLocale) =>
          document.documentElement.lang === selectedLocale &&
          document.getElementById('historyTitle').textContent ===
            window.CalculatorUI.get(selectedLocale, 'history'),
        locale, { timeout: 5000 });
        const expectedDigitWord = await page.evaluate(async (selectedLocale) => {
          if (selectedLocale.startsWith('ta')) return 'இரண்டு';
          const converterLocale = selectedLocale.startsWith('zh-')
            ? (selectedLocale.includes('Hant') ? 'zh-Hant-TW' : 'zh-Hans-CN')
            : selectedLocale.startsWith('pt-')
              ? (selectedLocale.toLowerCase().startsWith('pt-br') ? 'pt-BR' : 'pt-PT')
              : selectedLocale.startsWith('sr-')
                ? (selectedLocale.includes('Latn') ? 'sr-Latn-RS' : 'sr-Cyrl-RS')
                : selectedLocale;
          const module = await import(`/node_modules/n2words/src/${converterLocale}.js`);
          return module.toCardinal('2');
        }, locale);
        await page.waitForFunction(({ selectedLocale, digitWord }) =>
          document.documentElement.lang === selectedLocale &&
          document.querySelector('.key-num[data-digit="2"]')
            .getAttribute('aria-label').endsWith(digitWord),
        { selectedLocale: locale, digitWord: expectedDigitWord }, { timeout: 5000 });

        const expectedSpeaking = await page.evaluate((selectedLocale) =>
          window.CalculatorUI.get(selectedLocale, 'speaking'), locale);
        const expectedFailure = await page.evaluate((selectedLocale) =>
          window.CalculatorUI.get(selectedLocale, 'noSpeech'), locale);
        await page.evaluate(() => { document.getElementById('toast').textContent = ''; });
        await page.click('#speakBtn');
        await page.waitForFunction((messages) =>
          document.getElementById('toast').textContent === messages.speaking
            || document.getElementById('toast').textContent === messages.failure,
        { speaking: expectedSpeaking, failure: expectedFailure }, { timeout: 10000 });
        const playbackStatus = await page.locator('#toast').innerText();
        assert.equal(playbackStatus, expectedSpeaking, `${locale} speaker should start playback`);
        await page.waitForFunction(() => !document.getElementById('speakBtn').disabled,
          null, { timeout: 30000 });
      }
      return `Speaker playback completed for all ${locales.length} selectable languages`;
    }
  },
  {
    id: 'P24',
    name: 'Positive: unsupported locale uses a free offline voice',
    positive: true,
    async run(page) {
      await page.evaluate(() => {
        const synthesis = window.speechSynthesis;
        window.__originalUnavailableGetVoices = synthesis.getVoices;
        synthesis.getVoices = () => [];
      });

      try {
        await page.selectOption('#languageSelect', 'ha-NG');
        await page.click('#speakBtn');
        await page.waitForFunction(() =>
          document.getElementById('toast').textContent ===
            window.CalculatorUI.get(document.documentElement.lang, 'speaking'));
        await page.waitForFunction(() => !document.getElementById('speakBtn').disabled);
        return 'Unsupported Hausa uses the bundled English offline voice when no system voice exists';
      } finally {
        await page.evaluate(() => {
          window.speechSynthesis.getVoices = window.__originalUnavailableGetVoices;
        });
      }
    }
  },
  {
    id: 'P25',
    name: 'Positive: bundled female voice is used instead of system voices',
    positive: true,
    async run(page) {
      await page.selectOption('#languageSelect', 'hi-IN');
      await page.evaluate(() => {
        const synthesis = window.speechSynthesis;
        window.__originalDeviceGetVoices = synthesis.getVoices;
        window.__originalDeviceSpeak = synthesis.speak;
        synthesis.getVoices = () => [{ lang: 'hi-IN', name: 'System voice' }];
        synthesis.speak = () => { window.__systemVoiceUsed = true; };
      });

      try {
        await page.click('#speakBtn');
        await page.waitForFunction(() =>
          document.getElementById('toast').textContent ===
            window.CalculatorUI.get(document.documentElement.lang, 'speaking'));
        assert.equal(await page.evaluate(() => window.__systemVoiceUsed || false), false);
        await page.waitForFunction(() => !document.getElementById('speakBtn').disabled);
        return 'Bundled female offline voice plays without invoking the system voice';
      } finally {
        await page.evaluate(() => {
          const synthesis = window.speechSynthesis;
          synthesis.getVoices = window.__originalDeviceGetVoices;
          synthesis.speak = window.__originalDeviceSpeak;
        });
      }
    }
  },
  {
    id: 'P26',
    name: 'Positive: dual expressions update while typing',
    positive: true,
    async run(page) {
      await page.selectOption('#languageSelect', 'ta-IN');
      await clickDigit(page, '5');
      await clickOperator(page, '*');
      await clickDigit(page, '5');

      assert.equal(await page.locator('#expressionLine').innerText(), '5 × 5\n௫ × ௫');
      await page.click('[data-action="equals"]');
      assert.equal(await page.locator('#expressionLine').innerText(), '5 × 5 =\n௫ × ௫ =');
      return 'Western and Tamil expressions updated before and after equals';
    }
  },
  {
    id: 'P27',
    name: 'Positive: number guide lists all selected-language digits',
    positive: true,
    async run(page) {
      await page.selectOption('#languageSelect', 'ta-IN');
      await page.waitForFunction(() =>
        document.querySelector('#numberGuideGrid').children[0].textContent === '௦ = 0');
      assert.deepEqual(await page.locator('.number-guide-item').allTextContents(),
        ['௦ = 0', '௧ = 1', '௨ = 2', '௩ = 3', '௪ = 4', '௫ = 5', '௬ = 6', '௭ = 7', '௮ = 8', '௯ = 9']);
      await page.selectOption('#languageSelect', 'hi-IN');
      await page.waitForFunction(() =>
        document.querySelector('#numberGuideGrid').children[0].textContent === '० = 0');
      assert.deepEqual(await page.locator('.number-guide-item').allTextContents(),
        ['० = 0', '१ = 1', '२ = 2', '३ = 3', '४ = 4', '५ = 5', '६ = 6', '७ = 7', '८ = 8', '९ = 9']);
      await page.selectOption('#languageSelect', 'en-IN');
      await page.waitForFunction(() => document.getElementById('numberGuide').hidden);
      assert.equal(await page.locator('#numberGuide').isHidden(), true);
      return 'Distinct native digits show readable mappings and hide when digits match';
    }
  },
  {
    id: 'P29',
    name: 'Positive: app name subtitle follows selected language',
    positive: true,
    async run(page) {
      assert.equal(await page.locator('#brandTitle').innerText(), 'Multi - Language Calculator');
      assert.equal(await page.title(), 'Multi - Language Calculator');

      const locales = await page.locator('#languageSelect option').evaluateAll((options) =>
        options.map((option) => option.value)
      );
      const appNames = await page.evaluate((selectedLocales) =>
        selectedLocales.map((locale) => window.CalculatorUI.getAppName(locale)),
      locales);
      assert.equal(appNames.length, locales.length);
      assert.ok(appNames.every((name) => typeof name === 'string' && name.length > 0));
      assert.ok(appNames.every((name, index) =>
        locales[index].split('-')[0] === 'en' || name !== 'Multi - Language Calculator'));
      assert.equal(await page.evaluate(() => window.CalculatorUI.getAppName('sr-Cyrl-RS')),
        'Вишејезични калкулатор');
      assert.equal(await page.evaluate(() => window.CalculatorUI.getAppName('zh-Hant-TW')),
        '多語言計算機');

      await page.selectOption('#languageSelect', 'ta-IN');
      assert.equal(await page.locator('#localizedBrandName').innerText(), 'பல்மொழி கணிப்பான்');
      assert.equal(await page.locator('#localizedBrandName').isVisible(), true);
      await page.selectOption('#languageSelect', 'en-IN');
      assert.equal(await page.locator('#localizedBrandName').isHidden(), true);
      return 'Translated brand subtitle updates in the selected language across supported locales';
    }
  },
  {
    id: 'P30',
    name: 'Positive: scientific, unit, and percentage calculations work offline',
    positive: true,
    async run(page) {
      await page.context().setOffline(true);
      try {
        assert.equal(await page.evaluate(() => navigator.onLine), false);

        await page.click('[data-tool="scientific"]');
        await enterNumber(page, '9');
        await page.click('[data-scientific="sqrt"]');
        assert.equal((await getDisplay(page)).primary, '3');

        await page.click('[data-action="clear"]');
        await enterNumber(page, '2');
        await page.click('[data-scientific="power"]');
        await enterNumber(page, '3');
        await page.click('[data-action="equals"]');
        assert.equal((await getDisplay(page)).primary, '8');
        await enterNumber(page, '8');
        await page.click('[data-scientific="cos"]');
        assert.equal((await getDisplay(page)).primary, '0.990268068742');
        assert.equal((await getDisplay(page)).expression, 'cos(8°) =');

        await page.click('[data-tool="units"]');
        assert.match((await getDisplay(page)).expression, /1 m =/);
        await page.selectOption('#unitCategory', 'length');
        await page.fill('#unitValue', '1');
        await page.selectOption('#unitFrom', 'km');
        await page.selectOption('#unitTo', 'm');
        assert.match(await page.locator('#unitResult').innerText(), /1000 m$/);
        await replaceInputWithKeyboard(page, '#unitValue', '2');
        assert.match(await page.locator('#unitResult').innerText(), /2000 m$/);
        await page.selectOption('#unitCategory', 'temperature');
        await page.fill('#unitValue', '0');
        await page.selectOption('#unitFrom', '°C');
        await page.selectOption('#unitTo', '°F');
        assert.match(await page.locator('#unitResult').innerText(), /32 °F$/);

        await page.selectOption('#unitCategory', 'area');
        await page.fill('#unitValue', '1');
        await page.selectOption('#unitFrom', 'hectare');
        await page.selectOption('#unitTo', 'are');
        assert.match(await page.locator('#unitFrom option:checked').innerText(), /Hectares/);
        assert.match(await page.locator('#unitTo option:checked').innerText(), /Ares/);
        assert.match(await page.locator('#unitResult').innerText(), /100 are$/);
        await page.selectOption('#unitFrom', 'cent');
        await page.selectOption('#unitTo', 'm²');
        assert.match(await page.locator('#unitFrom option:checked').innerText(), /Cents/);
        assert.match(await page.locator('#unitResult').innerText(), /40\.468564224 m²$/);

        const commonConversions = [
          ['frequency', 'MHz', 'Hz', '1000000 Hz'],
          ['pressure', 'atm', 'Pa', '101325 Pa'],
          ['energy', 'kWh', 'J', '3600000 J'],
          ['power', 'hp', 'W', '745.699871582 W'],
          ['data', 'KiB', 'B', '1024 B']
        ];
        for (const [category, from, to, result] of commonConversions) {
          await page.selectOption('#unitCategory', category);
          await page.selectOption('#unitFrom', from);
          await page.selectOption('#unitTo', to);
          assert.ok(
            (await page.locator('#unitResult').innerText()).endsWith(result),
            `${category} conversion should end with ${result}`
          );
        }

        await page.click('[data-tool="percent"]');
        assert.equal(await page.locator('#percentOfResult').innerText(), '= 30');
        assert.equal(await page.locator('#percentRatioResult').innerText(), '= 15%');
        assert.equal(await page.locator('#percentChangeResult').innerText(), '= 25%');
        assert.equal((await getDisplay(page)).primary, '30');

        assert.equal(await page.locator('#percentRate').getAttribute('type'), 'number');
        await replaceInputWithKeyboard(page, '#percentRate', '12.5');
        await replaceInputWithKeyboard(page, '#percentBase', '80');
        assert.equal(await page.locator('#percentOfResult').innerText(), '= 10');
        assert.equal((await getDisplay(page)).primary, '10');
        assert.match((await getDisplay(page)).expression, /12\.5% of 80/);

        await page.fill('#percentOld', '0');
        assert.match(await page.locator('#percentChangeResult').innerText(), /cannot be zero/);
        await page.click('[data-tool="scientific"]');
        assert.equal((await getDisplay(page)).western, '0');
        assert.equal((await getDisplay(page)).expression, '');
        return 'Scientific functions, unit conversions, and percentage tools ran with the browser offline';
      } finally {
        await page.context().setOffline(false);
      }
    }
  },
  {
    id: 'P31',
    name: 'Positive: changing language resets calculator and tool results',
    positive: true,
    async run(page) {
      await page.selectOption('#languageSelect', 'en-US');
      await enterNumber(page, '12');
      await clickOperator(page, '+');
      await enterNumber(page, '3');
      await page.click('[data-action="equals"]');
      assert.equal((await getDisplay(page)).primary, 'fifteen');
      const historyCount = await page.locator('.history-item').count();
      assert.ok(historyCount > 0);

      await page.selectOption('#languageSelect', 'ta-IN');
      await page.waitForFunction(() =>
        document.documentElement.lang === 'ta-IN' &&
        document.getElementById('primaryOutput').textContent.trim() === 'பூஜ்யம்');
      assert.equal((await getDisplay(page)).expression, '');
      assert.equal(await page.locator('.history-item').count(), historyCount);

      await page.click('[data-tool="units"]');
      await page.selectOption('#unitCategory', 'area');
      await page.fill('#unitValue', '2');
      await page.selectOption('#unitFrom', 'hectare');
      await page.selectOption('#unitTo', 'are');
      assert.match(await page.locator('#unitResult').innerText(), /200 are$/);
      await page.selectOption('#languageSelect', 'en-IN');
      await page.waitForFunction(() =>
        document.documentElement.lang === 'en-IN' &&
        document.getElementById('unitValue').value === '1');
      assert.equal(await page.locator('#unitCategory').inputValue(), 'length');
      assert.equal(await page.locator('#unitFrom').inputValue(), 'm');
      assert.equal(await page.locator('#unitTo').inputValue(), 'km');
      assert.match(await page.locator('#unitResult').innerText(), /1 m = 0\.001 km$/);
      assert.equal((await getDisplay(page)).primary, '0.001');

      await page.click('[data-tool="percent"]');
      await page.fill('#percentRate', '50');
      await page.fill('#percentBase', '10');
      assert.equal(await page.locator('#percentOfResult').innerText(), '= 5');
      await page.selectOption('#languageSelect', 'hi-IN');
      await page.waitForFunction(() =>
        document.documentElement.lang === 'hi-IN' &&
        document.getElementById('percentRate').value === '15');
      assert.equal(await page.locator('#percentBase').inputValue(), '200');
      assert.equal(await page.locator('#percentOfResult').innerText(), '= 30');
      assert.equal((await getDisplay(page)).primary, '30');
      return 'Language changes cleared stale arithmetic and tool inputs/results while preserving history';
    }
  },
  {
    id: 'P32',
    name: 'Positive: number words load when opening index.html directly',
    positive: true,
    async run(page) {
      await page.goto(pathToFileURL(path.join(process.cwd(), 'index.html')).href);
      await page.waitForSelector('#languageSelect');
      await page.selectOption('#languageSelect', 'en-US');
      await page.waitForFunction(() =>
        document.querySelector('.key-num[data-digit="1"] .key-word').textContent === 'one' &&
        document.querySelector('.key-num[data-digit="2"] .key-word').textContent === 'two' &&
        document.querySelector('.key-num[data-digit="3"] .key-word').textContent === 'three');
      assert.equal((await page.locator('#primaryOutput').innerText()).trim(), 'zero');
      await enterNumber(page, '2');
      assert.equal((await page.locator('#primaryOutput').innerText()).trim(), 'two');
      return 'English number words work from file:// without an HTTP server';
    }
  },
  {
    id: 'N16',
    name: 'Negative: division by zero shows a safe Tamil error',
    positive: false,
    async run(page) {
      await enterNumber(page, '9');
      await clickOperator(page, '/');
      await enterNumber(page, '0');
      await page.click('[data-action="equals"]');

      const display = await getDisplay(page);
      assert.equal(display.primary, 'பூஜ்யத்தால் வகுக்க இயலாது');
      assert.equal(display.secondary, '');
      assert.ok(display.primaryClass.includes('is-error'));
      return 'Division by zero produced a handled error';
    }
  },
  {
    id: 'N17',
    name: 'Negative: 13-digit input is capped at 12 digits',
    positive: false,
    async run(page) {
      await enterNumber(page, '12345678901234');

      const display = await getDisplay(page);
      assert.equal(display.secondary, '௧,௨௩,௪௫,௬௭,௮௯,௦௧௨');
      assert.equal(display.toast, 'அதிகபட்சம் 12 இலக்கங்கள்');
      assert.equal(display.secondary.replace(/[^\d௦-௯]/g, '').length, 12);
      const verticalPositions = await page.evaluate(() => ({
        resultBottom: document.getElementById('secondaryOutput').getBoundingClientRect().bottom,
        toastTop: document.getElementById('toast').getBoundingClientRect().top,
        toastVisible: document.getElementById('toast').classList.contains('visible')
      }));
      assert.equal(verticalPositions.toastVisible, true);
      assert.ok(verticalPositions.toastTop >= verticalPositions.resultBottom,
        'Digit-limit warning should display below the number output');
      return 'Input capped at 1,23,45,67,89,012';
    }
  }
];

async function launchBrowser() {
  try {
    return await chromium.launch({
      headless: false,
      channel: 'chrome',
      slowMo: SLOW_MO,
      args: ['--window-size=1060,820']
    });
  } catch {
    return await chromium.launch({
      headless: false,
      slowMo: SLOW_MO,
      args: ['--window-size=1060,820']
    });
  }
}

async function main() {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const consoleErrors = [];
  const pageErrors = [];
  const results = [];
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 740 },
      permissions: ['clipboard-read', 'clipboard-write']
    });
    const page = await context.newPage();

    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => {
      pageErrors.push(String(error));
    });

    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#primaryOutput');

    for (const testCase of tests) {
      await resetApp(page);
      const start = Date.now();
      try {
        const detail = await testCase.run(page);
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(SCREENSHOTS_DIR, `${testCase.id}.png`),
          fullPage: true
        });
        results.push({
          id: testCase.id,
          name: testCase.name,
          status: 'PASS',
          ms: Date.now() - start,
          detail
        });
        console.log(`PASS [${testCase.id}] ${testCase.name} — ${detail}`);
      } catch (error) {
        await page.screenshot({
          path: path.join(SCREENSHOTS_DIR, `${testCase.id}-FAIL.png`),
          fullPage: true
        });
        results.push({
          id: testCase.id,
          name: testCase.name,
          status: 'FAIL',
          ms: Date.now() - start,
          detail: error.message
        });
        console.error(`FAIL [${testCase.id}] ${testCase.name} — ${error.message}`);
      }
    }

    await page.waitForTimeout(1000);
  } finally {
    await browser.close();
  }

  const passed = results.filter((result) => result.status === 'PASS').length;
  const failed = results.filter((result) => result.status === 'FAIL').length;

  console.log('\n=== FOCUSED TEST SUMMARY ===');
  console.log(`Positive: ${tests.filter((testCase) => testCase.positive).length}`);
  console.log(`Negative/edge: ${tests.filter((testCase) => !testCase.positive).length}`);
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`Console errors: ${consoleErrors.length} | Page errors: ${pageErrors.length}`);

  if (consoleErrors.length) console.error('Console errors:', consoleErrors);
  if (pageErrors.length) console.error('Page errors:', pageErrors);

  if (failed > 0 || consoleErrors.length > 0 || pageErrors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('Fatal test runner error:', error);
  process.exit(1);
});
