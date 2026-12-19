import csv
from pathlib import Path

def check_discount(original_price, offer_price, advertised_discount):
    if original_price <= 0:
        return {"status": "invalid_original_price"}

    if offer_price < 0 or offer_price > original_price:
        return {"status": "invalid_offer_price"}

    if not 0 <= advertised_discount <= 100:
        return {"status": "invalid_advertised_discount"}

    calculated = (
        (original_price - offer_price) / original_price
    ) * 100

    difference = abs(calculated - advertised_discount)

    return {
        "advertised_discount": advertised_discount,
        "calculated_discount": round(calculated, 2),
        "difference": round(difference, 2),
        "status": (
            "arithmetically_consistent"
            if difference < 0.01
            else "discount_claim_mismatch"
        )
    }

import csv
from pathlib import Path



def analyze_price_history(csv_path, product_id, current_price):
    if current_price <= 0:
        return {"status": "invalid_current_price"}

    path = Path(csv_path)

    if not path.exists():
        return {"status": "file_not_found"}

    prices = []

    with path.open("r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)

        for row in reader:
            if row["product_id"] == product_id:
                prices.append(float(row["price"]))

    if not prices:
        return {"status": "no_history_found"}

    if any(price <= 0 for price in prices):
        return {"status": "invalid_historical_price"}

    average_price = sum(prices) / len(prices)
    difference = current_price - average_price
    difference_percent = (difference / average_price) * 100

    return {
        "status": "history_analyzed",
        "product_id": product_id,
        "current_price": current_price,
        "historical_low": min(prices),
        "historical_high": max(prices),
        "historical_average": round(average_price, 2),
        "difference_from_average_percent": round(difference_percent, 2),
        "records_analyzed": len(prices),
        "synthetic_data": True
    }

