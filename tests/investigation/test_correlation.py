from backend.engines.investigation.correlation import (
    extract_campaign_identifiers,
    correlate_campaign_urls
)


def test_extract_campaign_identifiers():
    url = "https://example.com/product?utm_source=instagram&utm_campaign=summer2026&ref=ABC123"

    result = extract_campaign_identifiers(url)

    assert result == {
        "utm_source": "instagram",
        "utm_campaign": "summer2026",
        "ref": "ABC123"
    }


def test_ignore_unrelated_parameters():
    url = "https://example.com/product?color=blue&size=large"

    result = extract_campaign_identifiers(url)

    assert result == {}


def test_no_query_parameters():
    url = "https://example.com/product"

    result = extract_campaign_identifiers(url)

    assert result == {}


def test_case_insensitive_tracking_key():
    url = "https://example.com/product?UTM_SOURCE=instagram"

    result = extract_campaign_identifiers(url)

    assert result == {"utm_source": "instagram"}

def test_correlate_shared_campaign():
    urls = [
        "https://shop-a.com/product?utm_campaign=summer2026",
        "https://shop-b.com/offer?utm_campaign=summer2026"
    ]

    result = correlate_campaign_urls(urls)

    assert len(result) == 1
    assert result[0]["identifier_type"] == "utm_campaign"
    assert result[0]["identifier_value"] == "summer2026"
    assert result[0]["match_count"] == 2


def test_no_shared_campaign():
    urls = [
        "https://shop-a.com/product?utm_campaign=summer2026",
        "https://shop-b.com/offer?utm_campaign=winter2026"
    ]

    result = correlate_campaign_urls(urls)

    assert result == []


def test_correlate_shared_referral():
    urls = [
        "https://shop-a.com/product?ref=ABC123",
        "https://shop-b.com/offer?ref=ABC123"
    ]

    result = correlate_campaign_urls(urls)

    assert len(result) == 1
    assert result[0]["identifier_type"] == "ref"
    assert result[0]["match_count"] == 2

def test_correlate_shared_campaign():
    urls = [
        "https://shop-a.com/?utm_campaign=summer_sale",
        "https://shop-b.com/?utm_campaign=summer_sale"
    ]

    result = correlate_campaign_urls(urls)

    assert len(result) == 1
    assert result[0]["identifier_type"] == "utm_campaign"
    assert result[0]["identifier_value"] == "summer_sale"
    assert result[0]["match_count"] == 2


def test_no_shared_campaign():
    urls = [
        "https://shop-a.com/?utm_campaign=summer_sale",
        "https://shop-b.com/?utm_campaign=winter_sale"
    ]

    result = correlate_campaign_urls(urls)

    assert result == []


def test_correlate_shared_referral():
    urls = [
        "https://shop-a.com/?ref=partner123",
        "https://shop-b.com/?ref=partner123"
    ]

    result = correlate_campaign_urls(urls)

    assert len(result) == 1
    assert result[0]["identifier_type"] == "ref"
    assert result[0]["match_count"] == 2

def test_duplicate_urls_are_not_counted_twice():
    urls = [
        "https://shop-a.com/?utm_campaign=summer_sale",
        "https://shop-a.com/?utm_campaign=summer_sale",
        "https://shop-b.com/?utm_campaign=summer_sale"
    ]

    result = correlate_campaign_urls(urls)

    assert len(result) == 1
    assert result[0]["match_count"] == 2
    assert len(result[0]["matched_urls"]) == 2