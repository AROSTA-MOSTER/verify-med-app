import cv2
import numpy as np
from PIL import Image
import io
from typing import Union

class ImagePreprocessor:
    """
    Image preprocessing pipeline for packaging analysis
    """
    
    def __init__(self, target_size=(224, 224)):
        self.target_size = target_size
    
    def preprocess(self, image_data: Union[bytes, np.ndarray]) -> np.ndarray:
        """
        Preprocess image for model input
        
        Args:
            image_data: Raw image bytes or numpy array
            
        Returns:
            Preprocessed image as numpy array
        """
        # Load image
        if isinstance(image_data, bytes):
            image = Image.open(io.BytesIO(image_data))
            image = np.array(image)
        else:
            image = image_data
        
        # Convert to RGB if needed
        if len(image.shape) == 2:
            image = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
        elif image.shape[2] == 4:
            image = cv2.cvtColor(image, cv2.COLOR_RGBA2RGB)
        
        # Resize
        image = cv2.resize(image, self.target_size)
        
        # Normalize
        image = image.astype(np.float32) / 255.0
        
        # Apply preprocessing steps
        image = self.enhance_contrast(image)
        image = self.denoise(image)
        
        return image
    
    def enhance_contrast(self, image: np.ndarray) -> np.ndarray:
        """
        Enhance image contrast using CLAHE
        """
        # Convert to LAB color space
        lab = cv2.cvtColor((image * 255).astype(np.uint8), cv2.COLOR_RGB2LAB)
        
        # Apply CLAHE to L channel
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        lab[:, :, 0] = clahe.apply(lab[:, :, 0])
        
        # Convert back to RGB
        enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)
        
        return enhanced.astype(np.float32) / 255.0
    
    def denoise(self, image: np.ndarray) -> np.ndarray:
        """
        Apply denoising to image
        """
        # Convert to uint8 for denoising
        image_uint8 = (image * 255).astype(np.uint8)
        
        # Apply bilateral filter
        denoised = cv2.bilateralFilter(image_uint8, 9, 75, 75)
        
        return denoised.astype(np.float32) / 255.0
    
    def extract_features(self, image: np.ndarray) -> dict:
        """
        Extract additional features from image
        """
        # Convert to grayscale for feature extraction
        gray = cv2.cvtColor((image * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
        
        # Calculate sharpness (Laplacian variance)
        sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        # Calculate brightness
        brightness = np.mean(gray)
        
        # Calculate contrast
        contrast = np.std(gray)
        
        # Detect edges
        edges = cv2.Canny(gray, 100, 200)
        edge_density = np.sum(edges > 0) / edges.size
        
        return {
            "sharpness": float(sharpness),
            "brightness": float(brightness),
            "contrast": float(contrast),
            "edge_density": float(edge_density)
        }
    
    def augment(self, image: np.ndarray) -> list:
        """
        Generate augmented versions of image for training
        """
        augmented = []
        
        # Original
        augmented.append(image)
        
        # Horizontal flip
        augmented.append(cv2.flip(image, 1))
        
        # Rotation
        for angle in [90, 180, 270]:
            rows, cols = image.shape[:2]
            M = cv2.getRotationMatrix2D((cols/2, rows/2), angle, 1)
            rotated = cv2.warpAffine(image, M, (cols, rows))
            augmented.append(rotated)
        
        # Brightness adjustment
        brightened = np.clip(image * 1.2, 0, 1)
        darkened = np.clip(image * 0.8, 0, 1)
        augmented.extend([brightened, darkened])
        
        return augmented
