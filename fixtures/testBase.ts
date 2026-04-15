import { test as base, expect } from "@playwright/test"
import { AiOnboardingPage } from "@/fixtures/AiOnboardingPage"
import { clearChatbots, clearSources } from "@/helpers/clearStates"
import { type ChatbotScenarioData, createChatbot, createUniqueChatbotData } from "@/helpers/createChatbot"

type TestFixtures = {
	aiOnboardingPage: AiOnboardingPage
	newChatbot: ChatbotScenarioData
}

export const test = base.extend<TestFixtures>({
	// This fixture will create a new onboarding page object for each test
	aiOnboardingPage: async ({ page }, use) => {
		await use(new AiOnboardingPage(page))
	},

	// This fixture will run the onboarding flow and create a new chatbot automatically
	newChatbot: async ({ page, aiOnboardingPage: onboarding }, use) => {
		// Clear previous chatbots and sources
		await clearChatbots(page)
		await clearSources(page)

		// Create a new chatbot
		const data = createUniqueChatbotData()
		await createChatbot(page, onboarding, data)
		await use(data)
	},
})

export { expect }
