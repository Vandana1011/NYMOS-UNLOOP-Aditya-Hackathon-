import re
import unicodedata

voice_templates = {'en': {'locale': 'en-IN', 'intro': "Let's understand this offer together.", 'pause': 'Take a moment to review the offer before deciding.', 'uncertainty': 'Some claims still need verification.', 'closing': 'The final decision is yours.'}, 'te': {'locale': 'te-IN', 'intro': 'ఈ ఆఫర్ గురించి కలిసి తెలుసుకుందాం.', 'pause': 'నిర్ణయం తీసుకునే ముందు ఈ ఆఫర్\u200cను ఒకసారి పరిశీలించండి.', 'uncertainty': 'కొన్ని ప్రకటనలలోని వాదనలను ఇంకా ధృవీకరించాల్సి ఉంది.', 'closing': 'తుది నిర్ణయం మీదే.'}, 'hi': {'locale': 'hi-IN', 'intro': 'आइए इस ऑफर को मिलकर समझते हैं।', 'pause': 'निर्णय लेने से पहले इस ऑफर की समीक्षा करें।', 'uncertainty': 'कुछ दावों की अभी पुष्टि बाकी है।', 'closing': 'अंतिम निर्णय आपका है।'}}

technique_explanations = {'urgency': {'en': 'Time-limited offers may create pressure to decide quickly.', 'te': 'పరిమిత సమయం ఉన్న ఆఫర్లు త్వరగా నిర్ణయం తీసుకోవాలనే ఒత్తిడిని కలిగించవచ్చు.', 'hi': 'सीमित समय वाले ऑफर जल्दी निर्णय लेने का दबाव बना सकते हैं।'}, 'scarcity': {'en': 'Limited stock messages may create a sense of urgency.', 'te': 'తక్కువ స్టాక్ ఉందనే సందేశాలు తొందరపడే భావనను కలిగించవచ్చు.', 'hi': 'सीमित स्टॉक के संदेश जल्दबाजी की भावना पैदा कर सकते हैं।'}, 'fomo': {'en': 'You may feel that you are missing an opportunity.', 'te': 'ఒక అవకాశాన్ని కోల్పోతున్నామనే భావన కలగవచ్చు.', 'hi': 'आपको अवसर छूट जाने का एहसास हो सकता है।'}, 'social_proof': {'en': 'Popularity does not necessarily establish product quality.', 'te': 'ప్రజాదరణ మాత్రమే ఉత్పత్తి నాణ్యతకు నిర్ధారణ కాదు.', 'hi': 'लोकप्रियता अपने आप में उत्पाद की गुणवत्ता का प्रमाण नहीं है।'}, 'emotional_appeal': {'en': 'Emotional messages may influence purchasing decisions.', 'te': 'భావోద్వేగ సందేశాలు కొనుగోలు నిర్ణయాలను ప్రభావితం చేయవచ్చు.', 'hi': 'भावनात्मक संदेश खरीदारी के निर्णयों को प्रभावित कर सकते हैं।'}, 'fake_discount': {'en': 'The verified price comparison indicates an inflated reference price.', 'te': 'ధృవీకరించిన ధరల పోలికలో సూచించిన అసలు ధర ఎక్కువగా ఉన్నట్లు తేలింది.', 'hi': 'सत्यापित मूल्य तुलना बढ़ाकर दिखाई गई संदर्भ कीमत का संकेत देती है।'}}

def generate_voice_message(
    influence_score,
    language="en",
    pending_verification=False
):
    if language not in voice_templates:
        raise ValueError("Unsupported language")

    if not 0 <= influence_score <= 100:
        raise ValueError("Score must be between 0 and 100")

    template = voice_templates[language]
    intervention_required = influence_score > 70

    messages = [template["intro"]]

    if intervention_required:
        messages.append(template["pause"])

    if pending_verification:
        messages.append(template["uncertainty"])

    messages.append(template["closing"])

    return {
        "language": language,
        "locale": template["locale"],
        "influence_score": influence_score,
        "intervention_required": intervention_required,
        "voice_message": " ".join(messages),
        "source": "template"
    }


def explain_techniques(detected_techniques, language="en"):
    if language not in voice_templates:
        raise ValueError("Unsupported language")

    return [
        technique_explanations[technique][language]
        for technique in dict.fromkeys(detected_techniques)
        if technique in technique_explanations
    ]


def build_voice_response(report, language="en"):

    score = report["influence_score"]
    detected = report["detected_techniques"]
    pending = report["pending_verification"]

    response = generate_voice_message(
        influence_score=score,
        language=language,
        pending_verification=bool(pending)
    )

    template = voice_templates[language]

    messages = [template["intro"]]

    if response["intervention_required"]:
        messages.append(template["pause"])

    messages.extend(
        explain_techniques(detected, language)
    )

    if pending:
        messages.append(template["uncertainty"])

    messages.append(template["closing"])

    response["voice_message"] = " ".join(messages)
    response["detected_techniques"] = detected

    return response


def normalize_voice_text(text):
    text = unicodedata.normalize("NFC", text)
    return re.sub(r"\s+", " ", text).strip()


def validate_ai_voice(response):

    approved = response["voice_message"]
    candidate = response.get("ai_candidate")

    output = {
        **response,
        "source": "template",
        "validation_status": "fallback_used"
    }

    if not isinstance(candidate, str) or not candidate.strip():
        output["validation_reason"] = "missing_candidate"
        return output

    if len(candidate.split()) > 70:
        output["validation_reason"] = "word_limit_exceeded"
        return output

    if normalize_voice_text(candidate) != normalize_voice_text(approved):
        output["validation_reason"] = "unverified_rewrite"
        return output

    output["voice_message"] = candidate
    output["source"] = "gemini"
    output["validation_status"] = "approved"
    output["validation_reason"] = "matches_approved_message"

    return output


