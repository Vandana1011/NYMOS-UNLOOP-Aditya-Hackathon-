import re


def extract_product_details(text):
    """
    Extract basic product information from OCR text.
    """

    if not isinstance(text, str) or not text.strip():
        return {
            "status": "no_text",
            "product_name": None,
            "price": None,
            "discount": None,
            "ingredients": []
        }

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    price_match = re.search(
        r"(?:₹|Rs\.?|INR)\s*([0-9,]+(?:\.[0-9]{1,2})?)",
        text,
        re.IGNORECASE
    )

    discount_match = re.search(
        r"(\d{1,2})\s*%\s*(?:OFF|DISCOUNT)",
        text,
        re.IGNORECASE
    )

    ingredients_match = re.search(
        r"ingredients?\s*[:\-]\s*(.+)",
        text,
        re.IGNORECASE
    )

    return {
        "status": "success",
        "product_name": lines[0] if lines else None,
        "price": price_match.group(1) if price_match else None,
        "discount": (
            discount_match.group(1) + "%"
            if discount_match else None
        ),
        "ingredients": (
            [
                item.strip()
                for item in ingredients_match.group(1).split(",")
                if item.strip()
            ]
            if ingredients_match else []
        )
    }