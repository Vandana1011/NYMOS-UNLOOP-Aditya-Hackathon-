# UNLOOP Frontend — Backend Integration Guide

This document is the single integration contract between the **UNLOOP React + Vite + TypeScript frontend** and **Vandana’s FastAPI backend** (backed by Oracle Database and the team’s AI intelligence and investigation engines).

The frontend follows a strict **integration-first architecture**:
- Zero duplicate backend, database, auth server, or replacement AI logic.
- Zero direct `fetch()` calls or hardcoded backend URLs inside UI components.
- Zero fabricated scores, fake evidence, simulated authentication, or fake dashboard statistics.
- All HTTP communication flows through `src/services/apiClient.ts` using `VITE_API_BASE_URL`.

---

## 1. Confirmed Backend Endpoints

Trailing slashes on collection routes **must be preserved verbatim**.

### Public Endpoints (no `Authorization` header attached)

| Method | Path | Purpose | Expected Success |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Register a new account | `201 Created` (user object, **no token**) |
| `POST` | `/auth/login` | Authenticate user and issue JWT | `200 OK` (`access_token`, `token_type`, `user`) |
| `GET` | `/health` | Public backend liveness/health check | `200 OK` (`status` and optional metadata) |

### Authenticated Endpoints (`Authorization: Bearer <access_token>`)

| Method | Path | Purpose | Expected Success |
| --- | --- | --- | --- |
| `GET` | `/protected` | Server-side session verification | `200 OK` |
| `POST` | `/investigations/` | Create an investigation record | `200 OK` / `201 Created` (includes `investigation_id`) |
| `GET` | `/investigations/` | List authenticated user’s investigations | `200 OK` (array) |
| `GET` | `/investigations/{investigation_id}` | Fetch one investigation by positive integer ID | `200 OK` |
| `POST` | `/intelligence/analyze` | Run claim/persuasion/herd/identity analysis | `200 OK` |
| `POST` | `/diary/` | Create an exposure diary entry | `200 OK` / `201 Created` |
| `GET` | `/diary/` | List exposure diary entries | `200 OK` (array) |
| `POST` | `/decisions/` | Record a post-investigation purchase decision | `200 OK` / `201 Created` |
| `GET` | `/decisions/` | List purchase decision history | `200 OK` (array) |

---

## 2. Request and Response Schemas

Authoritative TypeScript definitions live in `src/types/auth.ts` and `src/types/api.types.ts`.

### `POST /auth/register`
- **Request**: `{ email: string, username: string (3–50), password: string (8–128) }`
  - `confirmPassword` and Terms checkbox are validated on the frontend and **never** sent in the request body.
- **Response (`201`)**: `{ user_id: number, email: string, username: string, created_at: string | null, is_active: boolean }`
- **Errors**: `409 Conflict` → existing account notice; `422` → parsed FastAPI validation detail.

### `POST /auth/login`
- **Request**: `{ email: string, password: string }`
- **Response (`200`)**: `{ access_token: string, token_type: string, user: { user_id: number, email: string, username: string } }`
- **Errors**: `401 Unauthorized` → exact message `"Invalid email or password."` (skips global session-expired redirect handler).

### `POST /investigations/`
- **Request**: `{ product_name?: string (max 255), product_url?: string (valid http/https URL), claim_text?: string }`
- **Response**: `{ investigation_id: number (positive integer), product_name?, product_url?, claim_text?, created_at?, updated_at?, status? }`

### `POST /intelligence/analyze`
- **Request**:
  - `claim_text`: required nonempty string
  - `product_context`: required structured object (`ProductContextInput` — **opaque `Record<string, unknown>` pending OpenAPI confirmation**)
  - `extracted_evidence?`: `ProductEvidenceItem[]` (**opaque placeholder pending OpenAPI confirmation**)
  - `language?`: `'en' | 'te' | 'hi'`
  - `claim_herd_records?`: `ClaimHerdRecord[]` (max **500** records; each entry contains `{ ad_id, claim, category, topic }` using a stable `ad_id` so duplicate submissions do not inflate occurrence counts)
  - `product_identity?`: `ProductIdentityInput` (**opaque placeholder pending OpenAPI confirmation**)
  - `product_reference?`: `ProductReferenceInput` (**opaque placeholder pending OpenAPI confirmation**)
  - `include_identity_regulatory_evidence`: boolean (defaults to `false`)
