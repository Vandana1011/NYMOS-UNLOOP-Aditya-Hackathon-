
import re
import json
import joblib

from pathlib import Path
from copy import deepcopy

model_path = Path(__file__).resolve().parents[2] / "models"

with open(
    model_path / "persuasion_config.json",
    encoding="utf-8"
) as f:
    persuasion_config = json.load(f)

loaded_models = {}

for technique in persuasion_config["trained_techniques"]:
    file = model_path / f"{technique}_model.joblib"

    if file.is_file():
        loaded_models[technique] = joblib.load(file)

def detect_trigger_spans(text):
    results = {}

    for technique, patterns in persuasion_config[
        "trigger_patterns"
    ].items():

        matches = []

        for pattern in patterns:
            for match in re.finditer(
                pattern, text, re.IGNORECASE
            ):
                matches.append({
                    "text": match.group(),
                    "start": match.start(),
                    "end": match.end()
                })

        results[technique] = sorted(
            matches,
            key=lambda item: item["start"]
        )

    return results


def analyse_persuasion(text):
    triggers = detect_trigger_spans(text)
    report = {}

    for technique in persuasion_config["technique_weights"]:

        matches = triggers.get(technique, [])
        prediction = None
        probability = None

        if technique in loaded_models:
            model = loaded_models[technique]

            prediction = int(model.predict([text])[0])
            probability = float(
                model.predict_proba([text])[0][1]
            )

        if technique == "fake_discount":
            status = "needs_verification"
            reason = "Historical price evidence required"

        elif matches:
            status = "detected"
            reason = "Exact persuasion triggers identified"

        elif prediction == 1:
            status = "needs_review"
            reason = "ML prediction without exact trigger"

        else:
            status = "not_detected"
            reason = "No matching signal identified"

        report[technique] = {
            "status": status,
            "reason": reason,
            "trigger_evidence": matches,
            "ml_prediction": prediction,
            "ml_probability": probability
        }

    return report


def calculate_influence_score(report):
    weights = persuasion_config["technique_weights"]
    threshold = persuasion_config["pause_threshold"]

    score = sum(
        weights[technique]
        for technique, result in report.items()
        if result["status"] == "detected"
    )

    if score > threshold:
        level = "High"
    elif score >= 40:
        level = "Moderate"
    else:
        level = "Low"

    return {
        "influence_score": score,
        "influence_level": level,
        "intervention_required": score > threshold,
        "detected_techniques": [
            technique
            for technique, result in report.items()
            if result["status"] == "detected"
        ],
        "pending_verification": [
            technique
            for technique, result in report.items()
            if result["status"] in [
                "needs_verification",
                "needs_review"
            ]
        ],
        "disclaimer": (
            "This score reflects detected marketing "
            "techniques, not product quality, fraud "
            "probability or brand trustworthiness. "
            "The final decision is yours."
        )
    }


def integrate_price_evidence(report, price_evidence=None):
    updated_report = deepcopy(report)

    if not price_evidence:
        return updated_report

    if (
        price_evidence.get("verification_status") == "verified"
        and price_evidence.get("same_product_variant") is True
        and price_evidence.get("history_days", 0) >= 7
        and price_evidence.get("inflated_anchor_confirmed") is True
        and price_evidence.get("evidence_ids")
    ):
        updated_report["fake_discount"].update({
            "status": "detected",
            "reason": "Inflated price anchor identified",
            "price_evidence": price_evidence
        })

    return updated_report


def investigate_persuasion(text, price_evidence=None):
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Advertisement text is required")

    report = analyse_persuasion(text)

    report = integrate_price_evidence(
        report, price_evidence
    )

    return {
        "techniques": report,
        **calculate_influence_score(report),
        "loaded_ml_models": list(loaded_models),
        "evaluation_status": "preliminary"
    }
