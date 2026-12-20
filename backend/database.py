"""Database connections for Oracle deployments and local development."""

from __future__ import annotations

import re
import sqlite3
from pathlib import Path

import oracledb

from backend.config import settings

BASE_DIR = Path(__file__).resolve().parent.parent
LOCAL_DB_PATH = BASE_DIR / "data" / "unloop.sqlite3"

_LOCAL_SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS investigations (
    investigation_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    product_name TEXT,
    product_url TEXT,
    claim_text TEXT,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS exposure_diary (
    diary_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    exposure_type TEXT NOT NULL,
    description TEXT,
    source_url TEXT,
    recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS user_decisions (
    decision_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(user_id),
    investigation_id INTEGER NOT NULL REFERENCES investigations(investigation_id),
    decision TEXT NOT NULL CHECK (decision IN ('PURCHASED', 'POSTPONED', 'NOT_PURCHASED')),
    reflection TEXT,
    decided_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""


class _OutVariable:
    def __init__(self):
        self._value = None

    def setvalue(self, value):
        self._value = value

    def getvalue(self):
        return [self._value]


class _SQLiteCursor:
    """Small compatibility layer for the Oracle-style route SQL in this repo."""

    def __init__(self, cursor):
        self._cursor = cursor

    def var(self, _type):
        return _OutVariable()

    def execute(self, sql, params=None):
        # Translate Oracle's INSERT ... RETURNING id INTO :out_id to SQLite's
        # supported RETURNING id and place its result into the out variable.
        match = re.search(r"RETURNING\s+([A-Za-z_][A-Za-z0-9_]*)\s+INTO\s+:([A-Za-z_][A-Za-z0-9_]*)", sql, re.I)
        if match:
            column, bind_name = match.groups()
            sql = sql[:match.start()] + f"RETURNING {column}" + sql[match.end():]
            self._cursor.execute(sql, params or {})
            returned = self._cursor.fetchone()
            if returned is not None and params and hasattr(params.get(bind_name), "setvalue"):
                params[bind_name].setvalue(returned[0])
            return self
        self._cursor.execute(sql, params or {})
        return self

    def fetchone(self):
        return self._cursor.fetchone()

    def fetchall(self):
        return self._cursor.fetchall()

    def close(self):
        self._cursor.close()

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        self.close()


class _SQLiteConnection:
    def __init__(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self._connection = sqlite3.connect(path, timeout=10)
        self._connection.execute("PRAGMA foreign_keys = ON")
        self._connection.executescript(_LOCAL_SCHEMA)

    def cursor(self):
        return _SQLiteCursor(self._connection.cursor())

    def commit(self):
        self._connection.commit()

    def rollback(self):
        self._connection.rollback()

    def close(self):
        self._connection.close()


def using_oracle():
    return all((settings.ORACLE_USER, settings.ORACLE_PASSWORD, settings.ORACLE_DSN))


def get_connection():
    """Use Oracle when fully configured; otherwise create/use local SQLite."""
    if using_oracle():
        return oracledb.connect(
            user=settings.ORACLE_USER,
            password=settings.ORACLE_PASSWORD,
            dsn=settings.ORACLE_DSN,
        )
    return _SQLiteConnection(LOCAL_DB_PATH)


def check_database_connection():
    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1 FROM DUAL" if using_oracle() else "SELECT 1")
            return cursor.fetchone() == (1,)
    finally:
        connection.close()
