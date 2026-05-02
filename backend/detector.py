import cv2
import numpy as np
from .model_loader import model_loader
from .ocr import recognize_plate

class Detector:
    def __init__(self):
        self.model = model_loader.model
        self.class_names = model_loader.class_names
        self.violation_classes = {"faceWithNoHelmet", "faceWithBadHelmet"}
        self.safe_classes = {"faceWithGoodHelmet"}

    def detect_frame(self, frame):
        results = self.model(frame, conf=0.2, verbose=False)[0] # Lowered conf slightly

        riders = []
        faces = []
        plates = []

        for det in results.boxes:
            cls_id = int(det.cls[0])
            conf = float(det.conf[0])
            label = self.class_names.get(cls_id, str(cls_id))
            x1, y1, x2, y2 = map(int, det.xyxy[0])

            item = {
                "label": label,
                "confidence": conf,
                "box": [x1, y1, x2, y2]
            }

            if label == "rider":
                riders.append(item)
            elif label in self.violation_classes or label in self.safe_classes:
                faces.append(item)
            elif label == "numberPlate":
                plates.append(item)

        violations = []
        associated_faces = set()

        # 1. Try to associate faces with riders
        for rider in riders:
            rider_box = rider["box"]

            # Relaxed association: check if face center is inside or near the rider box
            # We expand the rider box slightly upwards for the head
            expanded_rider_box = [
                rider_box[0], 
                rider_box[1] - (rider_box[3] - rider_box[1]) * 0.2, # 20% expansion up
                rider_box[2], 
                rider_box[3]
            ]

            rider_faces = [
                face for i, face in enumerate(faces)
                if self._center_inside(face["box"], expanded_rider_box)
            ]

            rider_plates = [
                plate for plate in plates
                if self._center_inside(plate["box"], rider_box)
            ]

            if rider_faces:
                best_face = max(rider_faces, key=lambda x: x["confidence"])
                
                # Mark these faces as associated
                for f in rider_faces:
                    associated_faces.add(id(f))

                if best_face["label"] in self.violation_classes:
                    plate_bbox = rider_plates[0]["box"] if rider_plates else None
                    plate_text = recognize_plate(frame, plate_bbox) if plate_bbox else ""

                    violation = {
                        "rider": rider,
                        "face": best_face,
                        "plate_box": plate_bbox,
                        "plate_text": plate_text,
                        "status": best_face["label"],
                        "confidence": best_face["confidence"]
                    }
                    violations.append(violation)

        # 2. Capture violations that weren't associated with a "rider" box
        # (Sometimes the model misses the 'rider' but catches the 'faceWithNoHelmet')
        for face in faces:
            if id(face) not in associated_faces and face["label"] in self.violation_classes:
                # Try to find nearest plate
                nearest_plate = None
                min_dist = float('inf')
                for plate in plates:
                    dist = self._dist(face["box"], plate["box"])
                    if dist < min_dist:
                        min_dist = dist
                        nearest_plate = plate
                
                # If plate is reasonably close, associate it
                plate_bbox = nearest_plate["box"] if (nearest_plate and min_dist < 300) else None
                plate_text = recognize_plate(frame, plate_bbox) if plate_bbox else ""

                violations.append({
                    "rider": {"box": face["box"], "label": "rider_unknown", "confidence": 0},
                    "face": face,
                    "plate_box": plate_bbox,
                    "plate_text": plate_text,
                    "status": face["label"],
                    "confidence": face["confidence"]
                })

        return {
            "riders": riders,
            "faces": faces,
            "plates": plates,
            "violations": violations
        }

    def _dist(self, box1, box2):
        c1 = [(box1[0]+box1[2])/2, (box1[1]+box1[3])/2]
        c2 = [(box2[0]+box2[2])/2, (box2[1]+box2[3])/2]
        return ((c1[0]-c2[0])**2 + (c1[1]-c2[1])**2)**0.5

    def _center_inside(self, inner_box, outer_box):
        x1, y1, x2, y2 = inner_box
        ox1, oy1, ox2, oy2 = outer_box

        cx = (x1 + x2) / 2
        cy = (y1 + y2) / 2

        return ox1 <= cx <= ox2 and oy1 <= cy <= oy2

    def draw_detections(self, frame, detections):
        out = frame.copy()
        
        riders = detections["riders"]
        faces = detections["faces"]
        plates = detections["plates"]
        violations = detections["violations"]

        violation_riders = set()
        for v in violations:
            violation_riders.add(tuple(v["rider"]["box"]))

        for rider in riders:
            x1, y1, x2, y2 = rider["box"]
            conf = rider["confidence"]
            rider_key = tuple(rider["box"])

            if rider_key in violation_riders:
                color = (0, 0, 255)
                label = f"RIDER VIOLATION {conf:.2f}"
            else:
                color = (0, 255, 0)
                label = f"RIDER {conf:.2f}"

            cv2.rectangle(out, (x1, y1), (x2, y2), color, 2)
            cv2.putText(out, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

        for face in faces:
            x1, y1, x2, y2 = face["box"]
            label = face["label"]
            conf = face["confidence"]

            if label == "faceWithGoodHelmet":
                color = (0, 255, 0)
                text = f"GOOD HELMET {conf:.2f}"
            elif label == "faceWithNoHelmet":
                color = (0, 0, 255)
                text = f"NO HELMET {conf:.2f}"
            elif label == "faceWithBadHelmet":
                color = (0, 165, 255)
                text = f"BAD HELMET {conf:.2f}"
            else:
                color = (255, 255, 255)
                text = f"{label} {conf:.2f}"

            cv2.rectangle(out, (x1, y1), (x2, y2), color, 2)
            cv2.putText(out, text, (x1, y1 - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

        for plate in plates:
            x1, y1, x2, y2 = plate["box"]
            conf = plate["confidence"]
            cv2.rectangle(out, (x1, y1), (x2, y2), (255, 0, 0), 2)
            cv2.putText(out, f"PLATE {conf:.2f}", (x1, y1 - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 2)

        for violation in violations:
            rider_box = violation["rider"]["box"]
            plate_text = violation["plate_text"]
            x1, y1, x2, y2 = rider_box
            
            if plate_text:
                cv2.putText(out, f"Plate: {plate_text}", (x1, y2 + 25), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)

        return out
