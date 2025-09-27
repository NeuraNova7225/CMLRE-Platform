"""
CMLRE ML Services - Main FastAPI Application
Provides AI/ML services for marine ecosystem analysis
"""

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
from contextlib import asynccontextmanager
import logging
from typing import Optional, Dict, Any, List
import asyncio
import uuid
from datetime import datetime

# Import service modules
from services.taxonomy_classifier import TaxonomyClassifier
from services.otolith_analyzer import OtolithAnalyzer
from services.edna_matcher import EDNAMatcher
from services.model_manager import ModelManager
from services.job_manager import JobManager
from models.schemas import (
    ClassificationRequest, ClassificationResponse,
    OtolithAnalysisRequest, OtolithAnalysisResponse,
    EDNASearchRequest, EDNASearchResponse,
    ModelStatus, JobStatus
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global service instances
taxonomy_classifier = None
otolith_analyzer = None
edna_matcher = None
model_manager = None
job_manager = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    global taxonomy_classifier, otolith_analyzer, edna_matcher, model_manager, job_manager
    
    logger.info("Starting CMLRE ML Services...")
    
    try:
        # Initialize model manager
        model_manager = ModelManager()
        await model_manager.initialize()
        
        # Initialize job manager
        job_manager = JobManager()
        
        # Initialize ML services
        taxonomy_classifier = TaxonomyClassifier()
        otolith_analyzer = OtolithAnalyzer()
        edna_matcher = EDNAMatcher()
        
        # Load models
        await asyncio.gather(
            taxonomy_classifier.load_model(),
            otolith_analyzer.load_model(),
            edna_matcher.load_model()
        )
        
        logger.info("All ML services initialized successfully")
        
    except Exception as e:
        logger.error(f"Failed to initialize ML services: {e}")
        raise
    
    yield
    
    logger.info("Shutting down CMLRE ML Services...")

# Create FastAPI app
app = FastAPI(
    title="CMLRE ML Services",
    description="AI/ML services for marine ecosystem analysis",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "CMLRE ML Services API",
        "version": "1.0.0",
        "status": "operational",
        "services": {
            "taxonomy_classifier": "available",
            "otolith_analyzer": "available", 
            "edna_matcher": "available"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Check service availability
        services_status = {
            "taxonomy_classifier": taxonomy_classifier.is_ready() if taxonomy_classifier else False,
            "otolith_analyzer": otolith_analyzer.is_ready() if otolith_analyzer else False,
            "edna_matcher": edna_matcher.is_ready() if edna_matcher else False
        }
        
        all_ready = all(services_status.values())
        
        return {
            "status": "healthy" if all_ready else "degraded",
            "timestamp": datetime.utcnow().isoformat(),
            "services": services_status
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }
        )

@app.post("/classify", response_model=ClassificationResponse)
async def classify_text(request: ClassificationRequest):
    """Classify text using taxonomy classifier"""
    if not taxonomy_classifier or not taxonomy_classifier.is_ready():
        raise HTTPException(status_code=503, detail="Taxonomy classifier not available")
    
    try:
        # Create job for tracking
        job_id = str(uuid.uuid4())
        job_manager.create_job(job_id, "classification", request.dict())
        
        # Perform classification
        result = await taxonomy_classifier.classify(
            text=request.text,
            model_type=request.model_type,
            confidence_threshold=request.confidence_threshold
        )
        
        # Update job status
        job_manager.update_job(job_id, "completed", result)
        
        return ClassificationResponse(
            job_id=job_id,
            input_text=request.text,
            predictions=result["predictions"],
            confidence_scores=result["confidence_scores"],
            processing_time=result["processing_time"],
            model_info=result["model_info"]
        )
        
    except Exception as e:
        logger.error(f"Classification failed: {e}")
        if job_id:
            job_manager.update_job(job_id, "failed", {"error": str(e)})
        raise HTTPException(status_code=500, detail=f"Classification failed: {str(e)}")

@app.post("/otolith/analyze", response_model=OtolithAnalysisResponse)
async def analyze_otolith(
    image: UploadFile = File(...),
    analysis_type: str = Form("all"),
    species_hint: Optional[str] = Form(None)
):
    """Analyze otolith image using computer vision"""
    if not otolith_analyzer or not otolith_analyzer.is_ready():
        raise HTTPException(status_code=503, detail="Otolith analyzer not available")
    
    try:
        # Validate file type
        if not image.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Create job for tracking
        job_id = str(uuid.uuid4())
        job_manager.create_job(job_id, "otolith_analysis", {
            "filename": image.filename,
            "analysis_type": analysis_type,
            "species_hint": species_hint
        })
        
        # Read image data
        image_data = await image.read()
        
        # Perform analysis
        result = await otolith_analyzer.analyze(
            image_data=image_data,
            analysis_type=analysis_type,
            species_hint=species_hint
        )
        
        # Update job status
        job_manager.update_job(job_id, "completed", result)
        
        return OtolithAnalysisResponse(
            job_id=job_id,
            filename=image.filename,
            analysis_type=analysis_type,
            results=result["analysis_results"],
            measurements=result["measurements"],
            species_prediction=result["species_prediction"],
            confidence_score=result["confidence_score"],
            processing_time=result["processing_time"]
        )
        
    except Exception as e:
        logger.error(f"Otolith analysis failed: {e}")
        if job_id:
            job_manager.update_job(job_id, "failed", {"error": str(e)})
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/edna/search", response_model=EDNASearchResponse)
async def search_edna(request: EDNASearchRequest):
    """Search eDNA sequences for species identification"""
    if not edna_matcher or not edna_matcher.is_ready():
        raise HTTPException(status_code=503, detail="eDNA matcher not available")
    
    try:
        # Create job for tracking
        job_id = str(uuid.uuid4())
        job_manager.create_job(job_id, "edna_search", request.dict())
        
        # Perform sequence search
        result = await edna_matcher.search(
            sequence=request.sequence,
            database=request.database,
            similarity_threshold=request.similarity_threshold,
            max_results=request.max_results
        )
        
        # Update job status
        job_manager.update_job(job_id, "completed", result)
        
        return EDNASearchResponse(
            job_id=job_id,
            sequence_length=len(request.sequence),
            database=request.database,
            matches=result["matches"],
            total_matches=result["total_matches"],
            processing_time=result["processing_time"],
            search_info=result["search_info"]
        )
        
    except Exception as e:
        logger.error(f"eDNA search failed: {e}")
        if job_id:
            job_manager.update_job(job_id, "failed", {"error": str(e)})
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@app.get("/models/status", response_model=Dict[str, ModelStatus])
async def get_model_status():
    """Get status of all ML models"""
    try:
        status = {}
        
        if taxonomy_classifier:
            status["taxonomy_classifier"] = ModelStatus(
                name="Taxonomy Classifier",
                version="1.0.0",
                status="ready" if taxonomy_classifier.is_ready() else "loading",
                accuracy=0.92,
                last_updated="2024-01-01T00:00:00Z"
            )
        
        if otolith_analyzer:
            status["otolith_analyzer"] = ModelStatus(
                name="Otolith Analyzer",
                version="1.0.0", 
                status="ready" if otolith_analyzer.is_ready() else "loading",
                accuracy=0.88,
                last_updated="2024-01-01T00:00:00Z"
            )
        
        if edna_matcher:
            status["edna_matcher"] = ModelStatus(
                name="eDNA Matcher",
                version="1.0.0",
                status="ready" if edna_matcher.is_ready() else "loading", 
                accuracy=0.95,
                last_updated="2024-01-01T00:00:00Z"
            )
        
        return status
        
    except Exception as e:
        logger.error(f"Failed to get model status: {e}")
        raise HTTPException(status_code=500, detail="Failed to get model status")

@app.get("/jobs/{job_id}", response_model=JobStatus)
async def get_job_status(job_id: str):
    """Get status of a specific job"""
    try:
        job = job_manager.get_job(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        return JobStatus(**job)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get job status: {e}")
        raise HTTPException(status_code=500, detail="Failed to get job status")

@app.get("/jobs")
async def list_jobs(limit: int = 50, offset: int = 0):
    """List recent jobs"""
    try:
        jobs = job_manager.list_jobs(limit=limit, offset=offset)
        return {
            "jobs": jobs,
            "total": job_manager.get_total_jobs(),
            "limit": limit,
            "offset": offset
        }
        
    except Exception as e:
        logger.error(f"Failed to list jobs: {e}")
        raise HTTPException(status_code=500, detail="Failed to list jobs")

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
