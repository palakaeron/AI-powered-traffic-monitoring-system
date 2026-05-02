import cv2
import os
import time
from tracker import Tracker
from ocr import recognize_plate
from utils import log_violation, draw_boxes, get_fps


class HelmetViolationDetector:
    def __init__(self, source):
        self.source = int(source) if source.isdigit() else source
        self.tracker = Tracker()

        from ultralytics import YOLO

        # Your trained YOLO11 model
        self.model = YOLO("helmet_best.pt")

        self.cap = cv2.VideoCapture(self.source)
        self.frame_id = 0

        self.class_names = {
            0: "numberPlate",
            1: "faceWithNoHelmet",
            2: "faceWithGoodHelmet",
            3: "faceWithBadHelmet",
            4: "rider"
        }

        self.violation_classes = {"faceWithNoHelmet", "faceWithBadHelmet"}
        self.safe_classes = {"faceWithGoodHelmet"}

    def run(self):
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")

        fps_in = self.cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))

        out_width, out_height = 640, 360

        os.makedirs("output", exist_ok=True)
        os.makedirs("backend/processed", exist_ok=True)

        # Unified path for frontend access with unique name to prevent overwriting
        timestamp_id = int(time.time())
        video_filename = f"manual_result_{timestamp_id}.mp4"
        video_output_path = f"backend/processed/{video_filename}"
        
        # Using CAP_MSMF on Windows for native H.264 encoding support
        fourcc = cv2.VideoWriter_fourcc(*'H264')
        out_video = cv2.VideoWriter(
            video_output_path,
            cv2.CAP_MSMF,
            fourcc,
            fps_in if fps_in > 0 else 20,
            (out_width, out_height)
        )
        
        # Fallback if MSMF fails
        if not out_video.isOpened():
            fourcc = cv2.VideoWriter_fourcc(*"mp4v")
            out_video = cv2.VideoWriter(
                video_output_path,
                fourcc,
                fps_in if fps_in > 0 else 20,
                (out_width, out_height)
            )
        
        # Keep a copy in root output for local access
        legacy_video_path = "output/result.mp4"
        out_video_legacy = cv2.VideoWriter(
            legacy_video_path,
            fourcc,
            fps_in if fps_in > 0 else 20,
            (out_width, out_height)
        )

        frame_skip = 5
        last_percent = -1

        last_riders = []
        last_faces = []
        last_plates = []
        last_violations = []

        media_type = "video" if isinstance(self.source, str) and not self.source.isdigit() else "live"

        while True:
            ret, frame = self.cap.read()

            if not ret:
                break

            self.frame_id += 1
            small_frame = cv2.resize(frame, (out_width, out_height))

            if self.frame_id % frame_skip == 1:
                riders, faces, plates, violations = self.detect_frame(small_frame)

                last_riders = riders
                last_faces = faces
                last_plates = plates
                last_violations = violations

                for violation in violations:
                    plate_text = violation["plate_text"]

                    # If OCR fails, still log using frame id
                    tracking_key = plate_text if plate_text else f"unknown_{self.frame_id}"

                    if self.tracker.should_log(tracking_key):
                        log_violation(
                            self.frame_id,
                            plate_text,
                            small_frame,
                            violation["status"],
                            violation["confidence"],
                            media_type=media_type,
                            video_path=video_output_path
                        )

            out_frame = draw_boxes(
                small_frame,
                last_riders,
                last_faces,
                last_plates,
                last_violations
            )

            fps = get_fps()
            cv2.putText(
                out_frame,
                f"FPS: {fps}",
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1,
                (0, 255, 255),
                2
            )

            out_video.write(out_frame)
            out_video_legacy.write(out_frame)

            if total_frames > 0:
                percent = int(100 * self.frame_id / total_frames)
                if percent // 10 > last_percent // 10:
                    print(f"Progress: {percent}% done")
                    last_percent = percent

        self.cap.release()
        out_video.release()
        out_video_legacy.release()
        print(f"Processing complete. Output saved at {video_output_path} and {legacy_video_path}")

    def detect_frame(self, frame):
        results = self.model(frame, conf=0.2)[0]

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

        for rider in riders:
            rider_box = rider["box"]
            expanded_rider_box = [
                rider_box[0], 
                rider_box[1] - (rider_box[3] - rider_box[1]) * 0.2, 
                rider_box[2], 
                rider_box[3]
            ]

            rider_faces = [
                face for face in faces
                if self._center_inside(face["box"], expanded_rider_box)
            ]

            rider_plates = [
                plate for plate in plates
                if self._center_inside(plate["box"], rider_box)
            ]

            if rider_faces:
                best_face = max(rider_faces, key=lambda x: x["confidence"])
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

        # Catch unassociated violations
        for face in faces:
            if id(face) not in associated_faces and face["label"] in self.violation_classes:
                nearest_plate = None
                min_dist = float('inf')
                for plate in plates:
                    dist = self._dist(face["box"], plate["box"])
                    if dist < min_dist:
                        min_dist = dist
                        nearest_plate = plate
                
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

        return riders, faces, plates, violations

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