import io
import os
import pandas as pd
from fastapi import FastAPI, File, UploadFile, Query, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from backend.app.dataset.plfs_generator import save_default_datasets, generate_plfs_dataset
from backend.app.rules.schema_manager import schema_manager
from backend.app.rules.integrity_engine import integrity_engine
from backend.app.models.ml_engine import ml_engine
from backend.app.ingestion.ocr_engine import ocr_engine
from backend.app.reports.exporter import generate_pdf_report, generate_csv_export

app = FastAPI(
    title="NSO e-Validate Intelligence Platform API",
    description="Intelligent Survey Data Validation API for MoSPI / NSO using Probabilistic & ML Models",
    version="1.0.0"
)

# Enable CORS for Frontend Development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Cached Evaluation State for fast interactive demo
CURRENT_DATASET_DF = None
CURRENT_EVALUATION_CACHE = None

@app.on_event("startup")
def startup_event():
    global CURRENT_DATASET_DF, CURRENT_EVALUATION_CACHE
    print("Initializing NSO e-Validate Backend Platform...")
    
    # 1. Ensure Default Datasets exist
    df_2024, df_2025, df_2026 = save_default_datasets(data_dir="backend/data")
    
    # 2. Pre-train ML Models on 2024 Historical Baseline Dataset
    print("Pre-training ML & Probabilistic models on 2024 PLFS Historical Baseline...")
    ml_engine.train_baseline_models(df_2024)
    
    # 3. Pre-evaluate 2025 Validation Batch into cache
    CURRENT_DATASET_DF = df_2025
    CURRENT_EVALUATION_CACHE = ml_engine.evaluate_batch(df_2025, schema_id="plfs_2025")
    print("NSO e-Validate Backend Platform initialized successfully.")

@app.get("/")
def read_root():
    return {
        "platform": "NSO e-Validate Intelligent Survey Data Validation Platform",
        "organization": "National Statistical Office (NSO), MoSPI, Govt of India",
        "status": "OPERATIONAL",
        "models_trained": ml_engine.is_trained
    }

# 1. DASHBOARD SUMMARY STATS
@app.get("/api/dashboard/stats")
def get_dashboard_stats():
    if not CURRENT_EVALUATION_CACHE:
        raise HTTPException(status_code=500, detail="Evaluation cache not initialized")
        
    summary = CURRENT_EVALUATION_CACHE["summary"]
    drift = CURRENT_EVALUATION_CACHE["drift_analytics"]
    records = CURRENT_EVALUATION_CACHE["record_evaluations"]
    enums = CURRENT_EVALUATION_CACHE["enumerator_intelligence"]
    
    # State-wise anomaly breakdown
    state_breakdown = {}
    for r in records:
        st = r["normalized_record"].get("state", "Other")
        if st not in state_breakdown:
            state_breakdown[st] = {"total": 0, "anomalies": 0}
        state_breakdown[st]["total"] += 1
        if r["risk_level"] in ["HIGH", "MEDIUM"]:
            state_breakdown[st]["anomalies"] += 1
            
    state_list = [
        {
            "state": k,
            "total_records": v["total"],
            "anomalies": v["anomalies"],
            "anomaly_pct": round(v["anomalies"] / (v["total"] or 1) * 100, 1)
        }
        for k, v in state_breakdown.items()
    ]
    
    # High-Risk Enumerators count
    high_risk_enums = sum(1 for e in enums if e["risk_level"] == "HIGH")
    
    return {
        "summary": summary,
        "data_drift_index": drift.get("overall_drift_index", 12.0),
        "drift_status": drift.get("status", "STABLE"),
        "high_risk_enumerators_count": high_risk_enums,
        "state_breakdown": state_list,
        "models_status": {
            "isolation_forest": "ACTIVE",
            "gaussian_mixture": "ACTIVE",
            "integrity_rule_engine": "ACTIVE",
            "ocr_vision_engine": "ACTIVE"
        }
    }

