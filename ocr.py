import easyocr

reader = easyocr.Reader(["en"], gpu=False)


def recognize_plate(frame, bbox):
    if bbox is None:
        return ""

    x1, y1, x2, y2 = bbox

    h, w = frame.shape[:2]

    x1 = max(0, x1)
    y1 = max(0, y1)
    x2 = min(w, x2)
    y2 = min(h, y2)

    crop = frame[y1:y2, x1:x2]

    if crop.size == 0:
        return ""

    result = reader.readtext(crop)

    if result:
        return result[0][1]

    return ""