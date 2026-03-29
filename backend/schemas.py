from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class PersonCreate(BaseModel):
    name: str
    descriptor: List[float]

class PersonResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

class DetectRequest(BaseModel):
    descriptor: List[float]
    snapshot_data_url: Optional[str] = None

class DetectResponse(BaseModel):
    match_status: str
    person_name: str
    confidence: float

class LogResponse(BaseModel):
    id: int
    name: str
    timestamp: datetime
    snapshot_url: Optional[str]

    class Config:
        from_attributes = True
