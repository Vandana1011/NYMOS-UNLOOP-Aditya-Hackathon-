from urllib.parse import urlparse, parse_qs
from collections import defaultdict

def extract_campaign_identifiers(url):
    parsed_url = urlparse(url)
    parameters = parse_qs(parsed_url.query)

    tracking_keys = {
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_id",
        "utm_content",
        "gclid",
        "fbclid",
        "ref",
        "referral",
        "affiliate_id",
        "campaign_id"
    }

    identifiers = {}

    for key, values in parameters.items():
        normalized_key = key.lower()

        if normalized_key in tracking_keys and values:
            identifiers[normalized_key] = values[0]

    return identifiers

def correlate_campaign_urls(urls):
    campaign_groups = defaultdict(list)

    strong_identifiers = {
        "utm_campaign",
        "utm_id",
        "campaign_id",
        "ref",
        "referral",
        "affiliate_id",
        "gclid",
        "fbclid"
    }

    for url in dict.fromkeys(urls):
        identifiers = extract_campaign_identifiers(url)

        for key, value in identifiers.items():
            if key in strong_identifiers:
                campaign_groups[(key, value)].append(url)

    correlations = []

    for (key, value), matched_urls in campaign_groups.items():
        if len(matched_urls) >= 2:
            correlations.append({
                "identifier_type": key,
                "identifier_value": value,
                "matched_urls": matched_urls,
                "match_count": len(matched_urls)
            })

    return correlations