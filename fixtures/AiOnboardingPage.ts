import { expect, type Locator, type Page } from "@playwright/test"

/**
 * Page object for the AI onboarding page.
 * @property page - The page object
 * @property primaryButton - The primary button
 * @property workflowContinueButton - The workflow continue button
 */
export class AiOnboardingPage {
	readonly page: Page
	readonly primaryButton: Locator
	readonly workflowContinueButton: Locator

	constructor(page: Page) {
		this.page = page
		this.primaryButton = page.getByTestId("ai-onboarding-primary-button")
		this.workflowContinueButton = page.getByTestId("chatbot-workflow-form-continue-btn")
	}

	async expectTextsVisible(texts: string[]) {
		for (const text of texts) {
			await expect(this.page.getByText(text)).toBeVisible()
		}
	}

	async next(expectedStepTexts?: string[]) {
		await expect(this.primaryButton).toBeEnabled()
		await this.primaryButton.click()

		if (expectedStepTexts) {
			await this.expectTextsVisible(expectedStepTexts)
		}
	}

	async continueWorkflow(section: string, expectedStepHeading?: string) {
		await expect(this.workflowContinueButton).toBeEnabled()
		await this.workflowContinueButton.click()

		if (expectedStepHeading) {
			await expect(this.page.getByTestId(section).getByRole("heading", { level: 2, name: expectedStepHeading })).toBeVisible()
		}
	}
}