- **Response**:
  - `status`: string
  - `claim_analysis`: `Record<string, unknown>`
  - `persuasion_analysis`: `Record<string, unknown>`
  - `voice_response`: `Record<string, unknown>`
  - `claim_herd_analysis`: `Record<string, unknown>`
  - `product_identity_analysis?`: `Record<string, unknown>`
  - Missing fields or scores are **never** fabricated client-side.

### `POST /diary/` & `GET /diary/`
- **Request**: `{ exposure_type: string (1–100), description?: string, source_url?: string (valid http/https URL) }`
- **Response**: `{ diary_id?, exposure_type, description?, source_url?, created_at? }`

### `POST /decisions/` & `GET /decisions/`
- **Request**: `{ investigation_id: number (positive integer), decision: 'PURCHASED' | 'POSTPONED' | 'NOT_PURCHASED', reflection?: string }`
- **Response**: `{ decision_id?, user_id?, investigation_id, decision, reflection?, decided_at?, created_at? }` (UI prefers `decided_at` and falls back to `created_at`)

---

## 3. Frontend Service-to-Backend Endpoint Mapping

| Frontend Module | Exported Function / Hook | Backend Endpoint | Auth |
| --- | --- | --- | --- |
| `src/services/apiClient.ts` | `apiRequest()` | All routes (central transport) | Configurable (`includeAuth`) |
| `src/services/apiClient.ts` | `checkBackendHealth()` | `GET /health` | Public (`includeAuth: false`) |
| `src/services/authService.ts` | `registerAccount()` | `POST /auth/register` | Public |
| `src/services/authService.ts` | `loginWithCredentials()` | `POST /auth/login` | Public (`skipAuthRedirect: true`) |
| `src/services/authService.ts` | `validateProtectedSession()` | `GET /protected` | Bearer |
| `src/services/authService.ts` | `verifyBackendHealth()` | `GET /health` | Public |
| `src/services/investigationService.ts` | `createInvestigation()` | `POST /investigations/` | Bearer |
| `src/services/investigationService.ts` | `listInvestigations()` | `GET /investigations/` | Bearer |
| `src/services/investigationService.ts` | `getInvestigationById(id)` | `GET /investigations/{investigation_id}` | Bearer |
| `src/services/intelligenceService.ts` | `analyzeInvestigation()` | `POST /intelligence/analyze` | Bearer |
| `src/services/diaryService.ts` | `createDiaryEntry()` | `POST /diary/` | Bearer |
| `src/services/diaryService.ts` | `listDiaryEntries()` | `GET /diary/` | Bearer |
| `src/services/decisionService.ts` | `createDecision()` | `POST /decisions/` | Bearer |
| `src/services/decisionService.ts` | `listDecisions()` | `GET /decisions/` | Bearer |
| `src/context/AuthContext.tsx` | `login`, `signup`, `validateSession`, `clearSession` | Wraps auth & `401`/`403` hooks | Centralized |
| `src/context/InvestigationContext.tsx` | `runInvestigationAnalysis()` | `POST /investigations/` → `POST /intelligence/analyze` | Bearer |
| `src/context/InvestigationContext.tsx` | `fetchInvestigationById()` | `GET /investigations/{investigation_id}` (cached) | Bearer |
| `src/routes/ProtectedRoute.tsx` | Route guard component | Verifies `GET /protected` | Bearer |
| `src/services/extractionAdapter.ts` | `unconfiguredExtractionAdapter` (`extractFromUrl`, `extractFromScreenshot`, `extractFromPackaging`) | Pending Anjana extraction endpoints (returns `ADAPTER_NOT_CONNECTED`) | N/A |
| `src/utils/reportViewModel.ts` | `buildEmptyReportModel()`, `mapBackendResponseToReport()` | Pure mapping from confirmed backend responses into 8-section report | N/A |
| `src/pages/InvestigationPage.tsx` | 3-phase scan-first flow (`Scan & Extract` → editable `ExtractedInfoPanel` → `Continue Investigation` → `InvestigationReport`) | `POST /investigations/` (stores `investigation_id` in `InvestigationContext`) | Bearer |
| `src/utils/evidenceViewModel.ts` | `mapBackendToEvidenceViewModel()`, `humanizeReasonCode()` | Pure defensive mapper for `claim_analysis`, `product_identity_analysis`, regulatory & extracted evidence | N/A |
| `src/pages/EvidenceLookupPage.tsx` | Consumes shared `InvestigationContext` (never reruns `POST /intelligence/analyze` on mount) | Reads cached `POST /investigations/` and `POST /intelligence/analyze` results | Client state |
| `src/utils/persuasionViewModel.ts` | `mapBackendToPersuasionViewModel()` | Pure defensive mapper for `persuasion_analysis` & `voice_response` (never calculates scores or triggers intervention client-side) | N/A |
| `src/pages/PsychologicalBehaviourPage.tsx` | Consumes shared `InvestigationContext` (never reruns `POST /intelligence/analyze` on mount) | Reads cached `persuasion_analysis` and opens `PauseAndReflectModal` strictly from `intervention_required` | Client state |
| `src/utils/voiceEngine.ts` | `selectMatchingBrowserVoice()`, `mapBackendToVoiceViewModel()` | Pure helper enforcing strict BCP-47 locale matching (`en-IN`, `te-IN`, `hi-IN`) with zero cross-language English fallback | N/A |
| `src/pages/EmotionalAppealPage.tsx` | Consumes shared `InvestigationContext` (never reruns `POST /intelligence/analyze` on mount) | Reads cached `voice_response` + `persuasion_analysis` and gates `src/components/voice/PauseAndReflectModal` strictly on `intervention_required` | Client state |
| `src/utils/influenceNetworkViewModel.ts` | `mapBackendToInfluenceNetworkViewModel()`, `computeRadarLayout()`, `generateStableAdId()`, `validateBatchRecord()` | Pure privacy-safe mapper & validator for `claim_herd_analysis` (strips raw PII, never reverses HMAC, caps batch at 500) | N/A |
| `src/services/trackingAdapter.ts` | `unconfiguredTrackingAdapter` (`extractTrackingEvidence`) | Pending Anjana referral / UTM / promo code / destination URL tracking adapter | N/A |
| `src/pages/InfluenceNetworkPage.tsx` | Consumes `claim_herd_analysis` and submits `claim_herd_records` via `runClaimHerdBatchAnalysis()` | Reuses `POST /intelligence/analyze` with original payload; never calls `POST /investigations/` | Bearer |
| `src/utils/opportunityCost.ts` | `calculateOpportunityCost()`, `formatINR()`, `parsePositivePriceString()` | Deterministic local-only calculator (no LLM arithmetic, no financial inputs sent to backend) | Client state |
| `src/utils/decisionViewModel.ts` | `mapActiveInvestigationSummary()`, `mapDecisionAwareness()`, `matchRepeatedProductExposure()`, `resolveDecisionHistory()` | Pure defensive mappers for active summary, backend persuasion signals, conservative diary matching, and history name resolution | N/A |
| `src/pages/DecisionCentrePage.tsx` | Consumes shared `InvestigationContext`, gates `PauseAndReflectModal` strictly on `intervention_required`, persists confirmed choices | `POST /decisions/`, `GET /decisions/`, `GET /investigations/`, `GET /diary/` | Bearer |
| `src/components/voice/PauseAndReflectModal.tsx` | Vernacular intervention modal with embedded `VoiceCompanion` and Save to Diary | `POST /diary/` (confirms strictly after HTTP 2xx) | Bearer |
| `src/components/investigation/report/PauseAndReflectModal.tsx` | Save to Diary button inside Pause & Reflect modal | `POST /diary/` | Bearer |
| `src/components/investigation/report/ReportActionsBar.tsx` | Start New Investigation, Save to Diary, Export Report (`window.print()`), View Investigation History | `POST /diary/` via modal; print/PDF uses browser print CSS | Bearer / Client |
| `src/components/workspace/AppLayout.tsx` | Sidebar logout button | Clears session via `AuthContext.clearSession()` → `/login` | Client state |

