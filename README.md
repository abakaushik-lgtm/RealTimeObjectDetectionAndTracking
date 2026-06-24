# Real-Time Object Detection and Tracking

A web-based application for real-time object detection and tracking using **YOLOv8** (You Only Look Once) and **DeepSORT** (Simple Online and Realtime Tracking with a Deep Association Metric).

The system consists of a fast **FastAPI (Python) backend** that performs inference and tracking, and a modern **React (Vite + TypeScript) frontend** that displays the live video feed, analytics dashboard, and settings panel.

## Features

- **Live Webcam Detection**: Stream video frames from your webcam via WebSockets to the backend and receive the annotated feed with real-time bounding boxes, labels, and trajectory paths.
- **Asynchronous Video Upload**: Upload video files to be processed frame-by-frame on the backend, complete with real-time progress updates, video playback, and download support.
- **Interactive Analytics Dashboard**: View active tracks, processing speed (FPS), total unique objects seen, and a live class distribution bar chart (using Recharts).
- **Customizable Settings**: Adjust the confidence threshold dynamically and filter specific classes (Person, Car, Bicycle, Cat, Dog, Laptop, Mobile Phone, etc.) to target only what you need.

---

## Project Structure

```text
├── backend/                   # FastAPI Python server
│   ├── detection/             # YOLOv8 object detector wrapper
│   ├── tracking/              # DeepSORT tracker integration
│   ├── utils/                 # Video processing and drawing utilities
│   ├── main.py                # Backend entry point and WebSocket server
│   └── venv/                  # Python virtual environment
├── frontend/                  # React Vite client
│   ├── src/
│   │   ├── components/        # UI Panels (Feed, Stats, Upload, Settings)
│   │   ├── hooks/             # Custom WebSocket hooks
│   │   ├── types/             # TypeScript types/interfaces
│   │   ├── App.tsx            # Main layout and state coordinator
│   │   └── index.css          # Tailwind CSS styles
│   └── package.json
└── README.md                  # This file
```

---

## Getting Started

### Prerequisites

- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/)

### 1. Backend Setup & Run

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. The virtual environment is located in `backend/venv`. Activate it:
   - **Windows (PowerShell)**:
     ```powershell
     venv\Scripts\Activate.ps1
     ```
   - **Linux/macOS**:
     ```bash
     source venv/bin/activate
     ```
3. Run the FastAPI server:
   ```bash
   python -m backend.main
   ```
   The backend will start on `http://localhost:8000`.

### 2. Frontend Setup & Run

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

---

## Core Technologies

- **Backend**: FastAPI, PyTorch, Ultralytics YOLOv8, OpenCV, DeepSORT (deep-sort-realtime), Uvicorn.
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React (Icons), Recharts (Charts).
