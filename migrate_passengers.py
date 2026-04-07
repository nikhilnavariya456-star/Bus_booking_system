from sqlalchemy import create_engine, text
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)

with engine.connect() as conn:
    print("\n--- Migrating 'bookings' table to support multi-passenger JSON ---")
    sql = "ALTER TABLE bookings ADD COLUMN passengers JSON"
    try:
        conn.execute(text(sql))
        print(f"✅ Executed: {sql}")
    except Exception as e:
        print(f"❌ Error: {e}")

    conn.commit()
print("\nMigration finished.")
