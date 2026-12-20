import oracledb
from fastapi import APIRouter, Depends, HTTPException, status

from backend.database import get_connection
from backend.schemas import DiaryEntryCreate, DiaryEntryResponse
from backend.security.dependencies import get_current_user


router = APIRouter(
    prefix="/diary",
    tags=["Exposure Diary"]
)


def convert_row(row):
    description = row[3].read() if hasattr(row[3], "read") else row[3]
    return {
        "diary_id": row[0],
        "user_id": row[1],
        "exposure_type": row[2],
        "description": description,
        "source_url": row[4],
        "recorded_at": row[5]
    }


@router.post(
    "/",
    response_model=DiaryEntryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_diary_entry(
    entry: DiaryEntryCreate,
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        diary_id_var = cursor.var(oracledb.DB_TYPE_NUMBER)

        cursor.execute(
            """
            INSERT INTO exposure_diary (
                user_id,
                exposure_type,
                description,
                source_url
            )
            VALUES (
                :user_id,
                :exposure_type,
                :description,
                :source_url
            )
            RETURNING diary_id INTO :out_id
            """,
            {
                "user_id": current_user["user_id"],
                "exposure_type": entry.exposure_type,
                "description": entry.description,
                "source_url": str(entry.source_url) if entry.source_url else None,
                "out_id": diary_id_var
            }
        )

        new_id = int(diary_id_var.getvalue()[0])

        cursor.execute(
            """
            SELECT diary_id, user_id, exposure_type,
                   description, source_url, recorded_at
            FROM exposure_diary
            WHERE diary_id = :diary_id
            """,
            {"diary_id": new_id}
        )

        row = cursor.fetchone()

        if not row:
            raise HTTPException(
                status_code=500,
                detail="Diary entry could not be retrieved."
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
    response_model=list[DiaryEntryResponse]
)
def get_user_diary_entries(
    current_user: dict = Depends(get_current_user)
):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT diary_id, user_id, exposure_type,
                   description, source_url, recorded_at
            FROM exposure_diary
            WHERE user_id = :user_id
            ORDER BY recorded_at DESC
            """,
            {"user_id": current_user["user_id"]}
        )

        rows = cursor.fetchall()

        return [convert_row(row) for row in rows]

    finally:
        cursor.close()
        connection.close()