---

## 4. Environment Configuration

Only **one** environment variable is used across the entire frontend:

```env
VITE_API_BASE_URL=""
```

- Read exclusively in `src/services/apiClient.ts` (declared in `src/vite-env.d.ts`).
- Omit trailing slashes (trailing slashes are trimmed automatically).
- Leave empty during UI-only development; public homepage and authentication views render completely without a running backend.
- **No secrets in frontend**: Oracle database credentials, JWT signing keys, OAuth secrets, and AI API keys must remain exclusively on the FastAPI backend.

---

## 5. Authentication and Session Handling

- **JWT Attachment**: `apiClient.ts` stores the active token in module memory via `setApiAccessToken()` and attaches `Authorization: Bearer <token>` only when `includeAuth !== false`.
- **Storage Strategy**: `AuthContext` defaults to `storageStrategy="memory"` (never persists tokens in `localStorage` and never logs tokens or plaintext passwords).
- **Registration Behavior**: `POST /auth/register` returns HTTP `201` with no token; the frontend displays a confirmation message and redirects to `/login` without granting access.
- **Server-Side Session Verification**: Whenever `isAuthenticated && accessToken && isApiConfigured()`, `ProtectedRoute` calls `GET /protected` before rendering protected outlets (deduplicated per token).
- **HTTP `401` vs `403` Separation**:
  - `401` on protected routes triggers the central `unauthorizedHandler` → clears session and investigation state → SPA redirects to `/login` with a session notice.
  - `401` on `POST /auth/login` uses `skipAuthRedirect: true` → displays `"Invalid email or password."`.
  - `403` triggers the central `forbiddenHandler` → renders a dedicated **Access Denied** view without causing a redirect loop.
