"""
Database session management for ATLANTIS.

Uses PostgreSQL + PostGIS in production (via docker-compose). Falls back to
local SQLite automatically if DATABASE_URL is unreachable, so the API is
explorable even without the full stack running.
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://atlantis:atlantis@db:5432/atlantis",
)

try:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    with engine.connect():
        pass
except Exception:
    # Local dev fallback with no Postgres/PostGIS available
    engine = create_engine("sqlite:///./atlantis_local.db", connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
