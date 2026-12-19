
from backend.engines.investigation.url_extraction import extract_url_details


def test_extract_domain():
    result = extract_url_details("https://example.com/product")

    assert result["domain"] == "example.com"


def test_extract_path():
    result = extract_url_details("https://example.com/product")

    assert result["path"] == "/product"


def test_extract_query_parameters():
    result = extract_url_details(
        "https://example.com/product?utm_source=instagram"
    )

    assert result["query_parameters"] == {
        "utm_source": ["instagram"]
    }


def test_extract_multiple_parameters():
    result = extract_url_details(
        "https://example.com/product?utm_source=instagram&utm_campaign=summer"
    )

    assert result["query_parameters"]["utm_source"] == ["instagram"]
    assert result["query_parameters"]["utm_campaign"] == ["summer"]


def test_invalid_url():
    result = extract_url_details("hello-world")

    assert result["status"] == "invalid_url"


def test_empty_url():
    result = extract_url_details("")

    assert result["status"] == "invalid_url"
