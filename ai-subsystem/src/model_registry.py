import os
import json
from typing import List, Dict, Optional
from datetime import datetime

class ModelRegistry:
    """
    Model registry for versioning and managing ML models
    Similar to MLflow model registry
    """
    
    def __init__(self, registry_path: str = "./models"):
        self.registry_path = registry_path
        self.metadata_file = os.path.join(registry_path, "registry.json")
        self._ensure_registry_exists()
    
    def _ensure_registry_exists(self):
        """Create registry directory and metadata file if they don't exist"""
        os.makedirs(self.registry_path, exist_ok=True)
        
        if not os.path.exists(self.metadata_file):
            self._save_metadata({})
    
    def _load_metadata(self) -> Dict:
        """Load registry metadata"""
        try:
            with open(self.metadata_file, 'r') as f:
                return json.load(f)
        except:
            return {}
    
    def _save_metadata(self, metadata: Dict):
        """Save registry metadata"""
        with open(self.metadata_file, 'w') as f:
            json.dump(metadata, f, indent=2)
    
    def register_model(
        self,
        model_name: str,
        model_path: str,
        version: str,
        metrics: Dict,
        description: str = ""
    ) -> Dict:
        """
        Register a new model version
        
        Args:
            model_name: Name of the model
            model_path: Path to model file
            version: Model version
            metrics: Performance metrics
            description: Model description
            
        Returns:
            Model metadata
        """
        metadata = self._load_metadata()
        
        if model_name not in metadata:
            metadata[model_name] = {
                "versions": [],
                "latest_version": None,
                "production_version": None
            }
        
        model_info = {
            "version": version,
            "path": model_path,
            "metrics": metrics,
            "description": description,
            "registered_at": datetime.now().isoformat(),
            "status": "staging"
        }
        
        metadata[model_name]["versions"].append(model_info)
        metadata[model_name]["latest_version"] = version
        
        self._save_metadata(metadata)
        
        return model_info
    
    def promote_to_production(self, model_name: str, version: str):
        """
        Promote a model version to production
        """
        metadata = self._load_metadata()
        
        if model_name not in metadata:
            raise ValueError(f"Model {model_name} not found")
        
        # Update version status
        for model_info in metadata[model_name]["versions"]:
            if model_info["version"] == version:
                model_info["status"] = "production"
                model_info["promoted_at"] = datetime.now().isoformat()
            elif model_info["status"] == "production":
                model_info["status"] = "archived"
        
        metadata[model_name]["production_version"] = version
        
        self._save_metadata(metadata)
    
    def get_model(self, model_name: str, version: Optional[str] = None) -> Dict:
        """
        Get model information
        
        Args:
            model_name: Name of the model
            version: Specific version (defaults to production version)
            
        Returns:
            Model metadata
        """
        metadata = self._load_metadata()
        
        if model_name not in metadata:
            raise ValueError(f"Model {model_name} not found")
        
        if version is None:
            version = metadata[model_name]["production_version"]
            if version is None:
                version = metadata[model_name]["latest_version"]
        
        for model_info in metadata[model_name]["versions"]:
            if model_info["version"] == version:
                return model_info
        
        raise ValueError(f"Version {version} not found for model {model_name}")
    
    def list_models(self) -> List[Dict]:
        """
        List all registered models
        """
        metadata = self._load_metadata()
        
        models = []
        for model_name, model_data in metadata.items():
            models.append({
                "name": model_name,
                "latest_version": model_data["latest_version"],
                "production_version": model_data["production_version"],
                "total_versions": len(model_data["versions"])
            })
        
        return models
    
    def get_model_versions(self, model_name: str) -> List[Dict]:
        """
        Get all versions of a model
        """
        metadata = self._load_metadata()
        
        if model_name not in metadata:
            raise ValueError(f"Model {model_name} not found")
        
        return metadata[model_name]["versions"]
    
    def delete_model_version(self, model_name: str, version: str):
        """
        Delete a specific model version
        """
        metadata = self._load_metadata()
        
        if model_name not in metadata:
            raise ValueError(f"Model {model_name} not found")
        
        metadata[model_name]["versions"] = [
            v for v in metadata[model_name]["versions"]
            if v["version"] != version
        ]
        
        # Update latest version if needed
        if metadata[model_name]["latest_version"] == version:
            if metadata[model_name]["versions"]:
                metadata[model_name]["latest_version"] = \
                    metadata[model_name]["versions"][-1]["version"]
            else:
                metadata[model_name]["latest_version"] = None
        
        # Update production version if needed
        if metadata[model_name]["production_version"] == version:
            metadata[model_name]["production_version"] = None
        
        self._save_metadata(metadata)
