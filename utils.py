import os
import csv
import cv2
import time
import datetime
try:
    from backend.database import SessionLocal, Violation
    HAS_DB = True
except ImportError:
    HAS_DB = False


def setup_output_dirs():
    os.makedirs("output/images", exist_ok=True)
    os.makedirs("backend/violations", exist_ok=True)
    os.makedirs("backend/processed", exist_ok=True)

    if not os.path.exists("output/logs.csv"):
        with open("output/logs.csv", "w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow([
                "timestamp",
                "plate",
                "frame_id",
                "status",
                "confidence"
            ])


def log_violation(frame_id, plate, frame, status, confidence, media_type="live", video_path=None):
    timestamp_str = time.strftime("%Y-%m-%d %H:%M:%S")

    # 1. Log to CSV (Legacy/Backup)
    try:
        with open("output/logs.csv", "a", newline="") as f:
            writer = csv.writer(f)
            writer.writerow([
                timestamp_str,
                plate,
                frame_id,
                status,
                round(confidence, 2)
            ])
    except Exception as e:
        print(f"Error logging to CSV: {e}")

    # 2. Save image to backend/violations for frontend access
    safe_plate = plate if plate else "unknown"
    snapshot_filename = f"violation_manual_{int(time.time())}_{frame_id}.jpg"
    snapshot_path = f"backend/violations/{snapshot_filename}"
    cv2.imwrite(snapshot_path, frame)
    
    # Also save to legacy output/images for backward compatibility
    legacy_img_path = f"output/images/violation_{frame_id}_{safe_plate}.jpg"
    cv2.imwrite(legacy_img_path, frame)

    # 3. Log to Database for Frontend Visibility
    if HAS_DB:
        db = SessionLocal()
        try:
            violation = Violation(
                timestamp=datetime.datetime.utcnow(),
                frame_id=frame_id,
                plate_number=plate,
                violation_type=status,
                confidence=confidence,
                media_type=media_type,
                snapshot_path=snapshot_path,
                video_path=video_path
            )
            db.add(violation)
            db.commit()
        except Exception as e:
            db.rollback()
        finally:
            db.close()
    else:
        pass


def draw_boxes(frame, riders, faces, plates, violations):
    out = frame.copy()

    violation_riders = set()
    violation_faces = set()

    for v in violations:
        violation_riders.add(tuple(v["rider"]["box"]))
        violation_faces.add(tuple(v["face"]["box"]))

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
        cv2.putText(
            out,
            label,
            (x1, y1 - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            color,
            2
        )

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
        cv2.putText(
            out,
            text,
            (x1, y1 - 8),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            color,
            2
        )

    for plate in plates:
        x1, y1, x2, y2 = plate["box"]
        conf = plate["confidence"]

        cv2.rectangle(out, (x1, y1), (x2, y2), (255, 0, 0), 2)
        cv2.putText(
            out,
            f"PLATE {conf:.2f}",
            (x1, y1 - 8),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            (255, 0, 0),
            2
        )

    for violation in violations:
        rider_box = violation["rider"]["box"]
        plate_text = violation["plate_text"]
        confidence = violation["confidence"]

        x1, y1, x2, y2 = rider_box

        cv2.putText(
            out,
            f"NO HELMET {confidence:.2f}",
            (x1, y2 + 25),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 0, 255),
            2
        )

        if plate_text:
            cv2.putText(
                out,
                f"Plate: {plate_text}",
                (x1, y2 + 50),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (255, 255, 0),
                2
            )

    return out


_last_time = time.time()
_last_fps = 0


def get_fps():
    global _last_time, _last_fps

    now = time.time()
    fps = 1.0 / (now - _last_time + 1e-6)

    _last_time = now
    _last_fps = 0.9 * _last_fps + 0.1 * fps

    return int(_last_fps)