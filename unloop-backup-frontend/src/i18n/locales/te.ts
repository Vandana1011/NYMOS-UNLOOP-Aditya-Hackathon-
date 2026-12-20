import type {TranslationDictionary} from '@/src/i18n/types';

export const te: TranslationDictionary = {
  meta: {
    locale: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
  },
  common: {
    brandName: 'UNLOOP',
    loading: 'లోడ్ అవుతోంది…',
    retry: 'మళ్లీ ప్రయత్నించండి',
    cancel: 'రద్దు చేయండి',
    save: 'సేవ్ చేయండి',
    close: 'మూసివేయండి',
    clear: 'క్లియర్ చేయండి',
    back: 'వెనుకకు',
    continue: 'కొనసాగండి',
    returnHome: 'హోమ్‌కు తిరిగి వెళ్లండి',
    signOut: 'సైన్ అవుట్',
    backToLogin: 'లాగిన్‌కు తిరిగి వెళ్లండి',
    notConfigured: 'బ్యాకెండ్ సేవ ఇంకా కాన్ఫిగర్ చేయబడలేదు.',
    optional: 'ఐచ్ఛికం',
    replace: 'మార్చండి',
    remove: 'తొలగించండి',
    browseFiles: 'ఫైళ్లను ఎంచుకోండి',
    expandSidebar: 'సైడ్‌బార్‌ను విస్తరించండి',
    collapseSidebar: 'సైడ్‌బార్‌ను కుదించండి',
    openMenu: 'నావిగేషన్ మెనూ తెరవండి',
    closeMenu: 'నావిగేషన్ మెనూ మూసివేయండి',
    languageLabel: 'భాషను ఎంచుకోండి',
  },
  navigation: {
    discover: 'కనుగొనండి',
    howItWorks: 'ఇది ఎలా పనిచేస్తుంది',
    disclaimer: 'గమనిక',
    login: 'లాగిన్',
    signup: 'సైన్ అప్',
    startInvestigation: 'పరిశీలన ప్రారంభించండి',
    termsOfUse: 'వినియోగ నిబంధనలు',
    privacyPolicy: 'గోప్యతా విధానం',
  },
  workspace: {
    nav: {
      investigation: 'పరిశీలన',
      evidenceLookup: 'ఆధారాల శోధన',
      psychologicalBehaviour: 'మానసిక ప్రవర్తన',
      emotionalAppeal: 'భావోద్వేగ ఆకర్షణ',
      influenceNetwork: 'ప్రభావ నెట్‌వర్క్',
      decisionCentre: 'నిర్ణయ కేంద్రం',
      influenceDiary: 'ప్రభావ డైరీ',
      myActivity: 'నా కార్యకలాపాలు',
      savedReports: 'సేవ్ చేసిన నివేదికలు',
      dashboard: 'డ్యాష్‌బోర్డ్',
      settings: 'సెట్టింగ్స్',
      helpTutorial: 'సహాయం & మార్గదర్శి',
      myProfile: 'నా ప్రొఫైల్',
      logout: 'లాగ్ అవుట్',
    },
    signedInAs: 'లాగిన్ అయినవారు',
    placeholderLabel: 'వర్క్‌స్పేస్ రూట్ సిద్ధంగా ఉంది',
    placeholderDescription:
      'ఈ విభాగం UNLOOP వర్క్‌స్పేస్‌లో సిద్ధం చేయబడింది మరియు సంబంధిత బ్యాకెండ్ ఎండ్‌పాయింట్‌లు కనెక్ట్ అయిన వెంటనే లైవ్ డేటాను చూపుతుంది.',
    placeholderReturnAction: 'పరిశీలనకు వెళ్లండి',
    breadcrumbsRoot: 'వర్క్‌స్పేస్',
  },
  auth: {
    verifyingSession: 'మీ సెషన్ ధృవీకరించబడుతోంది…',
    sessionExpired: 'మీ సెషన్ చెల్లదు లేదా గడువు ముగిసింది. దయచేసి మళ్లీ లాగిన్ చేయండి.',
    invalidCredentials: 'ఇమెయిల్ లేదా పాస్‌వర్డ్ తప్పుగా ఉంది.',
    accountExists: 'ఈ ఇమెయిల్ లేదా యూజర్‌నేమ్‌తో ఇప్పటికే ఖాతా ఉంది.',
    accountCreated: 'ఖాతా విజయవంతంగా సృష్టించబడింది. దయచేసి లాగిన్ చేయండి.',
    backendUnavailable:
      'ప్రామాణీకరణ సేవ ప్రస్తుతం అందుబాటులో లేదు. దయచేసి కొంత సమయం తర్వాత ప్రయత్నించండి.',
    accessDeniedLabel: 'యాక్సెస్ నిరాకరించబడింది',
    accessDeniedTitle: 'ఈ పేజీని చూడటానికి మీకు అనుమతి లేదు.',
    accessDeniedDescription:
      'మీరు సైన్ ఇన్ అయి ఉన్నారు, కానీ ఈ రక్షిత వనరుకు సర్వర్ యాక్సెస్‌ను నిరాకరించింది.',
    verificationUnavailableLabel: 'సెషన్ తనిఖీ అందుబాటులో లేదు',
    verificationUnavailableTitle: 'మీ సెషన్‌ను ధృవీకరించడం సాధ్యం కాలేదు.',
    verificationUnavailableDescription:
      'మీ సెషన్ స్థితిని నిర్ధారించడానికి UNLOOP బ్యాకెండ్‌ను చేరుకోలేకపోయాము.',
  },
  investigation: {
    workspaceTitle: 'పరిశీలన — UNLOOP',
    heading: 'Start an Investigation',
    subtitle: 'ప్రకటన వెనుక ఉన్న నిజాన్ని చూడండి. ఆధారాలను కనుగొనండి.',
    submitLabel: 'పరిశీలించండి',
    submittingLabel: 'పరిశీలన సమర్పించబడుతోంది…',
    creatingRecord: 'బ్యాకెండ్‌లో పరిశీలన రికార్డు సృష్టించబడుతోంది…',
    analyzingClaim: 'బ్యాకెండ్ స్పందన కోసం వేచి ఉన్నాము…',
    cancelRequest: 'అభ్యర్థనను రద్దు చేయండి',
    tabs: {
      url: 'URL / లింక్',
      screenshot: 'స్క్రీన్‌షాట్',
      text: 'టెక్స్ట్',
    },
    fields: {
      urlLabel: 'ఉత్పత్తి లేదా ప్రకటన URL',
      urlPlaceholder: 'https://example.com/product-page',
      productNameLabel: 'ఉత్పత్తి పేరు',
      productNamePlaceholder: 'ఉదా. HydraGlow Vitamin C Serum',
      claimTextLabel: 'ప్రకటన లేదా ఉత్పత్తి క్లెయిమ్',
      claimTextPlaceholder:
        'మీరు పరిశీలించాలనుకుంటున్న ప్రకటన వాక్యం లేదా ఉత్పత్తి క్లెయిమ్‌ను ఇక్కడ నమోదు చేయండి…',
      claimTextOptionalPlaceholder:
        'ఐచ్ఛికం: ఆటోమేటెడ్ ఎక్స్‌ట్రాక్షన్ కనెక్ట్ అయ్యే వరకు క్లెయిమ్ టెక్స్ట్‌ను మాన్యువల్‌గా నమోదు చేయవచ్చు.',
      characterCountSuffix: 'అక్షరాలు',
      screenshotDropTitle: 'ప్రకటన స్క్రీన్‌షాట్‌ను ఇక్కడ డ్రాగ్ అండ్ డ్రాప్ చేయండి',
      screenshotDropHint: 'లేదా మీ పరికరం నుండి చిత్రాన్ని ఎంచుకోండి.',
      screenshotAcceptedFormats: 'అనుమతించబడిన ఫార్మాట్‌లు: JPEG, PNG, WebP · గరిష్ట పరిమాణం: 8 MB',
    },
    packaging: {
      toggleTitle: 'అదనపు ఉత్పత్తి ఆధారాలు',
      toggleSubtitle: 'ఐచ్ఛిక ముందు మరియు వెనుక ప్యాకేజింగ్ చిత్రాలు',
      explanation:
        'ప్యాకేజింగ్ ఆధారాలు ఉత్పత్తి సమాచారం, పదార్థాలు, పోషక విలువలు, బార్‌కోడ్ మరియు నియంత్రణ లైసెన్స్ వివరాలను గుర్తించడంలో సహాయపడతాయి.',
      authenticityNote:
        'ప్యాకేజింగ్ చిత్రాలను అప్‌లోడ్ చేయడం ద్వారా ఉత్పత్తి ప్రామాణికత స్వయంచాలకంగా నిర్ధారించబడదు.',
      frontLabel: 'ముందు ప్యాకేజింగ్',
      backLabel: 'వెనుక ప్యాకేజింగ్',
      uploadHint: 'JPEG, PNG, లేదా WebP · గరిష్టంగా 8 MB',
      pendingAdapterNotice:
        'ఇన్వెస్టిగేషన్ అడాప్టర్ ఎండ్‌పాయింట్ కనెక్ట్ అయ్యే వరకు ప్యాకేజింగ్ చిత్రాలు మీ పరికరంలోనే ఉంటాయి.',
    },
    notices: {
      urlAdapterPending:
        'ఆటోమేటెడ్ URL ఎక్స్‌ట్రాక్షన్ ఇంకా బ్యాకెండ్‌కు కనెక్ట్ కాలేదు. కొనసాగడానికి టెక్స్ట్ మోడ్‌లో ప్రకటన టెక్స్ట్‌ను మాన్యువల్‌గా నమోదు చేయండి.',
      screenshotAdapterPending:
        'స్క్రీన్‌షాట్ OCR మరియు ఇమేజ్ అప్‌లోడ్ ఇంకా బ్యాకెండ్‌కు కనెక్ట్ కాలేదు. అడాప్టర్ సిద్ధమయ్యే వరకు టెక్స్ట్ మోడ్‌లో క్లెయిమ్‌ను మాన్యువల్‌గా నమోదు చేయండి.',
      switchToText: 'టెక్స్ట్ మోడ్‌కు మారండి',
      recordCreatedTitle: 'పరిశీలన రికార్డు సేవ్ చేయబడింది',
      recordCreatedDescription:
        'మీ పరిశీలన రికార్డు FastAPI బ్యాకెండ్‌లో సృష్టించబడింది. ProductContext స్కీమా నిర్ధారించబడిన తర్వాత POST /intelligence/analyze విశ్లేషణ జరుగుతుంది.',
      recordIdLabel: 'పరిశీలన ID',
      backendNotConnectedTitle: 'బ్యాకెండ్ కనెక్షన్ కాన్ఫిగర్ చేయబడలేదు',
      backendNotConnectedDescription:
        'లైవ్ సమర్పణకు VITE_API_BASE_URL ద్వారా FastAPI బ్యాకెండ్ కనెక్ట్ కావాలి. మీరు నమోదు చేసిన వివరాలు స్క్రీన్‌పై అలాగే ఉన్నాయి.',
      noAnalysisGeneratedNote:
        'ఎలాంటి స్కోర్‌లు, ఆధారాలు లేదా నియంత్రణ ధృవీకరణలు క్లయింట్ వైపు కల్పించబడలేదు.',
      packagingHeldNote:
        'ఎంచుకున్న ప్యాకేజింగ్ చిత్రాలు స్థానికంగా ధృవీకరించబడ్డాయి మరియు అడాప్టర్ కనెక్ట్ అయ్యే వరకు మీ పరికరంలోనే ఉంటాయి.',
      imageLoadError: 'ఈ ఫైల్‌కు ప్రివ్యూ చూపించలేకపోయాము.',
    },
    validation: {
      urlRequired: 'దయచేసి ఉత్పత్తి లేదా ప్రకటన URLను నమోదు చేయండి.',
      invalidUrl: 'దయచేసి చెల్లుబాటు అయ్యే HTTP లేదా HTTPS URLను నమోదు చేయండి.',
      claimRequired: 'దయచేసి పరిశీలించడానికి ప్రకటన లేదా ఉత్పత్తి క్లెయిమ్ టెక్స్ట్‌ను నమోదు చేయండి.',
      productNameTooLong: 'ఉత్పత్తి పేరు 255 అక్షరాలకు మించకూడదు.',
      screenshotRequired: 'కొనసాగడానికి ముందు దయచేసి ప్రకటన స్క్రీన్‌షాట్‌ను అప్‌లోడ్ చేయండి.',
      invalidFileType: 'మద్దతు లేని ఫైల్ రకం. దయచేసి JPEG, PNG, లేదా WebP చిత్రాన్ని అప్‌లోడ్ చేయండి.',
      fileTooLarge: 'చిత్రం 8 MB పరిమితిని మించిపోయింది. దయచేసి చిన్న ఫైల్‌ను ఎంచుకోండి.',
    },
    analysisPendingBackend:
      'లైవ్ విశ్లేషణకు VITE_API_BASE_URL ద్వారా కాన్ఫిగర్ చేయబడిన FastAPI బ్యాకెండ్ అవసరం.',
    evidenceUnavailable: 'ఈ పరిశీలన కోసం బ్యాకెండ్ నుండి ఇంకా ఆధారాలు అందలేదు.',
  },
  evidenceLookup: {
    workspaceTitle: 'ఆధారాల శోధన — UNLOOP',
    heading: 'Evidence Lookup',
    subtitle: 'ప్రకటనకు మించి చూడండి. ఆధారాలను పరిశీలించండి.',
    disclaimer:
      'UNLOOP అందుబాటులో ఉన్న ఆధారాలు మరియు గుర్తించిన తేడాలను మాత్రమే చూపుతుంది. ఇది ఉత్పత్తి ప్రామాణికత, భద్రత లేదా నాణ్యతను ధృవీకరించదు.',
    emptyStateTitle: 'ప్రస్తుతం సక్రియ పరిశీలన లేదు',
    emptyStateDescription:
      'క్లెయిమ్ ధృవీకరణ వివరాలు, నియంత్రణ ఆధారాలు మరియు ఉత్పత్తి గుర్తింపు పోలికలను చూడటానికి పరిశీలనను ప్రారంభించండి.',
    startInvestigationCta: 'పరిశీలన ప్రారంభించండి',
    analysisPendingTitle: 'విశ్లేషణ ఫలితాలు ఇంకా అందుబాటులో లేవు',
    analysisPendingDescription:
      'ఈ పరిశీలన రికార్డు సేవ్ చేయబడింది, కానీ ఈ సెషన్‌లో POST /intelligence/analyze స్పందన ఇంకా అందలేదు. ఈ పేజీ తెరిచినప్పుడు విశ్లేషణ స్వయంచాలకంగా మళ్లీ జరగదు.',
    singleClaimNote:
      'ప్రస్తుత బ్యాకెండ్ ప్రతి అభ్యర్థనకు ఒక claim_text మాత్రమే విశ్లేషిస్తుంది. అదనపు క్లెయిమ్‌లు కల్పించబడవు.',
    noEvidenceGuidance:
      'సంబంధిత ఆధారాలు ఏవీ కనుగొనబడలేదు. దయచేసి అదనపు సమాచారం కోసం కంపెనీని సంప్రదించండి.',
    sourceUnavailableGuidance:
      'ఆధార మూలం ప్రస్తుతం అందుబాటులో లేదు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    idsOnlyNotice:
      'పూర్తి మూల వివరాలు లేకుండానే బ్యాకెండ్ రిఫరెన్స్ IDలు మాత్రమే అందించింది. ప్రత్యేక రిట్రీవల్ ఎండ్‌పాయింట్ లేనందున వివరాలు అందుబాటులో లేవని చూపుతున్నాము.',
    semanticSimilarityNote:
      'సెమాంటిక్ సామ్యం అనేది క్లెయిమ్ నిజానికి రుజువు కాదు. వెక్టర్ సామ్య స్కోర్‌లు ప్రామాణికత శాతంగా చూపబడవు.',
    localFilterNote:
      'ఈ ఫిల్టర్‌లు ఇప్పటికే తీసుకున్న ఆధారాలలో మాత్రమే శోధిస్తాయి; మొత్తం Oracle డేటాబేస్‌లో శోధించవు.',
    addAdditionalEvidence: 'అదనపు ఆధారాలను జోడించండి',
    openOriginalSource: 'మూల లింక్ తెరవండి',
    expandPassage: 'పూర్తి భాగాన్ని చూపండి',
    collapsePassage: 'భాగాన్ని దాచండి',
    summary: {
      supported: 'ఆధారాలతో సమర్థించబడింది',
      needsVerification: 'ధృవీకరణ అవసరం',
      likelyMisleading: 'తప్పుదోవ పట్టించే అవకాశం',
    },
    sections: {
      claimsHeading: 'క్లెయిమ్ ధృవీకరణ వివరాలు',
      regulatoryHeading: 'నియంత్రణ ఆధారాల లైబ్రరీ',
      extractedHeading: 'సేకరించిన ఉత్పత్తి ఆధారాలు',
      identityHeading: 'ఉత్పత్తి గుర్తింపు పరిశీలన',
      missingHeading: 'తప్పిపోయిన ఆధారాలను జోడించండి',
      filtersHeading: 'పొందిన ఆధారాలను ఫిల్టర్ చేయండి',
    },
    states: {
      supports_claim: 'ఆధారాలు క్లెయిమ్‌ను సమర్థిస్తున్నాయి',
      contradicts_claim: 'ఆధారాలు క్లెయిమ్‌కు విరుద్ధంగా ఉన్నాయి',
      insufficient_information: 'సమాచారం సరిపోదు',
      conflicting_evidence: 'పరస్పర విరుద్ధ ఆధారాలు',
      no_evidence_found: 'ఆధారాలు కనుగొనబడలేదు',
      source_unavailable: 'మూలం అందుబాటులో లేదు',
      identity_mismatch: 'ఉత్పత్తి గుర్తింపు తేడా',
      applicability_uncertain: 'వర్తింపు అనిశ్చితం',
    },
    identityNotes: {
      notCounterfeit:
        'సమర్పించిన మరియు రిఫరెన్స్ వివరాలలో తేడా ఉన్నంత మాత్రాన ఉత్పత్తిని నకిలీగా పరిగణించకూడదు.',
      barcodeFormatNote: 'చెల్లుబాటు అయ్యే బార్‌కోడ్ ఫార్మాట్ ఉత్పత్తి ప్రామాణికతను నిరూపించదు.',
      fssaiPrintedNote:
        'ప్యాకేజింగ్‌పై ముద్రించిన లైసెన్స్ నంబర్ అధికారిక ధృవీకరణను నిరూపించదు.',
      submittedColumn: 'సమర్పించినవి',
      referenceColumn: 'రిఫరెన్స్',
      fieldColumn: 'వివరం',
      statusColumn: 'స్థితి',
      match: 'సరిపోలింది',
      discrepancy: 'తేడా',
      missing: 'అందుబాటులో లేదు',
      unknown: 'నిర్ధారించబడలేదు',
    },
    filters: {
      searchPlaceholder: 'క్లెయిమ్‌లు, ఆధారాలు, IDలు లేదా సంస్థలను శోధించండి…',
      claimStatusLabel: 'క్లెయిమ్ స్థితి',
      authorityLabel: 'మూల సంస్థ',
      categoryLabel: 'ఉత్పత్తి వర్గం',
      availabilityLabel: 'ఆధార లభ్యత',
      all: 'అన్నీ',
      fullMetadata: 'పూర్తి వివరాలు',
      idsOnly: 'IDలు మాత్రమే',
      missingSource: 'అందుబాటులో లేనివి',
      resetFilters: 'ఫిల్టర్‌లను రీసెట్ చేయండి',
      noMatchingResults: 'ప్రస్తుత ఫిల్టర్‌లకు సరిపోయే ఆధారాలు ఏవీ లేవు.',
    },
  },
  psychologicalBehaviour: {
    workspaceTitle: 'మానసిక ప్రవర్తన — UNLOOP',
    heading: 'Psychological Behaviour',
    subtitle: 'ప్రకటన వెనుక ఉన్న ప్రభావ తంత్రాలను అర్థం చేసుకోండి.',
    emptyStateTitle: 'ప్రస్తుతం సక్రియ పరిశీలన లేదు',
    emptyStateDescription:
      'POST /intelligence/analyze ద్వారా పొందిన ప్రభావ విశ్లేషణ, ట్రిగ్గర్ పదాలు మరియు స్కోర్‌ను చూడటానికి పరిశీలనను ప్రారంభించండి.',
    startInvestigationCta: 'పరిశీలన ప్రారంభించండి',
    analysisPendingTitle: 'ప్రభావ విశ్లేషణ ఇంకా అందుబాటులో లేదు',
    analysisPendingDescription:
      'ఈ పరిశీలన రికార్డు సేవ్ చేయబడింది, కానీ ఈ సెషన్‌లో POST /intelligence/analyze స్పందన అందలేదు. ఈ పేజీ తెరవడం ద్వారా విశ్లేషణ మళ్లీ జరగదు.',
    scoreDisclaimer:
      'ప్రభావ స్కోర్ గుర్తించబడిన ప్రోత్సాహక సంకేతాలను సూచిస్తుంది. ఇది మోసం సంభావ్యత, ఉత్పత్తి నాణ్యత రేటింగ్ లేదా మీ మానసిక స్థితి కొలత కాదు.',
    triggerHeading: 'ప్రకటన ట్రిగ్గర్ విశ్లేషణ',
    triggerHint:
      'సంబంధిత టెక్నిక్ కార్డ్‌ను విస్తరించడానికి హైలైట్ చేసిన పదాన్ని ఎంచుకోండి. బ్యాకెండ్ అందించిన ఖచ్చితమైన ట్రిగ్గర్‌లు మాత్రమే హైలైట్ చేయబడతాయి.',
    techniquesHeading: 'ప్రభావ తంత్రాల విశ్లేషణ',
    educationalLabel: 'సాధారణ వినియోగదారు అవగాహన',
    backendFindingLabel: 'బ్యాకెండ్ విశ్లేషణ ఫలితం',
    priceEvidenceHeading: 'ధర & విజువల్ యాంకర్ ఆధారాలు',
    transparencyHeading: 'UNLOOP ప్రభావాన్ని ఎలా గుర్తిస్తుంది',
    pauseReflectCta: 'ఆగి ఆలోచించండి',
    status: {
      detected: 'గుర్తించబడింది',
      not_detected: 'గుర్తించబడలేదు',
      needs_review: 'సమీక్ష అవసరం',
      needs_verification: 'ధృవీకరణ అవసరం',
      unavailable: 'అందుబాటులో లేదు',
    },
    nextActions: {
      heading: 'తదుపరి చర్యలు',
      exploreEvidence: 'మద్దతు ఆధారాలను చూడండి',
      listenCompanion: 'వాయిస్ కంపానియన్‌ను వినండి',
      evaluateDecision: 'నా నిర్ణయాన్ని అంచనా వేయండి',
    },
  },
  emotionalAppeal: {
    workspaceTitle: 'భావోద్వేగ ఆకర్షణ — UNLOOP',
    heading: 'Emotional Appeal',
    subtitle: 'ఆగండి. ఆలోచించండి. స్పష్టతతో నిర్ణయం తీసుకోండి.',
    emptyStateTitle: 'ప్రస్తుతం సక్రియ పరిశీలన లేదు',
    emptyStateDescription:
      'బ్యాకెండ్ వాయిస్ కంపానియన్‌ను వినడానికి మరియు భావోద్వేగ ఆకర్షణ సంకేతాలను చూడటానికి పరిశీలనను ప్రారంభించండి.',
    startInvestigationCta: 'పరిశీలన ప్రారంభించండి',
    analysisPendingTitle: 'వాయిస్ కంపానియన్ సందేశం ఇంకా అందుబాటులో లేదు',
    analysisPendingDescription:
      'ఈ పరిశీలన రికార్డు సేవ్ చేయబడింది, కానీ ఈ సెషన్‌లో POST /intelligence/analyze స్పందన అందలేదు.',
    companionHeading: 'ప్రాంతీయ భాషా వాయిస్ కంపానియన్',
    audioLanguageLabel: 'వాయిస్ ఆడియో భాష',
    audioLanguageHint: 'ఇది ఆడియో ప్లేబ్యాక్‌ను మాత్రమే నియంత్రిస్తుంది. ఇంటర్‌ఫేస్ భాష మారదు.',
    audioLoading: 'POST /intelligence/analyze నుండి ఆడియో సందేశం లోడ్ అవుతోంది…',
    transcriptHeading: 'వాయిస్ లిప్యంతరీకరణ (English)',
    nativeTranscriptLabel: 'స్థానిక భాష ఆడియో సందేశం',
    englishTranscriptUnavailable:
      'ఈ పరిశీలనకు క్యాష్ చేసిన ఆంగ్ల లిప్యంతరీకరణ ఇంకా అందుబాటులో లేదు.',
    loadAudioCta: 'ఆడియో సందేశాన్ని లోడ్ చేయండి',
    triggersHeading: 'భావోద్వేగ ప్రభావ విశ్లేషణ',
    reflectionHeading: 'ఆలోచనా ప్రశ్నలు',
    reflectionSubtitle:
      'స్వతంత్ర నిర్ణయం తీసుకోవడానికి ఐచ్ఛిక అవగాహన ప్రశ్నలు. ఇవి మానసిక అంచనా ఫలితాలు కావు.',
    decisionCentreCta: 'నిర్ణయ కేంద్రంలో ఖర్చు కాలిక్యులేటర్ తెరవండి',
    openInterventionCta: 'ఆగి ఆలోచించండి',
    languageRefreshRequired:
      'ఈ భాషకు క్యాష్ చేసిన బ్యాకెండ్ సందేశం లేదు. POST /intelligence/analyze నుండి కొత్త భాషా సందేశం అవసరం; ఇతర భాషా సందేశాన్ని ఈ వాయిస్‌తో చదవడం జరగదు.',
    controls: {
      play: 'ప్లే చేయండి',
      pause: 'ఆపండి',
      resume: 'కొనసాగించండి',
      replay: 'మళ్లీ వినండి',
      stop: 'పూర్తిగా ఆపండి',
    },
    availability: {
      available: 'బ్రౌజర్ వాయిస్ అందుబాటులో ఉంది',
      loading: 'వాయిస్‌లు లోడ్ అవుతున్నాయి…',
      unsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ సింథసిస్ అందుబాటులో లేదు. దిగువ టెక్స్ట్ చదవండి.',
      missingVoice: 'ఈ భాషకు ఇన్‌స్టాల్ చేసిన వాయిస్ లభించలేదు. దిగువ టెక్స్ట్ చదవండి.',
    },
    reflectionQuestions: [
      'నాకు నిజంగా ఈ ఉత్పత్తి అవసరమా?',
      'అందుబాటులో ఉన్న ఆధారాలను నేను పరిశీలించానా?',
      'పరిమిత సమయ ఆఫర్ కారణంగానే నేను నిర్ణయం తీసుకుంటున్నానా?',
      'ప్రకటించిన తగ్గింపు లేకపోయినా నేను ఈ ఉత్పత్తిని కొనుగోలు చేస్తానా?',
    ],
    educationalDisclaimer:
      'గుర్తించిన ప్రకటన సంకేతాలు అవగాహన కోసం మాత్రమే. UNLOOP మీ మానసిక స్థితిని నిర్ధారించదు.',
    pendingBuildVoiceNotice:
      'ప్రస్తుత బ్యాకెండ్ generate_voice_message ఉపయోగిస్తోంది; build_voice_response సమన్వయం పెండింగ్‌లో ఉంది.',
  },
  influenceNetwork: {
    workspaceTitle: 'ప్రభావ నెట్‌వర్క్ — UNLOOP',
    heading: 'Influence Network',
    subtitle: 'Discover connections behind repeated advertising claims.',
    scopeLabel: 'పరిధి',
    scopeStatement: 'Submitted batch only; no persistent cross-ad tracking.',
    scopeLimitation:
      'మా Claim Herd Engine సరిపోయే సాధారణీకరించిన క్లెయిమ్ సంతకాలు మరియు నియంత్రణ కీలను సమూహపరుస్తుంది. ఇది ప్రస్తుతం సెమాంటిక్ క్లస్టరింగ్ లేదా నిరంతర ట్రాకింగ్ చేయదు.',
    repeatedClaimsDisclaimer:
      'Repeated claims are not proof of misleading advertising.',
    emptyStateTitle: 'ఇంకా క్లెయిమ్ హర్డ్ బ్యాచ్ విశ్లేషించబడలేదు',
    emptyStateDescription:
      'POST /intelligence/analyze ద్వారా పొందిన క్లెయిమ్ సంతకాలను పరిశీలించడానికి పరిశీలనను ప్రారంభించండి లేదా దిగువన ప్రకటన క్లెయిమ్‌లను జోడించండి.',
    startInvestigationCta: 'పరిశీలన ప్రారంభించండి',
    analysisPendingTitle: 'క్లెయిమ్ హర్డ్ విశ్లేషణ ఇంకా అందుబాటులో లేదు',
    analysisPendingDescription:
      'ఈ పరిశీలన రికార్డు ఉంది, కానీ ఈ సెషన్‌లో claim_herd_analysis తో POST /intelligence/analyze స్పందన ఇంకా అందలేదు.',
    summary: {
      submitted: 'Submitted records',
      eligible: 'Eligible records',
      excluded: 'Excluded records',
      totalGroups: 'Total claim groups',
      repeatedGroups: 'Repeated claim groups',
      notUniqueNote:
        'సమర్పించిన రికార్డులు ఈ బ్యాచ్‌లోని క్లెయిమ్ ఎంట్రీల సంఖ్యను సూచిస్తాయి, ప్రత్యేక ప్రకటనల సంఖ్యను కాదు.',
    },
    radar: {
      heading: 'Claim Herd Radar',
      subtitle:
        'ప్రతి కేంద్ర నోడ్ బ్యాకెండ్ అందించిన సమగ్ర క్లెయిమ్ సమూహాన్ని సూచిస్తుంది. అనుసంధాన బిందువులు అనామక పునరావృతాలను మాత్రమే చూపుతాయి.',
      aggregateNotice: 'Aggregate representations only',
      zoomIn: 'జూమ్ ఇన్',
      zoomOut: 'జూమ్ అవుట్',
      resetView: 'రీసెట్ వ్యూ',
      radarView: 'రాడార్ వ్యూ',
      listView: 'సౌలభ్య జాబితా',
      noGroupsTitle: 'క్లెయిమ్ సమూహాలు లభించలేదు',
      noGroupsDescription:
        'ఈ బ్యాచ్‌కు అర్హమైన క్లెయిమ్ సమూహాలు రాలేదు. పోలిక కోసం అదనపు ప్రకటన రికార్డులను జోడించండి.',
    },
    details: {
      heading: 'Claim Group Details',
      emptySelection: 'వివరాలను చూడటానికి రాడార్ లేదా జాబితాలో ఒక క్లెయిమ్ సమూహాన్ని ఎంచుకోండి.',
      signatureLabel: 'క్లెయిమ్ సంతకం (HMAC-SHA256)',
      occurrenceLabel: 'పునరావృత సంఖ్య',
      statusLabel: 'పునరావృత స్థితి',
      repeatedStatus: 'Repeated claim',
      singleStatus: 'Single occurrence',
      regulatoryKeyLabel: 'నియంత్రణ కీ',
      unmapped: 'Unmapped',
      authorityLabel: 'సంబంధిత సంస్థ',
      topicLabel: 'సంబంధిత అంశం',
      unavailable: 'అందుబాటులో లేదు',
      hmacNote:
        'HMAC సంతకాలను ఎప్పుడూ అసలు క్లెయిమ్ టెక్స్ట్‌గా మార్చరు.',
      regulatoryDisclaimer:
        'నియంత్రణ మ్యాపింగ్ నియంత్రణ అనుగుణ్యతను లేదా క్లెయిమ్ ధృవీకరణను నిరూపించదు.',
    },
    batch: {
      heading: 'Add Advertisements',
      subtitle:
        'ప్రస్తుత POST /intelligence/analyze ఎండ్‌పాయింట్‌లో claim_herd_records ద్వారా పోలిక కోసం గరిష్టంగా 500 ప్రకటన రికార్డులను సిద్ధం చేయండి.',
      submitCta: 'బ్యాచ్ పోల్చండి',
      submittingCta: 'బ్యాచ్ పంపబడుతోంది…',
      maxLimitLabel: 'ప్రతి బ్యాచ్‌కు గరిష్టంగా 500 రికార్డులు',
      stableIdNote:
        'ఒకే ప్రకటన మళ్లీ సమర్పించినా సంఖ్య పెరగకుండా ప్రతి రికార్డు స్థిరమైన ad_id ను ఉపయోగిస్తుంది.',
    },
    privacy: {
      heading: 'Privacy Protection Panel',
      workflowHeading: 'Claim Herd Engine ప్రక్రియ',
      categoriesHeading: 'పరిశీలించిన సున్నిత సమాచార నమూనాలు',
      excludedHeading: 'మినహాయించిన రికార్డుల సారాంశం',
      patternDisclaimer:
        'గోప్యతా స్క్రీనింగ్ నమూనా-ఆధారితమైనది మరియు పూర్తి అనామకత్వానికి హామీ ఇవ్వదు.',
      noSecretNote:
        'HMAC-SHA256 సంతకం బ్యాకెండ్‌లో మాత్రమే జరుగుతుంది. CLAIM_HMAC_SECRET బ్రౌజర్‌లో ఎప్పుడూ చూపబడదు.',
    },
    tracking: {
      heading: 'Tracking & Referral Connections',
      unavailableTitle: 'Tracking evidence unavailable',
      unavailableDescription:
        'రిఫరల్, UTM క్యాంపెయిన్, ప్రోమో కోడ్ మరియు URL ట్రాకింగ్ పరిశీలన అడాప్టర్ కనెక్షన్ కోసం వేచి ఉంది.',
      disclaimer:
        'భాగస్వామ్య గుర్తింపులు లేదా ప్రోమో కోడ్‌లు స్వతంత్రంగా స్పాన్సర్‌షిప్‌ను నిరూపించవు.',
    },
  },
  decisionCentre: {
    workspaceTitle: 'నిర్ణయ కేంద్రం — UNLOOP',
    heading: 'Decision Centre',
    subtitle: 'Pause. Reflect. Make an informed choice.',
    emptyStateTitle: 'ఇంకా చురుకైన పరిశీలన లేదు',
    emptyStateDescription:
      'ఉత్పత్తి వివరాలు, బ్యాకెండ్ ప్రభావ సంకేతాలు మరియు అవకాశ వ్యయాలను పరిశీలించి మీ తుది నిర్ణయాన్ని నమోదు చేయడానికి పరిశీలనను ప్రారంభించండి.',
    goToInvestigationCta: 'పరిశీలనకు వెళ్లండి',
    closingMessage: 'We investigate. We inform. You decide.',
  },
  diary: {
    title: 'ఎక్స్‌పోజర్ డైరీ',
    exposureTypeRequired: 'ఎక్స్‌పోజర్ రకం 1 నుండి 100 అక్షరాల మధ్య ఉండాలి.',
    invalidSourceUrl: 'మూల URL చెల్లుబాటు అయ్యే HTTP లేదా HTTPS చిరునామాగా ఉండాలి.',
  },
  decisions: {
    PURCHASED: 'కొనుగోలు చేశారు',
    POSTPONED: 'వాయిదా వేశారు',
    NOT_PURCHASED: 'కొనుగోలు చేయలేదు',
  },
  errors: {
    timeout: 'అభ్యర్థన గడువు ముగిసింది. మీ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    aborted: 'అభ్యర్థన రద్దు చేయబడింది.',
    rateLimited: 'చాలా అభ్యర్థనలు పంపబడ్డాయి. దయచేసి కొంత సమయం వేచి మళ్లీ ప్రయత్నించండి.',
    networkError:
      'UNLOOP బ్యాకెండ్ సేవను చేరుకోలేకపోయాము. నెట్‌వర్క్ కనెక్షన్ మరియు CORS సెట్టింగ్‌లను తనిఖీ చేయండి.',
    serverError: 'UNLOOP బ్యాకెండ్‌లో లోపం తలెత్తింది. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    validationError: 'దయచేసి సమర్పించిన సమాచారాన్ని సమీక్షించి మళ్లీ ప్రయత్నించండి.',
    unknownError: 'అనుకోని లోపం సంభవించింది. దయచేసి మళ్లీ ప్రయత్నించండి.',
  },
};
