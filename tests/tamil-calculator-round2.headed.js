/**
 * Round 2 Headed Playwright E2E Test Suite — Tamil Calculator (தமிழ் கணிப்பான்)
 * 5 NEW Positive Scenarios (P11–P15) + 5 NEW Negative / Edge Scenarios (N11–N15)
 * Runs VERY slowly (default SLOW_MO=450ms) in headed Chrome and saves screenshots.
 *
 * Run with:
 *   node tests/tamil-calculator-round2.headed.js
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4173';
const SLOW_MO = Number(process.env.SLOW_MO ?? 450);
const SCREENSHOTS_DIR = process.env.SCREENSHOTS_DIR || path.join(process.cwd(), 'screenshots', 'round2');

async function clickDigit(page, d) {
  await page.click(`.key-num[data-digit="${d}"]`);
}

async function enterNumber(page, str) {
  for (const ch of String(str)) {
    if (ch === '.') await page.click('[data-action="decimal"]');
    else if (ch === '-') await page.click('[data-action="negate"]');
    else await clickDigit(page, ch);
  }
}

async function clickOp(page, op) {
  await page.click(`.key-op[data-op="${op}"]`);
}

async function clickAction(page, action) {
  await page.click(`[data-action="${action}"]`);
}

async function getDisplay(page) {
  return page.evaluate(() => ({
    expression: document.getElementById('expressionLine').textContent.trim(),
    primary: document.getElementById('primaryOutput').textContent.trim(),
    primaryClass: document.getElementById('primaryOutput').className,
    secondary: document.getElementById('secondaryOutput').textContent.trim(),
    tamilNum: document.getElementById('tamilNumeralOutput').textContent.trim(),
    arabicNum: document.getElementById('arabicNumeralOutput').textContent.trim(),
    toast: document.getElementById('toast').textContent.trim(),
    historyCount: document.querySelectorAll('.history-item').length,
    activeOps: document.querySelectorAll('.key-op.is-active').length,
    historyOpen: document.getElementById('historyPanel').classList.contains('is-open'),
    historyExpanded: document.getElementById('historyToggleBtn').getAttribute('aria-expanded')
  }));
}

async function resetApp(page) {
  await page.setViewportSize({ width: 1024, height: 740 });
  await clickAction(page, 'clear');
  await page.click('.mode-btn[data-mode="tamil"]');
}

// ---------------------------------------------------------------------------
// 5 NEW POSITIVE SCENARIOS (P11 – P15)
// ---------------------------------------------------------------------------
const POSITIVE_TESTS = [
  {
    id: 'P11',
    name: 'Tamil Numerals mode (எண்கள்): 45 + 55 = 100',
    async run(page) {
      await page.click('.mode-btn[data-mode="numerals"]');
      await enterNumber(page, '45');
      await clickOp(page, '+');
      await enterNumber(page, '55');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, '௧௦௦');
      assert.equal(d.expression, '௪௫ + ௫௫ =');
      assert.equal(d.secondary, 'நூறு (nooru)');
      assert.equal(d.arabicNum, '100');
      assert.equal(d.tamilNum, '௧௦௦');
      return `${d.expression} ${d.primary} — ${d.secondary}`;
    }
  },
  {
    id: 'P12',
    name: 'Tanglish mode: 900 + 99 = 999 (thollayiraththu thonnootronpathu)',
    async run(page) {
      await page.click('.mode-btn[data-mode="tanglish"]');
      await enterNumber(page, '900');
      await clickOp(page, '+');
      await enterNumber(page, '99');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.primary, 'thollayiraththu thonnootronpathu');
      assert.equal(d.secondary, 'தொள்ளாயிரத்து தொண்ணூற்றொன்பது');
      assert.equal(d.arabicNum, '999');
      assert.equal(d.tamilNum, '௯௯௯');
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'P13',
    name: 'Standalone percent & decimal division: 25% ÷ 0.5 = 0.5',
    async run(page) {
      await enterNumber(page, '25');
      await clickAction(page, 'percent');
      let d = await getDisplay(page);
      assert.equal(d.arabicNum, '0.25');

      await clickOp(page, '/');
      await enterNumber(page, '0.5');
      await clickAction(page, 'equals');

      d = await getDisplay(page);
      assert.equal(d.arabicNum, '0.5');
      assert.equal(d.tamilNum, '௦.௫');
      assert.equal(d.primary, 'பூஜ்யம் புள்ளி ஐந்து');
      return `0.25 ÷ 0.5 = ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'P14',
    name: 'Negative × Negative multiplication: (−12) × (−5) = 60',
    async run(page) {
      await enterNumber(page, '12');
      await clickAction(page, 'negate');
      await clickOp(page, '*');
      await enterNumber(page, '5');
      await clickAction(page, 'negate');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '60');
      assert.equal(d.tamilNum, '௬௦');
      assert.equal(d.primary, 'அறுபது');
      assert.equal(d.secondary, 'arupathu');
      return `(−12)×(−5) = ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'P15',
    name: 'Copy button toast & Mobile responsive history drawer',
    async run(page) {
      await enterNumber(page, '1234');
      await page.click('#copyBtn');
      await page.waitForTimeout(150);
      let d = await getDisplay(page);
      assert.equal(d.toast, 'நகலெடுக்கப்பட்டது');

      // Capture desktop copy confirmation screenshot
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'P15-copy.png'), fullPage: true });

      // Resize to mobile viewport and open history drawer
      await page.setViewportSize({ width: 390, height: 844 });
      d = await getDisplay(page);
      assert.equal(d.historyOpen, true);
      assert.equal(d.historyExpanded, 'true');
      await page.click('#historyToggleBtn');
      d = await getDisplay(page);
      assert.equal(d.historyOpen, false);
      assert.equal(d.historyExpanded, 'false');
      await page.click('#historyToggleBtn');
      d = await getDisplay(page);
      assert.equal(d.historyOpen, true);
      assert.equal(d.historyExpanded, 'true');
      return `Copy toast="${d.toast}", mobile history drawer opened`;
    }
  }
];

// ---------------------------------------------------------------------------
// 5 NEW NEGATIVE / EDGE SCENARIOS (N11 – N15)
// ---------------------------------------------------------------------------
const NEGATIVE_TESTS = [
  {
    id: 'N11',
    name: 'Repeating decimal division rounding (1 ÷ 3 = 0.333333333333)',
    async run(page) {
      await clickDigit(page, '1');
      await clickOp(page, '/');
      await clickDigit(page, '3');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '0.333333333333');
      assert.ok(d.primary.startsWith('பூஜ்யம் புள்ளி மூன்று'));
      assert.ok(!d.arabicNum.includes('e'));
      return `${d.arabicNum} (clean 12-digit rounding)`;
    }
  },
  {
    id: 'N12',
    name: 'Bare decimal point expression (. + .5 = 0.5, never NaN)',
    async run(page) {
      await clickAction(page, 'decimal');
      await clickOp(page, '+');
      await clickAction(page, 'decimal');
      await clickDigit(page, '5');
      await clickAction(page, 'equals');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '0.5');
      assert.equal(d.primary, 'பூஜ்யம் புள்ளி ஐந்து');
      assert.ok(!d.arabicNum.includes('NaN'));
      return `0 + 0.5 = ${d.arabicNum} (${d.primary})`;
    }
  },
  {
    id: 'N13',
    name: 'Backspace on evaluated result keeps it; Backspace on error resets to 0',
    async run(page) {
      await clickDigit(page, '9');
      await clickOp(page, '+');
      await clickDigit(page, '1');
      await clickAction(page, 'equals');
      await clickAction(page, 'backspace');
      await clickAction(page, 'backspace');
      let d = await getDisplay(page);
      assert.equal(d.arabicNum, '10');
      assert.equal(d.primary, 'பத்து');

      // Now trigger error and recover with Backspace
      await clickDigit(page, '8');
      await clickOp(page, '/');
      await clickDigit(page, '0');
      await clickAction(page, 'equals');
      assert.equal((await getDisplay(page)).arabicNum, 'Error');

      await clickAction(page, 'backspace');
      d = await getDisplay(page);
      assert.equal(d.arabicNum, '0');
      assert.equal(d.primary, 'பூஜ்யம்');
      return `Evaluated 10 protected; error cleared via ⌫ to 0`;
    }
  },
  {
    id: 'N14',
    name: 'Repeated sign toggling on decimal (3.5 ± ± ± = −3.5, no double minus)',
    async run(page) {
      await enterNumber(page, '3.5');
      await clickAction(page, 'negate');
      await clickAction(page, 'negate');
      await clickAction(page, 'negate');

      const d = await getDisplay(page);
      assert.equal(d.arabicNum, '-3.5');
      assert.equal(d.tamilNum, '-௩.௫');
      assert.equal(d.primary, 'மறை மூன்று புள்ளி ஐந்து');
      assert.ok(!d.arabicNum.includes('--'));
      return `${d.arabicNum} → ${d.primary}`;
    }
  },
  {
    id: 'N15',
    name: 'Repeated equals on fresh 0 & Escape key full reset',
    async run(page) {
      await page.click('#clearHistoryBtn');
      await clickAction(page, 'equals');
      await clickAction(page, 'equals');
      let d = await getDisplay(page);
      assert.equal(d.arabicNum, '0');
      assert.equal(d.historyCount, 0);

      await enterNumber(page, '77');
      await clickOp(page, '+');
      await enterNumber(page, '88');
      await page.keyboard.press('Escape');

      d = await getDisplay(page);
      assert.equal(d.arabicNum, '0');
      assert.equal(d.primary, 'பூஜ்யம்');
      assert.equal(d.expression, '');
      assert.equal(d.activeOps, 0);
      return `Fresh == stayed 0 (0 history); Esc reset 77+88 to 0`;
    }
  }
];

async function launchBrowser() {
  try {
    return await chromium.launch({
      headless: false,
      channel: 'chrome',
      slowMo: SLOW_MO,
      args: ['--window-size=1080,840']
    });
  } catch {
    return await chromium.launch({
      headless: false,
      slowMo: SLOW_MO,
      args: ['--window-size=1080,840']
    });
  }
}

async function main() {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  console.log(`\n🐢 Launching VERY SLOW HEADED Chrome (slowMo=${SLOW_MO}ms) against ${APP_URL}...\n`);
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 740 },
      permissions: ['clipboard-read', 'clipboard-write']
    });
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

    const runGroup = async (label, tests) => {
      console.log(`=== ${label} ===`);
      for (const tc of tests) {
        await resetApp(page);
        const start = Date.now();
        try {
          const detail = await tc.run(page);
          const ms = Date.now() - start;
          await page.waitForTimeout(300);
          await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${tc.id}.png`), fullPage: true });
          results.push({ id: tc.id, name: tc.name, status: 'PASS', ms, detail });
          console.log(`  PASS [${tc.id}] ${tc.name} (${ms}ms) — ${detail}`);
        } catch (err) {
          const ms = Date.now() - start;
          await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${tc.id}-FAIL.png`), fullPage: true });
          results.push({ id: tc.id, name: tc.name, status: 'FAIL', ms, detail: err.message });
          console.error(`  FAIL [${tc.id}] ${tc.name} (${ms}ms) — ${err.message}`);
        }
      }
      console.log('');
    };

    await runGroup('5 NEW POSITIVE SCENARIOS (P11–P15)', POSITIVE_TESTS);
    await runGroup('5 NEW NEGATIVE / EDGE SCENARIOS (N11–N15)', NEGATIVE_TESTS);

    await page.waitForTimeout(1200);
  } finally {
    await browser.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;

  console.log('=== ROUND 2 SUMMARY ===');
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
