import type {TranslationDictionary} from '@/src/i18n/types';

export const en: TranslationDictionary = {
  meta: {
    locale: 'en',
    nativeName: 'English',
    englishName: 'English',
  },
  common: {
    brandName: 'UNLOOP',
    loading: 'Loading…',
    retry: 'Retry',
    cancel: 'Cancel',
    save: 'Save',
    close: 'Close',
    clear: 'Clear',
    back: 'Back',
    continue: 'Continue',
    returnHome: 'Return Home',
    signOut: 'Sign out',
    backToLogin: 'Back to Login',
    notConfigured: 'Backend service is not configured yet.',
    optional: 'Optional',
    replace: 'Replace',
    remove: 'Remove',
    browseFiles: 'Browse files',
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    languageLabel: 'Select language',
  },
  navigation: {
    discover: 'Discover',
    howItWorks: 'How It Works',
    disclaimer: 'Disclaimer',
    login: 'Log in',
    signup: 'Sign up',
    startInvestigation: 'Start Investigation',
    termsOfUse: 'Terms of Use',
    privacyPolicy: 'Privacy Policy',
  },
  workspace: {
    nav: {
      investigation: 'Investigation',
      evidenceLookup: 'Evidence Lookup',
      psychologicalBehaviour: 'Psychological Behaviour',
      emotionalAppeal: 'Emotional Appeal',
      influenceNetwork: 'Influence Network',
      decisionCentre: 'Decision Centre',
      influenceDiary: 'Influence Diary',
      myActivity: 'My Activity',
      savedReports: 'Saved Reports',
      dashboard: 'Dashboard',
      settings: 'Settings',
      helpTutorial: 'Help & Tutorial',
      myProfile: 'My Profile',
      logout: 'Logout',
    },
    signedInAs: 'Signed in as',
    placeholderLabel: 'Workspace route ready',
    placeholderDescription:
      'This section is prepared inside the UNLOOP workspace and will display live backend data once its corresponding phase and backend endpoints are connected.',
    placeholderReturnAction: 'Go to Investigation',
    breadcrumbsRoot: 'Workspace',
  },
  auth: {
    verifyingSession: 'Verifying your session…',
    sessionExpired: 'Your session is invalid or has expired. Please log in again.',
    invalidCredentials: 'Invalid email or password.',
    accountExists: 'An account with this email or username already exists.',
    accountCreated: 'Account created successfully. Please log in.',
    backendUnavailable: 'The authentication service is currently unavailable. Please try again later.',
    accessDeniedLabel: 'Access Denied',
    accessDeniedTitle: 'You do not have permission to view this page.',
    accessDeniedDescription:
      'Your account is signed in, but the server denied access to this protected resource.',
    verificationUnavailableLabel: 'Session Check Unavailable',
    verificationUnavailableTitle: 'Unable to verify your session.',
    verificationUnavailableDescription:
      'The UNLOOP backend could not be reached to confirm your session status.',
  },
  investigation: {
    workspaceTitle: 'Investigation — UNLOOP',
    heading: 'Start an Investigation',
    subtitle: 'Look beyond the promotion. Discover the evidence.',
    submitLabel: 'Investigate',
    submittingLabel: 'Submitting investigation…',
    creatingRecord: 'Creating investigation record in the backend…',
    analyzingClaim: 'Waiting for backend response…',
    cancelRequest: 'Cancel request',
    tabs: {
      url: 'URL / Link',
      screenshot: 'Screenshot',
      text: 'Text',
    },
    fields: {
      urlLabel: 'Product or advertisement URL',
      urlPlaceholder: 'https://example.com/product-page',
      productNameLabel: 'Product name',
      productNamePlaceholder: 'e.g. HydraGlow Vitamin C Serum',
      claimTextLabel: 'Advertisement or product claim',
      claimTextPlaceholder:
        'Paste or enter the promotional claim, headline, caption, or product statement you want to investigate…',
      claimTextOptionalPlaceholder:
        'Optional: enter the claim text manually while automated extraction is not yet connected.',
      characterCountSuffix: 'characters',
      screenshotDropTitle: 'Drag and drop an advertisement screenshot here',
      screenshotDropHint: 'Or choose an image file from your device.',
      screenshotAcceptedFormats: 'Accepted formats: JPEG, PNG, WebP · Maximum size: 8 MB',
    },
    packaging: {
      toggleTitle: 'Additional product evidence',
      toggleSubtitle: 'Optional front and back packaging images',
      explanation:
        'Packaging evidence may help identify product information, ingredients, nutrition facts, barcode details, and regulatory licence information.',
      authenticityNote:
        'Uploading packaging images does not automatically prove product authenticity or regulatory compliance.',
      frontLabel: 'Front Packaging',
      backLabel: 'Back Packaging',
      uploadHint: 'JPEG, PNG, or WebP · Max 8 MB',
      pendingAdapterNotice:
        'Packaging image uploads stay on your device until the investigation adapter endpoint is connected.',
    },
    notices: {
      urlAdapterPending:
        'Automated URL extraction is not connected to the backend yet. You can paste the advertisement text manually in Text mode to continue.',
      screenshotAdapterPending:
        'Screenshot OCR and image upload are not connected to the backend yet. You can enter the claim manually in Text mode while the investigation adapter is prepared.',
      switchToText: 'Switch to Text mode',
      recordCreatedTitle: 'Investigation record saved',
      recordCreatedDescription:
        'Your investigation record was created on the FastAPI backend. Automated multi-engine analysis via POST /intelligence/analyze will run once the backend ProductContext schema is confirmed.',
      recordIdLabel: 'Investigation ID',
      backendNotConnectedTitle: 'Backend connection not configured',
      backendNotConnectedDescription:
        'Live submission requires VITE_API_BASE_URL to point to the running FastAPI backend. Your entered details have been kept on screen.',
      noAnalysisGeneratedNote:
        'No scores, evidence citations, or regulatory verification results have been generated client-side.',
      packagingHeldNote:
        'Selected packaging images were validated locally and are held on this device until the upload adapter is connected.',
      imageLoadError: 'Preview could not be rendered for this file.',
    },
    validation: {
      urlRequired: 'Please enter a product or advertisement URL.',
      invalidUrl: 'Please enter a valid HTTP or HTTPS URL (starting with http:// or https://).',
      claimRequired: 'Please enter the advertisement or product claim text to investigate.',
      productNameTooLong: 'Product name must be 255 characters or fewer.',
      screenshotRequired: 'Please upload an advertisement screenshot before continuing.',
      invalidFileType: 'Unsupported file type. Please upload a JPEG, PNG, or WebP image.',
      fileTooLarge: 'Image exceeds the 8 MB limit. Please choose a smaller file.',
    },
    analysisPendingBackend:
      'Live analysis requires a connected FastAPI backend configured via VITE_API_BASE_URL.',
    evidenceUnavailable: 'No backend evidence has been returned for this investigation yet.',
  },
  evidenceLookup: {
    workspaceTitle: 'Evidence Lookup — UNLOOP',
    heading: 'Evidence Lookup',
    subtitle: 'Go beyond the claim. Examine the evidence.',
    disclaimer:
      'UNLOOP presents available evidence and identified discrepancies. It does not certify product authenticity, safety or quality.',
    emptyStateTitle: 'No active investigation yet',
    emptyStateDescription:
      'Start an investigation to review claim verification details, regulatory passages, and product identity comparisons returned by the backend.',
    startInvestigationCta: 'Start Investigation',
    analysisPendingTitle: 'Analysis results are not available yet',
    analysisPendingDescription:
      'This investigation record is saved on the backend, but no POST /intelligence/analyze response has been received in this session. Opening this page does not rerun analysis automatically.',
    singleClaimNote:
      'The current backend endpoint analyses one claim_text per request. Additional independently analysed claims are not fabricated.',
    noEvidenceGuidance:
      'No relevant evidence was found. Please contact the company for additional information.',
    sourceUnavailableGuidance:
      'The evidence source is currently unavailable. Please try again later.',
    idsOnlyNotice:
      'The backend returned evidence reference IDs without full source metadata. Details are shown as unavailable because no separate retrieval endpoint is confirmed.',
    semanticSimilarityNote:
      'Semantic similarity is not proof of claim validity. Vector similarity scores are never converted into authenticity or truth percentages.',
    localFilterNote:
      'Filters search only the evidence already retrieved for this investigation and do not query the entire Oracle knowledge base.',
    addAdditionalEvidence: 'Add Additional Evidence',
    openOriginalSource: 'Open Original Source',
    expandPassage: 'Show full passage',
    collapsePassage: 'Hide passage',
    summary: {
      supported: 'Supported by Evidence',
      needsVerification: 'Needs Verification',
      likelyMisleading: 'Likely Misleading',
    },
    sections: {
      claimsHeading: 'Claim Verification Details',
      regulatoryHeading: 'Regulatory Evidence Library',
      extractedHeading: 'Extracted Product Evidence',
      identityHeading: 'Product Identity Investigation',
      missingHeading: 'Add Missing Evidence',
      filtersHeading: 'Filter Retrieved Evidence',
    },
    states: {
      supports_claim: 'Evidence supports the claim',
      contradicts_claim: 'Evidence contradicts the claim',
      insufficient_information: 'Insufficient information',
      conflicting_evidence: 'Conflicting evidence',
      no_evidence_found: 'No evidence found',
      source_unavailable: 'Source unavailable',
      identity_mismatch: 'Product identity mismatch',
      applicability_uncertain: 'Applicability uncertain',
    },
    identityNotes: {
      notCounterfeit:
        'Do not treat a product as counterfeit solely because a discrepancy exists between submitted and reference records.',
      barcodeFormatNote: 'A valid barcode format does not establish product authenticity.',
      fssaiPrintedNote:
        'A licence number printed on packaging does not establish official verification.',
      submittedColumn: 'Submitted',
      referenceColumn: 'Reference',
      fieldColumn: 'Field',
      statusColumn: 'Status',
      match: 'Match',
      discrepancy: 'Discrepancy',
      missing: 'Missing',
      unknown: 'Unconfirmed',
    },
    filters: {
      searchPlaceholder: 'Search retrieved claims, passages, IDs, or authorities…',
      claimStatusLabel: 'Claim status',
      authorityLabel: 'Source authority',
      categoryLabel: 'Product category',
      availabilityLabel: 'Evidence availability',
      all: 'All',
      fullMetadata: 'Full source details',
      idsOnly: 'IDs only',
      missingSource: 'Missing / unavailable',
      resetFilters: 'Reset filters',
      noMatchingResults: 'No retrieved items match the current local filters.',
    },
  },
  psychologicalBehaviour: {
    workspaceTitle: 'Psychological Behaviour — UNLOOP',
    heading: 'Psychological Behaviour',
    subtitle: 'Understand the techniques behind the promotion.',
    emptyStateTitle: 'No active investigation yet',
    emptyStateDescription:
      'Start an investigation to view backend persuasion analysis, exact trigger highlights, and the influence score returned by POST /intelligence/analyze.',
    startInvestigationCta: 'Start Investigation',
    analysisPendingTitle: 'Persuasion analysis is not available yet',
    analysisPendingDescription:
      'This investigation record exists, but no POST /intelligence/analyze response has been received in this session. Opening this page does not rerun analysis automatically.',
    scoreDisclaimer:
      'The influence score represents detected persuasion signals. It is not a fraud probability, product quality rating or measurement of your psychological state.',
    triggerHeading: 'Advertisement Trigger Analysis',
    triggerHint:
      'Select any highlighted phrase to expand the corresponding technique card below. Highlights use exact backend-provided trigger spans only.',
    techniquesHeading: 'Persuasion Technique Analysis',
    educationalLabel: 'General consumer education',
    backendFindingLabel: 'Backend analysis finding',
    priceEvidenceHeading: 'Price & Visual Anchor Evidence',
    transparencyHeading: 'How UNLOOP detects persuasion',
    pauseReflectCta: 'Pause and Reflect',
    status: {
      detected: 'Detected',
      not_detected: 'Not detected',
      needs_review: 'Needs review',
      needs_verification: 'Needs verification',
      unavailable: 'Unavailable',
    },
    nextActions: {
      heading: 'Next Actions',
      exploreEvidence: 'Explore Supporting Evidence',
      listenCompanion: 'Listen to Voice Companion',
      evaluateDecision: 'Evaluate My Decision',
    },
  },
  emotionalAppeal: {
    workspaceTitle: 'Emotional Appeal — UNLOOP',
    heading: 'Emotional Appeal',
    subtitle: 'Pause. Reflect. Decide with clarity.',
    emptyStateTitle: 'No active investigation yet',
    emptyStateDescription:
      'Start an investigation to listen to the backend voice companion and review detected emotional appeal signals.',
    startInvestigationCta: 'Start Investigation',
    analysisPendingTitle: 'Voice companion message is not available yet',
    analysisPendingDescription:
      'This investigation record exists, but no POST /intelligence/analyze response has been received in this session.',
    companionHeading: 'Vernacular Voice Companion',
    audioLanguageLabel: 'Spoken audio language',
    audioLanguageHint: 'Controls voice playback only. The interface and primary transcript stay in English.',
    audioLoading: 'Loading native-language audio message from POST /intelligence/analyze…',
    transcriptHeading: 'Voice Transcript (English)',
    nativeTranscriptLabel: 'Native audio message',
    englishTranscriptUnavailable:
      'No cached English transcript is available for this investigation yet.',
    loadAudioCta: 'Load audio message',
    triggersHeading: 'Emotional Influence Analysis',
    reflectionHeading: 'Reflection Prompts',
    reflectionSubtitle:
      'Optional educational questions to support independent decision-making. These are not psychological assessment results.',
    decisionCentreCta: 'Open Opportunity-Cost Calculator in Decision Centre',
    openInterventionCta: 'Pause and Reflect',
    languageRefreshRequired:
      'No cached backend voice message exists for this audio language. A language-specific refresh from POST /intelligence/analyze is required; UNLOOP will not translate or read another language’s message with this voice.',
    controls: {
      play: 'Play',
      pause: 'Pause',
      resume: 'Resume',
      replay: 'Replay',
      stop: 'Stop',
    },
    availability: {
      available: 'Browser voice available',
      loading: 'Loading browser voices…',
      unsupported: 'Speech synthesis is unsupported in this browser. Read the transcript below.',
      missingVoice: 'No installed voice found for this locale. Read the transcript below.',
    },
    reflectionQuestions: [
      'Do I genuinely need this product?',
      'Have I reviewed the available evidence?',
      'Am I deciding because of a limited-time promotion?',
      'Would I still consider this product without the advertised discount?',
    ],
    educationalDisclaimer:
      'Detected advertising signals are informational only. UNLOOP does not diagnose your emotional state or claim that you have been manipulated.',
    pendingBuildVoiceNotice:
      'Current backend uses generate_voice_message; enhanced build_voice_response coordination is pending.',
  },
  influenceNetwork: {
    workspaceTitle: 'Influence Network — UNLOOP',
    heading: 'Influence Network',
    subtitle: 'Discover connections behind repeated advertising claims.',
    scopeLabel: 'Scope',
    scopeStatement: 'Submitted batch only; no persistent cross-ad tracking.',
    scopeLimitation:
      'Our Claim Herd Engine groups matching normalized claim signatures and regulatory keys. It does not currently perform semantic clustering of differently worded claims, internet-wide monitoring, persistent surveillance, or cross-user tracking.',
    repeatedClaimsDisclaimer:
      'Repeated claims are not proof of misleading advertising.',
    emptyStateTitle: 'No claim herd batch analysed yet',
    emptyStateDescription:
      'Start an investigation or submit multiple advertisement claims below to inspect repeated normalized claim signatures returned by POST /intelligence/analyze.',
    startInvestigationCta: 'Start Investigation',
    analysisPendingTitle: 'Claim herd analysis is not available yet',
    analysisPendingDescription:
      'This investigation record exists, but no POST /intelligence/analyze response with claim_herd_analysis has been received in this session.',
    summary: {
      submitted: 'Submitted records',
      eligible: 'Eligible records',
      excluded: 'Excluded records',
      totalGroups: 'Total claim groups',
      repeatedGroups: 'Repeated claim groups',
      notUniqueNote:
        'Submitted records count claim entries evaluated in this batch, not unique advertisements.',
    },
    radar: {
      heading: 'Claim Herd Radar',
      subtitle:
        'Each central node represents an aggregate claim group returned by the backend. Connected dots represent anonymous occurrences only — no advertiser identities, ad IDs, or cross-group links are inferred.',
      aggregateNotice: 'Aggregate representations only',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetView: 'Reset view',
      radarView: 'Radar view',
      listView: 'Accessible list',
      noGroupsTitle: 'No claim groups returned',
      noGroupsDescription:
        'No eligible claim groups were returned for this batch. Submit additional advertisement records to compare normalized claims.',
    },
    details: {
      heading: 'Claim Group Details',
      emptySelection: 'Select a claim group in the radar or list view to inspect its backend details.',
      signatureLabel: 'Claim signature (HMAC-SHA256)',
      occurrenceLabel: 'Occurrence count',
      statusLabel: 'Repeated claim status',
      repeatedStatus: 'Repeated claim',
      singleStatus: 'Single occurrence',
      regulatoryKeyLabel: 'Regulatory key',
      unmapped: 'Unmapped',
      authorityLabel: 'Mapped authority',
      topicLabel: 'Mapped topic',
      unavailable: 'Unavailable',
      hmacNote:
        'HMAC signatures are one-way cryptographic digests and are never reversed into original claim text.',
      regulatoryDisclaimer:
        'Regulatory mapping does not establish regulatory compliance or claim verification.',
    },
    batch: {
      heading: 'Add Advertisements',
      subtitle:
        'Prepare up to 500 advertisement claim records for batch comparison via the existing POST /intelligence/analyze endpoint using claim_herd_records.',
      submitCta: 'Compare Batch',
      submittingCta: 'Submitting batch…',
      maxLimitLabel: 'Maximum 500 records per batch',
      stableIdNote:
        'Each record uses a stable advertisement identifier (ad_id) so duplicate submissions of the same advertisement do not artificially inflate occurrence counts.',
    },
    privacy: {
      heading: 'Privacy Protection Panel',
      workflowHeading: 'Claim Herd Engine workflow',
      categoriesHeading: 'Screened sensitive information patterns',
      excludedHeading: 'Excluded record summary',
      patternDisclaimer:
        'Privacy screening is pattern-based and does not guarantee complete anonymisation. Do not submit sensitive personal data.',
      noSecretNote:
        'HMAC-SHA256 signing runs exclusively on the backend. CLAIM_HMAC_SECRET is never exposed or replicated in the browser.',
    },
    tracking: {
      heading: 'Tracking & Referral Connections',
      unavailableTitle: 'Tracking evidence unavailable',
      unavailableDescription:
        'Referral, UTM campaign, promotional code, and destination URL extraction awaits connection of the investigation adapter. No speculative links are drawn.',
      disclaimer:
        'Shared identifiers or promotional codes do not independently establish sponsorship or coordination.',
    },
  },
  decisionCentre: {
    workspaceTitle: 'Decision Centre — UNLOOP',
    heading: 'Decision Centre',
    subtitle: 'Pause. Reflect. Make an informed choice.',
    emptyStateTitle: 'No active investigation yet',
    emptyStateDescription:
      'Start an investigation to review product details, backend persuasion signals, opportunity-cost trade-offs, and record your final decision.',
    goToInvestigationCta: 'Go to Investigation',
    closingMessage: 'We investigate. We inform. You decide.',
  },
  diary: {
    title: 'Exposure Diary',
    exposureTypeRequired: 'Exposure type must be between 1 and 100 characters.',
    invalidSourceUrl: 'Source URL must be a valid HTTP or HTTPS address.',
  },
  decisions: {
    PURCHASED: 'Purchased',
    POSTPONED: 'Postponed',
    NOT_PURCHASED: 'Not Purchased',
  },
  errors: {
    timeout: 'The request timed out. Please check your connection and try again.',
    aborted: 'The request was cancelled.',
    rateLimited: 'Too many requests were sent. Please wait a moment and try again.',
    networkError:
      'Unable to reach the UNLOOP backend service. Verify network connectivity and backend CORS settings.',
    serverError: 'The UNLOOP backend encountered an error. Please try again later.',
    validationError: 'Please review the submitted information and try again.',
    unknownError: 'An unexpected error occurred. Please try again.',
  },
};
