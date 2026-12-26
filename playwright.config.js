import { defineConfig } from '@playwright/test';

const base = process.env.VITE_BASE_URL || '/personal-profile/';
const baseURL = 'http://127.0.0.1:4297' + base;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  use: {
    baseURL,
    channel: process.env.CHROME_CHANNEL || 'chrome',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run build && node qa/atlas/static.cjs',
    env: { ATLAS_PREFIX: base.replace(/\/$/, ''), ATLAS_PORT: '4297' },
    url: baseURL,
  },
});
