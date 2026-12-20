import sys
import json
from types import ModuleType
from unittest.mock import Mock

import pytest

from backend.engines.investigation.adapter import (
    build_evidence,
    register_evidence_record,
    save_extraction_summary,
)


def test_build_evidence_generates_valid_record():
    evidence = build_evidence(
        "product", "user_input", "Test Product",
        "Price observed: 499", synthetic=True
    )
    assert evidence["evidence_id"].startswith("ev_")
    assert evidence["origin"] == "extraction"
    assert evidence["synthetic"] is True
    assert evidence["observed_at"]


def test_build_evidence_rejects_empty_passage():
    with pytest.raises(ValueError):
        build_evidence("product", "user_input", "Test Product", "")


def test_build_evidence_rejects_invalid_synthetic():
    with pytest.raises(TypeError):
        build_evidence(
            "product", "user_input", "Test Product",
            "Price observed", synthetic="false"
        )


def test_register_evidence_maps_metadata(monkeypatch):
    fake_repository = ModuleType(
        "backend.knowledge_base.evidence_repository"
    )
    fake_repository.register_evidence = Mock(return_value="MOCK_SUCCESS")

    monkeypatch.setitem(
        sys.modules,
        "backend.knowledge_base.evidence_repository",
        fake_repository,
    )

    evidence = build_evidence(
        "product", "user_input", "Test Product",
        "Price observed: 499", synthetic=True
    )

    result = register_evidence_record(evidence, 1)

    assert result == "MOCK_SUCCESS"
    kwargs = fake_repository.register_evidence.call_args.kwargs
    assert kwargs["evidence_origin"] == "extraction"
    assert kwargs["metadata"]["evidence_type"] == "product"
    assert kwargs["metadata"]["observed_at"] == evidence["observed_at"]
    assert kwargs["metadata"]["synthetic"] is True
    assert kwargs["is_demo"] is True


def test_register_evidence_rejects_rag_origin():
    evidence = {
        "evidence_id": "ev_test",
        "origin": "rag",
        "evidence_type": "product",
        "source_type": "user_input",
        "source_title": "Test",
        "passage_text": "Test evidence",
        "observed_at": "2026-12-19T00:00:00+00:00",
        "synthetic": True,
    }

    with pytest.raises(ValueError):
        register_evidence_record(evidence, 1)


def test_summary_saves_and_commits(monkeypatch):
    fake_database = ModuleType("backend.database")
    cursor = Mock()
    connection = Mock()
    connection.cursor.return_value = cursor
    fake_database.get_connection = Mock(return_value=connection)

    monkeypatch.setitem(sys.modules, "backend.database", fake_database)

    response = {
        "product": {"name": "Test Product"},
        "label": None,
        "licence": None,
        "claims": [],
        "evidence": [],
        "field_evidence": {},
        "price_history": [],
        "verification": None,
    }

    result = save_extraction_summary(1, response)

    assert result["saved"] is True
    assert cursor.execute.called
    assert connection.commit.called
    assert not connection.rollback.called
    assert connection.close.called

    params = cursor.execute.call_args.args[1]
    saved_json = json.loads(params["extraction_response"])
    assert saved_json["product"]["name"] == "Test Product"


def test_summary_rolls_back_on_database_error(monkeypatch):
    fake_database = ModuleType("backend.database")
    cursor = Mock()
    cursor.execute.side_effect = RuntimeError("Database test error")

    connection = Mock()
    connection.cursor.return_value = cursor
    fake_database.get_connection = Mock(return_value=connection)

    monkeypatch.setitem(sys.modules, "backend.database", fake_database)

    with pytest.raises(RuntimeError):
        save_extraction_summary(1, {"product": {"name": "Test"}})

    assert connection.rollback.called
    assert connection.close.called


def test_summary_rejects_invalid_investigation_id():
    with pytest.raises(ValueError):
        save_extraction_summary(0, {})


def test_summary_rejects_invalid_response_type():
    with pytest.raises(TypeError):
        save_extraction_summary(1, "invalid response")


def test_generate_evidence_id_is_unique():
    from backend.engines.investigation.adapter import generate_evidence_id

    first = generate_evidence_id()
    second = generate_evidence_id()

    assert first.startswith("ev_")
    assert second.startswith("ev_")
    assert first != second


def test_build_evidence_rejects_empty_evidence_type():
    with pytest.raises(ValueError):
        build_evidence("", "user_input", "Test Product", "Test evidence")


def test_build_evidence_rejects_empty_source_type():
    with pytest.raises(ValueError):
        build_evidence("product", "", "Test Product", "Test evidence")


def test_build_evidence_rejects_empty_source_title():
    with pytest.raises(ValueError):
        build_evidence("product", "user_input", "", "Test evidence")


def test_register_evidence_rejects_invalid_evidence_type():
    with pytest.raises(ValueError):
        register_evidence_record({}, 1)


def test_register_evidence_rejects_invalid_investigation_id():
    evidence = build_evidence("product", "user_input", "Test Product", "Test evidence")
    with pytest.raises(ValueError):
        register_evidence_record(evidence, 0)


def test_register_evidence_rejects_invalid_product_id():
    evidence = build_evidence("product", "user_input", "Test Product", "Test evidence")
    with pytest.raises(ValueError):
        register_evidence_record(evidence, 1, product_id=0)


def test_register_evidence_maps_non_synthetic_flag(monkeypatch):
    from types import ModuleType
    from unittest.mock import Mock
    import sys

    fake_repository = ModuleType("backend.knowledge_base.evidence_repository")
    fake_repository.register_evidence = Mock(return_value="MOCK_SUCCESS")

    monkeypatch.setitem(
        sys.modules,
        "backend.knowledge_base.evidence_repository",
        fake_repository,
    )

    evidence = build_evidence(
        "product", "user_input", "Test Product", "Real observation",
        synthetic=False,
    )

    register_evidence_record(evidence, 1)

    kwargs = fake_repository.register_evidence.call_args.kwargs
    assert kwargs["is_demo"] is False
    assert kwargs["metadata"]["synthetic"] is False

