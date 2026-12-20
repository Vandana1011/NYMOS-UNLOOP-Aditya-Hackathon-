
import oracledb
from fastapi import APIRouter, Depends, HTTPException, status

from backend.database import get_connection
from backend.schemas import InvestigationCreate, InvestigationResponse
from backend.security.dependencies import get_current_user


router = APIRouter(
    prefix="/investigations",
    tags=["Investigations"]
)


def convert_row(row):
    claim_text = row[4].read() if hasattr(row[4], "read") else row[4]
    return {
        "investigation_id": row[0],
        "user_id": row[1],
        "product_name": row[2],
        "product_url": row[3],
        "claim_text": claim_text,
        "status": row[5],
        "created_at": row[6]
    }


@router.post(
    "/",
    response_model=InvestigationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_investigation(
    investigation: InvestigationCreate,
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        investigation_id_var = cursor.var(oracledb.DB_TYPE_NUMBER)

        cursor.execute(
            """
            INSERT INTO investigations (
                user_id,
                product_name,
                product_url,
                claim_text
            )
            VALUES (
                :user_id,
                :product_name,
                :product_url,
                :claim_text
            )
            RETURNING investigation_id INTO :out_id
            """,
            {
                "user_id": current_user["user_id"],
                "product_name": investigation.product_name,
                "product_url": str(investigation.product_url) if investigation.product_url else None,
                "claim_text": investigation.claim_text,
                "out_id": investigation_id_var
            }
        )

        new_id = int(investigation_id_var.getvalue()[0])

        cursor.execute(
            """
            SELECT investigation_id, user_id, product_name,
                   product_url, claim_text, status, created_at
            FROM investigations
            WHERE investigation_id = :investigation_id
            """,
            {"investigation_id": new_id}
        )

        row = cursor.fetchone()

        if not row:
            raise HTTPException(
                status_code=500,
                detail="Investigation was inserted but could not be retrieved."
            )

        result = convert_row(row)
        connection.commit()

        return result

    except oracledb.Error as error:
        print("ORACLE DATABASE ERROR:", error, flush=True)
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create investigation."
        )

    finally:
        cursor.close()
        connection.close()


@router.get(
    "/",
    response_model=list[InvestigationResponse]
)
def get_user_investigations(
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT investigation_id, user_id, product_name,
                   product_url, claim_text, status, created_at
            FROM investigations
            WHERE user_id = :user_id
            ORDER BY created_at DESC
            """,
            {"user_id": current_user["user_id"]}
        )

        rows = cursor.fetchall()

        return [convert_row(row) for row in rows]

    finally:
        cursor.close()
        connection.close()


@router.get(
    "/{investigation_id}",
    response_model=InvestigationResponse
)
def get_investigation_by_id(
    investigation_id: int,
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT investigation_id, user_id, product_name,
                   product_url, claim_text, status, created_at
            FROM investigations
            WHERE investigation_id = :investigation_id
              AND user_id = :user_id
            """,
            {
                "investigation_id": investigation_id,
                "user_id": current_user["user_id"]
            }
        )

        row = cursor.fetchone()

        if not row:
            raise HTTPException(
                status_code=404,
                detail="Investigation not found."
            )

        return convert_row(row)

    finally:
        cursor.close()
        connection.close()
