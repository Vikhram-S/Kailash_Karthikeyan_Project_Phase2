from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import math
from datetime import datetime

import models
import schemas
from database import engine, get_db

# Create DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Face Recognition API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def euclidean_distance(v1, v2):
    return math.sqrt(sum((a - b)**2 for a, b in zip(v1, v2)))

def notify_owner(name: str):
    # Simulated Notification
    print(f"\\n{'='*40}\\n[NOTIFICATION] Face Detected: {name} at {datetime.now()}\\n{'='*40}\\n")

@app.post("/api/persons", response_model=schemas.PersonResponse)
def add_person(person: schemas.PersonCreate, db: Session = Depends(get_db)):
    descriptor_str = ",".join(map(str, person.descriptor))
    db_person = models.Person(name=person.name, descriptor=descriptor_str)
    db.add(db_person)
    db.commit()
    db.refresh(db_person)
    return db_person

@app.get("/api/persons", response_model=list[schemas.PersonResponse])
def get_persons(db: Session = Depends(get_db)):
    return db.query(models.Person).all()

@app.post("/api/detect", response_model=schemas.DetectResponse)
def detect_face(req: schemas.DetectRequest, db: Session = Depends(get_db)):
    # Match against known persons
    persons = db.query(models.Person).all()
    
    best_match = None
    min_dist = float('inf')
    
    for p in persons:
        known_desc = list(map(float, p.descriptor.split(",")))
        dist = euclidean_distance(req.descriptor, known_desc)
        if dist < min_dist:
            min_dist = dist
            best_match = p

    # threshold for face-api euclidean distance is usually 0.6
    THRESHOLD = 0.55
    
    if best_match and min_dist <= THRESHOLD:
        name = best_match.name
        person_id = best_match.id
        status = "known"
    else:
        name = "Unknown"
        person_id = None
        status = "unknown"

    # Save log
    log = models.DetectionLog(
        person_idx=person_id,
        name=name,
        snapshot_url=req.snapshot_data_url
    )
    db.add(log)
    db.commit()

    # Trigger notification
    notify_owner(name)

    return schemas.DetectResponse(
        match_status=status,
        person_name=name,
        confidence=min_dist
    )

@app.get("/api/logs", response_model=list[schemas.LogResponse])
def get_logs(db: Session = Depends(get_db)):
    return db.query(models.DetectionLog).order_by(models.DetectionLog.timestamp.desc()).limit(100).all()
