from datetime import datetime, timezone

from backend.routes import investigations as route
from backend.schemas import InvestigationCreate


class FakeOutputVariable:
    def getvalue(self):
        return [101]


class FakeCursor:
    def __init__(self, events):
        self.events = events
        self.call_count = 0
        self.closed = False

    def var(self, *args, **kwargs):
        return FakeOutputVariable()

    def execute(self, *args, **kwargs):
        self.call_count += 1
        self.events.append("execute")

    def fetchone(self):
        return (
            101,
            7,
            "Test Product",
            "https://example.com/product",
            type("FakeCLOB", (), {"read": lambda self: "Test claim"})(),
            "created",
            datetime.now(timezone.utc),
        )

    def close(self):
        self.closed = True
        self.events.append("cursor_closed")


class FakeConnection:
    def __init__(self, events):
        self.events = events
        self.fake_cursor = FakeCursor(events)
        self.closed = False
        self.committed = False

    def cursor(self):
        return self.fake_cursor

    def commit(self):
        self.committed = True
        self.events.append("committed")

    def rollback(self):
        self.events.append("rolled_back")

    def close(self):
        self.closed = True
        self.events.append("connection_closed")


def setup_route(monkeypatch, pipeline_function):
    events = []
    connection = FakeConnection(events)

    monkeypatch.setattr(route, "get_connection", lambda: connection)
    monkeypatch.setattr(
        route,
        "run_investigation_pipeline",
        pipeline_function,
    )

    return connection, events


def test_create_investigation_calls_pipeline_after_commit(monkeypatch):
    pipeline_calls = []

    def fake_pipeline(**kwargs):
        pipeline_calls.append(kwargs)

    connection, events = setup_route(monkeypatch, fake_pipeline)

    request = InvestigationCreate(
        product_name="Test Product",
        product_url="https://example.com/product",
        claim_text="Test claim",
    )

    result = route.create_investigation(
        request,
        current_user={"user_id": 7},
    )

    assert result["investigation_id"] == 101
    assert connection.committed is True
    assert len(pipeline_calls) == 1
    assert pipeline_calls[0]["investigation_id"] == 101
    assert events.index("committed") < events.index("cursor_closed")
    assert connection.closed is True


def test_pipeline_failure_does_not_fail_investigation(monkeypatch):
    def failing_pipeline(**kwargs):
        raise RuntimeError("Pipeline unavailable")

    connection, events = setup_route(monkeypatch, failing_pipeline)

    request = InvestigationCreate(product_name="Test Product")

    result = route.create_investigation(
        request,
        current_user={"user_id": 7},
    )

    assert result["investigation_id"] == 101
    assert connection.committed is True
    assert "rolled_back" not in events
    assert connection.closed is True


def test_pipeline_runs_after_commit(monkeypatch):
    events = []

    def fake_pipeline(**kwargs):
        events.append("pipeline")

    connection, events = setup_route(monkeypatch, fake_pipeline)

    route.create_investigation(
        InvestigationCreate(product_name="Test Product"),
        current_user={"user_id": 7},
    )

    assert events.index("committed") < events.index("pipeline")


def test_database_resources_are_closed(monkeypatch):
    connection, events = setup_route(monkeypatch, lambda **kwargs: None)

    route.create_investigation(
        InvestigationCreate(product_name="Test Product"),
        current_user={"user_id": 7},
    )

    assert connection.fake_cursor.closed is True
    assert connection.closed is True
