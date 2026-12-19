
from backend.engines.investigation.evidence_storage import (
    save_evidence_record,
    load_evidence_records
)


def test_save_and_load_evidence_record(tmp_path):
    storage_file = tmp_path / "evidence.json"

    record = {
        "page_id": "glowmax-test",
        "observed_at": "2026-12-19T10:00:00+00:00",
        "observed_price": 999,
        "synthetic_data": True
    }

    save_result = save_evidence_record(record, storage_file)

    assert save_result["status"] == "saved"

    load_result = load_evidence_records(storage_file)

    assert load_result["status"] == "success"
    assert len(load_result["records"]) == 1
    assert load_result["records"][0]["page_id"] == "glowmax-test"


def test_save_multiple_records(tmp_path):
    storage_file = tmp_path / "evidence.json"

    record_one = {
        "page_id": "product-one",
        "observed_at": "2026-12-19T10:00:00+00:00"
    }

    record_two = {
        "page_id": "product-two",
        "observed_at": "2026-12-19T10:01:00+00:00"
    }

    save_evidence_record(record_one, storage_file)
    result = save_evidence_record(record_two, storage_file)

    assert result["status"] == "saved"
    assert result["records_saved"] == 2


def test_invalid_record():
    result = save_evidence_record("not a record")

    assert result["status"] == "invalid_record"


def test_incomplete_record():
    result = save_evidence_record({"page_id": "glowmax-test"})

    assert result["status"] == "incomplete_record"


def test_load_missing_file(tmp_path):
    storage_file = tmp_path / "missing.json"

    result = load_evidence_records(storage_file)

    assert result["status"] == "success"
    assert result["records"] == []
