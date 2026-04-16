import path from "node:path"
import { test as setup } from "@playwright/test"
import { LoginPage } from "@/fixtures/LoginPage"
import { getLoginCredentials } from "@/helpers/general"

const authFile = path.join(__dirname, "./.auth/user.json")

setup("authenticate", async ({ page }) => {
	const loginPage = new LoginPage(page)
	await loginPage.goto()

	const { email, password } = getLoginCredentials()

	await loginPage.fillCredentials(email, password)

	const refreshTokenResponsePromise = page.waitForResponse((response) => response.url().includes("/rest/auth/refresh-token") && response.status() === 200)

	await loginPage.submit()

	// Wait until access token is received and the dashboard is loaded
	await refreshTokenResponsePromise

	await loginPage.expectDashboardLoaded()

	// End of authentication steps.
	await page.context().storageState({ path: authFile })
})
