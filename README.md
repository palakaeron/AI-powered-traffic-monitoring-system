# GuardEye Pro: AI-Powered Helmet Violation Detection System

GuardEye Pro is a comprehensive, real-time safety enforcement system that utilizes computer vision to detect helmet violations on two-wheelers. The system identifies riders, analyzes helmet usage, recognizes license plates, and logs infractions into a centralized dashboard.

![Project Status](https://img.shields.io/badge/Status-Production--Ready-emerald?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Tech-Python_|_React_|_YOLO-blue?style=for-the-badge)

## 🚀 Key Features

- **Unified Intelligence:** Integrated detection engine that works across Web Uploads, Real-time Webcam, and Standalone Video Processing.
- **Advanced Computer Vision:** Powered by YOLO for rider and helmet detection with secondary OCR for license plate recognition.
- **Interactive Dashboard:** Modern React-based frontend to view live streams, analytics, and a searchable history of violations.
- **Detailed Evidence:** Every violation is logged with an evidentiary snapshot and linked to the full processed video result.
- **Hardware Optimized:** Native Windows H.264 (MSMF) encoding support for fast, browser-ready video processing.

---

## 🏗️ Architecture

- **Backend:** FastAPI (Python) with SQLAlchemy and SQLite for robust data management.
- **Frontend:** React (TypeScript/Vite) with Tailwind CSS for a professional, responsive UI.
- **Core Engine:** OpenCV and Ultralytics YOLO for high-performance inference.

---

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/GuardEye-Pro.git
cd GuardEye-Pro
```

### 2. Environment Setup
We recommend using a Python virtual environment:
```bash
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Frontend Dependencies
```bash
cd frontend
npm install
```

---

## 🚦 How to Run

### **Step 1: Start the Backend API**
From the root directory:
```bash
python -m backend.main
```
The API will be available at `http://localhost:8000`.

### **Step 2: Start the Web Dashboard**
In a new terminal:
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### **Step 3: Standalone Processing (Optional)**
To process a video file directly via CLI and sync results to the dashboard:
```bash
python main.py --source path/to/video.mp4
```

---

## 📁 Project Structure

```text
├── backend/            # FastAPI Server, Database, and Routes
│   ├── db/             # SQLite database and CSV exports
│   ├── processed/      # Annotated images and videos (web-ready)
│   ├── uploads/        # Raw user media uploads
│   └── violations/     # Individual violation evidentiary snapshots
├── frontend/           # React + Tailwind Dashboard
├── helmet_detector.py  # Core detection engine logic
├── main.py             # CLI entry point
├── utils.py            # Unified logging and utility functions
├── requirements.txt    # Python dependencies
└── README.md           # Professional project documentation
```

---

## 🛡️ Security & Performance

- **Unified Logging:** All detection methods share the same database and storage paths, ensuring no data loss.
- **Windows Optimization:** Uses Windows Media Foundation for hardware-accelerated H.264 encoding.
- **CORS Enabled:** Securely configured for local development and cross-origin communication.

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---
*Developed by the GuardEye Team(Palak Aeron, Nitya Gupta)*
