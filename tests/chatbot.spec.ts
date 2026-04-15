import { chatbotData, sectionDataTestIds } from "@/data/chatbot"
import { expect, test } from "@/fixtures/testBase"
import { changeSliderValue, getChatbotCardByTitle, increaseSpinButtonValue } from "@/helpers/general"

test.describe("AI chatbot flow", () => {
	const { welcomeMessageContent } = chatbotData

	test("should create AI bot", async ({ page, newChatbot: data }) => {
		// Chatbot is created in the newChatbot fixture and can be used in the test
		await page.goto("/app/dashboard/ai-automations/ai-chatbots")
		await expect(page.getByRole("heading", { level: 1, name: "AI Assistants" })).toBeVisible()
		await expect(getChatbotCardByTitle(page, data.projectName)).toBeVisible()
	})

	test("should edit AI bot", async ({ page, newChatbot: data }) => {
		await page.goto("/app/dashboard/ai-automations/ai-chatbots")
		await expect(page.getByRole("heading", { level: 1, name: "AI Assistants" })).toBeVisible()

		// Select chatbot to edit
		const chatbotCard = getChatbotCardByTitle(page, data.projectName)
		await expect(chatbotCard).toBeVisible()

		// Open dropdown and proceed to edit
		await chatbotCard.getByTestId("chatbot-card-dropdown").click()
		await chatbotCard.getByTestId("chatbot-card-dropdown-edit").click()

		// EDIT 1, 2: Change values for "Talkativeness" and "Emoji"
		await changeSliderValue(page, "chatbot-workflow-profile-input-talkativeness")
		await changeSliderValue(page, "chatbot-workflow-profile-input-emoji")

		// EDIT 3: Set custom "Welcome message"
		await page.getByTestId("chatbot-workflow-tab-welcomeMessage").click()
		const welcomeMessageSectionElement = page.getByTestId(sectionDataTestIds.welcomeMessageSection)
		await expect(welcomeMessageSectionElement.getByRole("heading", { level: 2, name: "Welcome message" })).toBeVisible()
		await welcomeMessageSectionElement.getByRole("button").filter({ hasText: "Custom Welcome message" }).click()

		const welcomeTextarea = welcomeMessageSectionElement.locator("textarea")
		await welcomeTextarea.fill(welcomeMessageContent)
		await expect(welcomeTextarea).toHaveValue(welcomeMessageContent)

		// Go to advanced settings
		await page.getByRole("navigation").getByRole("button").filter({ hasText: "Advanced Settings" }).click()

		// EDIT 4, 5: Change when chatbot is triggered and wait time
		await page.getByTestId("radio-button-widgetOpen").click()
		await expect(page.getByTestId("radio-button-widgetOpen")).toBeChecked()
		await increaseSpinButtonValue(page, "chatbot-settings-trigger-delay")

		// Save changes
		await page.getByTestId("chatbot-settings-submit-button").click()

		// Publish changes
		await page.getByTestId("chatbot-workflow-form-publish-btn").filter({ hasText: "Publish changes" }).click()
		await page.getByRole("button", { name: "Publish anyway" }).click()

		// Ensure changes are published
		await expect(page.getByTestId("chatbot-workflow-form-publish-btn")).toHaveText("Unpublish")
	})

	test("should delete AI bot", async ({ page, newChatbot: data }) => {
		await page.goto("/app/dashboard/ai-automations/ai-chatbots")
		await expect(page.getByRole("heading", { level: 1, name: "AI Assistants" })).toBeVisible()

		// Select chatbot to remove
		const chatbotCard = getChatbotCardByTitle(page, data.projectName)
		await expect(chatbotCard).toBeVisible()

		// Open dropdown and click the "Remove" button to open the remove modal window
		await chatbotCard.getByTestId("chatbot-card-dropdown").click()
		await chatbotCard.getByTestId("chatbot-card-dropdown-remove").click()

		// Confirm chatbot removal
		await page.getByTestId("delete-modal-confirm").click()

		// Ensure chatbot does not exist
		await expect(getChatbotCardByTitle(page, data.projectName)).not.toBeVisible()
	})
})
