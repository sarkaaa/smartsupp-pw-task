import { test } from "@playwright/test"
import { errorMessages, INVALID_EMAIL, INVALID_PASSWORD, LONG_EMAIL } from "@/data/loginManagement"
import { LoginPage } from "@/fixtures/LoginPage"
import { getLoginCredentials } from "@/helpers/general"

test.describe("login management", () => {
	test.beforeEach(async ({ page }) => {
		const loginPage = new LoginPage(page)
		await loginPage.goto()
	})

	test("should login successfully", async ({ page }) => {
		const { email, password } = getLoginCredentials()
		const loginPage = new LoginPage(page)
		await loginPage.login(email, password)

		await loginPage.expectDashboardLoaded()
	})

	test("login with empty credentials should show error", async ({ page }) => {
		const loginPage = new LoginPage(page)
		await loginPage.login("", "")

		await loginPage.expectValidationMessage(errorMessages.invalidEmail)
		await loginPage.expectValidationMessage(errorMessages.shortPassword)
	})

	test("login with long email should show error", async ({ page }) => {
		const loginPage = new LoginPage(page)
		await loginPage.login(LONG_EMAIL, "")

		await loginPage.expectValidationMessage(errorMessages.longEmail)
		await loginPage.expectValidationMessage(errorMessages.shortPassword)
	})

	test("login with invalid email should show error", async ({ page }) => {
		const { password } = getLoginCredentials()
		const loginPage = new LoginPage(page)
		await loginPage.login(INVALID_EMAIL, password)

		await loginPage.expectInvalidCredentialsError()
	})

	test("login with invalid password should show error", async ({ page }) => {
		const { email } = getLoginCredentials()
		const loginPage = new LoginPage(page)
		await loginPage.login(email, INVALID_PASSWORD)

		await loginPage.expectInvalidCredentialsError()
	})
})
