import type {TranslationDictionary} from '@/src/i18n/types';

export const hi: TranslationDictionary = {
  meta: {
    locale: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
  },
  common: {
    brandName: 'UNLOOP',
    loading: 'लोड हो रहा है…',
    retry: 'पुनः प्रयास करें',
    cancel: 'रद्द करें',
    save: 'सहेजें',
    close: 'बंद करें',
    clear: 'साफ़ करें',
    back: 'वापस',
    continue: 'जारी रखें',
    returnHome: 'होम पर लौटें',
    signOut: 'साइन आउट',
    backToLogin: 'लॉगिन पर लौटें',
    notConfigured: 'बैकएंड सेवा अभी कॉन्फ़िगर नहीं की गई है।',
    optional: 'वैकल्पिक',
    replace: 'बदलें',
    remove: 'हटाएँ',
    browseFiles: 'फ़ाइलें चुनें',
    expandSidebar: 'साइडबार बड़ा करें',
    collapseSidebar: 'साइडबार छोटा करें',
    openMenu: 'नेविगेशन मेनू खोलें',
    closeMenu: 'नेविगेशन मेनू बंद करें',
    languageLabel: 'भाषा चुनें',
  },
  navigation: {
    discover: 'जानें',
    howItWorks: 'यह कैसे काम करता है',
    disclaimer: 'अस्वीकरण',
    login: 'लॉग इन',
    signup: 'साइन अप',
    startInvestigation: 'जाँच शुरू करें',
    termsOfUse: 'उपयोग की शर्तें',
    privacyPolicy: 'गोपनीयता नीति',
  },
  workspace: {
    nav: {
      investigation: 'जाँच',
      evidenceLookup: 'साक्ष्य खोज',
      psychologicalBehaviour: 'मनोवैज्ञानिक व्यवहार',
      emotionalAppeal: 'भावनात्मक अपील',
      influenceNetwork: 'प्रभाव नेटवर्क',
      decisionCentre: 'निर्णय केंद्र',
      influenceDiary: 'प्रभाव डायरी',
      myActivity: 'मेरी गतिविधि',
      savedReports: 'सहेजी गई रिपोर्ट',
      dashboard: 'डैशबोर्ड',
      settings: 'सेटिंग्स',
      helpTutorial: 'सहायता व ट्यूटोरियल',
      myProfile: 'मेरी प्रोफ़ाइल',
      logout: 'लॉग आउट',
    },
    signedInAs: 'साइन इन',
    placeholderLabel: 'वर्कस्पेस रूट तैयार है',
    placeholderDescription:
      'यह अनुभाग UNLOOP वर्कस्पेस के भीतर तैयार किया गया है और संबंधित बैकएंड एंडपॉइंट जुड़ते ही लाइव डेटा दिखाएगा।',
    placeholderReturnAction: 'जाँच पर जाएँ',
    breadcrumbsRoot: 'वर्कस्पेस',
  },
  auth: {
    verifyingSession: 'आपका सत्र सत्यापित किया जा रहा है…',
    sessionExpired: 'आपका सत्र अमान्य है या समाप्त हो गया है। कृपया फिर से लॉग इन करें।',
    invalidCredentials: 'ईमेल या पासवर्ड गलत है।',
    accountExists: 'इस ईमेल या यूज़रनेम से पहले से एक खाता मौजूद है।',
    accountCreated: 'खाता सफलतापूर्वक बन गया है। कृपया लॉग इन करें।',
    backendUnavailable:
      'प्रमाणीकरण सेवा अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
    accessDeniedLabel: 'पहुँच अस्वीकृत',
    accessDeniedTitle: 'आपको इस पृष्ठ को देखने की अनुमति नहीं है।',
    accessDeniedDescription:
      'आप साइन इन हैं, लेकिन सर्वर ने इस सुरक्षित संसाधन तक पहुँच से इनकार कर दिया है।',
    verificationUnavailableLabel: 'सत्र जाँच अनुपलब्ध',
    verificationUnavailableTitle: 'आपके सत्र की पुष्टि नहीं हो सकी।',
    verificationUnavailableDescription:
      'आपके सत्र की स्थिति की पुष्टि करने के लिए UNLOOP बैकएंड से संपर्क नहीं हो सका।',
  },
  investigation: {
    workspaceTitle: 'जाँच — UNLOOP',
    heading: 'Start an Investigation',
    subtitle: 'प्रचार से परे देखें। साक्ष्य की खोज करें।',
    submitLabel: 'जाँच करें',
    submittingLabel: 'जाँच जमा हो रही है…',
    creatingRecord: 'बैकएंड में जाँच रिकॉर्ड बनाया जा रहा है…',
    analyzingClaim: 'बैकएंड प्रतिक्रिया की प्रतीक्षा हो रही है…',
    cancelRequest: 'अनुरोध रद्द करें',
    tabs: {
      url: 'URL / लिंक',
      screenshot: 'स्क्रीनशॉट',
      text: 'टेक्स्ट',
    },
    fields: {
      urlLabel: 'उत्पाद या विज्ञापन URL',
      urlPlaceholder: 'https://example.com/product-page',
      productNameLabel: 'उत्पाद का नाम',
      productNamePlaceholder: 'जैसे HydraGlow Vitamin C Serum',
      claimTextLabel: 'विज्ञापन या उत्पाद दावा',
      claimTextPlaceholder:
        'जिस प्रचार दावे, शीर्षक या विज्ञापन कथन की आप जाँच करना चाहते हैं, उसे यहाँ लिखें या पेस्ट करें…',
      claimTextOptionalPlaceholder:
        'वैकल्पिक: स्वचालित निष्कर्षण जुड़ने तक आप दावा पाठ मैन्युअल रूप से दर्ज कर सकते हैं।',
      characterCountSuffix: 'अक्षर',
      screenshotDropTitle: 'विज्ञापन स्क्रीनशॉट यहाँ खींचें और छोड़ें',
      screenshotDropHint: 'या अपने डिवाइस से कोई छवि फ़ाइल चुनें।',
      screenshotAcceptedFormats: 'मान्य प्रारूप: JPEG, PNG, WebP · अधिकतम आकार: 8 MB',
    },
    packaging: {
      toggleTitle: 'अतिरिक्त उत्पाद साक्ष्य',
      toggleSubtitle: 'वैकल्पिक फ्रंट और बैक पैकेजिंग छवियाँ',
      explanation:
        'पैकेजिंग साक्ष्य उत्पाद जानकारी, सामग्री, पोषण विवरण, बारकोड और नियामक लाइसेंस विवरण की पहचान करने में मदद कर सकते हैं।',
      authenticityNote:
        'पैकेजिंग छवियाँ अपलोड करने से उत्पाद की प्रामाणिकता स्वतः सिद्ध नहीं होती।',
      frontLabel: 'फ्रंट पैकेजिंग',
      backLabel: 'बैक पैकेजिंग',
      uploadHint: 'JPEG, PNG, या WebP · अधिकतम 8 MB',
      pendingAdapterNotice:
        'जाँच एडाप्टर एंडपॉइंट जुड़ने तक पैकेजिंग छवियाँ आपके डिवाइस पर ही रहती हैं।',
    },
    notices: {
      urlAdapterPending:
        'स्वचालित URL निष्कर्षण अभी बैकएंड से जुड़ा नहीं है। जारी रखने के लिए टेक्स्ट मोड में विज्ञापन पाठ मैन्युअल रूप से दर्ज करें।',
      screenshotAdapterPending:
        'स्क्रीनशॉट OCR और छवि अपलोड अभी बैकएंड से जुड़े नहीं हैं। एडाप्टर तैयार होने तक टेक्स्ट मोड में दावा मैन्युअल रूप से दर्ज करें।',
      switchToText: 'टेक्स्ट मोड पर जाएँ',
      recordCreatedTitle: 'जाँच रिकॉर्ड सहेजा गया',
      recordCreatedDescription:
        'आपका जाँच रिकॉर्ड FastAPI बैकएंड पर बन गया है। बैकएंड ProductContext स्कीमा की पुष्टि होते ही POST /intelligence/analyze विश्लेषण चलेगा।',
      recordIdLabel: 'जाँच ID',
      backendNotConnectedTitle: 'बैकएंड कनेक्शन कॉन्फ़िगर नहीं है',
      backendNotConnectedDescription:
        'लाइव सबमिशन के लिए VITE_API_BASE_URL को चालू FastAPI बैकएंड से जोड़ना आवश्यक है। आपके दर्ज किए गए विवरण स्क्रीन पर सुरक्षित हैं।',
      noAnalysisGeneratedNote:
        'क्लाइंट साइड पर कोई स्कोर, साक्ष्य उद्धरण या नियामक सत्यापन उत्पन्न नहीं किया गया है।',
      packagingHeldNote:
        'चयनित पैकेजिंग छवियों को स्थानीय रूप से सत्यापित किया गया है और एडाप्टर जुड़ने तक आपके डिवाइस पर रखा गया है।',
      imageLoadError: 'इस फ़ाइल के लिए पूर्वावलोकन नहीं दिखाया जा सका।',
    },
    validation: {
      urlRequired: 'कृपया उत्पाद या विज्ञापन URL दर्ज करें।',
      invalidUrl: 'कृपया मान्य HTTP या HTTPS URL दर्ज करें।',
      claimRequired: 'कृपया जाँच के लिए विज्ञापन या उत्पाद दावा पाठ दर्ज करें।',
      productNameTooLong: 'उत्पाद का नाम 255 अक्षरों या उससे कम होना चाहिए।',
      screenshotRequired: 'जारी रखने से पहले कृपया विज्ञापन स्क्रीनशॉट अपलोड करें।',
      invalidFileType: 'असमर्थित फ़ाइल प्रकार। कृपया JPEG, PNG या WebP छवि अपलोड करें।',
      fileTooLarge: 'छवि 8 MB की सीमा से बड़ी है। कृपया छोटी फ़ाइल चुनें।',
    },
    analysisPendingBackend:
      'लाइव विश्लेषण के लिए VITE_API_BASE_URL द्वारा कॉन्फ़िगर किया गया FastAPI बैकएंड आवश्यक है।',
    evidenceUnavailable: 'इस जाँच के लिए बैकएंड से अभी कोई साक्ष्य प्राप्त नहीं हुआ है।',
  },
  evidenceLookup: {
    workspaceTitle: 'साक्ष्य खोज — UNLOOP',
    heading: 'Evidence Lookup',
    subtitle: 'दावे से आगे बढ़ें। साक्ष्य की जाँच करें।',
    disclaimer:
      'UNLOOP केवल उपलब्ध साक्ष्य और पहचानी गई विसंगतियाँ प्रस्तुत करता है। यह उत्पाद की प्रामाणिकता, सुरक्षा या गुणवत्ता को प्रमाणित नहीं करता।',
    emptyStateTitle: 'अभी कोई सक्रिय जाँच नहीं है',
    emptyStateDescription:
      'बैकएंड से प्राप्त दावा सत्यापन विवरण, नियामक संदर्भ और उत्पाद पहचान तुलना देखने के लिए नई जाँच शुरू करें।',
    startInvestigationCta: 'जाँच शुरू करें',
    analysisPendingTitle: 'विश्लेषण परिणाम अभी उपलब्ध नहीं हैं',
    analysisPendingDescription:
      'यह जाँच रिकॉर्ड सहेजा गया है, लेकिन इस सत्र में कोई POST /intelligence/analyze प्रतिक्रिया नहीं मिली है। इस पृष्ठ को खोलने से विश्लेषण स्वतः दोबारा नहीं चलता।',
    singleClaimNote:
      'वर्तमान बैकएंड प्रति अनुरोध केवल एक claim_text का विश्लेषण करता है। अतिरिक्त दावे गढ़े नहीं जाते।',
    noEvidenceGuidance:
      'कोई प्रासंगिक साक्ष्य नहीं मिला। अतिरिक्त जानकारी के लिए कृपया कंपनी से संपर्क करें।',
    sourceUnavailableGuidance:
      'साक्ष्य स्रोत वर्तमान में अनुपलब्ध है। कृपया बाद में पुनः प्रयास करें।',
    idsOnlyNotice:
      'बैकएंड ने पूर्ण स्रोत विवरण के बिना केवल संदर्भ ID लौटाई हैं। किसी अलग रिट्रीवल एंडपॉइंट की पुष्टि न होने के कारण पूर्ण विवरण अनुपलब्ध दिखाए जा रहे हैं।',
    semanticSimilarityNote:
      'अर्थगत समानता (Semantic similarity) दावे की वैधता का प्रमाण नहीं है। वेक्टर स्कोर को प्रामाणिकता प्रतिशत में नहीं बदला जाता।',
    localFilterNote:
      'ये फ़िल्टर केवल इस जाँच के पहले से प्राप्त साक्ष्यों में खोज करते हैं; पूरे Oracle ज्ञान आधार को नहीं खोजते।',
    addAdditionalEvidence: 'अतिरिक्त साक्ष्य जोड़ें',
    openOriginalSource: 'मूल स्रोत खोलें',
    expandPassage: 'पूरा अंश दिखाएँ',
    collapsePassage: 'अंश छिपाएँ',
    summary: {
      supported: 'साक्ष्य द्वारा समर्थित',
      needsVerification: 'सत्यापन आवश्यक',
      likelyMisleading: 'संभावित रूप से भ्रामक',
    },
    sections: {
      claimsHeading: 'दावा सत्यापन विवरण',
      regulatoryHeading: 'नियामक साक्ष्य पुस्तकालय',
      extractedHeading: 'निकाले गए उत्पाद साक्ष्य',
      identityHeading: 'उत्पाद पहचान जाँच',
      missingHeading: 'लापता साक्ष्य जोड़ें',
      filtersHeading: 'प्राप्त साक्ष्यों को फ़िल्टर करें',
    },
    states: {
      supports_claim: 'साक्ष्य दावे का समर्थन करते हैं',
      contradicts_claim: 'साक्ष्य दावे का खंडन करते हैं',
      insufficient_information: 'अपर्याप्त जानकारी',
      conflicting_evidence: 'परस्पर विरोधी साक्ष्य',
      no_evidence_found: 'कोई साक्ष्य नहीं मिला',
      source_unavailable: 'स्रोत अनुपलब्ध',
      identity_mismatch: 'उत्पाद पहचान में अंतर',
      applicability_uncertain: 'लागू होना अनिश्चित',
    },
    identityNotes: {
      notCounterfeit:
        'केवल दर्ज और संदर्भ विवरण में अंतर होने के कारण किसी उत्पाद को नकली न मानें।',
      barcodeFormatNote: 'मान्य बारकोड प्रारूप उत्पाद की प्रामाणिकता सिद्ध नहीं करता।',
      fssaiPrintedNote:
        'पैकेजिंग पर छपा लाइसेंस नंबर आधिकारिक सत्यापन सिद्ध नहीं करता।',
      submittedColumn: 'दर्ज विवरण',
      referenceColumn: 'संदर्भ विवरण',
      fieldColumn: 'फ़ील्ड',
      statusColumn: 'स्थिति',
      match: 'मेल खाता है',
      discrepancy: 'विसंगति',
      missing: 'अनुपलब्ध',
      unknown: 'अनिश्चित',
    },
    filters: {
      searchPlaceholder: 'प्राप्त दावे, अंश, ID या प्राधिकरण खोजें…',
      claimStatusLabel: 'दावे की स्थिति',
      authorityLabel: 'स्रोत प्राधिकरण',
      categoryLabel: 'उत्पाद श्रेणी',
      availabilityLabel: 'साक्ष्य उपलब्धता',
      all: 'सभी',
      fullMetadata: 'पूर्ण स्रोत विवरण',
      idsOnly: 'केवल ID',
      missingSource: 'अनुपलब्ध',
      resetFilters: 'फ़िल्टर रीसेट करें',
      noMatchingResults: 'वर्तमान स्थानीय फ़िल्टर से कोई साक्ष्य मेल नहीं खाता।',
    },
  },
  psychologicalBehaviour: {
    workspaceTitle: 'मनोवैज्ञानिक व्यवहार — UNLOOP',
    heading: 'Psychological Behaviour',
    subtitle: 'प्रचार के पीछे की तकनीकों को समझें।',
    emptyStateTitle: 'अभी कोई सक्रिय जाँच नहीं है',
    emptyStateDescription:
      'POST /intelligence/analyze से प्राप्त प्रभाव विश्लेषण, ट्रिगर हाइलाइट और स्कोर देखने के लिए नई जाँच शुरू करें।',
    startInvestigationCta: 'जाँच शुरू करें',
    analysisPendingTitle: 'प्रभाव विश्लेषण अभी उपलब्ध नहीं है',
    analysisPendingDescription:
      'यह जाँच रिकॉर्ड सहेजा गया है, लेकिन इस सत्र में कोई POST /intelligence/analyze प्रतिक्रिया नहीं मिली है। इस पृष्ठ को खोलने से विश्लेषण दोबारा नहीं चलता।',
    scoreDisclaimer:
      'प्रभाव स्कोर पहचाने गए प्रचार संकेतों को दर्शाता है। यह धोखाधड़ी की संभावना, उत्पाद गुणवत्ता रेटिंग या आपकी मानसिक स्थिति का माप नहीं है।',
    triggerHeading: 'विज्ञापन ट्रिगर विश्लेषण',
    triggerHint:
      'संबंधित तकनीक कार्ड खोलने के लिए किसी भी हाइलाइट किए गए वाक्यांश पर क्लिक करें। केवल बैकएंड द्वारा दिए गए सटीक ट्रिगर हाइलाइट किए जाते हैं।',
    techniquesHeading: 'प्रभाव तकनीकों का विश्लेषण',
    educationalLabel: 'सामान्य उपभोक्ता जानकारी',
    backendFindingLabel: 'बैकएंड विश्लेषण परिणाम',
    priceEvidenceHeading: 'मूल्य एवं विज़ुअल एंकर साक्ष्य',
    transparencyHeading: 'UNLOOP प्रचार को कैसे पहचानता है',
    pauseReflectCta: 'रुकें और विचार करें',
    status: {
      detected: 'पहचाना गया',
      not_detected: 'नहीं पहचाना गया',
      needs_review: 'समीक्षा आवश्यक',
      needs_verification: 'सत्यापन आवश्यक',
      unavailable: 'अनुपलब्ध',
    },
    nextActions: {
      heading: 'अगले कदम',
      exploreEvidence: 'सहायक साक्ष्य देखें',
      listenCompanion: 'वॉइस कम्पैनियन सुनें',
      evaluateDecision: 'मेरे निर्णय का मूल्यांकन करें',
    },
  },
  emotionalAppeal: {
    workspaceTitle: 'भावनात्मक अपील — UNLOOP',
    heading: 'Emotional Appeal',
    subtitle: 'रुकें। विचार करें। स्पष्टता से निर्णय लें।',
    emptyStateTitle: 'अभी कोई सक्रिय जाँच नहीं है',
    emptyStateDescription:
      'बैकएंड वॉइस कम्पैनियन सुनने और भावनात्मक अपील संकेतों की समीक्षा करने के लिए जाँच शुरू करें।',
    startInvestigationCta: 'जाँच शुरू करें',
    analysisPendingTitle: 'वॉइस कम्पैनियन संदेश अभी उपलब्ध नहीं है',
    analysisPendingDescription:
      'यह जाँच रिकॉर्ड मौजूद है, लेकिन इस सत्र में कोई POST /intelligence/analyze प्रतिक्रिया प्राप्त नहीं हुई है।',
    companionHeading: 'स्थानीय भाषा वॉइस कम्पैनियन',
    audioLanguageLabel: 'बोली जाने वाली ऑडियो भाषा',
    audioLanguageHint: 'यह केवल ऑडियो प्लेबैक नियंत्रित करता है। इंटरफ़ेस भाषा अलग रहती है।',
    audioLoading: 'POST /intelligence/analyze से ऑडियो संदेश लोड हो रहा है…',
    transcriptHeading: 'वॉइस ट्रांसक्रिप्ट (English)',
    nativeTranscriptLabel: 'मूल भाषा ऑडियो संदेश',
    englishTranscriptUnavailable:
      'इस जाँच के लिए कोई कैश किया गया अंग्रेज़ी ट्रांसक्रिप्ट अभी उपलब्ध नहीं है।',
    loadAudioCta: 'ऑडियो संदेश लोड करें',
    triggersHeading: 'भावनात्मक प्रभाव विश्लेषण',
    reflectionHeading: 'विचार प्रश्न',
    reflectionSubtitle:
      'स्वतंत्र निर्णय में सहायता के लिए वैकल्पिक शैक्षिक प्रश्न। ये कोई मनोवैज्ञानिक मूल्यांकन परिणाम नहीं हैं।',
    decisionCentreCta: 'निर्णय केंद्र में अवसर-लागत कैलकुलेटर खोलें',
    openInterventionCta: 'रुकें और विचार करें',
    languageRefreshRequired:
      'इस भाषा के लिए कोई कैश किया गया बैकएंड संदेश नहीं है। POST /intelligence/analyze से भाषा-विशिष्ट संदेश आवश्यक है; दूसरी भाषा के संदेश को इस आवाज़ में नहीं पढ़ा जाएगा।',
    controls: {
      play: 'चलाएँ',
      pause: 'रोकें',
      resume: 'जारी रखें',
      replay: 'फिर से सुनें',
      stop: 'बंद करें',
    },
    availability: {
      available: 'ब्राउज़र आवाज़ उपलब्ध है',
      loading: 'ब्राउज़र आवाज़ें लोड हो रही हैं…',
      unsupported: 'इस ब्राउज़र में स्पीच सिंथेसिस समर्थित नहीं है। नीचे पाठ पढ़ें।',
      missingVoice: 'इस भाषा के लिए कोई इंस्टॉल की गई आवाज़ नहीं मिली। नीचे पाठ पढ़ें।',
    },
    reflectionQuestions: [
      'क्या मुझे वास्तव में इस उत्पाद की आवश्यकता है?',
      'क्या मैंने उपलब्ध साक्ष्यों की समीक्षा की है?',
      'क्या मैं केवल सीमित समय के ऑफर के कारण निर्णय ले रहा/रही हूँ?',
      'क्या विज्ञापन की छूट के बिना भी मैं इस उत्पाद पर विचार करूँगा/करूँगी?',
    ],
    educationalDisclaimer:
      'पहचाने गए विज्ञापन संकेत केवल जानकारी के लिए हैं। UNLOOP आपकी भावनात्मक स्थिति का निदान नहीं करता।',
    pendingBuildVoiceNotice:
      'वर्तमान बैकएंड generate_voice_message का उपयोग करता है; build_voice_response एकीकरण प्रतीक्षारत है।',
  },
  influenceNetwork: {
    workspaceTitle: 'प्रभाव नेटवर्क — UNLOOP',
    heading: 'Influence Network',
    subtitle: 'Discover connections behind repeated advertising claims.',
    scopeLabel: 'दायरा',
    scopeStatement: 'Submitted batch only; no persistent cross-ad tracking.',
    scopeLimitation:
      'हमारा Claim Herd Engine समान सामान्यीकृत दावा हस्ताक्षरों और नियामक कुंजियों को समूहीकृत करता है। यह वर्तमान में अलग-अलग शब्दों वाले दावों की सिमेंटिक क्लस्टरिंग या निरंतर ट्रैकिंग नहीं करता।',
    repeatedClaimsDisclaimer:
      'Repeated claims are not proof of misleading advertising.',
    emptyStateTitle: 'अभी कोई क्लेम हर्ड बैच विश्लेषित नहीं हुआ है',
    emptyStateDescription:
      'POST /intelligence/analyze से प्राप्त दोहराए गए दावा हस्ताक्षरों की जाँच के लिए नई जाँच शुरू करें या नीचे विज्ञापन दावे जोड़ें।',
    startInvestigationCta: 'जाँच शुरू करें',
    analysisPendingTitle: 'क्लेम हर्ड विश्लेषण अभी उपलब्ध नहीं है',
    analysisPendingDescription:
      'यह जाँच रिकॉर्ड मौजूद है, लेकिन इस सत्र में claim_herd_analysis के साथ कोई POST /intelligence/analyze प्रतिक्रिया नहीं मिली है।',
    summary: {
      submitted: 'Submitted records',
      eligible: 'Eligible records',
      excluded: 'Excluded records',
      totalGroups: 'Total claim groups',
      repeatedGroups: 'Repeated claim groups',
      notUniqueNote:
        'जमा किए गए रिकॉर्ड इस बैच में मूल्यांकित दावों की संख्या दर्शाते हैं, न कि विशिष्ट विज्ञापनों की संख्या।',
    },
    radar: {
      heading: 'Claim Herd Radar',
      subtitle:
        'प्रत्येक केंद्रीय नोड बैकएंड द्वारा लौटाए गए समग्र दावा समूह को दर्शाता है। जुड़े हुए बिंदु केवल अनाम घटनाओं का प्रतिनिधित्व करते हैं।',
      aggregateNotice: 'Aggregate representations only',
      zoomIn: 'ज़ूम इन',
      zoomOut: 'ज़ूम आउट',
      resetView: 'व्यू रीसेट करें',
      radarView: 'रडार व्यू',
      listView: 'सुलभ सूची',
      noGroupsTitle: 'कोई दावा समूह नहीं मिला',
      noGroupsDescription:
        'इस बैच के लिए कोई योग्य दावा समूह प्राप्त नहीं हुआ। तुलना करने के लिए अतिरिक्त विज्ञापन रिकॉर्ड जोड़ें।',
    },
    details: {
      heading: 'Claim Group Details',
      emptySelection: 'विवरण देखने के लिए रडार या सूची में किसी दावा समूह का चयन करें।',
      signatureLabel: 'दावा हस्ताक्षर (HMAC-SHA256)',
      occurrenceLabel: 'घटना संख्या',
      statusLabel: 'दोहराव स्थिति',
      repeatedStatus: 'Repeated claim',
      singleStatus: 'Single occurrence',
      regulatoryKeyLabel: 'नियामक कुंजी',
      unmapped: 'Unmapped',
      authorityLabel: 'संबद्ध प्राधिकरण',
      topicLabel: 'संबद्ध विषय',
      unavailable: 'अनुपलब्ध',
      hmacNote:
        'HMAC हस्ताक्षरों को कभी भी मूल दावा पाठ में वापस नहीं बदला जाता।',
      regulatoryDisclaimer:
        'नियामक मैपिंग नियामक अनुपालन या दावे के सत्यापन को स्थापित नहीं करती।',
    },
    batch: {
      heading: 'Add Advertisements',
      subtitle:
        'मौजूदा POST /intelligence/analyze एंडपॉइंट में claim_herd_records के माध्यम से तुलना के लिए अधिकतम 500 विज्ञापन रिकॉर्ड तैयार करें।',
      submitCta: 'बैच की तुलना करें',
      submittingCta: 'बैच भेजा जा रहा है…',
      maxLimitLabel: 'प्रति बैच अधिकतम 500 रिकॉर्ड',
      stableIdNote:
        'प्रत्येक रिकॉर्ड स्थिर विज्ञापन पहचानकर्ता (ad_id) का उपयोग करता है ताकि समान विज्ञापन को दोहराने से गिनती कृत्रिम रूप से न बढ़े।',
    },
    privacy: {
      heading: 'Privacy Protection Panel',
      workflowHeading: 'Claim Herd Engine कार्यप्रवाह',
      categoriesHeading: 'जाँचे गए संवेदनशील पैटर्न',
      excludedHeading: 'बहिष्कृत रिकॉर्ड सारांश',
      patternDisclaimer:
        'गोपनीयता जाँच पैटर्न-आधारित है और पूर्ण गुमनामी की गारंटी नहीं देती।',
      noSecretNote:
        'HMAC-SHA256 हस्ताक्षर केवल बैकएंड पर चलता है। CLAIM_HMAC_SECRET ब्राउज़र में कभी उजागर नहीं होता।',
    },
    tracking: {
      heading: 'Tracking & Referral Connections',
      unavailableTitle: 'Tracking evidence unavailable',
      unavailableDescription:
        'रेफ़रल, UTM अभियान, प्रोमो कोड और गंतव्य URL निष्कर्षण जाँच एडाप्टर से जुड़ने की प्रतीक्षा में है।',
      disclaimer:
        'साझा पहचानकर्ता या प्रोमो कोड स्वतंत्र रूप से प्रायोजन या समन्वय स्थापित नहीं करते।',
    },
  },
  decisionCentre: {
    workspaceTitle: 'निर्णय केंद्र — UNLOOP',
    heading: 'Decision Centre',
    subtitle: 'Pause. Reflect. Make an informed choice.',
    emptyStateTitle: 'अभी कोई सक्रिय जाँच नहीं है',
    emptyStateDescription:
      'उत्पाद विवरण, बैकएंड प्रभाव संकेत और अवसर-लागत की समीक्षा करने तथा अपना अंतिम निर्णय दर्ज करने के लिए जाँच शुरू करें।',
    goToInvestigationCta: 'जाँच पर जाएँ',
    closingMessage: 'We investigate. We inform. You decide.',
  },
  diary: {
    title: 'एक्सपोज़र डायरी',
    exposureTypeRequired: 'एक्सपोज़र प्रकार 1 से 100 अक्षरों के बीच होना चाहिए।',
    invalidSourceUrl: 'स्रोत URL एक मान्य HTTP या HTTPS पता होना चाहिए।',
  },
  decisions: {
    PURCHASED: 'खरीदा गया',
    POSTPONED: 'स्थगित किया गया',
    NOT_PURCHASED: 'नहीं खरीदा गया',
  },
  errors: {
    timeout: 'अनुरोध का समय समाप्त हो गया। अपना कनेक्शन जाँचें और फिर प्रयास करें।',
    aborted: 'अनुरोध रद्द कर दिया गया था।',
    rateLimited: 'बहुत अधिक अनुरोध भेजे गए हैं। कृपया थोड़ी देर प्रतीक्षा करें और फिर प्रयास करें।',
    networkError:
      'UNLOOP बैकएंड सेवा से संपर्क नहीं हो सका। नेटवर्क कनेक्टिविटी और CORS सेटिंग्स जाँचें।',
    serverError: 'UNLOOP बैकएंड में त्रुटि आई है। कृपया बाद में पुनः प्रयास करें।',
    validationError: 'कृपया दर्ज की गई जानकारी की समीक्षा करें और फिर प्रयास करें।',
    unknownError: 'एक अप्रत्याशित त्रुटि हुई। कृपया पुनः प्रयास करें।',
  },
};
