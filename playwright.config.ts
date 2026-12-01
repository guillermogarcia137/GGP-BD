import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'tests',testMatch:'*.spec.ts',use:{baseURL:process.env.GGP_TEST_URL||'http://127.0.0.1:4173',launchOptions:{executablePath:process.env.CHROMIUM_PATH}},webServer:process.env.GGP_TEST_URL?undefined:{command:'npm run dev -- --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:true}})
