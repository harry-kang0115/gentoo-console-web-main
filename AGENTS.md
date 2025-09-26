## Gentoo Console – Agents Overview

This document explains how the Gentoo Console implements the Agent Builder experience: the components involved, data flow, APIs, state, feature flags, and how to extend/debug.

---

### What is an “Agent” in Console?
In Console, an “Agent” is the AI chatbot configured per shop. Operators define the agent’s basic company intro, persona, and domain guidelines (customer-service/product), and preview behavior. The Console persists these settings to backend services and reports training/progress status.

---

### High-level Architecture
- UI: React 18 + Vite. The Agent Builder lives in `src/components/Agent/`.
- Data fetching/mutations: TanStack Query v5.
- Global state: Zustand stores in `src/shared/store/` and feature-specific stores under `src/features/**/stores`.
- APIs: REST calls via `axios` under `src/apis/api/**`. Base URLs and paths come from Vite envs (see Env section).
- Analytics/tracking: PostHog (`usePostHogTracking`).
- Internationalization: `react-i18next` with resources in `src/data/locales/`.

---

### Agent Builder – Key UI Components
- `components/Agent/AgentBuilder.jsx`
  - Orchestrates Agent Builder page.
  - Loads guidelines with React Query and renders editing surfaces.
  - Shows onboarding tour (`AgentTour`) and training status (`TrainingStatusBanner`).
  - Opens prompt editor modal (`CreateGuidelineModal`, `GuidelineEditor`).
- `components/Agent/GuidelineContainer.jsx`
  - Displays guideline sections (basic/company intro, persona, customer-service, product).
  - Drives create/update/delete actions via mutations passed from parent.
- `components/Agent/GuidelineEditor.jsx`
  - Edits a single guideline or basic settings.
  - On save, maps UI form to API payload and triggers `updateGuidelines` mutation.
- `components/Agent/CreateGuidelineModal.jsx`
  - Modal wrapper to add new guideline entries.
- `components/Agent/TrainingStatusBanner.jsx`
  - Shows current training status (e.g., NONE/IN_PROGRESS/DONE) and category name.
- `components/Agent/AgentTour.jsx`
  - Interactive driver.js-based onboarding for first-time users.

Related surfaces
- Design Mode agent customization exists under `features/designMode/**` for visual customization. Functional “agent knowledge” lives in Agent Builder.

---

### Data Flow (Guidelines)
1. Load
   - `AgentBuilder` runs a query with key `['guidelines', shopId]` and `fetchGuildlines(shopId)`.
   - Returned shape includes:
     - `basicSettingData` → `introduction`, `persona`
     - `customerServiceSettingData[]`, `productSettingData[]`
2. Edit
   - User edits in `GuidelineEditor` (for both basic/persona and content guidelines).
   - Save triggers `updateGuidelines(type, payload, prevIntroduction, prevPersona, trackEvent)`.
3. Persist
   - `updateGuidelines` PUTs to
     - Basic settings: `${VITE_API_MAIN_BASE_URL}${VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}/basic`
     - Other guidelines: `${VITE_API_MAIN_BASE_URL}${VITE_CUSTOM_PROMPT_ENDPOINT}/${shopId}`
   - On success, React Query invalidates `['guidelines', shopId]`.
4. Delete
   - `deleteGuildlines(id)` removes a guideline entry and invalidates caches.
5. Tutorial & Tracking
   - On first successful guideline save, tutorial progress may be updated via `features/tutorial/queries`.
   - PostHog events are emitted around guideline updates.

---

### APIs (agent-related)
Location: `src/apis/api/guildlines/api.js`
- `fetchGuildlines(shopId)`
  - GET guidelines for current shop.
- `updateGuidelines(type, payload, prevIntroducton, prevPersona, trackEvent)`
  - PUT update endpoint varies by `type` (`basicSettingData` vs. others).
  - Basic payload maps `introduction/persona` based on edited field.
- `deleteGuildlines(id)`
  - DELETE a single guideline by id.

