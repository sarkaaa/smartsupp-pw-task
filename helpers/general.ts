import { expect, type Locator, type Page } from "@playwright/test"

/**
 * Change the value of a slider.
 * @param page - The page object
 * @param sliderTestId - The test ID of the slider
 */
const changeSliderValue = async (page: Page, sliderTestId: string) => {
	const sliderWrapper = page.getByTestId(sliderTestId)
	await expect(sliderWrapper).toBeVisible()

	const input = sliderWrapper.locator("input")
	const slider = sliderWrapper.getByRole("slider")
	const currentValue = Number(await input.inputValue())

	await slider.focus()
	await slider.press(currentValue <= 1 ? "ArrowRight" : "ArrowLeft")

	const expected = String(currentValue <= 1 ? currentValue + 1 : currentValue - 1)
	await expect(input).toHaveValue(expected)
}

/**
 * Increase the value of a spin button.
 * @param page - The page object
 * @param spinButtonTestId - The test ID of the spin button
 * @param step - The step value to increase the spin button by
 */
const increaseSpinButtonValue = async (page: Page, spinButtonTestId: string, step = 5) => {
	const spinButton = page.getByTestId(spinButtonTestId)
	await expect(spinButton).toBeVisible()

	const currentValue = Number(await spinButton.inputValue())
	await spinButton.focus()
	await spinButton.press("ArrowUp")

	const expected = String(currentValue + step)
	await expect(spinButton).toHaveValue(expected)
}

/**
 * Get the chatbot card by title.
 * @param page - The page object
 * @param title - The title of the chatbot card
 * @returns The chatbot card locator
 */
const getChatbotCardByTitle = (page: Page, title: string): Locator => {
	const titleLocator = page.getByTestId("chatbot-card-title-text").filter({ hasText: title })
	return page.getByTestId("chatbot-card").filter({ has: titleLocator }).first()
}

/**
 * Get the login credentials from the environment variables.
 * @returns The login credentials
 */
const getLoginCredentials = () => {
	if (!process.env.EMAIL || !process.env.PASSWORD) {
		throw new Error("EMAIL and PASSWORD must be set in .env for login tests")
	}
	return {
		email: process.env.EMAIL,
		password: process.env.PASSWORD,
	}
}

export { changeSliderValue, getChatbotCardByTitle, getLoginCredentials, increaseSpinButtonValue }