- **Transient Network Error**: Shows a retryable **Session Check Unavailable** screen rather than bypassing authentication.

---

## 6. Required Backend Changes (for Vandana)

Minimal changes required on the FastAPI side to connect this frontend smoothly:

1. **CORS or Reverse Proxy**: Enable `CORSMiddleware` for the frontend origin (avoid `allow_origins=["*"]` when credentials/authenticated routes are enabled) **or** serve the built `dist/` bundle and FastAPI API behind a same-origin reverse proxy.
2. **Share OpenAPI Schema for Nested Intelligence Objects**: Export `/openapi.json` so opaque frontend placeholders (`ProductContextInput`, `ProductEvidenceItem`, `ClaimHerdRecord`, `ProductIdentityInput`, `ProductReferenceInput`) and response sub-objects can be replaced with exact typed interfaces.
3. **Confirm Consistent Error Shape**: Standard FastAPI `{ "detail": string | ValidationError[] }` is already parsed cleanly by `apiClient.ts`.

---

## 7. Pending Endpoints & Unsupported Features

These features are intentionally isolated, disabled, or placeholder-routed—**no endpoints are invented and no fake success is simulated**:

- Screenshot upload & storage (**awaiting Anjana’s investigation adapter** via `src/services/extractionAdapter.ts`)
- OCR adapter endpoints (**awaiting Anjana’s investigation adapter** via `src/services/extractionAdapter.ts`)
- Front/Back packaging image upload & extraction adapter (**awaiting Anjana’s investigation adapter**; images are validated client-side as JPEG/PNG/WebP ≤ 8 MB and held in browser memory only)
- Live product URL extraction / scraping (**awaiting Anjana’s investigation adapter** via `src/services/extractionAdapter.ts`)
- Barcode format/database verification (**awaiting Anjana’s adapter**; format checks alone never prove product authenticity)
- Full investigation report persistence (**awaiting confirmed backend endpoint**; `POST /investigations/` currently stores the record metadata and `investigation_id` only)
- Server-side PDF export generation (frontend **Export Report** uses `window.print()` with `@media print` styles and report disclaimers)
- Countdown manipulation and visual price-anchor detection
- Voice Engine `build_voice_response` coordination (current `POST /intelligence/analyze` API uses `generate_voice_message`; optional `detected_techniques`, `validation_status`, and `validation_reason` fields are already handled defensively when present)
- Live standalone Oracle Vector Search / regulatory evidence lookup endpoint (**local filtering on `EvidenceLookupPage` searches only already-retrieved items for the active investigation**)
- Evidence metadata lookup by ID (when `claim_analysis` supplies only `evidence_ids` without source metadata, the UI displays those IDs and marks full details unavailable)
- Multi-claim array analysis (confirmed `POST /intelligence/analyze` currently analyses one `claim_text` per request)
- Google OAuth sign-in (`isGoogleOAuthConfigured()` returns `false`)
- Forgot password / reset password / email verification (`authService.ts` throws `FEATURE_UNSUPPORTED`)
- Persistent "Remember me" / refresh-token cookie sessions
- Admin / moderation APIs
- Historical price verification
- Referral, UTM campaign, promotional code, tracking identifier, and destination URL relationship extraction (**awaiting Anjana’s investigation adapter** via `src/services/trackingAdapter.ts`)
- Semantic clustering of differently worded claims inside Claim Herd Engine (current engine matches normalized HMAC-SHA256 claim signatures and regulatory keys only)

