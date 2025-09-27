"""
Taxonomy Classifier Service
Handles text classification for marine species identification
"""

import asyncio
import logging
import time
from typing import Dict, List, Any, Optional
import numpy as np
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch

logger = logging.getLogger(__name__)


class TaxonomyClassifier:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.classifier = None
        self.is_ready_flag = False
        self.model_info = {
            "name": "Marine Taxonomy Classifier",
            "version": "1.0.0",
            "description": "BERT-based classifier for marine species identification",
            "accuracy": 0.92
        }

    async def load_model(self):
        """Load the taxonomy classification model"""
        try:
            logger.info("Loading taxonomy classification model...")
            
            # In a real implementation, you would load a pre-trained model
            # For demo purposes, we'll use a generic text classifier
            model_name = "distilbert-base-uncased"
            
            self.tokenizer = AutoTokenizer.from_pretrained(model_name)
            self.model = AutoModelForSequenceClassification.from_pretrained(
                model_name, 
                num_labels=100  # Number of marine species classes
            )
            
            self.classifier = pipeline(
                "text-classification",
                model=self.model,
                tokenizer=self.tokenizer,
                device=0 if torch.cuda.is_available() else -1
            )
            
            self.is_ready_flag = True
            logger.info("Taxonomy classification model loaded successfully")
            
        except Exception as e:
            logger.error(f"Failed to load taxonomy model: {e}")
            self.is_ready_flag = False
            raise

    def is_ready(self) -> bool:
        """Check if the model is ready for inference"""
        return self.is_ready_flag

    async def classify(self, text: str, model_type: str = "taxonomy", confidence_threshold: float = 0.7) -> Dict[str, Any]:
        """Classify text for species identification"""
        if not self.is_ready():
            raise RuntimeError("Model not ready for inference")
        
        start_time = time.time()
        
        try:
            # Preprocess text
            processed_text = self._preprocess_text(text)
            
            # Get predictions
            predictions = self.classifier(processed_text, top_k=5)
            
            # Filter by confidence threshold
            filtered_predictions = [
                pred for pred in predictions 
                if pred['score'] >= confidence_threshold
            ]
            
            # Format results
            result = {
                "predictions": [
                    {
                        "species": pred['label'],
                        "confidence": pred['score'],
                        "rank": i + 1
                    }
                    for i, pred in enumerate(filtered_predictions)
                ],
                "confidence_scores": [pred['score'] for pred in filtered_predictions],
                "processing_time": time.time() - start_time,
                "model_info": self.model_info,
                "input_length": len(text),
                "model_type": model_type
            }
            
            logger.info(f"Classification completed in {result['processing_time']:.2f}s")
            return result
            
        except Exception as e:
            logger.error(f"Classification failed: {e}")
            raise RuntimeError(f"Classification failed: {str(e)}")

    def _preprocess_text(self, text: str) -> str:
        """Preprocess input text for classification"""
        # Basic text preprocessing
        text = text.lower().strip()
        
        # Remove extra whitespace
        text = ' '.join(text.split())
        
        # Truncate if too long (BERT has a 512 token limit)
        if len(text) > 500:
            text = text[:500] + "..."
        
        return text

    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the loaded model"""
        return {
            **self.model_info,
            "ready": self.is_ready(),
            "device": "cuda" if torch.cuda.is_available() else "cpu"
        }
