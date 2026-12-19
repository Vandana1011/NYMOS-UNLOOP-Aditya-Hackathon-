
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from backend.database import get_connection


def split_sql_statements(sql_text):
    statements = []
    current = []
    in_string = False
    i = 0

    while i < len(sql_text):
        char = sql_text[i]

        if char == "'" and in_string:
            if i + 1 < len(sql_text) and sql_text[i + 1] == "'":
                current.extend(["'", "'"])
                i += 2
                continue
            in_string = False

        elif char == "'" and not in_string:
            in_string = True

        elif char == "-" and not in_string:
            if i + 1 < len(sql_text) and sql_text[i + 1] == "-":
                while i < len(sql_text) and sql_text[i] != "\n":
                    i += 1
                continue

        elif char == ";" and not in_string:
            statement = "".join(current).strip()
            if statement:
                statements.append(statement)
            current = []
            i += 1
            continue

        current.append(char)
        i += 1

    remaining = "".join(current).strip()
    if remaining:
        statements.append(remaining)

    return statements


def main():
    schema_path = Path(__file__).with_name("evidence_schema.sql")
    statements = split_sql_statements(
        schema_path.read_text(encoding="utf-8")
    )

    connection = get_connection()
    cursor = connection.cursor()

    try:
        for number, statement in enumerate(statements, 1):
            print(f"\nExecuting {number}/{len(statements)}")
            cursor.execute(statement)
            print("SUCCESS")

        print("\nALL 12 STATEMENTS EXECUTED SUCCESSFULLY!")

    except Exception as error:
        print("\nEXECUTION FAILED")
        print("Error:", error)
        print("Check Oracle tables before attempting a retry.")

    finally:
        cursor.close()
        connection.close()


if __name__ == "__main__":
    main()
