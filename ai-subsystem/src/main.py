from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os
from dotenv import load_dotenv

from preprocessing import ImagePreprocessor
from models.anomaly_detector import AnomalyDetector
from model_registry import ModelRegistry

load_dotenv()

app = FastAPI(
    title="PharmaVerify AI Service",
    description="AI-powered packaging verification and anomaly detection",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
preprocessor = ImagePreprocessor()
anomaly_detector = AnomalyDetector()
model_registry = ModelRegistry()

class AnalysisResponse(BaseModel):
    score: float
    confidence: float
    anomalyDetected: bool
    anomalies: List[str]
    packagingScore: int
    boundingBoxes: Optional[List[dict]] = None
    processingTimeMs: int

class HealthResponse(BaseModel):
    status: str
    model_version: str
    models_loaded: int

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_version": anomaly_detector.model_version,
        "models_loaded": len(model_registry.list_models())
    }

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_packaging(
    image: UploadFile = File(...),
    product_id: Optional[str] = None
):
    """
    Analyze packaging image for authenticity and anomalies
    """
    import time
    start_time = time.time()
    
    try:
        # Read and preprocess image
        image_data = await image.read()
        processed_image = preprocessor.preprocess(image_data)
        
        # Run anomaly detection
        result = anomaly_detector.detect(processed_image, product_id)
        
        # Calculate processing time
        processing_time = int((time.time() - start_time) * 1000)
        
        return {
            "score": result["authenticity_score"],
            "confidence": result["confidence"],
            "anomalyDetected": result["anomaly_detected"],
            "anomalies": result["anomalies"],
            "packagingScore": result["packaging_score"],
            "boundingBoxes": result.get("bounding_boxes"),
            "processingTimeMs": processing_time
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.get("/analysis/{product_id}")
async def get_analysis_history(product_id: str):
    """
    Get historical AI analysis for a product
    """
    # In production, query from database
    return {
        "productId": product_id,
        "analysisCount": 0,
        "averageScore": 0.0,
        "recentAnalyses": []
    }

@app.post("/models/train")
async def trigger_training(
    dataset_path: str,
    model_name: str
):
    """
    Trigger model training (admin only)
    """
    # In production, add authentication and queue training job
    return {
        "status": "training_queued",
        "model_name": model_name,
        "dataset_path": dataset_path
    }

@app.get("/models")
async def list_models():
    """
    List available models
    """
    return {
        "models": model_registry.list_models()
    }

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("ENV") == "development"
    )
