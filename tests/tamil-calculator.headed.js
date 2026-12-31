/**
 * Headed Playwright E2E Test Suite — Tamil Calculator (தமிழ் கணிப்பான்)
 * 10 Positive Test Cases (P01–P10) + 10 Negative / Edge Test Cases (N01–N10)
 *
 * Run with:
 *   npm run test:headed
 *   (or SLOW_MO=200 node tests/tamil-calculator.headed.js)
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const SLOW_MO = Number(process.env.SLOW_MO ?? 80);
const SCREENSHOTS_DIR = process.env.SCREENSHOTS_DIR || path.join(process.cwd(), 'screenshots');
const SAVE_SCREENSHOTS = process.env.SAVE_SCREENSHOTS !== '0';

// Helper: click sequence of calculator keys
async function clickDigit(page, digit) {
  await page.click(`.key-num[data-digit="${digit}"]`);
}

async function enterNumber(page, numStr) {
  for (const ch of String(numStr)) {
    if (ch === '.') {
      await page.click('[data-action="decimal"]');
    } else if (ch === '-') {
      await page.click('[data-action="negate"]');
    } else {
      await clickDigit(page, ch);
    }
  }
}

async function clickOp(page, op) {
  await page.click(`.key-op[data-op="${op}"]`);
}

async function clickAction(page, action) {
  await page.click(`[data-action="${action}"]`);
}

async function getDisplay(page) {
  return page.evaluate(() => {
    const primary = document.getElementById('primaryOutput').textContent.trim();
    const secondaryOutput = document.getElementById('secondaryOutput');
    const localizedNumber = secondaryOutput.querySelector('.secondary-native')?.textContent.trim()
      || secondaryOutput.querySelector('.secondary-western')?.textContent.trim()
      || '';
    const westernNumber = secondaryOutput.querySelector('.secondary-western')?.textContent.trim()
      || localizedNumber;
    const displayNumber = secondaryOutput.textContent.trim();
    const primaryClass = document.getElementById('primaryOutput').className;
    const latinNumber = primaryClass.includes('is-error')
      ? 'Error'
      : westernNumber;

    return {
      expression: document.getElementById('expressionLine').textContent.trim(),
      primary,
      primaryClass,
      secondary: localizedNumber,
      secondaryText: displayNumber,
      tamilNum: localizedNumber,
      arabicNum: latinNumber,
      toast: document.getElementById('toast').textContent.trim(),
      toastVisible: document.getElementById('toast').classList.contains('visible'),
      historyCount: document.querySelectorAll('.history-item').length,
      historyEmptyText: document.querySelector('.history-empty .empty-ta')?.textContent.trim() || ''
    };
  });
}

async function resetApp(page) {
  await clickAction(page, 'clear');
  await page.selectOption('#languageSelect', 'ta-IN');
  await page.waitForTimeout(300);
}

// ---------------------------------------------------------------------------
// 10 POSITIVE TEST CASES (P01 – P10)
// ---------------------------------------------------------------------------
const POSITIVE_TESTS = [
  {
    id: 'P01',
    name: 'Subtraction yielding compound Tamil sandhi (95 − 70 = 25)',
    async run(page) {
      await enterNumber(page, '95');
      await clickOp(page, '-');
      await enterNumber(page, '70');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'இருபத்தைந்து');
      assert.equal(d.secondary, '௨௫');
      assert.equal(d.tamilNum, '௨௫');
      assert.equal(d.arabicNum, '25');
      return `${d.arabicNum} → ${d.primary} (${d.tamilNum})`;
    }
  },
  {
    id: 'P02',
    name: 'Multiplication with natural thousand word (25 × 100 = 2,500)',
    async run(page) {
      await enterNumber(page, '25');
      await clickOp(page, '*');
      await enterNumber(page, '100');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'இரண்டாயிரத்து ஐந்நூறு');
      assert.equal(d.tamilNum, '௨,௫௦௦');
      assert.equal(d.arabicNum, '2,500');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'P03',
    name: 'Exact Indian Lakh formatting (1,000 × 100 = 1,00,000)',
    async run(page) {
      await enterNumber(page, '1000');
      await clickOp(page, '*');
      await enterNumber(page, '100');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'ஒரு லட்சம்');
      assert.equal(d.secondary, '௧,௦௦,௦௦௦');
      assert.equal(d.tamilNum, '௧,௦௦,௦௦௦');
      assert.equal(d.arabicNum, '1,00,000');
      return `${d.arabicNum} → ${d.primary} (${d.secondary})`;
    }
  },
  {
    id: 'P04',
    name: 'Exact Indian Crore formatting (10,000 × 1,000 = 1,00,00,000)',
    async run(page) {
      await enterNumber(page, '10000');
      await clickOp(page, '*');
      await enterNumber(page, '1000');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'ஒரு கோடி');
      assert.equal(d.secondary, '௧,௦௦,௦௦,௦௦௦');
      assert.equal(d.tamilNum, '௧,௦௦,௦௦,௦௦௦');
      assert.equal(d.arabicNum, '1,00,00,000');
      return `${d.arabicNum} → ${d.primary} (${d.secondary})`;
    }
  },
  {
    id: 'P05',
    name: 'Decimal precision without floating-point artifact (0.1 + 0.2 = 0.3)',
    async run(page) {
      await enterNumber(page, '0.1');
      await clickOp(page, '+');
      await enterNumber(page, '0.2');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '0.3');
      assert.equal(d.primary, 'பூஜ்யம் புள்ளி மூன்று');
      assert.equal(d.tamilNum, '௦.௩');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'P06',
    name: 'Percentage addition calculation (200 + 10% = 220)',
    async run(page) {
      await enterNumber(page, '200');
      await clickOp(page, '+');
      await enterNumber(page, '10');
      await clickAction(page, 'percent');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '220');
      assert.equal(d.primary, 'இருநூற்று இருபது');
      assert.equal(d.tamilNum, '௨௨௦');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'P07',
    name: 'Chained sequential operations (8 + 4 × 3 − 6 ÷ 2 = 15)',
    async run(page) {
      await clickDigit(page, '8');
      await clickOp(page, '+');
      await clickDigit(page, '4');
      await clickOp(page, '*');
      await clickDigit(page, '3');
      await clickOp(page, '-');
      await clickDigit(page, '6');
      await clickOp(page, '/');
      await clickDigit(page, '2');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '15');
      assert.equal(d.primary, 'பதினைந்து');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'P08',
    name: 'Keyboard input with Backspace editing (1239⌫4 + 6 Enter = 1,240)',
    async run(page) {
      await page.keyboard.type('1239');
      await page.keyboard.press('Backspace');
      await page.keyboard.type('4+6');
      await page.keyboard.press('Enter');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '1,240');
      assert.equal(d.primary, 'ஆயிரத்து இருநூற்று நாற்பது');
      assert.equal(d.tamilNum, '௧,௨௪௦');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'P09',
    name: 'Keypad input & History item reload',
    async run(page) {
      await enterNumber(page, '78');
      let d = await getDisplay(page);
      assert.equal(d.arabicNum, '78');
      assert.equal(d.primary, 'எழுபத்தெட்டு');

      // Perform a calculation, clear, then reload from History
      await clickAction(page, 'clear');
      await enterNumber(page, '10');
      await clickOp(page, '*');
      await enterNumber(page, '2');
      await clickAction(page, 'equals');
      await clickAction(page, 'clear');

      const topHist = page.locator('.history-item').first();
      await topHist.click();
      d = await getDisplay(page);
      assert.equal(d.arabicNum, '20');
      assert.equal(d.primary, 'இருபது');
      return `Keypad→78 (எழுபத்தெட்டு), History→20 (இருபது)`;
    }
  },
  {
    id: 'P10',
    name: 'Language, 123-hint, and dark theme persist across page reload',
    async run(page) {
      // Toggle hints OFF, switch to English, switch to dark theme
      await page.click('#toggleHintsBtn');
      await page.selectOption('#languageSelect', 'en-IN');
      await page.click('#themeToggleBtn');

      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#primaryOutput');

      const state = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        hideHints: document.body.classList.contains('hide-hints'),
        hintsPressed: document.getElementById('toggleHintsBtn').getAttribute('aria-pressed'),
        language: document.getElementById('languageSelect').value,
        historyTitle: document.getElementById('historyTitle').textContent
      }));

      assert.equal(state.theme, 'dark');
      assert.equal(state.hideHints, true);
      assert.equal(state.hintsPressed, 'false');
      assert.equal(state.language, 'en-IN');
      assert.equal(state.historyTitle, 'History');

      if (SAVE_SCREENSHOTS) {
        await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'P10-dark-english.png'), fullPage: true });
      }

      // Restore defaults for the negative test suite
      await page.click('#toggleHintsBtn');
      await page.click('#themeToggleBtn');
      await page.selectOption('#languageSelect', 'ta-IN');
      await page.waitForTimeout(300);
      return 'dark theme, hints=off, language=en-IN persisted';
    }
  }
];

// ---------------------------------------------------------------------------
// 10 NEGATIVE / EDGE TEST CASES (N01 – N10)
// ---------------------------------------------------------------------------
const NEGATIVE_TESTS = [
  {
    id: 'N01',
    name: 'Negative number divided by zero (−9 ÷ 0)',
    async run(page) {
      await clickDigit(page, '9');
      await clickAction(page, 'negate');
      await clickOp(page, '/');
      await clickDigit(page, '0');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'பூஜ்யத்தால் வகுக்க இயலாது');
      assert.equal(d.secondary, '');
      assert.equal(d.arabicNum, 'Error');
      assert.ok(d.primaryClass.includes('is-error'));
      return `Error shown: ${d.primary}`;
    }
  },
  {
    id: 'N02',
    name: 'Zero divided by zero (0 ÷ 0) shows Tamil error, never NaN',
    async run(page) {
      await clickDigit(page, '0');
      await clickOp(page, '/');
      await clickDigit(page, '0');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'பூஜ்யத்தால் வகுக்க இயலாது');
      assert.ok(!d.primary.includes('NaN'));
      assert.ok(!d.arabicNum.includes('NaN'));
      return `Safe error: ${d.primary}`;
    }
  },
  {
    id: 'N03',
    name: 'Error recovery: entering a digit resets error state cleanly',
    async run(page) {
      await clickDigit(page, '5');
      await clickOp(page, '/');
      await clickDigit(page, '0');
      await clickAction(page, 'equals');
      assert.equal((await getDisplay(page)).arabicNum, 'Error');

      await clickDigit(page, '7');
      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '7');
      assert.equal(d.primary, 'ஏழு');
      assert.equal(d.expression, '');
      assert.ok(!d.primaryClass.includes('is-error'));
      return `Recovered cleanly to ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'N04',
    name: 'Multiple decimal points ignored (1.2.5.8 → 1.258)',
    async run(page) {
      await enterNumber(page, '1.2.5.8');
      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '1.258');
      assert.equal(d.primary, 'ஒன்று புள்ளி இரண்டு ஐந்து எட்டு');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'N05',
    name: 'Leading zeros collapsed (0005 → 5)',
    async run(page) {
      await enterNumber(page, '0005');
      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '5');
      assert.equal(d.primary, 'ஐந்து');
      return `Collapsed to ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'N06',
    name: '12-digit max input limit enforced with Tamil toast',
    async run(page) {
      await enterNumber(page, '12345678901234');
      const d = await getDisplay(page);
      assert.equal(d.arabicNum.replace(/,/g, ''), '123456789012');
      assert.equal(d.toast, 'அதிகபட்சம் 12 இலக்கங்கள்');
      return `Capped at ${d.arabicNum} · toast="${d.toast}"`;
    }
  },
  {
    id: 'N07',
    name: 'Negate on zero stays 0; negative subtraction renders மறை word',
    async run(page) {
      await clickAction(page, 'negate');
      let d = await getDisplay(page);
      assert.equal(d.arabicNum, '0');
      assert.equal(d.primary, 'பூஜ்யம்');

      await enterNumber(page, '10');
      await clickOp(page, '-');
      await enterNumber(page, '52');
      await clickAction(page, 'equals');

      d = await getDisplay(page);
      assert.equal(d.arabicNum, '-42');
      assert.equal(d.tamilNum, '-௪௨');
      assert.equal(d.primary, 'மறை நாற்பத்திரண்டு');
      assert.equal(d.secondary, '-௪௨');
      return `0 stayed 0; 10−52 = ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'N08',
    name: 'Consecutive operator switch (8 + × 3 = 24) avoids double eval',
    async run(page) {
      await clickDigit(page, '8');
      await clickOp(page, '+');
      await clickOp(page, '*');
      await clickDigit(page, '3');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '24');
      assert.equal(d.primary, 'இருபத்து நான்கு');
      return `8 (+→×) 3 = ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'N09',
    name: 'Trailing decimal + equals normalizes cleanly without polluting history',
    async run(page) {
      const before = (await getDisplay(page)).historyCount;
      await clickDigit(page, '5');
      await clickAction(page, 'decimal');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '5');
      assert.equal(d.primary, 'ஐந்து');
      assert.equal(d.historyCount, before);
      return `5.= normalized to ${d.arabicNum}, history unchanged (${before})`;
    }
  },
  {
    id: 'N10',
    name: 'Unsupported keys ignored & Clear History resets empty state',
    async run(page) {
      await enterNumber(page, '42');
      for (const badKey of ['a', 'z', '!', '@', '$', '#']) {
        await page.keyboard.press(badKey);
      }
      let d = await getDisplay(page);
      assert.equal(d.arabicNum, '42');
      assert.equal(d.primary, 'நாற்பத்திரண்டு');

      await page.click('#clearHistoryBtn');
      d = await getDisplay(page);
      assert.equal(d.historyCount, 0);
      assert.equal(d.historyEmptyText, 'கணக்கீடுகள் எதுவும் இல்லை');
      return `Bad keys ignored (42 kept), history cleared`;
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
  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  console.log(`\n🚀 Launching HEADED browser against ${APP_URL} (slowMo=${SLOW_MO}ms)...\n`);
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({ viewport: { width: 1024, height: 740 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#primaryOutput');

    if (SAVE_SCREENSHOTS) {
      fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
    }

    const runGroup = async (label, tests) => {
      console.log(`=== ${label} ===`);
      for (const tc of tests) {
        await resetApp(page);
        const start = Date.now();
        try {
          const detail = await tc.run(page);
          const ms = Date.now() - start;
          if (SAVE_SCREENSHOTS) {
            await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${tc.id}.png`), fullPage: true });
          }
          results.push({ id: tc.id, name: tc.name, status: 'PASS', ms, detail });
          console.log(`  PASS [${tc.id}] ${tc.name} (${ms}ms) — ${detail}`);
        } catch (err) {
          const ms = Date.now() - start;
          if (SAVE_SCREENSHOTS) {
            await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${tc.id}-FAIL.png`), fullPage: true });
          }
          results.push({ id: tc.id, name: tc.name, status: 'FAIL', ms, detail: err.message });
          console.error(`  FAIL [${tc.id}] ${tc.name} (${ms}ms) — ${err.message}`);
        }
      }
      console.log('');
    };

    await runGroup('10 POSITIVE TEST CASES', POSITIVE_TESTS);
    await runGroup('10 NEGATIVE / EDGE TEST CASES', NEGATIVE_TESTS);

    // Pause briefly so the user can see the final browser state before closing
    await page.waitForTimeout(1000);
  } finally {
    await browser.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;

  console.log('=== SUMMARY ===');
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`Console errors: ${consoleErrors.length} | Page errors: ${pageErrors.length}`);
  if (consoleErrors.length) console.error('Console errors:', consoleErrors);
  if (pageErrors.length) console.error('Page errors:', pageErrors);

  if (failed > 0 || consoleErrors.length > 0 || pageErrors.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