# 2. ANOMALY INSPECTOR & RECORDS LIST
@app.get("/api/anomalies")
def get_anomalies(
    risk_level: Optional[str] = None,
    district: Optional[str] = None,
    enumerator_id: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100
):
    records = CURRENT_EVALUATION_CACHE.get("record_evaluations", [])
    
    filtered = []
    for r in records:
        norm = r.get("normalized_record", {})
        
        # Risk Filter
        if risk_level and risk_level.upper() != "ALL":
            if r.get("risk_level") != risk_level.upper():
                continue
                
        # District Filter
        if district and district != "ALL":
            if norm.get("district") != district:
                continue
                
        # Enumerator Filter
        if enumerator_id and enumerator_id != "ALL":
            if norm.get("enumerator_id") != enumerator_id:
                continue
                
        # Search Query
        if search:
            q = search.lower()
            rec_id = str(r.get("record_id", "")).lower()
            hh_id = str(r.get("household_id", "")).lower()
            enum_id = str(r.get("enumerator_id", "")).lower()
            expl = " ".join(r.get("feature_explanations", [])).lower()
            if q not in rec_id and q not in hh_id and q not in enum_id and q not in expl:
                continue
                
        filtered.append(r)
        
    return {
        "total_filtered": len(filtered),
        "records": filtered[:limit]
    }

# 3. ENUMERATOR AUDIT LEADERBOARD
@app.get("/api/enumerators")
def get_enumerators():
    enums = CURRENT_EVALUATION_CACHE.get("enumerator_intelligence", [])
    return {
        "total_enumerators": len(enums),
        "enumerators": enums
    }

# 4. DISTRIBUTION DRIFT METRICS
@app.get("/api/drift")
def get_drift_metrics():
    return CURRENT_EVALUATION_CACHE.get("drift_analytics", {})

# 5. SCHEMAS & QUESTIONNAIRE MAPPER
@app.get("/api/schemas")
def list_schemas():
    return schema_manager.list_schemas()

@app.get("/api/schemas/{schema_id}")
def get_schema_details(schema_id: str):
    schema = schema_manager.get_schema(schema_id)
    if not schema:
        raise HTTPException(status_code=404, detail="Schema not found")
    return schema

@app.post("/api/schemas")
def create_or_update_schema(schema_payload: Dict[str, Any]):
    schema_id = schema_payload.get("schema_id")
    if not schema_id:
        raise HTTPException(status_code=400, detail="schema_id is required")
    schema_manager.save_custom_schema(schema_id, schema_payload)
    return {"status": "success", "message": f"Schema '{schema_id}' saved successfully."}

# 6. INGESTION - REALTIME API
class SurveyRecordPayload(BaseModel):
    record_id: Optional[str] = "PLFS-REALTIME-001"
    household_id: Optional[str] = "HH-9999"
    person_id: Optional[int] = 1
    state: Optional[str] = "Maharashtra"
    district: Optional[str] = "Mumbai"
    sector: Optional[str] = "Urban"
    gender: Optional[str] = "Male"
    age: Optional[int] = 28
    marital_status: Optional[str] = "Never Married"
    education_level: Optional[str] = "Graduate"
    activity_code: Optional[int] = 31
    weekly_hours_worked: Optional[float] = 45.0
    monthly_earnings: Optional[float] = 40000.0
    enumerator_id: Optional[str] = "ENUM-REALTIME"
    survey_date: Optional[str] = "2025-08-16"
    schema_id: Optional[str] = "plfs_2024"

@app.post("/api/ingest/realtime")
def ingest_realtime_record(payload: SurveyRecordPayload):
    record_dict = payload.dict()
    schema_id = record_dict.pop("schema_id", "plfs_2024")
    
    # Run evaluation
    res = ml_engine.evaluate_record(record_dict, schema_id=schema_id)
    return {
        "status": "processed",
        "ingestion_channel": "Realtime API",
        "evaluation": res
    }

