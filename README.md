# CKD Prediction

A CKD risk assessment and kidney scan analysis project with:

- a React + Vite frontend
- a FastAPI backend
- a clinical ML prediction pipeline
- a kidney image analysis pipeline for segmentation, mask generation, and heatmap output

## What This Project Does

This project supports two workflows:

1. Full assessment
   The user enters clinical values and uploads a scan image.
   The app combines:
   - clinical prediction from the ML model
   - structural scan analysis from the image-processing pipeline

2. Image-only analysis
   The user uploads only the scan image.
   The app returns:
   - segmentation image
   - pathology mask
   - heatmap
   - morphology / abnormality status

## What Is Implemented

The current project includes these improvements:

- Docker setup for both frontend and backend
- `docker-compose.yml` for one-command startup
- backend image URLs fixed for Docker/browser access
- Vite proxy setup for both `/api` and `/static`
- image-only mode added without removing the existing full workflow
- clinical interpretation made more detailed
- English / Tamil toggle added in the interpretation section
- favicon added for the browser tab
- clinical form stability improved while typing
- backend dependency cleanup for Docker builds
- scikit-learn version pinned to match the saved model file

## Project Structure

```text
CKD-Prediction/
├─ backend/
│  ├─ main.py
│  ├─ requirements.txt
│  ├─ Dockerfile
│  ├─ uploads/
│  └─ utils/
├─ frontend/
│  ├─ src/
│  ├─ public/
│  ├─ package.json
│  ├─ vite.config.ts
│  ├─ tsconfig.json
│  └─ Dockerfile
├─ image_processing/
│  └─ image_processing.py
├─ ml_model/
│  ├─ model.py
│  ├─ train.py
│  └─ model.pkl
├─ docker-compose.yml
├─ .dockerignore
├─ .gitignore
└─ README.md
```

## Main Flow

### Full Assessment

1. User fills the clinical form in the frontend.
2. User uploads a kidney scan image.
3. Frontend sends:
   - `POST /predict`
   - `POST /analyze-image`
4. Backend returns:
   - clinical prediction
   - segmentation image URL
   - mask image URL
   - heatmap image URL
5. Frontend combines the responses and renders the final dashboard.

### Image-Only Mode

1. User clicks `Scan Image Only`.
2. User uploads a scan image.
3. Frontend sends:
   - `POST /analyze-image`
4. Backend returns scan analysis results only.
5. Frontend shows image analysis output without clinical prediction.

## Backend Details

### `backend/main.py`

Main FastAPI entry point.

Important routes:

- `GET /`
  Health check
- `POST /predict`
  Clinical CKD prediction
- `POST /analyze-image`
  Scan image analysis
- `GET /static/...`
  Serves generated output images from `backend/uploads`

### Clinical Prediction

Handled by:

- `ml_model/model.py`

Uses the saved `model.pkl` file and returns:

- `prediction`
- `risk_score`
- `confidence`
- `risk_level`

### Image Analysis

Handled by:

- `image_processing/image_processing.py`

This pipeline:

1. loads the uploaded image
2. performs kidney segmentation
3. detects abnormal regions
4. generates:
   - segmented image
   - pathology mask
   - heatmap
5. saves outputs into `backend/uploads`

## Frontend Details

Important frontend files:

- `frontend/src/App.tsx`
  Main app flow and mode switching
- `frontend/src/components/PatientForm.tsx`
  Clinical input form
- `frontend/src/components/ImageUpload.tsx`
  Image upload UI
- `frontend/src/components/ResultsDashboard.tsx`
  Final diagnostic report UI
- `frontend/src/lib/api.ts`
  API URL builder
- `frontend/vite.config.ts`
  Vite dev server and proxy config

## Local Setup Without Docker

### Backend

From the project root:

```powershell
cd d:\Projects\CKD-Prediction
python -m venv backend\venv
backend\venv\Scripts\activate
pip install -r backend\requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend runs at:

`http://localhost:8000`

### Frontend

Open a new terminal:

```powershell
cd d:\Projects\CKD-Prediction\frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Docker Setup

### Files Used

- `docker-compose.yml`
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `.dockerignore`

### Start With Docker

Run from the project root:

```powershell
cd d:\Projects\CKD-Prediction
docker compose up --build
```

Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

### Run In Background

```powershell
docker compose up -d --build
```

### Stop Containers

```powershell
docker compose down
```

### Rebuild Only Backend

```powershell
docker compose build --no-cache backend
```

### View Logs

```powershell
docker compose logs -f
```

## Docker Notes

This Docker setup is configured so that:

- frontend runs on port `5173`
- backend runs on port `8000`
- frontend proxies `/api` and `/static` to the backend
- backend serves generated analysis images from `backend/uploads`
- containers restart automatically unless stopped manually

## Common Commands

### Frontend Build Check

```powershell
cd d:\Projects\CKD-Prediction\frontend
npm run build
```

### Backend Syntax Check

```powershell
cd d:\Projects\CKD-Prediction
python -m compileall backend\main.py image_processing\image_processing.py
```
