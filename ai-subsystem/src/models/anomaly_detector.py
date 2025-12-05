import numpy as np
import tensorflow as tf
from typing import List, Dict, Optional
import os

class AnomalyDetector:
    """
    CV model for pharmaceutical packaging anomaly detection
    """
    
    def __init__(self, model_path: Optional[str] = None):
        self.model_version = "1.0.0"
        self.model = self._load_model(model_path)
        self.anomaly_threshold = 0.7
        
        # Known anomaly patterns
        self.anomaly_patterns = [
            "blurred_text",
            "color_mismatch",
            "missing_hologram",
            "damaged_seal",
            "incorrect_logo",
            "tampered_packaging",
            "poor_print_quality",
            "missing_batch_number"
        ]
    
    def _load_model(self, model_path: Optional[str]):
        """
        Load the anomaly detection model
        """
        if model_path and os.path.exists(model_path):
            return tf.keras.models.load_model(model_path)
        
        # Create a simple CNN model for demonstration
        # In production, use a pre-trained model or custom architecture
        model = tf.keras.Sequential([
            tf.keras.layers.Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
            tf.keras.layers.MaxPooling2D((2, 2)),
            tf.keras.layers.Conv2D(64, (3, 3), activation='relu'),
            tf.keras.layers.Flatten(),
            tf.keras.layers.Dense(64, activation='relu'),
            tf.keras.layers.Dropout(0.5),
            tf.keras.layers.Dense(len(self.anomaly_patterns), activation='sigmoid')
        ])
        
        return model
    
    def detect(self, image: np.ndarray, product_id: Optional[str] = None) -> Dict:
        """
        Detect anomalies in packaging image
        
        Args:
            image: Preprocessed image array
            product_id: Optional product ID for context
            
        Returns:
            Detection results with anomalies and confidence scores
        """
        # Expand dimensions for batch processing
        image_batch = np.expand_dims(image, axis=0)
        
        # Run inference
        predictions = self.model.predict(image_batch, verbose=0)[0]
        
        # Identify anomalies
        detected_anomalies = []
        anomaly_scores = []
        
        for idx, score in enumerate(predictions):
            if score > self.anomaly_threshold:
                detected_anomalies.append(self.anomaly_patterns[idx])
                anomaly_scores.append(float(score))
        
        # Calculate overall scores
        max_anomaly_score = float(np.max(predictions)) if len(predictions) > 0 else 0.0
        authenticity_score = 1.0 - max_anomaly_score
        confidence = self._calculate_confidence(predictions)
        packaging_score = int(authenticity_score * 100)
        
        # Generate bounding boxes for detected anomalies
        bounding_boxes = self._generate_bounding_boxes(image, detected_anomalies)
        
        return {
            "authenticity_score": float(authenticity_score),
            "confidence": float(confidence),
            "anomaly_detected": len(detected_anomalies) > 0,
            "anomalies": detected_anomalies,
            "anomaly_scores": anomaly_scores,
            "packaging_score": packaging_score,
            "bounding_boxes": bounding_boxes
        }
    
    def _calculate_confidence(self, predictions: np.ndarray) -> float:
        """
        Calculate confidence score based on prediction distribution
        """
        # Use entropy to measure confidence
        # Lower entropy = higher confidence
        epsilon = 1e-10
        predictions_clipped = np.clip(predictions, epsilon, 1 - epsilon)
        entropy = -np.sum(predictions_clipped * np.log(predictions_clipped))
        
        # Normalize to 0-1 range
        max_entropy = -np.log(1.0 / len(predictions))
        confidence = 1.0 - (entropy / max_entropy)
        
        return float(np.clip(confidence, 0, 1))
    
    def _generate_bounding_boxes(
        self, 
        image: np.ndarray, 
        anomalies: List[str]
    ) -> List[Dict]:
        """
        Generate bounding boxes for detected anomalies
        In production, use object detection model (YOLO, Faster R-CNN, etc.)
        """
        boxes = []
        
        # Mock implementation - in production, use actual object detection
        height, width = image.shape[:2]
        
        for idx, anomaly in enumerate(anomalies):
            # Generate mock bounding box
            x = int(width * 0.1 * (idx + 1))
            y = int(height * 0.1 * (idx + 1))
            w = int(width * 0.2)
            h = int(height * 0.2)
            
            boxes.append({
                "x": x,
                "y": y,
                "width": w,
                "height": h,
                "label": anomaly,
                "confidence": 0.85
            })
        
        return boxes
    
    def explain_prediction(self, image: np.ndarray) -> Dict:
        """
        Generate explainability outputs using Grad-CAM or similar
        """
        # Simplified explainability - in production, implement Grad-CAM
        return {
            "method": "grad_cam",
            "heatmap": None,  # Would contain actual heatmap
            "top_features": [
                {"feature": "text_clarity", "importance": 0.85},
                {"feature": "color_consistency", "importance": 0.72},
                {"feature": "seal_integrity", "importance": 0.68}
            ]
        }
