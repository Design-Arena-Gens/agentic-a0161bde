from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import uuid4

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

clients_db = {}
workouts_db = {}
progress_entries_db = {}

class Client(BaseModel):
    id: Optional[str] = None
    name: str
    email: str
    age: Optional[int] = None
    height: Optional[float] = None
    starting_weight: Optional[float] = None
    current_weight: Optional[float] = None
    goal: Optional[str] = None
    created_at: Optional[str] = None

class Workout(BaseModel):
    id: Optional[str] = None
    client_id: str
    date: str
    exercise_name: str
    sets: int
    reps: int
    weight: Optional[float] = None
    notes: Optional[str] = None
    created_at: Optional[str] = None

class ProgressEntry(BaseModel):
    id: Optional[str] = None
    client_id: str
    date: str
    weight: Optional[float] = None
    body_fat_percentage: Optional[float] = None
    measurements: Optional[dict] = None
    photos: Optional[List[str]] = None
    notes: Optional[str] = None
    created_at: Optional[str] = None

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/clients")
async def create_client(client: Client):
    client_id = str(uuid4())
    client.id = client_id
    client.created_at = datetime.now().isoformat()
    clients_db[client_id] = client.dict()
    return clients_db[client_id]

@app.get("/api/clients")
async def get_clients():
    return list(clients_db.values())

@app.get("/api/clients/{client_id}")
async def get_client(client_id: str):
    if client_id not in clients_db:
        raise HTTPException(status_code=404, detail="Client not found")
    return clients_db[client_id]

@app.put("/api/clients/{client_id}")
async def update_client(client_id: str, client: Client):
    if client_id not in clients_db:
        raise HTTPException(status_code=404, detail="Client not found")
    client.id = client_id
    client.created_at = clients_db[client_id]["created_at"]
    clients_db[client_id] = client.dict()
    return clients_db[client_id]

@app.delete("/api/clients/{client_id}")
async def delete_client(client_id: str):
    if client_id not in clients_db:
        raise HTTPException(status_code=404, detail="Client not found")
    del clients_db[client_id]
    return {"message": "Client deleted"}

@app.post("/api/workouts")
async def create_workout(workout: Workout):
    workout_id = str(uuid4())
    workout.id = workout_id
    workout.created_at = datetime.now().isoformat()
    workouts_db[workout_id] = workout.dict()
    return workouts_db[workout_id]

@app.get("/api/workouts")
async def get_workouts(client_id: Optional[str] = None):
    if client_id:
        return [w for w in workouts_db.values() if w["client_id"] == client_id]
    return list(workouts_db.values())

@app.get("/api/workouts/{workout_id}")
async def get_workout(workout_id: str):
    if workout_id not in workouts_db:
        raise HTTPException(status_code=404, detail="Workout not found")
    return workouts_db[workout_id]

@app.delete("/api/workouts/{workout_id}")
async def delete_workout(workout_id: str):
    if workout_id not in workouts_db:
        raise HTTPException(status_code=404, detail="Workout not found")
    del workouts_db[workout_id]
    return {"message": "Workout deleted"}

@app.post("/api/progress")
async def create_progress_entry(entry: ProgressEntry):
    entry_id = str(uuid4())
    entry.id = entry_id
    entry.created_at = datetime.now().isoformat()
    progress_entries_db[entry_id] = entry.dict()
    return progress_entries_db[entry_id]

@app.get("/api/progress")
async def get_progress_entries(client_id: Optional[str] = None):
    if client_id:
        return [p for p in progress_entries_db.values() if p["client_id"] == client_id]
    return list(progress_entries_db.values())

@app.get("/api/progress/{entry_id}")
async def get_progress_entry(entry_id: str):
    if entry_id not in progress_entries_db:
        raise HTTPException(status_code=404, detail="Progress entry not found")
    return progress_entries_db[entry_id]

@app.delete("/api/progress/{entry_id}")
async def delete_progress_entry(entry_id: str):
    if entry_id not in progress_entries_db:
        raise HTTPException(status_code=404, detail="Progress entry not found")
    del progress_entries_db[entry_id]
    return {"message": "Progress entry deleted"}
