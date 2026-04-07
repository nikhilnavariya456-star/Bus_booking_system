from sqlalchemy import create_engine, text
from app.core.config import settings

def update_database():
    engine = create_engine(settings.DATABASE_URL)
    
    with engine.connect() as conn:
        print("Checking and updating database schema...")
        
        # Add seat_numbers to bookings
        try:
            conn.execute(text("ALTER TABLE bookings ADD COLUMN seat_numbers JSON AFTER total_price"))
            conn.commit()
            print("✅ Added 'seat_numbers' to 'bookings' table")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("ℹ️ 'seat_numbers' already exists in 'bookings'")
            else:
                print(f"❌ Error adding 'seat_numbers': {e}")

        # Add occupied_seats to schedules
        try:
            conn.execute(text("ALTER TABLE schedules ADD COLUMN occupied_seats JSON AFTER seats_available"))
            conn.commit()
            print("✅ Added 'occupied_seats' to 'schedules' table")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("ℹ️ 'occupied_seats' already exists in 'schedules'")
            else:
                print(f"❌ Error adding 'occupied_seats': {e}")

        # Add duration to schedules (journey duration in hours)
        try:
            conn.execute(text("ALTER TABLE schedules ADD COLUMN duration FLOAT NOT NULL DEFAULT 0.0 AFTER departure_time"))
            conn.commit()
            print("✅ Added 'duration' to 'schedules' table")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("ℹ️ 'duration' already exists in 'schedules'")
            else:
                print(f"❌ Error adding 'duration': {e}")
                
        print("\nSchema update completed!")

if __name__ == "__main__":
    update_database()
