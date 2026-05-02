from ultralytics import YOLO
import easyocr
import os

class ModelLoader:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
            # Use helmet_best.pt as requested
            model_path = "helmet_best.pt"
            if not os.path.exists(model_path):
                # Fallback if not in current dir
                model_path = "../helmet_best.pt"
            
            cls._instance.model = YOLO(model_path)
            cls._instance.ocr_reader = easyocr.Reader(["en"], gpu=False)
            cls._instance.class_names = {
                0: "numberPlate",
                1: "faceWithNoHelmet",
                2: "faceWithGoodHelmet",
                3: "faceWithBadHelmet",
                4: "rider"
            }
        return cls._instance

model_loader = ModelLoader()
