"""
Job Manager Service
Handles tracking and management of ML processing jobs
"""

import asyncio
import logging
import uuid
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from collections import defaultdict
import json

logger = logging.getLogger(__name__)


class JobManager:
    def __init__(self):
        self.jobs = {}
        self.job_history = defaultdict(list)
        self.max_history_size = 1000
        
    def create_job(self, job_id: str, job_type: str, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new job"""
        try:
            job = {
                "job_id": job_id,
                "job_type": job_type,
                "status": "pending",
                "created_at": datetime.utcnow(),
                "started_at": None,
                "completed_at": None,
                "progress": 0.0,
                "input_data": input_data,
                "result": None,
                "error": None,
                "metadata": {
                    "user_id": input_data.get("user_id"),
                    "priority": "normal"
                }
            }
            
            self.jobs[job_id] = job
            self.job_history[job_type].append(job_id)
            
            # Cleanup old history
            if len(self.job_history[job_type]) > self.max_history_size:
                old_job_id = self.job_history[job_type].pop(0)
                if old_job_id in self.jobs:
                    del self.jobs[old_job_id]
            
            logger.info(f"Created job {job_id} of type {job_type}")
            return job
            
        except Exception as e:
            logger.error(f"Failed to create job {job_id}: {e}")
            raise

    def update_job(self, job_id: str, status: str, result: Optional[Dict[str, Any]] = None, error: Optional[str] = None, progress: Optional[float] = None) -> bool:
        """Update job status and result"""
        try:
            if job_id not in self.jobs:
                logger.warning(f"Job {job_id} not found")
                return False
            
            job = self.jobs[job_id]
            job["status"] = status
            
            if status == "processing" and job["started_at"] is None:
                job["started_at"] = datetime.utcnow()
            elif status in ["completed", "failed"]:
                job["completed_at"] = datetime.utcnow()
            
            if result is not None:
                job["result"] = result
            
            if error is not None:
                job["error"] = error
            
            if progress is not None:
                job["progress"] = max(0.0, min(1.0, progress))
            
            logger.info(f"Updated job {job_id} to status {status}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to update job {job_id}: {e}")
            return False

    def get_job(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Get job information"""
        return self.jobs.get(job_id)

    def list_jobs(self, job_type: Optional[str] = None, status: Optional[str] = None, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        """List jobs with optional filtering"""
        try:
            jobs = list(self.jobs.values())
            
            # Filter by job type
            if job_type:
                jobs = [job for job in jobs if job["job_type"] == job_type]
            
            # Filter by status
            if status:
                jobs = [job for job in jobs if job["status"] == status]
            
            # Sort by creation time (newest first)
            jobs.sort(key=lambda x: x["created_at"], reverse=True)
            
            # Apply pagination
            return jobs[offset:offset + limit]
            
        except Exception as e:
            logger.error(f"Failed to list jobs: {e}")
            return []

    def get_total_jobs(self) -> int:
        """Get total number of jobs"""
        return len(self.jobs)

    def get_job_statistics(self) -> Dict[str, Any]:
        """Get job statistics"""
        try:
            stats = {
                "total_jobs": len(self.jobs),
                "by_status": defaultdict(int),
                "by_type": defaultdict(int),
                "recent_activity": 0
            }
            
            recent_cutoff = datetime.utcnow() - timedelta(hours=24)
            
            for job in self.jobs.values():
                stats["by_status"][job["status"]] += 1
                stats["by_type"][job["job_type"]] += 1
                
                if job["created_at"] > recent_cutoff:
                    stats["recent_activity"] += 1
            
            return dict(stats)
            
        except Exception as e:
            logger.error(f"Failed to get job statistics: {e}")
            return {}

    def cleanup_old_jobs(self, max_age_hours: int = 24) -> int:
        """Clean up old completed jobs"""
        try:
            cutoff_time = datetime.utcnow() - timedelta(hours=max_age_hours)
            jobs_to_remove = []
            
            for job_id, job in self.jobs.items():
                if (job["status"] in ["completed", "failed"] and 
                    job["completed_at"] and 
                    job["completed_at"] < cutoff_time):
                    jobs_to_remove.append(job_id)
            
            for job_id in jobs_to_remove:
                del self.jobs[job_id]
                # Remove from history
                for job_type, history in self.job_history.items():
                    if job_id in history:
                        history.remove(job_id)
            
            logger.info(f"Cleaned up {len(jobs_to_remove)} old jobs")
            return len(jobs_to_remove)
            
        except Exception as e:
            logger.error(f"Failed to cleanup old jobs: {e}")
            return 0

    def get_job_queue_status(self) -> Dict[str, Any]:
        """Get current job queue status"""
        try:
            queue_status = {
                "pending": 0,
                "processing": 0,
                "completed": 0,
                "failed": 0,
                "total": len(self.jobs)
            }
            
            for job in self.jobs.values():
                status = job["status"]
                if status in queue_status:
                    queue_status[status] += 1
            
            return queue_status
            
        except Exception as e:
            logger.error(f"Failed to get queue status: {e}")
            return {}

    def cancel_job(self, job_id: str) -> bool:
        """Cancel a pending or processing job"""
        try:
            if job_id not in self.jobs:
                return False
            
            job = self.jobs[job_id]
            if job["status"] in ["pending", "processing"]:
                job["status"] = "cancelled"
                job["completed_at"] = datetime.utcnow()
                logger.info(f"Cancelled job {job_id}")
                return True
            
            return False
            
        except Exception as e:
            logger.error(f"Failed to cancel job {job_id}: {e}")
            return False

    def get_job_history(self, job_type: str, limit: int = 100) -> List[str]:
        """Get job history for a specific type"""
        return self.job_history.get(job_type, [])[-limit:]

    def export_job_data(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Export job data for analysis"""
        job = self.jobs.get(job_id)
        if not job:
            return None
        
        # Create a copy without sensitive data
        export_data = {
            "job_id": job["job_id"],
            "job_type": job["job_type"],
            "status": job["status"],
            "created_at": job["created_at"].isoformat(),
            "started_at": job["started_at"].isoformat() if job["started_at"] else None,
            "completed_at": job["completed_at"].isoformat() if job["completed_at"] else None,
            "progress": job["progress"],
            "processing_time": None,
            "result_summary": None,
            "error": job["error"]
        }
        
        # Calculate processing time
        if job["started_at"] and job["completed_at"]:
            export_data["processing_time"] = (job["completed_at"] - job["started_at"]).total_seconds()
        
        # Create result summary
        if job["result"]:
            export_data["result_summary"] = {
                "has_results": True,
                "result_keys": list(job["result"].keys()) if isinstance(job["result"], dict) else None
            }
        
        return export_data
