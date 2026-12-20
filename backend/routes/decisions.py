import oracledb
from fastapi import APIRouter, Depends, HTTPException, status

from backend.database import get_connection
from backend.schemas import DecisionCreate, DecisionResponse
from backend.security.dependencies import get_current_user


router = APIRouter(
    prefix="/decisions",
    tags=["User Decisions"]
)


def convert_row(row):
    reflection = row[4].read() if hasattr(row[4], "read") else row[4]
    return {
        "decision_id": row[0],
        "user_id": row[1],
        "investigation_id": row[2],
        "decision": row[3],
        "reflection": reflection,
        "decided_at": row[5]
    }


@router.post(
    "/",
    response_model=DecisionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_decision(
    decision: DecisionCreate,
    current_user: dict = Depends(get_current_user)
):
    allowed_decisions = ["PURCHASED", "POSTPONED", "NOT_PURCHASED"]

    if decision.decision not in allowed_decisions:
        raise HTTPException(
            status_code=400,
            detail="Invalid decision value."
        )

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT investigation_id
            FROM investigations
            WHERE investigation_id = :investigation_id
              AND user_id = :user_id
            """,
            {
                "investigation_id": decision.investigation_id,
                "user_id": current_user["user_id"]
            }
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Investigation not found."
            )

        decision_id_var = cursor.var(oracledb.DB_TYPE_NUMBER)

        cursor.execute(
            """
            INSERT INTO user_decisions (
                user_id,
                investigation_id,
                decision,
                reflection
            )
            VALUES (
                :user_id,
                :investigation_id,
                :decision,
                :reflection
            )
            RETURNING decision_id INTO :out_id
            """,
            {
                "user_id": current_user["user_id"],
                "investigation_id": decision.investigation_id,
                "decision": decision.decision,
                "reflection": decision.reflection,
                "out_id": decision_id_var
            }
        )

        new_id = int(decision_id_var.getvalue()[0])

        cursor.execute(
            """
            SELECT decision_id, user_id, investigation_id,
                   decision, reflection, decided_at
            FROM user_decisions
            WHERE decision_id = :decision_id
            """,
            {"decision_id": new_id}
        )

        row = cursor.fetchone()

        if not row:
            raise HTTPException(
                status_code=500,
                detail="Decision could not be retrieved."
            )

        result = convert_row(row)
        connection.commit()

        return result

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


@router.get(
    "/",
    response_model=list[DecisionResponse]
)
def get_user_decisions(
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT decision_id, user_id, investigation_id,
                   decision, reflection, decided_at
            FROM user_decisions
            WHERE user_id = :user_id
            ORDER BY decided_at DESC
            """,
            {"user_id": current_user["user_id"]}
        )

        rows = cursor.fetchall()

        return [convert_row(row) for row in rows]

    finally:
        cursor.close()
        connection.close()
