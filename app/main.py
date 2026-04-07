from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.endpoints.router import api_router
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.master import MasterOption

app = FastAPI(
    title="Bus Auth System",
    version="1.0.0"
)

# ✅ Create all tables on startup
@app.on_event("startup")
def startup():
    print("🗄️ Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Init master options
    db = SessionLocal()
    try:
        if db.query(MasterOption).count() == 0:
            print("🌱 Seeding master data options...")
            defaults = [
                ("bus_type", "AC"), 
                ("bus_type", "Non-AC"),
                ("seat_type", "Sleeper"),
                ("seat_type", "Seater"),
                ("seat_type", "Local")
            ]
            for cat, val in defaults:
                db.add(MasterOption(category=cat, value=val, label=val))
            db.commit()
            print("✅ Master data seeded!")
    finally:
        db.close()
        
    print("✅ Database tables ready!")

# ✅ CORS (VERY IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://localhost:3003", "http://localhost:5173", "http://127.0.0.1:3000", "http://127.0.0.1:3002", "http://127.0.0.1:3003", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "API is running 🚀"}

# ✅ CONNECT ROUTES
app.include_router(api_router, prefix="/api/v1")

# For compatibility with /api/cities requirement
from app.api.v1.endpoints.cities import router as cities_router
app.include_router(cities_router, prefix="/api")