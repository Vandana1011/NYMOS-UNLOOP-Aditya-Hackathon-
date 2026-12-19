
from backend.engines.investigation.behaviour import analyze_behaviour


def test_detect_price_change():
    before = {"price": 1000, "countdown": "10:00", "page_text": "Offer"}
    after = {"price": 800, "countdown": "09:00", "page_text": "Offer"}

    result = analyze_behaviour(before, after)

    assert result["status"] == "analysis_complete"
    assert any(
        finding["type"] == "price_change"
        for finding in result["findings"]
    )


def test_detect_countdown_change():
    before = {"price": 1000, "countdown": "10:00", "page_text": "Offer"}
    after = {"price": 1000, "countdown": "09:00", "page_text": "Offer"}

    result = analyze_behaviour(before, after)

    assert any(
        finding["type"] == "countdown_change"
        for finding in result["findings"]
    )


def test_detect_page_text_change():
    before = {"price": 1000, "countdown": "10:00", "page_text": "Offer"}
    after = {"price": 1000, "countdown": "10:00", "page_text": "Sale"}

    result = analyze_behaviour(before, after)

    assert any(
        finding["type"] == "page_text_change"
        for finding in result["findings"]
    )


def test_no_changes_detected():
    observation = {
        "price": 1000,
        "countdown": "10:00",
        "page_text": "Offer"
    }

    result = analyze_behaviour(observation, observation)

    assert result["status"] == "analysis_complete"
    assert result["findings"] == []


def test_invalid_observations():
    result = analyze_behaviour(None, {})

    assert result["status"] == "invalid_observations"
    assert result["findings"] == []

from backend.engines.investigation.behaviour import analyze_countdown


def test_countdown_decreased():
    result = analyze_countdown("10:00", "09:00", "08:00")

    assert result["status"] == "analysis_complete"
    assert result["finding"] == "countdown_decreased"


def test_countdown_increased():
    result = analyze_countdown("10:00", "09:00", "09:30")

    assert result["status"] == "analysis_complete"
    assert result["finding"] == "countdown_increased"


def test_possible_countdown_reset():
    result = analyze_countdown("10:00", "09:00", "10:00")

    assert result["status"] == "analysis_complete"
    assert result["finding"] == "possible_countdown_reset"


def test_invalid_countdown():
    result = analyze_countdown("invalid", "09:00", "08:00")

    assert result["status"] == "invalid_countdown"
    assert result["finding"] is None


from backend.engines.investigation.behaviour import analyze_countdown_timing


def test_countdown_decreased_normally():
    result = analyze_countdown_timing("10:00", "09:50", 10)

    assert result["status"] == "analysis_complete"
    assert result["finding"] == "countdown_decreased_normally"


def test_countdown_increased_during_elapsed_time():
    result = analyze_countdown_timing("09:50", "10:00", 10)

    assert result["status"] == "analysis_complete"
    assert result["finding"] == "countdown_increased"


def test_countdown_decreased_faster_than_elapsed_time():
    result = analyze_countdown_timing("10:00", "09:40", 10)

    assert result["status"] == "analysis_complete"
    assert result["finding"] == "countdown_decreased_faster_than_elapsed_time"


def test_invalid_elapsed_time():
    result = analyze_countdown_timing("10:00", "09:50", -5)

    assert result["status"] == "invalid_elapsed_time"
    assert result["finding"] is None


from backend.engines.investigation.behaviour import create_evidence_record


def test_create_valid_evidence_record():
    result = create_evidence_record(
        page_id="glowmax-test",
        observed_price=999,
        observed_countdown="10:00",
        evidence_source="influence_lab",
        synthetic_data=True
    )

    assert result["status"] == "success"
    assert result["page_id"] == "glowmax-test"
    assert result["observed_price"] == 999
    assert result["synthetic_data"] is True
    assert "observed_at" in result


def test_missing_page_id():
    result = create_evidence_record(
        page_id="",
        observed_price=999,
        observed_countdown="10:00",
        evidence_source="influence_lab"
    )

    assert result["status"] == "invalid_page_id"


def test_missing_evidence_source():
    result = create_evidence_record(
        page_id="glowmax-test",
        observed_price=999,
        observed_countdown="10:00",
        evidence_source=""
    )

    assert result["status"] == "invalid_evidence_source"


def test_invalid_synthetic_flag():
    result = create_evidence_record(
        page_id="glowmax-test",
        observed_price=999,
        observed_countdown="10:00",
        evidence_source="influence_lab",
        synthetic_data="yes"
    )

    assert result["status"] == "invalid_synthetic_flag"

def test_create_and_save_evidence_record(tmp_path):
    from backend.engines.investigation.behaviour import (
        create_and_save_evidence_record
    )
    from backend.engines.investigation.evidence_storage import (
        load_evidence_records
    )

    storage_file = tmp_path / "evidence.json"

    result = create_and_save_evidence_record(
        page_id="test-page-01",
        observed_price=999,
        observed_countdown="05:00",
        evidence_source="automated_test",
        synthetic_data=True,
        storage_path=storage_file
    )

    assert result["status"] == "saved"

    loaded = load_evidence_records(storage_file)

    assert loaded["status"] == "success"
    assert len(loaded["records"]) == 1
    assert loaded["records"][0]["page_id"] == "test-page-01"


def test_invalid_evidence_record_is_not_saved(tmp_path):
    from backend.engines.investigation.behaviour import (
        create_and_save_evidence_record
    )
    from backend.engines.investigation.evidence_storage import (
        load_evidence_records
    )

    storage_file = tmp_path / "evidence.json"

    result = create_and_save_evidence_record(
        page_id="",
        observed_price=999,
        observed_countdown="05:00",
        evidence_source="automated_test",
        synthetic_data=True,
        storage_path=storage_file
    )

    assert result["status"] == "invalid_page_id"
    assert not storage_file.exists()