---

## 8. Local Setup Instructions (Standalone Export — No Google AI Studio Required)

This repository runs as a standard React 19 + Vite + TypeScript app anywhere Node.js or Bun is installed.

### Prerequisites
- Node.js 20+ (or Bun 1.2+)
- Existing `bun.lock` is included as the repo lockfile.

### Run Locally

```bash
# 1. Install dependencies
bun install          # or: npm install

# 2. Configure environment (optional for UI preview)
cp .env.example .env
# Set VITE_API_BASE_URL=http://127.0.0.1:8000 when Vandana's FastAPI server is running

# 3. Start development server on http://localhost:3000
npm run dev

# 4. Build standalone production bundle into dist/
npm run build
npm run preview
```

---

## 9. Integration Testing Instructions

### Automated Frontend Tests (no backend required)

```bash
# TypeScript type check
npm run lint

# Vitest unit & integration test suite (mocked fetch, contract checks, i18n parity)
npm test

# Production build check
npm run build
```

### Live Smoke Checks Against FastAPI

With `VITE_API_BASE_URL` pointing to the running FastAPI backend:

1. `GET /health` returns HTTP `200` (verify no `Authorization` header is sent).
2. `POST /auth/register` with a new email/username returns HTTP `201` and navigates to `/login`.
3. `POST /auth/login` with invalid credentials returns HTTP `401` and displays `"Invalid email or password."`.
4. `POST /auth/login` with valid credentials stores the JWT in memory, navigates to `/welcome`, and `ProtectedRoute` confirms `GET /protected` returns HTTP `200`.
5. Running `runInvestigationAnalysis()` fires `POST /investigations/` followed by `POST /intelligence/analyze`, preserving trailing slashes.
6. `GET /diary/`, `POST /diary/`, `GET /decisions/`, and `POST /decisions/` attach `Authorization: Bearer <token>` and preserve trailing slashes.
7. Confirm CORS preflight (`OPTIONS`) succeeds cleanly from the frontend origin.

---

## 10. Known Limitations

- **Scan-First Investigation Workflow**: `InvestigationPage` opens strictly with input tabs (URL / Screenshot / Text), optional front/back packaging uploads, and **Scan & Extract**. Detailed product/packaging/price fields (with provenance tags: `User entered`, `OCR extracted`, `Retrieved evidence`, `Unavailable`) appear only in Phase 2 after scanning or manual Text fallback. FSSAI licence guidance is scoped to food/beverage categories, and barcode validation notes clarify that format checks never prove authenticity.
- **Single-Claim-Per-Request Limit**: The confirmed `POST /intelligence/analyze` contract accepts one `claim_text` per request; multi-claim extraction awaits backend schema confirmation.
- **Unconfirmed Nested Schemas**: `POST /intelligence/analyze` nested request/response structures use `Record<string, unknown>` placeholders until the FastAPI OpenAPI spec is provided. Accordingly, `InvestigationPage` currently submits `POST /investigations/` to persist the investigation record and retain its real `investigation_id`, then renders the 8-section report shell honestly marking unavailable analysis fields until `ProductContext` is confirmed.
- **Dev-Only Fictional Sample Report**: `src/data/previewSampleReport.ts` is lazy-imported strictly inside `import.meta.env.DEV` preview mode, prominently labelled fictional, never stored in `InvestigationContext`, and excluded from production builds (`dist/`).
- **In-Memory Sessions**: Because `storageStrategy` defaults to `'memory'`, reloading the browser tab clears the active JWT session until refresh-token / HttpOnly cookie policy is confirmed with the backend.
- **Workspace Language Switcher Live**: English (`en`), Telugu (`te`), and Hindi (`hi`) dictionaries are wired into `LanguageContext` and selectable directly inside `WorkspaceHeader`.
- **Host Template Packages**: `package.json` retains default template packages (`@google/genai`, `express`, `dotenv`, `tsx`, `@types/express`) from the initial workspace scaffold. **None of them are imported anywhere in `src/`**, so the team can safely prune them inside the GitHub repository if desired.
- **Evidence Lookup Required Response Fields (Pending OpenAPI Confirmation)**:
  - `claim_analysis`: `claim_text`, `claim_type`, `classification`/`status`, `verification_status`, `explanation`, `reason_code`, `evidence_status` (`no_evidence_found` vs `source_unavailable`), `contradictions[]`, `missing_information[]`, `recommended_actions[]`, `evidence_ids[]`, `regulatory_evidence[]` (`evidence_id`, `title`, `authority`, `passage`/`excerpt`, `url`, `page_number`, `retrieval_date`, `verification_status`, `product_category`). Raw vector similarity scores are never converted to authenticity/truth percentages.
  - `product_identity_analysis`: `status`, `summary`/`note`, `submitted_product`, `reference_product`, `field_comparisons[]`, `matching_fields[]`, `discrepancies[]`, `missing_information[]`, `barcode_status`, `fssai_status`, `fssai_applicable`, `regulatory_evidence[]`, `recommended_fallback_searches[]`.
