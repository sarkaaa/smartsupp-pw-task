import { randomUUID } from "node:crypto"
import { expect, type Page } from "@playwright/test"
import { chatbotData, configTitles, sectionDataTestIds } from "@/data/chatbot"
import type { AiOnboardingPage } from "@/fixtures/AiOnboardingPage"

export type ChatbotScenarioData = typeof chatbotData

/**
 * Create a unique chatbot data object with a random suffix.
 * @returns The chatbot data object
 */
export const createUniqueChatbotData = (): ChatbotScenarioData => {
	const suffix = randomUUID().slice(0, 4)
	return {
		...chatbotData,
		projectName: `${chatbotData.projectName} ${suffix}`,
		chatbotName: `${chatbotData.chatbotName} ${suffix}`,
	}
}

/**
 * Create a chatbot.
 * @param page - The page object
 * @param onboarding - The onboarding page object
 * @param data - The chatbot data object
 */
export const createChatbot = async (page: Page, onboarding: AiOnboardingPage, data: ChatbotScenarioData) => {
	const { sourceUrl, projectName, chatbotName } = data
	const { basicsSection, customResponsesSection, welcomeMessageSection, skillsSection, previewSection } = sectionDataTestIds as const

	await page.goto("/app/dashboard/ai-automations/onboarding")
	await page.waitForLoadState("domcontentloaded")

	// Check step title and subtitle content visibility
	// Meet Mira AI, your incredible shopping assistant! 🛒
	await onboarding.expectTextsVisible([configTitles.onboardingStepTitle, configTitles.onboardingStepSubtitle])
	await onboarding.next([configTitles.businessStepTitle, configTitles.businessStepSubtitle])

	// Check step title and subtitle content visibility
	// Select the option that best describes your business
	await page.getByTestId("ai-onboarding-survey-option-web").click()
	await onboarding.next([configTitles.websiteInfoStepTitle, configTitles.websiteInfoStepSubtitle])

	// Check step title and subtitle content visibility
	// Website information
	await page.getByTestId("ai-onboarding-input-web-url").fill(sourceUrl)
	await page.getByRole("button", { name: "Retrieve pages" }).click()
	await expect(page.getByText("1 pages found")).toBeVisible()
	await onboarding.next([configTitles.faceStepTitle, configTitles.faceStepSubtitle])

	// Check step title and subtitle content visibility
	// Make the Mira AI a charming face of your brand
	await page.getByTestId("chatbot-identity-modal-name-input").fill(chatbotName)
	await onboarding.next([configTitles.testStepTitle, configTitles.testStepSubtitle])

	// Check step title and subtitle content visibility
	// Test your AI shopping assistant
	await onboarding.next()

	// Process to the AI bot configuration
	// Basic config
	const basicsSectionElement = page.getByTestId(basicsSection)
	await expect(basicsSectionElement).toBeVisible()

	// Set project name
	await page.getByTestId("chatbot-builder-title").fill(projectName)
	await expect(page.getByTestId("chatbot-builder-title")).toHaveValue(projectName)
	await expect(basicsSectionElement.getByRole("heading", { level: 2, name: "Tone of voice" })).toBeVisible()
	await expect(basicsSectionElement.getByRole("heading", { level: 2, name: "Talkativeness" })).toBeVisible()
	await expect(basicsSectionElement.getByRole("heading", { level: 2, name: "Confidence" })).toBeVisible()
	await expect(basicsSectionElement.getByRole("heading", { level: 2, name: "Emoji" })).toBeVisible()
	await onboarding.continueWorkflow(customResponsesSection, "Knowledge")

	// Custom responses config
	const customResponsesSectionElement = page.getByTestId(customResponsesSection)
	await expect(customResponsesSectionElement).toBeVisible()
	await expect(customResponsesSectionElement.getByRole("heading", { level: 2, name: "Knowledge" })).toBeVisible()
	await expect(customResponsesSectionElement.getByRole("heading", { level: 2, name: "Custom responses" })).toBeVisible()
	await expect(customResponsesSectionElement.getByRole("heading", { level: 2, name: "Source" })).toBeVisible()
	await onboarding.continueWorkflow(welcomeMessageSection, "Welcome message")

	// Welcome message config
	const welcomeMessageSectionElement = page.getByTestId(welcomeMessageSection)
	await expect(welcomeMessageSectionElement).toBeVisible()
	await expect(welcomeMessageSectionElement.getByRole("heading", { level: 2, name: "Welcome message" })).toBeVisible()
	await onboarding.continueWorkflow(skillsSection, "Skills")

	// Skills config
	const skillsSectionElement = page.getByTestId(skillsSection)
	await expect(skillsSectionElement).toBeVisible()
	await expect(skillsSectionElement.getByRole("heading", { level: 2, name: "Skills" })).toBeVisible()
	await onboarding.continueWorkflow(previewSection, "Live preview & publish")

	// Chatbot preview
	const previewSectionElement = page.getByTestId(previewSection)
	await expect(previewSectionElement).toBeVisible()
	await expect(previewSectionElement.getByRole("heading", { level: 2, name: "Live preview & publish" })).toBeVisible()

	// Publish new chatbot
	const publishBtn = page.locator("main").getByTestId("chatbot-workflow-form-publish-btn")
	await expect(publishBtn).toBeVisible()

	await expect(page.getByText(configTitles.widgetIframeLoader)).not.toBeVisible()
	await publishBtn.click()
	await expect(publishBtn).toBeEnabled()
	await page.getByRole("button", { name: "Publish anyway" }).click()

	// Ensure chatbot is created and published
	await expect(page.locator("header").getByTestId("chatbot-workflow-form-publish-btn")).toHaveText("Unpublish")
}
