
import json
from pathlib import Path


DEFAULT_STORAGE_PATH = (
    Path(__file__).resolve().parents[3]
    / "datasets"
    / "evidence_records.json"
)


def save_evidence_record(record, storage_path=None):
    """Append an evidence record to a local JSON file."""

    if not isinstance(record, dict):
        return {"status": "invalid_record"}

    if not record.get("page_id") or not record.get("observed_at"):
        return {"status": "incomplete_record"}

    path = Path(storage_path) if storage_path else DEFAULT_STORAGE_PATH

    try:
        path.parent.mkdir(parents=True, exist_ok=True)

        if path.exists():
            with path.open("r", encoding="utf-8") as file:
                records = json.load(file)

            if not isinstance(records, list):
                return {"status": "invalid_storage_format"}
        else:
            records = []

        records.append(record)

        with path.open("w", encoding="utf-8") as file:
            json.dump(records, file, indent=4)

        return {
            "status": "saved",
            "records_saved": len(records),
            "storage_path": str(path)
        }

    except (OSError, json.JSONDecodeError):
        return {"status": "storage_error"}


def load_evidence_records(storage_path=None):
    """Load previously saved evidence records."""

    path = Path(storage_path) if storage_path else DEFAULT_STORAGE_PATH

    if not path.exists():
        return {
            "status": "success",
            "records": []
        }

    try:
        with path.open("r", encoding="utf-8") as file:
            records = json.load(file)

        if not isinstance(records, list):
            return {"status": "invalid_storage_format", "records": []}

        return {
            "status": "success",
            "records": records
        }

    except (OSError, json.JSONDecodeError):
        return {
            "status": "storage_error",
            "records": []
        }
