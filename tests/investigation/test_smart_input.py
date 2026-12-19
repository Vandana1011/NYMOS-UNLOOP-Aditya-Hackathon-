from backend.engines.investigation.smart_input import extract_product_details


def test_extract_product_details():
    text = """
    GlowMax Serum
    Price: Rs. 999
    50% OFF
    Ingredients: Vitamin C, Aloe Vera
    """

    result = extract_product_details(text)

    assert result["status"] == "success"
    assert result["product_name"] == "GlowMax Serum"
    assert result["price"] == "999"
    assert result["discount"] == "50%"
    assert result["ingredients"] == ["Vitamin C", "Aloe Vera"]


def test_empty_text():
    result = extract_product_details("")

    assert result["status"] == "no_text"


def test_missing_price_and_discount():
    result = extract_product_details("GlowMax Serum")

    assert result["price"] is None
    assert result["discount"] is None