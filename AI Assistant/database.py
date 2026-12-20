import sqlite3

DB_PATH = "SupplyDB.db"


def get_connection():
    return sqlite3.connect(DB_PATH)


def get_all_supplier_notes():
    """
    Retrieves notes from supplier_notes only.
    """

    with get_connection() as conn:
        conn.row_factory = sqlite3.Row

        cursor = conn.execute("""
            SELECT id, date, text
            FROM supplier_notes
        """)

        return [dict(row) for row in cursor.fetchall()]