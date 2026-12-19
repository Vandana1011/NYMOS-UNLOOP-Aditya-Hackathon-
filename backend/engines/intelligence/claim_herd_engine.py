import os
import re
import hmac
import hashlib
import unicodedata

privacy_patterns = {'email': '[\\w.+-]+@[\\w.-]+\\.[a-zA-Z]{2,}', 'phone': '(?<!\\d)(?:\\+91[\\s-]?)?[6-9]\\d{9}(?!\\d)', 'aadhaar_like': '(?<!\\d)\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}(?!\\d)', 'url': 'https?://\\S+|www\\.\\S+', 'social_handle': '(?<!\\w)@[\\w.]+'}

regulatory_topics = {'food': {'sugar_free': 'FSSAI', 'low_sugar': 'FSSAI', 'no_added_sugar': 'FSSAI'}, 'cosmetics': {'clinical_claim': 'ASCI', 'ingredient_claim': 'CDSCO', 'performance_claim': 'ASCI'}, 'general': {'discount_claim': 'ASCI', 'promotional_claim': 'ASCI'}}

def normalize_claim(claim):

    if not isinstance(claim, str):
        raise ValueError("Claim must be text")

    claim = unicodedata.normalize("NFKC", claim)
    claim = claim.casefold()

    claim = re.sub(r"[!?à¥¤]+", " ", claim)
    claim = re.sub(r"\s+", " ", claim)

    claim = claim.strip(" .")

    if not claim:
        raise ValueError("Claim cannot be empty")

    return claim


def screen_claim_privacy(claim):

    normalized = normalize_claim(claim)

    detected = [
        name
        for name, pattern in privacy_patterns.items()
        if re.search(pattern, normalized, re.IGNORECASE)
    ]

    return {
        "eligible_for_hashing": not bool(detected),
        "detected_types": detected
    }


def generate_claim_signature(claim):

    normalized = normalize_claim(claim)

    privacy = screen_claim_privacy(normalized)

    if not privacy["eligible_for_hashing"]:
        raise ValueError("Claim contains restricted information")

    secret = os.getenv("CLAIM_HMAC_SECRET")

    if not secret or len(secret) != 64:
        raise RuntimeError("Valid HMAC secret required")

    signature = hmac.new(
        bytes.fromhex(secret),
        ("claim:v1:" + normalized).encode("utf-8"),
        hashlib.sha256
    ).hexdigest()

    return signature


def generate_regulatory_key(category, topic):

    category = normalize_claim(category)
    topic = normalize_claim(topic)

    authority = regulatory_topics.get(
        category, {}
    ).get(topic)

    if authority is None:
        return {
            "regulatory_key": None,
            "authority": None,
            "status": "unmapped"
        }

    key = f"reg:v1:{authority.lower()}:{category}:{topic}"

    return {
        "regulatory_key": key,
        "authority": authority,
        "status": "mapped"
    }


def detect_repeated_claims(records):

    claim_groups = {}

    for record in records:

        signature = generate_claim_signature(
            record["claim"]
        )

        regulatory = generate_regulatory_key(
            record["category"],
            record["topic"]
        )

        group_key = (
            signature,
            regulatory["regulatory_key"]
        )

        if group_key not in claim_groups:
            claim_groups[group_key] = set()

        claim_groups[group_key].add(record["ad_id"])

    results = []

    for (signature, regulatory_key), ad_ids in claim_groups.items():

        count = len(ad_ids)

        results.append({
            "claim_signature": signature,
            "regulatory_key": regulatory_key,
            "occurrence_count": count,
            "repeated_claim": count > 1
        })

    return sorted(
        results,
        key=lambda item: item["occurrence_count"],
        reverse=True
    )
