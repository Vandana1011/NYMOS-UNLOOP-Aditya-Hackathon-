import oracledb
import sqlite3

from fastapi import APIRouter, HTTPException, status

from backend.database import get_connection
from backend.schemas import UserCreate, UserLogin, UserResponse
from backend.security.authentication import (
    hash_password,
    verify_password,
    create_access_token
)


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(user: UserCreate):

    connection = get_connection()
    cursor = connection.cursor()

    try:
        hashed_password = hash_password(user.password)

        cursor.execute(
            """
            INSERT INTO users (email, username, password_hash)
            VALUES (:email, :username, :password_hash)
            """,
            {
                "email": str(user.email),
                "username": user.username,
                "password_hash": hashed_password
            }
        )

        cursor.execute(
            """
            SELECT user_id, email, username, created_at, is_active
            FROM users
            WHERE email = :email
            """,
            {"email": str(user.email)}
        )

        row = cursor.fetchone()
        connection.commit()

        return {
            "user_id": row[0],
            "email": row[1],
            "username": row[2],
            "created_at": row[3],
            "is_active": bool(row[4])
        }

    except (oracledb.IntegrityError, sqlite3.IntegrityError):
        connection.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered."
        )

    finally:
        cursor.close()
        connection.close()


@router.post("/login")
def login_user(user: UserLogin):

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            SELECT user_id, email, username,
                   password_hash, is_active
            FROM users
            WHERE email = :email
            """,
            {"email": str(user.email)}
        )

        row = cursor.fetchone()

        if not row:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        user_id, email, username, stored_hash, is_active = row

        if not bool(is_active) or not verify_password(
            user.password, stored_hash
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password."
            )

        token = create_access_token(str(user_id))

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "user_id": user_id,
                "email": email,
                "username": username
            }
        }

    finally:
        cursor.close()
        connection.close()


@router.post("/forgot-password")
def forgot_password_unavailable():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Password recovery is not configured for this deployment.",
    )