# 7. INGESTION - BATCH CSV / EXCEL UPLOAD
@app.post("/api/ingest/batch")
async def ingest_batch_file(
    file: UploadFile = File(...),
    schema_id: str = Form("plfs_2024")
):
    global CURRENT_DATASET_DF, CURRENT_EVALUATION_CACHE
    contents = await file.read()
    
    try:
        if file.filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(contents))
        elif file.filename.endswith((".xls", ".xlsx")):
            df = pd.read_excel(io.BytesIO(contents))
        elif file.filename.endswith(".json"):
            df = pd.read_json(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload CSV, Excel, or JSON.")
            
        # Process Batch
        eval_res = ml_engine.evaluate_batch(df, schema_id=schema_id)
        
        # Update cache
        CURRENT_DATASET_DF = df
        CURRENT_EVALUATION_CACHE = eval_res
        
        return {
            "status": "success",
            "filename": file.filename,
            "records_processed": len(df),
            "summary": eval_res["summary"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process batch file: {str(e)}")

# 8. INGESTION - NON-DIGITAL PAPER FORM OCR SCAN
@app.post("/api/ingest/ocr")
async def ingest_ocr_image(
    file: UploadFile = File(...),
    schema_id: str = Form("plfs_2024")
):
    contents = await file.read()
    
    try:
        # Run OCR extraction
        ocr_res = ocr_engine.extract_survey_from_image(contents, filename=file.filename)
        extracted_rec = ocr_res["extracted_record"]
        
        # Run ML Anomaly evaluation on extracted record
        eval_res = ml_engine.evaluate_record(extracted_rec, schema_id=schema_id)
        
        return {
            "status": "success",
            "ingestion_channel": "Non-Digital Paper Form Scan (OCR Engine)",
            "ocr_result": ocr_res,
            "validation_evaluation": eval_res
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR processing failed: {str(e)}")

# 9. MODEL RETRAINING ON HISTORICAL DATASET
@app.post("/api/models/train")
def retrain_models(survey_year: int = Query(2024)):
    global CURRENT_EVALUATION_CACHE
    file_path = f"backend/data/plfs_{survey_year}_historical_baseline.csv"
    
    if not os.path.exists(file_path):
        df_hist = generate_plfs_dataset(num_records=1500, survey_year=survey_year)
    else:
        df_hist = pd.read_csv(file_path)
        
    res = ml_engine.train_baseline_models(df_hist)
    
    # Re-evaluate current cache
    if CURRENT_DATASET_DF is not None:
        CURRENT_EVALUATION_CACHE = ml_engine.evaluate_batch(CURRENT_DATASET_DF)
        
    return {
        "status": "success",
        "message": f"ML & Probabilistic models retrained on PLFS {survey_year} baseline.",
        "training_details": res
    }

# 10. REPORT EXPORTS (PDF & CSV)
@app.get("/api/reports/pdf")
def download_pdf_report():
    if not CURRENT_EVALUATION_CACHE:
        raise HTTPException(status_code=500, detail="Evaluation cache empty")
        
    pdf_bytes = generate_pdf_report(
        CURRENT_EVALUATION_CACHE,
        CURRENT_EVALUATION_CACHE.get("record_evaluations", []),
        CURRENT_EVALUATION_CACHE.get("enumerator_intelligence", [])
    )
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=NSO_eValidate_Supervisor_Report.pdf"}
    )

@app.get("/api/reports/csv")
def download_csv_report():
    if not CURRENT_EVALUATION_CACHE:
        raise HTTPException(status_code=500, detail="Evaluation cache empty")
        
    csv_bytes = generate_csv_export(CURRENT_EVALUATION_CACHE.get("record_evaluations", []))
    
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=NSO_Flagged_Anomalies_Audit.csv"}
    )
