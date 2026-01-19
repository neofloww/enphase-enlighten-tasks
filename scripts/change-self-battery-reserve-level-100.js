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
    await page.waitForTimeout(3000);

    await page.goto(BASE_URL);
    await page.getByLabel('Self - Consumption').click();
    await page.locator('iframe[title="battery module"]').contentFrame().getByRole('button', { name: 'Edit' }).click();

    const frame = await page.locator('iframe[title="battery module"]').contentFrame();

    // Slider handle
    const handle = await frame.locator('.rs__thumb.rs__thumb-1');
    const handleBox = await handle.boundingBox();
    if (!handleBox) throw new Error('Slider handle not found');

    // Slider track
    const track = await frame.locator('.rs__wrapper');
    const trackBox = await track.boundingBox();
    if (!trackBox) throw new Error('Slider track not found');

    // Desired value
    const targetValue = 100; // percent
    const min = 0;
    const max = 100;

    // Compute target coordinates
    const targetX = trackBox.x + (trackBox.width * targetValue) / (max - min);
    const targetY = handleBox.y + handleBox.height / 2;

    // Drag handle
    // Use page.mouse since Frame doesn't expose mouse APIs.
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(targetX, targetY, { steps: 10 });
    await page.mouse.up();

    // Optional: verify
    const newValue = await handle.getAttribute('aria-valuenow');
    console.log('Slider value is now', newValue);
    await page.waitForTimeout(1000);
    const applyButton = frame.getByRole('button', { name: 'Apply' });
    await clickWhenEnabled(page, applyButton);
    await page.waitForTimeout(1000);
    await context.close();
  } catch (err) {
    console.error('Error running automation:', err);
    console.error(`[${new Date().toISOString()}] ERROR: ${err.message}`);
    process.exit(1);
  }
})();