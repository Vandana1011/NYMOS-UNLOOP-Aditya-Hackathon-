import type {EmotionalAppealViewModel} from '@/src/types/voice';

/**
 * STRICTLY ISOLATED FICTIONAL SAMPLE DATA FOR DEV-ONLY PREVIEW INSPECTION.
 *
 * - Lazy-imported only inside `import.meta.env.DEV`.
 * - Never stored in InvestigationContext or sent to any backend API.
 * - Clearly labelled fictional so reviewers can test English/Telugu/Hindi
 *   switching, waveform animations, and Pause & Reflect modal flows safely.
 */
export const FICTIONAL_PREVIEW_VOICE: EmotionalAppealViewModel = {
  hasActiveInvestigation: true,
  hasAnalysisResult: true,
  isSample: true,
  meta: {
    investigationId: null,
    productName: 'Sample Calm Ritual Tea (Fictional)',
    sourceUrl: null,
    advertisementText:
      'Reclaim your peace today — hurry, only 2 boxes left before midnight! Don’t miss out.',
  },
  influenceScore: 76,
  interventionRequired: true,
  voiceResponse: {
    language: 'en',
    locale: 'en-IN',
    influence_score: 76,
    intervention_required: true,
    voice_message:
      'Fictional preview message: This promotion combines urgency and emotional phrasing. Take a moment to pause, check the available evidence, and decide whether you genuinely need this product.',
    source: 'generate_voice_message (Fictional Preview)',
    detected_techniques: ['Emotional Appeal', 'Urgency', 'Scarcity'],
    validation_status: 'Sample preview',
    validation_reason: 'Placeholder message used only for UI inspection.',
  },
  cachedMessagesByLanguage: {
    en: {
      language: 'en',
      locale: 'en-IN',
      influence_score: 76,
      intervention_required: true,
      voice_message:
        'Fictional preview message: This promotion combines urgency and emotional phrasing. Take a moment to pause, check the available evidence, and decide whether you genuinely need this product.',
      source: 'generate_voice_message (Fictional Preview)',
      detected_techniques: ['Emotional Appeal', 'Urgency', 'Scarcity'],
      validation_status: 'Sample preview',
      validation_reason: 'Placeholder message used only for UI inspection.',
    },
    te: {
      language: 'te',
      locale: 'te-IN',
      influence_score: 76,
      intervention_required: true,
      voice_message:
        'కల్పిత ప్రివ్యూ సందేశం: ఈ ప్రకటన అత్యవసర మరియు భావోద్వేగ పదాలను ఉపయోగిస్తోంది. కొనే ముందు కాసేపు ఆగి, అందుబాటులో ఉన్న ఆధారాలను పరిశీలించండి.',
      source: 'generate_voice_message (Fictional Preview)',
      detected_techniques: ['Emotional Appeal', 'Urgency', 'Scarcity'],
      validation_status: 'Sample preview',
      validation_reason: 'UI తనిఖీ కోసం మాత్రమే చూపించిన ఉదాహరణ సందేశం.',
    },
    hi: {
      language: 'hi',
      locale: 'hi-IN',
      influence_score: 76,
      intervention_required: true,
      voice_message:
        'काल्पनिक पूर्वावलोकन संदेश: यह विज्ञापन तात्कालिकता और भावनात्मक भाषा का उपयोग करता है। खरीदने से पहले थोड़ा रुकें और उपलब्ध साक्ष्यों की जाँच करें।',
      source: 'generate_voice_message (Fictional Preview)',
      detected_techniques: ['Emotional Appeal', 'Urgency', 'Scarcity'],
      validation_status: 'Sample preview',
      validation_reason: 'केवल UI निरीक्षण के लिए उदाहरण संदेश।',
    },
  },
  emotionalAppealStatus: 'detected',
  emotionalTriggers: ['Reclaim your peace today'],
  emotionalExplanation:
    'Sample finding illustrating aspirational phrasing connecting a beverage to emotional calm.',
  relevantTechniques: [
    {
      key: 'emotional_appeal',
      label: 'Emotional Appeal',
      status: 'detected',
      explanation:
        'Frames the product around restoring peace rather than verifiable product attributes.',
      triggers: ['Reclaim your peace today'],
      educationalNote:
        'Emotional and aspirational framing links a product to feelings or identity rather than measurable specifications.',
    },
    {
      key: 'urgency',
      label: 'Urgency',
      status: 'detected',
      explanation: 'Time-limited wording prompts an immediate choice.',
      triggers: ['hurry', 'before midnight'],
      educationalNote:
        'Time-pressure phrasing can encourage faster choices before checking alternatives or product evidence.',
    },
    {
      key: 'scarcity',
      label: 'Scarcity',
      status: 'detected',
      explanation: 'Signals low remaining inventory.',
      triggers: ['only 2 boxes left'],
      educationalNote:
        'Limited-availability wording can heighten perceived desirability when postponement feels risky.',
    },
  ],
};
