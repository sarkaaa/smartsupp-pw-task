## Test solution

The repository includes automated E2E tests for the **Smartsupp AI Chatbot** feature and the **login flow**, implemented with **Playwright**.

- **Auth setup** — [tests/auth.setup.ts](tests/auth.setup.ts): authenticates against the Smartsupp dashboard and stores the authenticated browser state for the main test suite.
- **Chatbot E2E tests** — [tests/chatbot.spec.ts](tests/chatbot.spec.ts): covers the full lifecycle of an AI chatbot — creation, editing and deletion.
- **Login management tests** — [tests/login.spec.ts](tests/login.spec.ts): covers successful login and key negative login scenarios.

---

## Key points

1. All tests assume the English version of the application.
2. The suite uses a single worker in CI because the "AI Wizard" modal and shared application state can cause conflicts between tests.
3. CI runs can be more timing-sensitive than local runs because the onboarding flow depends on asynchronous UI transitions, iframe rendering, and shared remote state. Based on that, the timeout for CI is increased in Playwright configuration.

---

## Test flow  🧪

### Authentication setup (`auth.setup.ts`)

Runs before the main test suite as a Playwright setup project:

1. Navigates to the login page and signs in with credentials from environment variables.
2. Waits for the authentication token refresh request to succeed.
3. Verifies that the dashboard is loaded successfully.
4. Saves the authenticated browser state to `tests/.auth/user.json` so subsequent tests skip login.

### Fixture-based setup

The test suite uses shared fixtures and helpers to keep test bodies small and reusable:

1. `LoginPage.ts` provides the page object used by both the authentication setup and the standalone login tests.
2. `AiOnboardingPage.ts` provides the page object used for the onboarding wizard.
3. `testBase.ts` provides shared fixtures, including `aiOnboardingPage` and `newChatbot`.
4. `createChatbot.ts` contains the reusable chatbot creation flow and generates unique chatbot data for each test run.
5. `clearStates.ts` contains reusable cleanup helpers for removing chatbots and sources.
6. `general.ts` contains reusable UI helpers plus `getLoginCredentials()`, which validates required environment variables before tests use them.
7. `data/loginManagement.ts` stores reusable login test inputs and expected validation messages.
8. The `newChatbot` fixture clears previous chatbots and sources before creating a fresh chatbot for each test.

### Login management

The login tests run in a dedicated Playwright project without a saved authenticated state:

1. Reuse the shared `LoginPage` page object to navigate, fill credentials, submit the form, and assert outcomes.
2. Validate a successful login using real credentials from environment variables.
3. Cover negative scenarios for empty credentials, overly long email input, invalid email, and invalid password.
4. Use shared login data constants and shared expected error messages to keep assertions consistent.

### Create AI chatbot

The chatbot is created by the shared `newChatbot` fixture, which walks through the full onboarding wizard:

1. Opens the onboarding page and verifies each step's title and subtitle.
2. Selects the "Web" business type.
3. Fills in the website URL (`https://example.com`) and retrieves pages.
4. Sets the chatbot identity name and proceeds through the test step.
5. Enters a custom project name in the configuration builder.
6. Verifies all configuration sections are visible (Basics, Custom responses, Welcome message, Skills, Live preview & publish).
7. Publishes the chatbot and asserts the "Unpublish" button appears, confirming the chatbot was published.

### Edit AI chatbot

Opens the previously created chatbot for editing and makes several changes:

1. Changes the "Talkativeness" slider value.
2. Changes the "Emoji" slider value.
3. Sets a custom welcome message.
4. Changes the chatbot trigger to "Widget open".
5. Increases the trigger delay.
6. Saves advanced settings, publishes changes and asserts the "Unpublish" button appears.

### Delete AI chatbot

1. Opens the AI Assistants list and locates the chatbot by project name.
2. Opens the dropdown and clicks "Remove".
3. Confirms the deletion in the modal.
4. Asserts the chatbot card is no longer visible.

---

## Installation and setup ⚙️

### Project requirements

- **Node.js** >= v22 (LTS)
- **pnpm** >= v10
- **Playwright browsers** — installed via `pnpm exec playwright install` (Chromium is used by default)

### Setup

1. **Clone the repository (SSH):**

```bash
git clone git@github.com:sarkaaa/smartsupp-pw-task.git
```

2. **Install dependencies:**

```bash
pnpm install
```

3. **Install Playwright browsers:**

```bash
pnpm exec playwright install chromium --with-deps
```

4. **Environment variables:**

Rename `.env.example` to `.env` and fill in all required variables (`EMAIL`, `PASSWORD`).

### Running the tests

Headless mode:

```bash
pnpm test
```

UI mode:

```bash
pnpm run test:ui
```

Run a single test:

```bash
pnpm test tests/chatbot.spec.ts
```

HTML report:

```bash
pnpm exec playwright show-report
```

---

## Directory structure 📁

```
.
├── playwright.config.ts             # Playwright configuration
├── biome.json                       # Biome linter and formatter config
├── tsconfig.json                    # TypeScript configuration
├── .env.example                     # Environment variable template
├── .github/
│   └── workflows/
│       └── playwright.yml           # GitHub Actions CI workflow running inside a Playwright Docker image
├── data/
│   ├── chatbot.ts                   # Shared chatbot test data and onboarding copy
│   └── loginManagement.ts           # Shared login test inputs and expected messages
├── fixtures/
│   ├── AiOnboardingPage.ts          # Page Object Model for the onboarding wizard
│   ├── LoginPage.ts                 # Page Object Model for the login page
│   └── testBase.ts                  # Base test with shared fixtures for onboarding, cleanup, and chatbot creation
├── helpers/
│   ├── clearStates.ts               # Helpers for removing chatbots and sources
│   ├── createChatbot.ts             # Helper for chatbot creation flow and unique test data
│   └── general.ts                   # Reusable UI helpers and login credential validation
└── tests/
    ├── auth.setup.ts                # Authentication setup and storage state creation
    ├── chatbot.spec.ts              # AI chatbot E2E tests (create, edit, delete)
    └── login.spec.ts                # Login flow E2E tests
```

---

## Extension ideas 💡

- **Add more `data-testid` attributes to the codebase.** Some interactions currently rely on role-based selectors or text filters. Dedicated `data-testid` attributes on these elements would make the tests more resilient to copy changes and easier to maintain.

- **Cover more browsers and platforms.** The test suite currently runs only on Desktop Chrome. Adding Firefox, WebKit, and mobile viewports to the Playwright project config would increase the test coverage.

- **Use API-based authentication and state cleanup.** If the Smartsupp API supports it, signing in via a token and clearing assistants/sources via API calls would be significantly faster and more reliable than driving the full UI for setup.

- **Internationalization (i18n)** — The tests currently assume English UI text. If the application supports multiple languages, adding locale-parametrized runs would catch translation regressions.