def analyze_behaviour(before, after):
    """
    Compare two observations of a promotional page.

    The observations should contain:
    - price
    - countdown
    - page_text
    """

    if not isinstance(before, dict) or not isinstance(after, dict):
        return {
            "status": "invalid_observations",
            "findings": []
        }

    findings = []

    # Check price changes
    if before.get("price") != after.get("price"):
        findings.append({
            "type": "price_change",
            "before": before.get("price"),
            "after": after.get("price")
        })

    # Check countdown changes
    if before.get("countdown") != after.get("countdown"):
        findings.append({
            "type": "countdown_change",
            "before": before.get("countdown"),
            "after": after.get("countdown")
        })

    # Check promotional text changes
    if before.get("page_text") != after.get("page_text"):
        findings.append({
            "type": "page_text_change"
        })

    return {
        "status": "analysis_complete",
        "findings": findings
    }

def analyze_countdown(initial_countdown, previous_countdown, current_countdown):
    """
    Compare countdown observations and identify possible resets.

    Expected format: MM:SS or HH:MM:SS
    """

    def to_seconds(value):
        if not isinstance(value, str):
            return None

        try:
            parts = [int(part) for part in value.split(":")]

            if len(parts) not in (2, 3) or any(part < 0 for part in parts):
                return None

            if len(parts) == 2:
                minutes, seconds = parts
                if seconds >= 60:
                    return None
                return minutes * 60 + seconds

            hours, minutes, seconds = parts

            if minutes >= 60 or seconds >= 60:
                return None

            return hours * 3600 + minutes * 60 + seconds

        except ValueError:
            return None

    initial = to_seconds(initial_countdown)
    previous = to_seconds(previous_countdown)
    current = to_seconds(current_countdown)

    if initial is None or previous is None or current is None:
        return {
            "status": "invalid_countdown",
            "finding": None
        }

    if current >= initial and previous < initial:
        finding = "possible_countdown_reset"
    elif current > previous:
        finding = "countdown_increased"
    elif current < previous:
        finding = "countdown_decreased"
    else:
        finding = "countdown_unchanged"

    return {
        "status": "analysis_complete",
        "finding": finding,
        "initial_seconds": initial,
        "previous_seconds": previous,
        "current_seconds": current
    }


def analyze_countdown_timing(
    previous_countdown,
    current_countdown,
    elapsed_seconds
):
    """
    Compare countdown movement against elapsed real time.

    elapsed_seconds must be the measured time between observations.
    """

    previous = analyze_countdown(
        previous_countdown,
        previous_countdown,
        previous_countdown
    )

    current = analyze_countdown(
        current_countdown,
        current_countdown,
        current_countdown
    )

    if previous["status"] != "analysis_complete":
        return {
            "status": "invalid_observations",
            "finding": None
        }

    if current["status"] != "analysis_complete":
        return {
            "status": "invalid_observations",
            "finding": None
        }

    if (
        isinstance(elapsed_seconds, bool)
        or not isinstance(elapsed_seconds, (int, float))
        or elapsed_seconds < 0
    ):
        return {
            "status": "invalid_elapsed_time",
            "finding": None
        }

    previous_seconds = previous["initial_seconds"]
    current_seconds = current["initial_seconds"]

    actual_decrease = previous_seconds - current_seconds

    # Allow a one-second tolerance for timer display rounding.
    expected_decrease = elapsed_seconds

    if actual_decrease < -1:
        finding = "countdown_increased"
    elif abs(actual_decrease - expected_decrease) <= 1:
        finding = "countdown_decreased_normally"
    elif actual_decrease > expected_decrease + 1:
        finding = "countdown_decreased_faster_than_elapsed_time"
    else:
        finding = "countdown_decreased_slower_than_elapsed_time"

    return {
        "status": "analysis_complete",
        "finding": finding,
        "previous_seconds": previous_seconds,
        "current_seconds": current_seconds,
        "elapsed_seconds": elapsed_seconds,
        "actual_decrease": actual_decrease
    }


from datetime import datetime, timezone


def create_evidence_record(
    page_id,
    observed_price,
    observed_countdown,
    evidence_source,
    synthetic_data=False
):
    """
    Create a timestamped record of an investigation observation.
    """

    if not isinstance(page_id, str) or not page_id.strip():
        return {"status": "invalid_page_id"}

    if not isinstance(evidence_source, str) or not evidence_source.strip():
        return {"status": "invalid_evidence_source"}

    if (
        observed_price is not None
        and (
            isinstance(observed_price, bool)
            or not isinstance(observed_price, (int, float))
            or observed_price <= 0
        )
    ):
        return {"status": "invalid_observed_price"}

    if not isinstance(synthetic_data, bool):
        return {"status": "invalid_synthetic_flag"}

   
    return {
        "status": "success",
        "page_id": page_id.strip(),
        "observed_at": datetime.now(timezone.utc).isoformat(),
        "observed_price": observed_price,
        "observed_countdown": observed_countdown,
        "evidence_source": evidence_source.strip(),
        "synthetic_data": synthetic_data
    }



def create_and_save_evidence_record(
    page_id,
    observed_price,
    observed_countdown,
    evidence_source,
    synthetic_data=False,
    storage_path=None
):
    """Create an evidence record and save it to local JSON storage."""

    from backend.engines.investigation.evidence_storage import (
        save_evidence_record
    )

    record = create_evidence_record(
        page_id=page_id,
        observed_price=observed_price,
        observed_countdown=observed_countdown,
        evidence_source=evidence_source,
        synthetic_data=synthetic_data
    )

    if record["status"] != "success":
        return record

    save_result = save_evidence_record(record, storage_path)

    return {
        "status": save_result["status"],
        "record": record,
        "storage": save_result
    }
