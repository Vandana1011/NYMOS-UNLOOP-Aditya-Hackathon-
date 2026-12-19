
import oracledb

from backend.config import settings


def get_connection():
    """Create and return an Oracle database connection."""

    if not all([
        settings.ORACLE_USER,
        settings.ORACLE_PASSWORD,
        settings.ORACLE_DSN
    ]):
        raise RuntimeError(
            "Oracle database configuration is incomplete."
        )

    return oracledb.connect(
        user=settings.ORACLE_USER,
        password=settings.ORACLE_PASSWORD,
        dsn=settings.ORACLE_DSN
    )


def check_database_connection():
    """Check whether the Oracle database is reachable."""

    connection = get_connection()

    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1 FROM DUAL")
            result = cursor.fetchone()
            return result == (1,)
    finally:
        connection.close()
