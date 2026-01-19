const { chromium } = require('playwright');

const ACCOUNT_ID = process.env.ENPHASE_ACCOUNT_ID;
if (!ACCOUNT_ID) throw new Error('ENPHASE_ACCOUNT_ID is required');
const BASE_URL = `https://enlighten.enphaseenergy.com/web/${ACCOUNT_ID}/today/graph/hours`;

const DEFAULT_TIMEOUT_MS = 60000;

async function clickWhenEnabled(page, locator, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await locator.isEnabled()) {
      await locator.click();
      return;
    }
    await page.waitForTimeout(500);
  }
  throw new Error('Timed out waiting for button to be enabled');
}


// Logging goes to stdout/stderr only.

(async () => {
  try {
    const context = await chromium.launchPersistentContext(
      process.env.CHROME_PROFILE_PATH,
      // './chrome-profile', // local path for testing
      {
        headless: true, // first run: false to log in manually
        channel: 'chrome',
        slowMo: 500        // slow down actions (ms)
      }
    );

    const page = await context.newPage();
    page.setDefaultTimeout(DEFAULT_TIMEOUT_MS);
    page.setDefaultNavigationTimeout(DEFAULT_TIMEOUT_MS);

    console.log('Navigating to Enlighten...');
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Optional: wait for main app to load
    await page.waitForTimeout(1000);

    await page.goto(BASE_URL);
    await page.locator('#browser_menu').click();
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByText('Battery', { exact: true }).click();
    await page.waitForTimeout(1000);

    const iframe = page.locator('iframe[title="battery module"]');
    await iframe.waitFor();
    const frame = await iframe.contentFrame();
    if (!frame) throw new Error('Battery module iframe not available');

    const disabledText = frame.getByText('Disabled', { exact: true });
    if (await disabledText.isVisible()) {
      const msg = 'Battery charge is already Disabled. No changes applied.';
      console.log(msg);
      console.log(`[${new Date().toISOString()}] ${msg}`);
      await page.waitForTimeout(3000);
      await context.close();
      return;
    }

    await frame.locator('.react-switch-handle').click();
    await page.waitForTimeout(1000);

    const dialog = frame.getByRole('dialog');
    if (await dialog.isVisible()) {
      const checkbox = dialog.getByRole('checkbox', { name: /I understand/i });
      if (await checkbox.isVisible()) {
        await checkbox.check();
      }

      const buttons = dialog.getByRole('button');
      const count = await buttons.count();
      for (let i = 0; i < count; i += 1) {
        const btn = buttons.nth(i);
        if (await btn.isEnabled()) {
          await btn.click();
          break;
        }
      }

      await dialog.waitFor({ state: 'hidden', timeout: 15000 });
    }

    const applyButton = frame.getByRole('button', { name: 'Apply' });
    await clickWhenEnabled(page, applyButton);
    await page.waitForTimeout(3000);
    await context.close();
  } catch (err) {
    console.error('Error running automation:', err);
    console.error(`[${new Date().toISOString()}] ERROR: ${err.message}`);
    process.exit(1);
  }
})();
