import type {DecisionOutcome, SupportedLanguage} from '@/src/types/api.types';

/**
 * Strongly typed translation dictionary shared across English (en),
 * Telugu (te), and Hindi (hi) locale files.
 * Keep every locale strictly aligned with this interface.
 */
export interface TranslationDictionary {
  meta: {
    locale: SupportedLanguage;
    nativeName: string;
    englishName: string;
  };
  common: {
    brandName: string;
    loading: string;
    retry: string;
    cancel: string;
    save: string;
    close: string;
    clear: string;
    back: string;
    continue: string;
    returnHome: string;
    signOut: string;
    backToLogin: string;
    notConfigured: string;
    optional: string;
    replace: string;
    remove: string;
    browseFiles: string;
    expandSidebar: string;
    collapseSidebar: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
  };
  navigation: {
    discover: string;
    howItWorks: string;
    disclaimer: string;
    login: string;
    signup: string;
    startInvestigation: string;
    termsOfUse: string;
    privacyPolicy: string;
  };
  workspace: {
    nav: {
      investigation: string;
      evidenceLookup: string;
      psychologicalBehaviour: string;
      emotionalAppeal: string;
      influenceNetwork: string;
      decisionCentre: string;
      influenceDiary: string;
      myActivity: string;
      savedReports: string;
      dashboard: string;
      settings: string;
      helpTutorial: string;
      myProfile: string;
      logout: string;
    };
    signedInAs: string;
    placeholderLabel: string;
    placeholderDescription: string;
    placeholderReturnAction: string;
    breadcrumbsRoot: string;
  };
  auth: {
    verifyingSession: string;
    sessionExpired: string;
    invalidCredentials: string;
    accountExists: string;
    accountCreated: string;
    backendUnavailable: string;
    accessDeniedLabel: string;
    accessDeniedTitle: string;
    accessDeniedDescription: string;
    verificationUnavailableLabel: string;
    verificationUnavailableTitle: string;
    verificationUnavailableDescription: string;
  };
  investigation: {
    workspaceTitle: string;
    heading: string;
    subtitle: string;
    submitLabel: string;
    submittingLabel: string;
    creatingRecord: string;
    analyzingClaim: string;
    cancelRequest: string;
    tabs: {
      url: string;
      screenshot: string;
      text: string;
    };
    fields: {
      urlLabel: string;
      urlPlaceholder: string;
      productNameLabel: string;
      productNamePlaceholder: string;
      claimTextLabel: string;
      claimTextPlaceholder: string;
      claimTextOptionalPlaceholder: string;
      characterCountSuffix: string;
      screenshotDropTitle: string;
      screenshotDropHint: string;
      screenshotAcceptedFormats: string;
    };
    packaging: {
      toggleTitle: string;
      toggleSubtitle: string;
      explanation: string;
      authenticityNote: string;
      frontLabel: string;
      backLabel: string;
      uploadHint: string;
      pendingAdapterNotice: string;
    };
    notices: {
      urlAdapterPending: string;
      screenshotAdapterPending: string;
      switchToText: string;
      recordCreatedTitle: string;
      recordCreatedDescription: string;
      recordIdLabel: string;
      backendNotConnectedTitle: string;
      backendNotConnectedDescription: string;
      noAnalysisGeneratedNote: string;
      packagingHeldNote: string;
      imageLoadError: string;
    };
    validation: {
      urlRequired: string;
      invalidUrl: string;
      claimRequired: string;
      productNameTooLong: string;
      screenshotRequired: string;
      invalidFileType: string;
      fileTooLarge: string;
    };
    analysisPendingBackend: string;
    evidenceUnavailable: string;
  };
  evidenceLookup: {
    workspaceTitle: string;
    heading: string;
    subtitle: string;
    disclaimer: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    startInvestigationCta: string;
    analysisPendingTitle: string;
    analysisPendingDescription: string;
    singleClaimNote: string;
    noEvidenceGuidance: string;
    sourceUnavailableGuidance: string;
    idsOnlyNotice: string;
    semanticSimilarityNote: string;
    localFilterNote: string;
    addAdditionalEvidence: string;
    openOriginalSource: string;
    expandPassage: string;
    collapsePassage: string;
    summary: {
      supported: string;
      needsVerification: string;
      likelyMisleading: string;
    };
    sections: {
      claimsHeading: string;
      regulatoryHeading: string;
      extractedHeading: string;
      identityHeading: string;
      missingHeading: string;
      filtersHeading: string;
    };
    states: {
      supports_claim: string;
      contradicts_claim: string;
      insufficient_information: string;
      conflicting_evidence: string;
      no_evidence_found: string;
      source_unavailable: string;
      identity_mismatch: string;
      applicability_uncertain: string;
    };
    identityNotes: {
      notCounterfeit: string;
      barcodeFormatNote: string;
      fssaiPrintedNote: string;
      submittedColumn: string;
      referenceColumn: string;
      fieldColumn: string;
      statusColumn: string;
      match: string;
      discrepancy: string;
      missing: string;
      unknown: string;
    };
    filters: {
      searchPlaceholder: string;
      claimStatusLabel: string;
      authorityLabel: string;
      categoryLabel: string;
      availabilityLabel: string;
      all: string;
      fullMetadata: string;
      idsOnly: string;
      missingSource: string;
      resetFilters: string;
      noMatchingResults: string;
    };
  };
  psychologicalBehaviour: {
    workspaceTitle: string;
    heading: string;
    subtitle: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    startInvestigationCta: string;
    analysisPendingTitle: string;
    analysisPendingDescription: string;
    scoreDisclaimer: string;
    triggerHeading: string;
    triggerHint: string;
    techniquesHeading: string;
    educationalLabel: string;
    backendFindingLabel: string;
    priceEvidenceHeading: string;
    transparencyHeading: string;
    pauseReflectCta: string;
    status: {
      detected: string;
      not_detected: string;
      needs_review: string;
      needs_verification: string;
      unavailable: string;
    };
    nextActions: {
      heading: string;
      exploreEvidence: string;
      listenCompanion: string;
      evaluateDecision: string;
    };
  };
  emotionalAppeal: {
    workspaceTitle: string;
    heading: string;
    subtitle: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    startInvestigationCta: string;
    analysisPendingTitle: string;
    analysisPendingDescription: string;
    companionHeading: string;
    audioLanguageLabel: string;
    audioLanguageHint: string;
    audioLoading: string;
    transcriptHeading: string;
    nativeTranscriptLabel: string;
    englishTranscriptUnavailable: string;
    loadAudioCta: string;
    triggersHeading: string;
    reflectionHeading: string;
    reflectionSubtitle: string;
    decisionCentreCta: string;
    openInterventionCta: string;
    languageRefreshRequired: string;
    controls: {
      play: string;
      pause: string;
      resume: string;
      replay: string;
      stop: string;
    };
    availability: {
      available: string;
      loading: string;
      unsupported: string;
      missingVoice: string;
    };
    reflectionQuestions: string[];
    educationalDisclaimer: string;
    pendingBuildVoiceNotice: string;
  };
  influenceNetwork: {
    workspaceTitle: string;
    heading: string;
    subtitle: string;
    scopeLabel: string;
    scopeStatement: string;
    scopeLimitation: string;
    repeatedClaimsDisclaimer: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    startInvestigationCta: string;
    analysisPendingTitle: string;
    analysisPendingDescription: string;
    summary: {
      submitted: string;
      eligible: string;
      excluded: string;
      totalGroups: string;
      repeatedGroups: string;
      notUniqueNote: string;
    };
    radar: {
      heading: string;
      subtitle: string;
      aggregateNotice: string;
      zoomIn: string;
      zoomOut: string;
      resetView: string;
      radarView: string;
      listView: string;
      noGroupsTitle: string;
      noGroupsDescription: string;
    };
    details: {
      heading: string;
      emptySelection: string;
      signatureLabel: string;
      occurrenceLabel: string;
      statusLabel: string;
      repeatedStatus: string;
      singleStatus: string;
      regulatoryKeyLabel: string;
      unmapped: string;
      authorityLabel: string;
      topicLabel: string;
      unavailable: string;
      hmacNote: string;
      regulatoryDisclaimer: string;
    };
    batch: {
      heading: string;
      subtitle: string;
      submitCta: string;
      submittingCta: string;
      maxLimitLabel: string;
      stableIdNote: string;
    };
    privacy: {
      heading: string;
      workflowHeading: string;
      categoriesHeading: string;
      excludedHeading: string;
      patternDisclaimer: string;
      noSecretNote: string;
    };
    tracking: {
      heading: string;
      unavailableTitle: string;
      unavailableDescription: string;
      disclaimer: string;
    };
  };
  decisionCentre: {
    workspaceTitle: string;
    heading: string;
    subtitle: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    goToInvestigationCta: string;
    closingMessage: string;
  };
  diary: {
    title: string;
    exposureTypeRequired: string;
    invalidSourceUrl: string;
  };
  decisions: Record<DecisionOutcome, string>;
  errors: {
    timeout: string;
    aborted: string;
    rateLimited: string;
    networkError: string;
    serverError: string;
    validationError: string;
    unknownError: string;
  };
}
