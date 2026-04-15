import path from "node:path"
import { expect, test as setup } from "@playwright/test"

const authFile = path.join(__dirname, "./.auth/user.json")

setup("authenticate", async ({ page }) => {
	// User authentication
	await page.goto("/")

	await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible()

	if (!process.env.EMAIL || !process.env.PASSWORD) {
		throw new Error("User email or password is not set")
	}

	await page.getByTestId("signin-email").fill(process.env.EMAIL)
	await page.getByTestId("signin-password").fill(process.env.PASSWORD)

	const refreshTokenResponsePromise = page.waitForResponse((response) => response.url().includes("/rest/auth/refresh-token") && response.status() === 200)

	await page.getByTestId("signin-submit").click()

	// Wait until access token is received and the dashboard is loaded
	await refreshTokenResponsePromise

	await expect(page).toHaveURL("/app/dashboard/home")
	await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible()

	// End of authentication steps.
	await page.context().storageState({ path: authFile })
})
