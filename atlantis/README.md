# ATLANTIS — AI-Powered Underwater Debris Intelligence System

A full-stack marine intelligence platform for coastal debris survey, risk
scoring, and cleanup operations. Built for Coast Guard, Navy, and marine
research workflows.

## Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 19, Vite, TypeScript, Tailwind CSS, Framer Motion, React Router, React Query, Leaflet, Recharts |
| Backend    | FastAPI, Python 3.12, SQLAlchemy, PostgreSQL + PostGIS, OpenCV, Pydantic, Uvicorn |
| AI Pipeline| Simulated YOLO detection/segmentation by default; structured to accept real Ultralytics YOLO weights |
| Deployment | Docker, Docker Compose |

## Quick start

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger docs: http://localhost:8000/docs
- Postgres/PostGIS: localhost:5432 (`atlantis` / `atlantis`)

The database auto-seeds realistic demo detections across four Tamil Nadu
coastal regions (Kanyakumari, Tuticorin, Rameswaram, Vizhinjam) on first
boot. The frontend also carries a **mock-data fallback layer**
(`src/services/api.ts`) — if the backend is unreachable, every screen still
renders using generated demo data, so the UI is explorable standalone.

## Project structure

```
atlantis/
  frontend/            React 19 + Vite app
    src/
      pages/            Landing, Login, Dashboard, MapView, SonarAnalysis,
                         RiskCenter, CleanupPlanner, Reports, Settings
      components/        Sidebar, Navbar, KPICard, DetectionDrawer, Skeleton
      layouts/           DashboardLayout
      hooks/             React Query hooks
      services/          API client + mock fallback
      utils/             Types, formatting, mock data generator
  backend/              FastAPI app
    app/
      main.py            App entrypoint, CORS, lifespan seeding
      api/routes.py       All REST endpoints
      models/            SQLAlchemy models
      schemas/            Pydantic schemas
      ai/pipeline.py       9-stage detection pipeline
      utils/risk.py         Composite hazard scoring
      services/routing.py    Nearest-neighbour route optimizer
      services/seed.py        Demo data seeder
      reports/generator.py    PDF/CSV/JSON report generation
  database/schema.sql   PostGIS schema (auto-run on first db boot)
  docker-compose.yml
```

## AI pipeline

The 9-step pipeline described in the product spec is fully wired:

1. Upload sonar image
2. OpenCV preprocessing (denoise, CLAHE contrast, normalize)
3. YOLO object detection
4. YOLO instance segmentation
5. Confidence filtering (≥ 0.55)
6. Geotagging around the survey region
7. Composite risk scoring
8. Persist to PostgreSQL
9. Return JSON

**By default the detector is simulated** (`ATLANTIS_SIMULATE_AI=true` in
`docker-compose.yml`) so the whole product runs end-to-end without GPU
hardware or trained weights. To use a real model:

1. Train or obtain a YOLOv8 detection + segmentation model on sonar imagery.
2. Set `ATLANTIS_SIMULATE_AI=false` and point `YOLO_DET_WEIGHTS` /
   `YOLO_SEG_WEIGHTS` at your `.pt` files in `docker-compose.yml`.
3. Uncomment `ultralytics` in `backend/requirements.txt`.

Everything downstream of detection (steps 5–9, and the entire frontend) is
unchanged — it operates on the same intermediate detection structure either
way.

## API reference

| Method | Endpoint | Description |
|--------|----------|--------------|
| POST | `/api/upload` | Register a new survey + sonar image |
| POST | `/api/analyze/{survey_id}` | Run the AI pipeline on an uploaded image |
| GET  | `/api/detections` | List detections (filter by `object_type`, `priority`) |
| GET  | `/api/detection/{id}` | Get one detection |
| GET  | `/api/dashboard` | Aggregate KPI + trend stats |
| POST | `/api/route` | Optimize a cleanup route across selected detections |
| GET  | `/api/reports/pdf/{survey_id}` | Government-style PDF report |
| GET  | `/api/reports/csv` | CSV export of all detections |
| GET  | `/api/reports/json` | JSON export of all detections |
| GET  | `/api/surveys` | List surveys |

Full interactive documentation is available at `/docs` (Swagger UI).

## Local development without Docker

**Backend**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Falls back to a local SQLite file (`atlantis_local.db`) automatically if no
`DATABASE_URL` / Postgres instance is reachable.

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

## Design system

- Background `#07111F` · Cards `#0D1B2A` · Secondary `#132238`
- Accent `#2EA8FF` · Success `#2ECC71` · Warning `#F39C12` · Danger `#E74C3C` · Purple `#7C5CFF`
- Font: Inter · Radius: 20px · Glassmorphism on navigation only