Other relevant APIs
- Tutorial/progress: `src/features/tutorial/apis/api.js` (queried via `tutorialQueries` hooks).
- Auth/account info: `src/apis/api/auth/api.js` used for broader Console state refresh.

---

### State Management
- React Query
  - Guidelines: query key `['guidelines', shopId]` (5 min stale, 10 min gc).
  - Tutorial status: `useTutorialStatusQuery` selects progress and current step.
- Zustand Stores (under `src/shared/store/` and `src/features/**/stores`)
  - `usePartnerStore`: partnerId, shopId, partnerType, accessLevel, initializeState, deployment flags.
  - `useChatbotStore`: chatbotInfo, chatbotId, chatAgent.
  - `features/tutorial/stores/trainingStore`: `chatbotTrainStatus` with `setChatbotTrainStatus`.
  - `features/tutorial/stores/tutorialStore`: onboarding/tour preferences.
- Session Storage
  - Frequently used ids/flags: `sid` (shopId), `ptid` (partnerId), `ptt` (partnerType), `initializeState`, etc.

---

### Training Status
- Shown in `TrainingStatusBanner` within `AgentBuilder`.
- Populated through `trainingStore` and updated from layout-side effects (`features/layout/containers/SideNavContainer.tsx`) which fetch chatbot info and training type/category.

---

### Feature Flags
- Plan/visibility flags mainly consumed in billing/plans (`components/Plans/Plans.jsx`).
- Keep flag usage localized; avoid scattering the same flag across many files.
- If introducing new flags for agent features, define a clear name and gate a single surface (container-level) that funnels the behavior.

---

### Environment Variables (excerpts used by Agent Builder APIs)
Defined in `env.d.ts` (Vite prefixed):
- `VITE_API_MAIN_BASE_URL`
- `VITE_CUSTOM_PROMPT_ENDPOINT`
- Additional endpoints used by tutorial/auth/etc. (see `env.d.ts`).
Never hardcode secrets; use the provided environment variables.

---

### Internationalization
- `react-i18next` with translations under `src/data/locales/{ko,en}/...`.
- All agent UI strings use `useTranslation()` with keys like `customPrompt.*` and `general.*`.

---

### Analytics and Observability
- PostHog: `hooks/usePostHogTracking.js` → `trackEvent`, `trackPageView` used by Agent Builder mutations and views.
- Sentry: errors in API calls (non-4xx) can be captured (`@sentry/*`) throughout API layer.

---

### Error Handling & UX
- Toaster: `components/Units/Toast.jsx` for save/delete success/failure.
- Guardrails in editor: basic validation for required fields before enabling save.
- Training banner and tours reduce empty-state confusion.

---

### Extending Agent Builder
- Add a new guideline type
  1) Extend editor to collect necessary fields.
  2) Map to API payload in `GuidelineEditor` and/or API layer.
  3) Update `GuidelineContainer` to list and render the new type.
  4) Adjust translations and tests.
- Add new server fields to basic settings
  1) Update `updateGuidelines` basic payload mapping.
  2) Expand UI to display/edit field.
  3) Ensure React Query invalidation still targets `['guidelines', shopId]`.

---

### Local Development Tips
- Ensure `.env.local` contains the required `VITE_*` endpoints.
- Start dev: `npm run dev` (uses `vercel env pull .env.local && vite`).
- Network logging & troubleshooting
  - Check guideline API calls in `src/apis/api/guildlines/api.js`.
  - Verify `sid/ptid/ptt` are present in `sessionStorage`.
  - Confirm React Query cache invalidation and re-renders.

---

### Glossary
- Guideline: Knowledge/config chunk the agent uses (basic/company intro & persona; customer-service/product content entries).
- Training Status: Backend-derived status reflecting data ingestion/model update progress for the shop’s agent.
- Partner: The mall operator’s platform account (Cafe24/Shopify/etc.), identified by `partnerId` and `shopId`.
