# Face Recognition App

A full-stack application using React, face-api.js, and FastAPI for real-time face detection and recognition.

## Architecture
- **Frontend**: React handles the webcam stream and uses `face-api.js` to compute a 128-d vector (face descriptor) in the browser. 
- **Backend**: FastAPI receives the 128-d vector and computes its Euclidean distance against known faces stored in SQLite. If a match is found, it logs it and triggers a simulated email/notification.

## Directory Structure
```
face_recognition_app/
│
├── backend/                  # Python FastAPI application
│   ├── requirements.txt
│   ├── main.py
│   ├── models.py
│   ├── database.py
│   └── schemas.py
│
└── frontend/                 # React Vite application
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css
        ├── components/
        │   └── LiveCamera.tsx
        └── pages/
            ├── AdminDashboard.tsx
            └── Logs.tsx
```

## Setup Instructions

### 1. Backend
Open a terminal in the `backend` folder:
```bash
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload --port 8000
```
The backend will be available at `http://localhost:8000`.

### 2. Frontend
Open a new terminal in the `frontend` folder:
```bash
cd frontend

# Install node modules
npm install

# Start the development server
npm run dev
```
The frontend will be available at `http://localhost:5173`. 

> **Note**: The first time you load the frontend, resolving the face-api models from GitHub pages may take a few seconds.

---

## Usage Guide
1. Go to **Admin Dashboard** via the navigation bar.
2. Provide a name and choose an image with a clear face. Click **Upload & Train**.
3. Go to the **Live Camera** feed via the navigation bar. Let your webcam turn on.
4. The system will start recognizing the face and drawing the bounding box and name.
5. Go to the **Logs** tab to see past detections. Notifications are simulated by printing to the backend terminal.