- **Psychological Behaviour Response Mapping (`persuasion_analysis`)**:
  - Top-level fields read strictly from backend: `influence_score` (0–100, never recalculated client-side), `influence_level`, `intervention_required` (triggers `PauseAndReflectModal` strictly when true), `evaluation_status`, optional `evaluation_report` (labelled preliminary), `advertisement_text`, `techniques` (keyed map or array with `status`, `explanation`, `detection_method`, `score_contribution`, `triggers[]` with optional `start`/`end` offsets, `evidence[]`, `missing_information[]`, `pending_note`), and `price_evidence` / `fake_discount_evidence` (`original_price`, `offer_price`, `historical_prices[]`, `strikethrough_evidence`, `countdown_observation`, `visual_anchor_discrepancy`, `verification_status`).
  - Detection methods documented accurately: Urgency & Scarcity use TF-IDF + Logistic Regression + deterministic rules; FOMO, Social Proof & Emotional Appeal use rule-based analysis; Fake Discount uses evidence-based verification logic and remains pending until historical price evidence is passed to `POST /intelligence/analyze`. No accuracy/precision/recall/F1/confidence metrics are fabricated.
- **Emotional Appeal & Vernacular Voice Companion (`voice_response`)**:
  - Confirmed fields read strictly from backend: `language`, `locale` (`en-IN`, `te-IN`, `hi-IN`), `influence_score`, `intervention_required` (triggers `PauseAndReflectModal` once per investigation; never computed client-side), `voice_message`, `source`, optional `detected_techniques` (`build_voice_response`), and optional `validation_status` / `validation_reason`.
  - **Independent UI vs. audio language**: The global interface language (`LanguageContext`, header dropdown) remains completely independent from the Voice Companion spoken audio language (`audioLanguage` in `InvestigationContext`). Selecting Telugu or Hindi audio leaves all headings, navigation, buttons, reflection questions, and the primary visible transcript in **English**.
  - **Per-language fetch & caching without duplicate investigations**: When an investigation runs via `runInvestigationAnalysis()`, `InvestigationContext` stores the original `POST /intelligence/analyze` payload in memory. Selecting an uncached audio language calls `POST /intelligence/analyze` with the original payload and requested `language` (`en`, `te`, or `hi`) **without** calling `POST /investigations/`, caches each response separately (preserving the English transcript separately from Telugu/Hindi audio), and cancels any prior speech immediately.
  - **Strict browser voice selection**: Browser speech playback uses `window.speechSynthesis` with `voiceschanged` handling and locale tag normalization (`te_IN` → `te-in`, `hi_IN` → `hi-in`, `en_IN` → `en-in`). Telugu and Hindi messages are **never** spoken using an unrelated English voice; if no matching voice is installed or synthesis is unsupported, the UI explains the missing locale while retaining both the English transcript and the native-language audio message.
  - `PauseAndReflectModal` shares the exact same `audioLanguage`, cached messages, and refresh handler as `EmotionalAppealPage`.
  - `src/data/previewSampleVoice.ts` is lazy-imported strictly behind `import.meta.env.DEV` with explicitly labelled English, Telugu, and Hindi sample messages and is excluded from production builds (`dist/`).
