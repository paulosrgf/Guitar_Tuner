from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URI)
db = client.tuner_db

class Tuning(BaseModel):
    name: str
    notes: list[str]
    frequencies: list[float]

@app.on_event("startup")
async def startup_db_client():
    standard_tuning = await db.tunings.find_one({"name": "Standard"})
    if not standard_tuning:
        await db.tunings.insert_one({
            "name": "Standard",
            "notes": ["E2", "A2", "D3", "G3", "B3", "E4"],
            "frequencies": [82.41, 110.00, 146.83, 196.00, 246.94, 329.63]
        })

@app.get("/api/tunings")
async def get_tunings():
    tunings = await db.tunings.find().to_list(100)
    for t in tunings:
        t["_id"] = str(t["_id"])
    return tunings

@app.post("/api/tunings")
async def create_tuning(tuning: Tuning):
    tuning_dict = tuning.dict()
    result = await db.tunings.insert_one(tuning_dict)
    return {"id": str(result.inserted_id)}