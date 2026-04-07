from app.db.base_class import Base
from app.db.session import engine
import app.db.base  # 🔥 IMPORTANT (loads models)

def init_db():
    print("Tables found:", Base.metadata.tables.keys())
    Base.metadata.create_all(bind=engine)