- **Influence Network & Claim Herd Radar (`claim_herd_analysis`)**:
  - **Confirmed response fields**: `records_received`, `records_eligible`, `records_excluded`, `excluded_records[]` (sanitized strictly to safe category labels; raw restricted text is never displayed), `scope` (`"Submitted batch only; no persistent cross-ad tracking."`), and `repeated_claims[]` where each claim group contains `claim_signature` (one-way HMAC-SHA256 digest; never reversed client-side), `regulatory_key` (`null` displays `Unmapped`), `occurrence_count`, and `repeated_claim` (boolean).
  - **Batch submission requirements**: Multiple advertisement claims are staged with `{ ad_id, claim, category, topic }` (max **500** records), using stable `ad_id` values so duplicate submissions do not artificially inflate occurrence counts. Submitting invokes `InvestigationContext.runClaimHerdBatchAnalysis()`, which reuses the existing `POST /intelligence/analyze` endpoint with the preserved original analysis payload and **never** calls `POST /investigations/` (no duplicate investigation records, no separate Claim Herd API endpoint).
  - **Privacy protection**: Claim normalization → sensitive information screening (emails, phone numbers, Aadhaar-like numbers, URLs, social media handles) → HMAC-SHA256 signature → regulatory grouping → distinct advertisement counting runs exclusively on the Python backend. `CLAIM_HMAC_SECRET` is never exposed or replicated in the browser. Screening is pattern-based and does not guarantee complete anonymisation.
  - **Pending tracking adapter**: `TrackingConnections` uses `src/services/trackingAdapter.ts` (`unconfiguredTrackingAdapter`) pending Anjana's investigation adapter for referral IDs, UTM parameters, shared promotional codes, tracking IDs, and merchant/destination URL relationships. Displays `Tracking evidence unavailable` until connected.
  - `src/data/previewSampleNetwork.ts` is lazy-imported strictly behind `import.meta.env.DEV` with clearly labelled fictional aggregate data and is excluded from production builds (`dist/`).
- **Decision Centre & Regret / Opportunity-Cost Translator**:
  - **Confirmed endpoints used**: `POST /decisions/` (`{ investigation_id, decision, reflection }`), `GET /decisions/` (`decision_id`, `user_id`, `investigation_id`, `decision`, `reflection`, `decided_at`), `GET /investigations/` (product name resolution without fabricating missing names), and `GET /diary/` (strict conservative product exposure matching — displays `"Repeated product exposure data unavailable"` when no matching URL/name entry exists).
  - **AI/ML Influence Awareness**: Reads `persuasion_analysis` verbatim (`influence_score`, `influence_level`, `intervention_required`, `detected_techniques`, `pending_verification`, `disclaimer`, `loaded_ml_models`, `evaluation_status`, and per-technique `status`, `reason`, `trigger_evidence`, `ml_prediction`, `ml_probability`). Never recalculates the score client-side or triggers intervention without `intervention_required === true`.
  - **Pause Intervention & Audio Language**: Reuses `src/components/voice/PauseAndReflectModal.tsx` with shared `audioLanguage` (`en`, `te`, `hi`) while keeping the default visible interface and transcript in English. Clicking **Continue Anyway** never records a purchase.
  - **Opportunity-Cost Calculator**: Runs strictly locally with deterministic INR arithmetic (`en-IN`). Never transmits personal financial inputs to the backend or assumes user income.
  - `src/data/previewSampleDecision.ts` is lazy-imported strictly behind `import.meta.env.DEV` with clearly labelled fictional sample data; preview mode disables `POST /decisions/` persistence and never simulates save success.
- **Implemented vs. Placeholder Routes**: The public homepage, authentication pages, welcome screen, protected workspace shell (`AppLayout`), scan-first `InvestigationPage` (`/app/investigation`) with unified 8-section report and Pause & Reflect diary modal, `EvidenceLookupPage` (`/app/evidence-lookup`), `PsychologicalBehaviourPage` (`/app/psychological-behaviour`), `EmotionalAppealPage` (`/app/emotional-appeal`), `InfluenceNetworkPage` (`/app/influence-network`), and `DecisionCentrePage` (`/app/decision-centre`) are fully implemented. The remaining 4 primary sidebar routes (`/app/influence-diary`, `/app/my-activity`, `/app/saved-reports`, `/app/dashboard`) and 3 bottom utility routes (`/app/settings`, `/app/help`, `/app/profile`) render honest placeholders inside `AppLayout` awaiting subsequent phases.
