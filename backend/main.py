import os, sys, shutil, uuid
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, PROJECT_ROOT)

from image_processing.image_processing import process_kidney_image
from ml_model.model import predict_ckd_risk

app = FastAPI(title="CKD Prediction API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=UPLOAD_DIR), name="static")


@app.get("/")
async def root():
    return {"message": "CKD Prediction API is running", "status": "ok"}


@app.post("/predict")
async def predict_ckd(
    age:                    float = Form(...),
    blood_pressure:         float = Form(...),
    specific_gravity:       float = Form(...),
    albumin:                float = Form(...),
    sugar:                  float = Form(...),
    red_blood_cells:        str   = Form(...),
    pus_cell:               str   = Form(...),
    pus_cell_clumps:        str   = Form(...),
    bacteria:               str   = Form(...),
    blood_glucose_random:   float = Form(...),
    blood_urea:             float = Form(...),
    serum_creatinine:       float = Form(...),
    sodium:                 float = Form(...),
    potassium:              float = Form(...),
    hemoglobin:             float = Form(...),
    packed_cell_volume:     float = Form(...),
    white_blood_cell_count: float = Form(...),
    red_blood_cell_count:   float = Form(...),
    hypertension:           str   = Form(...),
    diabetes_mellitus:      str   = Form(...),
    coronary_artery_disease:str   = Form(...),
    appetite:               str   = Form(...),
    pedal_edema:            str   = Form(...),
    anemia:                 str   = Form(...),
):
    data = dict(locals())
    result = predict_ckd_risk(data)
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
    return result


@app.post("/analyze-image")
async def analyze_image(file: UploadFile = File(...)):
    uid       = uuid.uuid4().hex[:8]
    safe_name = file.filename.replace(" ", "_")
    save_path = os.path.join(UPLOAD_DIR, f"{uid}_{safe_name}")

    with open(save_path, "wb") as buf:
        shutil.copyfileobj(file.file, buf)

    analysis, message = process_kidney_image(save_path, UPLOAD_DIR)

    if analysis is None:
        raise HTTPException(status_code=500, detail=message)

    result = dict(analysis)
    result["segmented_image_url"] = f"/static/{os.path.basename(analysis['segmented_image_path'])}"
    result["mask_image_url"]      = f"/static/{os.path.basename(analysis['mask_image_path'])}"
    result["heatmap_image_url"]   = f"/static/{os.path.basename(analysis['heatmap_image_path'])}"

    for k in ["segmented_image_path", "mask_image_path", "heatmap_image_path"]:
        result.pop(k, None)

    return result


if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
