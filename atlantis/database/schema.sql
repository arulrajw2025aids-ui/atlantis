-- ATLANTIS Database Schema
-- PostgreSQL + PostGIS
-- This file runs automatically on first container start via docker-entrypoint-initdb.d.
-- Note: SQLAlchemy (app/main.py) also creates these tables via Base.metadata.create_all(),
-- so this file is kept in sync for direct psql use / documentation purposes and adds the
-- PostGIS geometry column + spatial index the ORM layer doesn't manage directly.

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR UNIQUE NOT NULL,
    full_name       VARCHAR NOT NULL,
    role            VARCHAR DEFAULT 'analyst',
    hashed_password VARCHAR NOT NULL,
    created_at      TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS surveys (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR NOT NULL,
    region        VARCHAR,
    vessel        VARCHAR,
    image_path    VARCHAR,
    status        VARCHAR DEFAULT 'processing',
    coverage_km2  DOUBLE PRECISION DEFAULT 0,
    created_at    TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS detections (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_id           UUID REFERENCES surveys(id) ON DELETE CASCADE,
    object_type         VARCHAR NOT NULL CHECK (object_type IN ('ghost_net','shipwreck','pipe','cylinder','unknown')),
    confidence          DOUBLE PRECISION NOT NULL,
    latitude            DOUBLE PRECISION NOT NULL,
    longitude           DOUBLE PRECISION NOT NULL,
    geom                GEOGRAPHY(Point, 4326),
    estimated_size      DOUBLE PRECISION NOT NULL,
    hazard_score        DOUBLE PRECISION NOT NULL,
    priority            VARCHAR NOT NULL CHECK (priority IN ('low','medium','high')),
    near_shipping_lane  BOOLEAN DEFAULT false,
    near_coral_reef     BOOLEAN DEFAULT false,
    marine_habitat      BOOLEAN DEFAULT false,
    bbox_x              DOUBLE PRECISION DEFAULT 0,
    bbox_y              DOUBLE PRECISION DEFAULT 0,
    bbox_w              DOUBLE PRECISION DEFAULT 0,
    bbox_h              DOUBLE PRECISION DEFAULT 0,
    image_path          VARCHAR,
    mask_path           VARCHAR,
    notes               TEXT,
    created_at          TIMESTAMP DEFAULT now()
);

-- Keep geography column in sync with lat/lng automatically
CREATE OR REPLACE FUNCTION detections_set_geom() RETURNS trigger AS $$
BEGIN
    NEW.geom := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_detections_set_geom ON detections;
CREATE TRIGGER trg_detections_set_geom
    BEFORE INSERT OR UPDATE ON detections
    FOR EACH ROW EXECUTE FUNCTION detections_set_geom();

CREATE INDEX IF NOT EXISTS idx_detections_geom ON detections USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_detections_survey ON detections (survey_id);
CREATE INDEX IF NOT EXISTS idx_detections_priority ON detections (priority);
CREATE INDEX IF NOT EXISTS idx_detections_type ON detections (object_type);

CREATE TABLE IF NOT EXISTS routes (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                    VARCHAR DEFAULT 'Cleanup Route',
    detection_ids           TEXT NOT NULL,
    total_distance_km       DOUBLE PRECISION DEFAULT 0,
    estimated_fuel_saved_l  DOUBLE PRECISION DEFAULT 0,
    estimated_time_hr       DOUBLE PRECISION DEFAULT 0,
    created_at              TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reports (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title       VARCHAR DEFAULT 'ATLANTIS Survey Report',
    format      VARCHAR DEFAULT 'pdf' CHECK (format IN ('pdf','csv','json')),
    survey_id   UUID REFERENCES surveys(id) ON DELETE SET NULL,
    file_path   VARCHAR,
    created_at  TIMESTAMP DEFAULT now()
);
