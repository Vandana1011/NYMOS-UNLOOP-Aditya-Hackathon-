
from urllib.parse import urlsplit, parse_qs


def extract_url_details(url):
    if not isinstance(url, str) or not url.strip():
        return {"status": "invalid_url"}

    try:
        parsed = urlsplit(url.strip())

        if parsed.scheme.lower() not in ("http", "https"):
            return {"status": "invalid_url"}

        if not parsed.hostname:
            return {"status": "invalid_url"}

        return {
            "domain": parsed.hostname.lower(),
            "path": parsed.path,
            "query_parameters": parse_qs(
                parsed.query,
                keep_blank_values=True
            )
        }

    except ValueError:
        return {"status": "invalid_url"}
