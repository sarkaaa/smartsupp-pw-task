import { expect, type Locator, type Page } from "@playwright/test"

/**
 * Page object for the login page.
 * @property page - The page object
 * @property heading - The heading
 * @property form - The form
 * @property emailInput - The email input
 * @property passwordInput - The password input
 * @property submitButton - The submit button
 * @property errorAlert - The error alert
 */
export class LoginPage {
	readonly page: Page
	readonly heading: Locator
	readonly form: Locator
	readonly emailInput: Locator
	readonly passwordInput: Locator
	readonly submitButton: Locator
	readonly errorAlert: Locator

	constructor(page: Page) {
		this.page = page
		this.heading = page.getByRole("heading", { name: "Log in" })
		this.form = page.locator("form#kc-form-login")
		this.emailInput = page.getByTestId("signin-email")
		this.passwordInput = page.getByTestId("signin-password")
		this.submitButton = page.getByTestId("signin-submit")
		this.errorAlert = page.locator("div.alert.alert--error")
	}

	async goto() {
		await this.page.goto("/")
		await expect(this.heading).toBeVisible()
	}

	async fillCredentials(email: string, password: string) {
		await this.emailInput.fill(email)
		await this.passwordInput.fill(password)
	}

	async submit() {
		await this.submitButton.click()
	}

	async login(email: string, password: string) {
		await this.fillCredentials(email, password)
		await this.submit()
	}

	async expectDashboardLoaded() {
		await expect(this.page).toHaveURL("/app/dashboard/home")
		await expect(this.page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible()
	}

	async expectValidationMessage(text: string) {
		await expect(this.form.getByText(text)).toBeVisible()
	}

	async expectInvalidCredentialsError() {
		await expect(this.errorAlert.getByText("Invalid email or password")).toBeVisible()
	}
}
