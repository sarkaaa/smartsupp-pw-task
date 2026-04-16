import "dotenv/config"
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
	testDir: "./tests",
	fullyParallel: false,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: "html",
	timeout: process.env.CI ? 70000 : 30000,
	expect: {
		timeout: process.env.CI ? 70000 : 30000,
	},
	use: {
		baseURL: "https://app.smartsupp.com",
		trace: "on-first-retry",
		screenshot: "on-first-failure",
	},
	projects: [
		{ name: "setup", testMatch: /.*\.setup\.ts/ },
		{
			name: "chromium",
			testMatch: "tests/chatbot.spec.ts",
			use: {
				...devices["Desktop Chrome"],
				storageState: "tests/.auth/user.json",
			},
			dependencies: ["setup"],
		},
		{
			name: "login management",
			testMatch: "tests/login.spec.ts",
			use: {
				...devices["Desktop Chrome"],
			},
		},
	],
})
