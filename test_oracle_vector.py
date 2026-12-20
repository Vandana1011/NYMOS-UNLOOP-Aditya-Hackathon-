"""Manual Oracle vector smoke check; opt in with RUN_ORACLE_VECTOR_TESTS=1."""

import os


def main():
    if os.getenv("RUN_ORACLE_VECTOR_TESTS") != "1":
        raise SystemExit("Set RUN_ORACLE_VECTOR_TESTS=1 to run this Oracle integration check.")

    from sentence_transformers import SentenceTransformer
    from backend.database import get_connection

    model = SentenceTransformer("intfloat/multilingual-e5-small")
    embedding = model.encode(
        "passage: UNLOOP evidence verification test",
        normalize_embeddings=True,
    ).tolist()

    connection = get_connection()
    cursor = connection.cursor()
    try:
        cursor.execute(
            "INSERT INTO EVIDENCE_DOCUMENTS (SOURCE_TITLE, SOURCE_TYPE, IS_DEMO) "
            "VALUES (:1, :2, :3)",
            ("TEMP VECTOR TEST", "test", 1),
        )
        cursor.execute(
            "SELECT DOCUMENT_ID FROM EVIDENCE_DOCUMENTS WHERE SOURCE_TITLE = :1 "
            "ORDER BY DOCUMENT_ID DESC FETCH FIRST 1 ROW ONLY",
            ("TEMP VECTOR TEST",),
        )
        document_id = cursor.fetchone()[0]
        evidence_id = "rag_vector_test"
        cursor.execute(
            "INSERT INTO EVIDENCE_REGISTRY "
            "(EVIDENCE_ID, EVIDENCE_ORIGIN, SOURCE_TYPE, SOURCE_TITLE, DOCUMENT_ID, PASSAGE_TEXT, IS_DEMO) "
            "VALUES (:1, :2, :3, :4, :5, :6, :7)",
            (evidence_id, "rag", "test", "TEMP VECTOR TEST", document_id,
             "UNLOOP evidence verification test", 1),
        )
        cursor.execute(
            "INSERT INTO EVIDENCE_CHUNKS "
            "(EVIDENCE_ID, DOCUMENT_ID, CHUNK_INDEX, CHUNK_HASH, EMBEDDING) "
            "VALUES (:1, :2, :3, :4, TO_VECTOR(:5, 384, FLOAT32))",
            (evidence_id, document_id, 0, "temporary-vector-test", str(embedding)),
        )
        cursor.execute(
            "SELECT VECTOR_DIMENSION_COUNT(EMBEDDING), VECTOR_DIMENSION_FORMAT(EMBEDDING) "
            "FROM EVIDENCE_CHUNKS WHERE EVIDENCE_ID = :1",
            (evidence_id,),
        )
        result = cursor.fetchone()
        print("Oracle vector insertion successful!")
        print("Dimensions:", result[0])
        print("Data type:", result[1])
    finally:
        connection.rollback()
        cursor.close()
        connection.close()


if __name__ == "__main__":
    main()
