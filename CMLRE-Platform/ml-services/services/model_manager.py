"""
Model Manager Service
Handles loading, updating, and managing ML models
"""

import asyncio
import logging
import os
import json
from typing import Dict, List, Any, Optional
from datetime import datetime
import aiofiles

logger = logging.getLogger(__name__)


class ModelManager:
    def __init__(self):
        self.models = {}
        self.model_configs = {}
        self.model_status = {}
        self.models_dir = os.getenv("MODELS_DIR", "./models")
        
    async def initialize(self):
        """Initialize the model manager"""
        try:
            logger.info("Initializing model manager...")
            
            # Create models directory if it doesn't exist
            os.makedirs(self.models_dir, exist_ok=True)
            
            # Load model configurations
            await self._load_model_configs()
            
            # Initialize model status
            self._initialize_model_status()
            
            logger.info("Model manager initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize model manager: {e}")
            raise

    async def _load_model_configs(self):
        """Load model configurations from files"""
        config_file = os.path.join(self.models_dir, "model_configs.json")
        
        if os.path.exists(config_file):
            try:
                async with aiofiles.open(config_file, 'r') as f:
                    content = await f.read()
                    self.model_configs = json.loads(content)
            except Exception as e:
                logger.warning(f"Failed to load model configs: {e}")
                self.model_configs = self._get_default_configs()
        else:
            self.model_configs = self._get_default_configs()
            await self._save_model_configs()

    def _get_default_configs(self) -> Dict[str, Any]:
        """Get default model configurations"""
        return {
            "taxonomy_classifier": {
                "name": "Marine Taxonomy Classifier",
                "version": "1.0.0",
                "type": "text_classification",
                "framework": "transformers",
                "model_path": "distilbert-base-uncased",
                "accuracy": 0.92,
                "last_updated": "2024-01-01T00:00:00Z",
                "status": "ready"
            },
            "otolith_analyzer": {
                "name": "Otolith Morphology Analyzer",
                "version": "1.0.0",
                "type": "computer_vision",
                "framework": "torch",
                "model_path": "resnet50",
                "accuracy": 0.88,
                "last_updated": "2024-01-01T00:00:00Z",
                "status": "ready"
            },
            "edna_matcher": {
                "name": "eDNA Sequence Matcher",
                "version": "1.0.0",
                "type": "sequence_analysis",
                "framework": "biopython",
                "model_path": "blast",
                "accuracy": 0.95,
                "last_updated": "2024-01-01T00:00:00Z",
                "status": "ready"
            }
        }

    def _initialize_model_status(self):
        """Initialize model status tracking"""
        for model_id, config in self.model_configs.items():
            self.model_status[model_id] = {
                "status": "loading",
                "last_check": datetime.utcnow().isoformat(),
                "error": None,
                "performance_metrics": {
                    "accuracy": config.get("accuracy", 0.0),
                    "inference_time": 0.0,
                    "memory_usage": 0.0
                }
            }

    async def _save_model_configs(self):
        """Save model configurations to file"""
        config_file = os.path.join(self.models_dir, "model_configs.json")
        try:
            async with aiofiles.open(config_file, 'w') as f:
                await f.write(json.dumps(self.model_configs, indent=2))
        except Exception as e:
            logger.error(f"Failed to save model configs: {e}")

    async def load_model(self, model_id: str) -> bool:
        """Load a specific model"""
        try:
            if model_id not in self.model_configs:
                raise ValueError(f"Unknown model: {model_id}")
            
            config = self.model_configs[model_id]
            self.model_status[model_id]["status"] = "loading"
            
            # Simulate model loading
            await asyncio.sleep(1)
            
            # Update status
            self.model_status[model_id].update({
                "status": "ready",
                "last_check": datetime.utcnow().isoformat(),
                "error": None
            })
            
            logger.info(f"Model {model_id} loaded successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to load model {model_id}: {e}")
            self.model_status[model_id].update({
                "status": "error",
                "error": str(e),
                "last_check": datetime.utcnow().isoformat()
            })
            return False

    async def unload_model(self, model_id: str) -> bool:
        """Unload a specific model"""
        try:
            if model_id in self.model_status:
                self.model_status[model_id]["status"] = "unloaded"
                logger.info(f"Model {model_id} unloaded successfully")
                return True
            return False
            
        except Exception as e:
            logger.error(f"Failed to unload model {model_id}: {e}")
            return False

    def get_model_status(self, model_id: str) -> Optional[Dict[str, Any]]:
        """Get status of a specific model"""
        return self.model_status.get(model_id)

    def get_all_model_status(self) -> Dict[str, Dict[str, Any]]:
        """Get status of all models"""
        return self.model_status.copy()

    async def update_model(self, model_id: str, new_config: Dict[str, Any]) -> bool:
        """Update model configuration"""
        try:
            if model_id not in self.model_configs:
                raise ValueError(f"Unknown model: {model_id}")
            
            # Update configuration
            self.model_configs[model_id].update(new_config)
            self.model_configs[model_id]["last_updated"] = datetime.utcnow().isoformat()
            
            # Save updated configs
            await self._save_model_configs()
            
            logger.info(f"Model {model_id} configuration updated")
            return True
            
        except Exception as e:
            logger.error(f"Failed to update model {model_id}: {e}")
            return False

    async def get_model_info(self, model_id: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a model"""
        if model_id not in self.model_configs:
            return None
        
        config = self.model_configs[model_id]
        status = self.model_status.get(model_id, {})
        
        return {
            **config,
            "status": status.get("status", "unknown"),
            "last_check": status.get("last_check"),
            "error": status.get("error"),
            "performance_metrics": status.get("performance_metrics", {})
        }

    async def health_check(self) -> Dict[str, Any]:
        """Perform health check on all models"""
        health_status = {
            "overall_status": "healthy",
            "models": {},
            "timestamp": datetime.utcnow().isoformat()
        }
        
        for model_id in self.model_configs.keys():
            status = self.model_status.get(model_id, {})
            model_status = status.get("status", "unknown")
            
            health_status["models"][model_id] = {
                "status": model_status,
                "ready": model_status == "ready",
                "last_check": status.get("last_check"),
                "error": status.get("error")
            }
            
            if model_status not in ["ready", "loading"]:
                health_status["overall_status"] = "degraded"
        
        return health_status

    async def cleanup(self):
        """Cleanup resources"""
        try:
            # Unload all models
            for model_id in list(self.model_status.keys()):
                await self.unload_model(model_id)
            
            logger.info("Model manager cleanup completed")
            
        except Exception as e:
            logger.error(f"Error during model manager cleanup: {e}")
