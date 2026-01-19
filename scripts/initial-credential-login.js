const { chromium } = require('playwright');

const ACCOUNT_ID = process.env.ENPHASE_ACCOUNT_ID;
if (!ACCOUNT_ID) throw new Error('ENPHASE_ACCOUNT_ID is required');
const BASE_URL = `https://enlighten.enphaseenergy.com/web/${ACCOUNT_ID}/today/graph/hours`;

// Logging goes to stdout/stderr only.

(async () => {
  try {
    const context = await chromium.launchPersistentContext(
      process.env.CHROME_PROFILE_PATH,
      {
        headless: false, // first run: false to log in manually
        channel: 'chrome'
      }
    );

    const page = await context.newPage();

    console.log('Navigating to Enlighten...');
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Optional: wait for main app to load
    await page.waitForTimeout(3000);

    await context.close();
  } catch (err) {
    console.error('Error running automation:', err);
    console.error(`[${new Date().toISOString()}] ERROR: ${err.message}`);
    process.exit(1);
  }
})();