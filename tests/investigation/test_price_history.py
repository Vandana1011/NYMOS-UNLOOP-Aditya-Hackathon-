from backend.engines.investigation.price_history import check_discount


def test_valid_discount():
    result = check_discount(2000, 1000, 50)
    assert result["status"] == "arithmetically_consistent"


def test_discount_mismatch():
    result = check_discount(2000, 1000, 70)
    assert result["status"] == "discount_claim_mismatch"


def test_zero_original_price():
    result = check_discount(0, 0, 50)
    assert result["status"] == "invalid_original_price"


def test_offer_exceeds_original():
    result = check_discount(2000, 2500, 50)
    assert result["status"] == "invalid_offer_price"


def test_invalid_discount():
    result = check_discount(2000, 1000, 101)
    assert result["status"] == "invalid_advertised_discount"