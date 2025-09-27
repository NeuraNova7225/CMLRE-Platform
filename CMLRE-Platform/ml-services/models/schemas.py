"""
Pydantic schemas for ML services API
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime
from enum import Enum


class ModelType(str, Enum):
    TAXONOMY = "taxonomy"
    MORPHOLOGY = "morphology"
    BEHAVIOR = "behavior"


class AnalysisType(str, Enum):
    SHAPE = "shape"
    MORPHOMETRY = "morphometry"
    AGE = "age"
    ALL = "all"


class DatabaseType(str, Enum):
    NCBI = "ncbi"
    BOLD = "bold"
    UNITE = "unite"
    ALL = "all"


class ClassificationRequest(BaseModel):
    text: str = Field(..., min_length=10, max_length=5000, description="Text to classify")
    model_type: ModelType = Field(default=ModelType.TAXONOMY, description="Type of classification model")
    confidence_threshold: float = Field(default=0.7, ge=0.0, le=1.0, description="Minimum confidence threshold")


class ClassificationResponse(BaseModel):
    job_id: str = Field(..., description="Unique job identifier")
    input_text: str = Field(..., description="Input text that was classified")
    predictions: List[Dict[str, Any]] = Field(..., description="Classification predictions")
    confidence_scores: List[float] = Field(..., description="Confidence scores for predictions")
    processing_time: float = Field(..., description="Processing time in seconds")
    model_info: Dict[str, Any] = Field(..., description="Information about the model used")


class OtolithAnalysisRequest(BaseModel):
    analysis_type: AnalysisType = Field(default=AnalysisType.ALL, description="Type of analysis to perform")
    species_hint: Optional[str] = Field(None, description="Optional species hint for better analysis")


class OtolithAnalysisResponse(BaseModel):
    job_id: str = Field(..., description="Unique job identifier")
    filename: str = Field(..., description="Name of the analyzed file")
    analysis_type: str = Field(..., description="Type of analysis performed")
    results: Dict[str, Any] = Field(..., description="Analysis results")
    measurements: Dict[str, float] = Field(..., description="Morphometric measurements")
    species_prediction: Optional[str] = Field(None, description="Predicted species")
    confidence_score: float = Field(..., ge=0.0, le=1.0, description="Confidence score for prediction")
    processing_time: float = Field(..., description="Processing time in seconds")


class EDNASearchRequest(BaseModel):
    sequence: str = Field(..., min_length=20, max_length=10000, description="DNA sequence to search")
    database: DatabaseType = Field(default=DatabaseType.ALL, description="Database to search")
    similarity_threshold: float = Field(default=0.95, ge=0.7, le=1.0, description="Minimum similarity threshold")
    max_results: int = Field(default=10, ge=1, le=100, description="Maximum number of results to return")


class EDNASearchResponse(BaseModel):
    job_id: str = Field(..., description="Unique job identifier")
    sequence_length: int = Field(..., description="Length of the input sequence")
    database: str = Field(..., description="Database that was searched")
    matches: List[Dict[str, Any]] = Field(..., description="Search result matches")
    total_matches: int = Field(..., description="Total number of matches found")
    processing_time: float = Field(..., description="Processing time in seconds")
    search_info: Dict[str, Any] = Field(..., description="Information about the search performed")


class ModelStatus(BaseModel):
    name: str = Field(..., description="Model name")
    version: str = Field(..., description="Model version")
    status: str = Field(..., description="Model status (ready, loading, offline)")
    accuracy: float = Field(..., ge=0.0, le=1.0, description="Model accuracy")
    last_updated: str = Field(..., description="Last update timestamp")


class JobStatus(BaseModel):
    job_id: str = Field(..., description="Unique job identifier")
    job_type: str = Field(..., description="Type of job")
    status: str = Field(..., description="Job status (pending, processing, completed, failed)")
    created_at: datetime = Field(..., description="Job creation timestamp")
    started_at: Optional[datetime] = Field(None, description="Job start timestamp")
    completed_at: Optional[datetime] = Field(None, description="Job completion timestamp")
    progress: float = Field(default=0.0, ge=0.0, le=1.0, description="Job progress (0-1)")
    result: Optional[Dict[str, Any]] = Field(None, description="Job result data")
    error: Optional[str] = Field(None, description="Error message if job failed")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional job metadata")
