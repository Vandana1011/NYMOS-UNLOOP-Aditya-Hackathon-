
import csv

from backend.engines.investigation.price_history import analyze_price_history


def create_test_csv(tmp_path, records):
    csv_path = tmp_path / "test_prices.csv"

    with csv_path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(
            file,
            fieldnames=["product_id", "price"]
        )
        writer.writeheader()
        writer.writerows(records)

    return csv_path


def test_valid_price_history(tmp_path):
    csv_path = create_test_csv(tmp_path, [
        {"product_id": "GM001", "price": 2000},
        {"product_id": "GM001", "price": 1500},
        {"product_id": "GM001", "price": 1000}
    ])

    result = analyze_price_history(csv_path, "GM001", 1000)

    assert result["status"] == "history_analyzed"
    assert result["historical_low"] == 1000
    assert result["historical_high"] == 2000
    assert result["historical_average"] == 1500
    assert result["records_analyzed"] == 3


def test_product_not_found(tmp_path):
    csv_path = create_test_csv(tmp_path, [
        {"product_id": "GM001", "price": 2000}
    ])

    result = analyze_price_history(csv_path, "NB001", 2000)

    assert result["status"] == "no_history_found"


def test_invalid_current_price(tmp_path):
    csv_path = create_test_csv(tmp_path, [
        {"product_id": "GM001", "price": 2000}
    ])

    result = analyze_price_history(csv_path, "GM001", 0)

    assert result["status"] == "invalid_current_price"


def test_missing_csv_file(tmp_path):
    csv_path = tmp_path / "missing.csv"

    result = analyze_price_history(csv_path, "GM001", 1000)

    assert result["status"] == "file_not_found"


def test_invalid_historical_price(tmp_path):
    csv_path = create_test_csv(tmp_path, [
        {"product_id": "GM001", "price": 2000},
        {"product_id": "GM001", "price": 0}
    ])

    result = analyze_price_history(csv_path, "GM001", 1000)

    assert result["status"] == "invalid_historical_price"
