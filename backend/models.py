from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from database import Base

class Person(Base):
    __tablename__ = "persons"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    # Storing 128-d descriptor as a comma-separated string
    descriptor = Column(String) 

class DetectionLog(Base):
    __tablename__ = "detection_logs"

    id = Column(Integer, primary_key=True, index=True)
    person_idx = Column(Integer, nullable=True) # None implies Unknown
    name = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    snapshot_url = Column(String, nullable=True)
