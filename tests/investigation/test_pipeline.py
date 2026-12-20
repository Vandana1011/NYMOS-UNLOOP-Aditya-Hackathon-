import pytest

from backend.engines.investigation import pipeline


@pytest.fixture
def mocked_pipeline(monkeypatch):
    registered = []
    saved = []

    def fake_build_evidence(**kwargs):
        evidence_id = f"ev_test_{len(registered) + 1}"
        return {
            **kwargs,
            "evidence_id": evidence_id,
            "evidence_origin": "extraction",
        }

    def fake_register(evidence, investigation_id, product_id=None):
        registered.append(evidence)

    def fake_save(investigation_id, response, extraction_status="completed"):
        saved.append({
            "investigation_id": investigation_id,
            "response": response,
            "status": extraction_status,
        })

    monkeypatch.setattr(pipeline, "build_evidence", fake_build_evidence)
    monkeypatch.setattr(pipeline, "register_evidence_record", fake_register)
    monkeypatch.setattr(pipeline, "save_extraction_summary", fake_save)

    return registered, saved


def test_product_name_only(mocked_pipeline):
    registered, saved = mocked_pipeline

    response = pipeline.run_investigation_pipeline(
        investigation_id=10,
        product_name="Test Product",
    )

    assert response.product["name"] == "Test Product"
    assert len(registered) == 1
    assert len(response.evidence) == 1
    assert response.extraction_status == "completed"
    assert saved[0]["investigation_id"] == 10


def test_url_is_parsed_without_fetching(mocked_pipeline):
    registered, saved = mocked_pipeline

    response = pipeline.run_investigation_pipeline(
        investigation_id=11,
        product_url="https://example.com/products/test",
    )

    assert len(registered) == 1
    assert response.product["submitted_url"] == "https://example.com/products/test"
    assert "product.url" in response.field_evidence
    assert "not been fetched" in response.evidence[0]["passage_text"]


def test_claim_remains_unverified(mocked_pipeline):
    registered, saved = mocked_pipeline

    response = pipeline.run_investigation_pipeline(
        investigation_id=12,
        claim_text="This product cures every illness.",
    )

    assert len(response.claims) == 1
    assert response.claims[0]["status"] == "needs_verification"
    assert response.verification["status"] == "pending"
    assert response.verification["authenticity_confirmed"] is False


def test_multiple_inputs(mocked_pipeline):
    registered, saved = mocked_pipeline

    response = pipeline.run_investigation_pipeline(
        investigation_id=13,
        product_name="Test Product",
        product_url="https://example.com/product",
        claim_text="A submitted product claim.",
    )

    assert len(registered) == 3
    assert len(response.evidence) == 3
    assert len(response.claims) == 1
    assert response.extraction_status == "completed"


def test_registration_failure_marks_partial(monkeypatch):
    monkeypatch.setattr(
        pipeline,
        "build_evidence",
        lambda **kwargs: {
            **kwargs,
            "evidence_id": "ev_test_failure",
            "evidence_origin": "extraction",
        },
    )

    def fail_registration(*args, **kwargs):
        raise RuntimeError("Database unavailable")

    saved = []

    monkeypatch.setattr(
        pipeline, "register_evidence_record", fail_registration
    )
    monkeypatch.setattr(
        pipeline,
        "save_extraction_summary",
        lambda investigation_id, response, extraction_status="completed":
            saved.append(extraction_status),
    )

    response = pipeline.run_investigation_pipeline(
        investigation_id=14,
        product_name="Test Product",
    )

    assert response.extraction_status == "partial"
    assert response.evidence == []
    assert response.field_evidence["product.name"] == []
    assert response.registration_errors[0]["error_type"] == "RuntimeError"
    assert saved == ["partial"]


def test_summary_failure_propagates(monkeypatch):
    monkeypatch.setattr(
        pipeline,
        "build_evidence",
        lambda **kwargs: {
            **kwargs,
            "evidence_id": "ev_test_summary",
            "evidence_origin": "extraction",
        },
    )

    monkeypatch.setattr(
        pipeline, "register_evidence_record", lambda *args, **kwargs: None
    )

    def fail_save(*args, **kwargs):
        raise RuntimeError("Summary persistence failed")

    monkeypatch.setattr(pipeline, "save_extraction_summary", fail_save)

    with pytest.raises(RuntimeError, match="Summary persistence failed"):
        pipeline.run_investigation_pipeline(
            investigation_id=15,
            product_name="Test Product",
        )


def test_empty_inputs(mocked_pipeline):
    registered, saved = mocked_pipeline

    response = pipeline.run_investigation_pipeline(
        investigation_id=16,
    )

    assert registered == []
    assert response.evidence == []
    assert response.claims == []
    assert response.extraction_status == "completed"
    assert len(saved) == 1
