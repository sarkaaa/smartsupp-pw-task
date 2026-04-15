import { expect, type Page } from "@playwright/test"

/**
 * Clear all chatbots.
 * @param page - The page object
 */
export const clearChatbots = async (page: Page) => {
	await page.goto("/app/dashboard/ai-automations/ai-chatbots")

	await expect(page.getByRole("heading", { level: 1, name: "AI Assistants" })).toBeVisible()
	const assistants = page.getByTestId("chatbot-card")

	// Always delete the first visible item so we don't skip entries as the list shrinks.
	while ((await assistants.count()) > 0) {
		const previousCount = await assistants.count()
		const assistant = assistants.first()
		await assistant.getByTestId("chatbot-card-dropdown").click()
		await assistant.getByTestId("chatbot-card-dropdown-remove").click()
		await page.getByTestId("delete-modal-confirm").click()
		await expect(assistants).toHaveCount(previousCount - 1)
	}

	await expect(assistants).toHaveCount(0)
}

/**
 * Clear all sources.
 * @param page - The page object
 */
export const clearSources = async (page: Page) => {
	await page.goto("/app/dashboard/ai-automations/sources")

	await expect(page.getByRole("heading", { level: 1, name: "Sources" })).toBeVisible()
	await expect(page.getByTestId("sources-list")).not.toBeVisible()
	const sources = page.getByTestId("sources-list-item")

	// Same pattern here: work from a live locator until the page is empty.
	while ((await sources.count()) > 0) {
		const previousCount = await sources.count()
		const source = sources.first()
		await source.getByRole("button", { name: "More" }).click()
		await source.getByRole("menuitem", { name: "Delete" }).click()
		await page.getByTestId("delete-modal-confirm").click()
		await expect(sources).toHaveCount(previousCount - 1)
	}

	await expect(sources).toHaveCount(0)
}
