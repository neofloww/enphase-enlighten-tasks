# Enphase Playwright

## Description

This repository contains a set of scripts to automate the process of changing the battery charge settings in the Enphase Enlighten web application using Playwright.

# Setup

1. npm install
2. RUN npx playwright install chrome

# initial setup credentials

Set script to headless false and run it to log in manually.  This will create the chrome-profile folder and cache the login session token that lasts 6 months.

1. mkdir chrome-profile
2. export CHROME_PROFILE_PATH=./chrome-profile
3. export ENPHASE_ACCOUNT_ID=1234567
3. node scripts/initial-credential-login.js # just need to one any script once just to login.

# run the script
node scripts/change-battery-charge-disable.js
node scripts/change-battery-charge-enable.js
node scripts/change-self-battery-reserve-5.js
node scripts/change-self-battery-reserve-55.js
node scripts/change-self-battery-reserve-80.js
node scripts/change-self-battery-reserve-100.js



gcloud auth configure-docker \
    us-central1-docker.pkg.dev
gcloud config set project enphase