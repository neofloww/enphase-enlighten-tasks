# Use official Playwright image with Chrome
FROM mcr.microsoft.com/playwright:v1.43.0-jammy

WORKDIR /app

# Copy package files first (caching)
COPY package.json package-lock.json ./
RUN npm install

# Copy all scripts
COPY scripts ./scripts
COPY chrome-profile ./chrome-profile

# Environment variable for Chrome profile folder
ENV CHROME_PROFILE_PATH=/app/chrome-profile
ENV ENPHASE_ACCOUNT_ID=6119143

CMD ["node", "scripts/change-battery-charge-disable.js"]