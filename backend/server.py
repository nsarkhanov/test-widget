from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# --- Models ---

class ThermostatUpdate(BaseModel):
    target_temp: Optional[float] = None
    mode: Optional[str] = None
    auto_mode: Optional[bool] = None

class AutomationToggle(BaseModel):
    enabled: bool

# --- Mock Data ---

ROOM_DATA = {
    "room_id": "room-6",
    "name": "Room 6",
    "floor": "2nd Floor",
    "building": "Main Building",
    "status": "online",
    "occupancy_sensors": [
        {
            "id": "occ-1",
            "name": "Main Room",
            "status": "occupied",
            "person_count": 2,
            "last_motion": (datetime.now(timezone.utc) - timedelta(minutes=3)).isoformat()
        },
        {
            "id": "occ-2",
            "name": "Bathroom",
            "status": "empty",
            "person_count": 0,
            "last_motion": (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
        }
    ],
    "booking": {
        "status": "checked_in",
        "guest_name": "Sarah Mitchell",
        "check_in": (datetime.now(timezone.utc) - timedelta(hours=4)).isoformat(),
        "check_out": (datetime.now(timezone.utc) + timedelta(days=2)).isoformat()
    },
    "thermostats": [
        {
            "id": "thermo-1",
            "name": "Main Thermostat",
            "current_temp": 22.0,
            "target_temp": 24.0,
            "humidity": 54,
            "mode": "heating",
            "auto_mode": True,
            "battery": 87
        },
        {
            "id": "thermo-2",
            "name": "Bathroom",
            "current_temp": 20.5,
            "target_temp": 22.0,
            "humidity": 62,
            "mode": "heating",
            "auto_mode": False,
            "battery": 93
        }
    ],
    "air_quality_sensors": [
        {
            "id": "aq-1",
            "name": "Main Sensor",
            "device": "Milesight AM308",
            "overall": "good",
            "temperature": 22.0,
            "humidity": 54,
            "co2": 420,
            "co2_unit": "ppm",
            "tvoc": 0.15,
            "tvoc_unit": "mg/m3",
            "pm25": 8,
            "pm25_unit": "ug/m3",
            "light": 340,
            "light_unit": "lux",
            "barometric_pressure": 1013.2,
            "pressure_unit": "hPa"
        }
    ],
    "windows": [
        {"id": "win-1", "name": "Window A", "location": "North", "status": "closed"},
        {"id": "win-2", "name": "Window B", "location": "East", "status": "half_open"},
        {"id": "win-3", "name": "Window C", "location": "South", "status": "closed"}
    ],
    "water_leak_sensors": [
        {
            "id": "wl-1",
            "name": "Bathroom Floor",
            "status": "leak_detected",
            "detected_at": (datetime.now(timezone.utc) - timedelta(minutes=12)).isoformat()
        },
        {
            "id": "wl-2",
            "name": "Kitchen Sink",
            "status": "safe",
            "detected_at": None
        }
    ],
    "noise_sensor": {
        "id": "noise-1",
        "level_db": 42,
        "status": "moderate",
        "description": "Normal conversation"
    },
    "alerts": [
        {
            "id": "alert-1",
            "type": "critical",
            "title": "Water Leak Detected",
            "message": "Bathroom floor sensor triggered",
            "timestamp": (datetime.now(timezone.utc) - timedelta(minutes=12)).isoformat(),
            "acknowledged": False
        },
        {
            "id": "alert-2",
            "type": "warning",
            "title": "Window Left Open",
            "message": "Window B (East) is half open while heating is active",
            "timestamp": (datetime.now(timezone.utc) - timedelta(minutes=30)).isoformat(),
            "acknowledged": False
        }
    ]
}

LOGS_DATA = [
    {"id": "log-1", "type": "alert", "message": "Water leak detected - Bathroom floor sensor", "timestamp": (datetime.now(timezone.utc) - timedelta(minutes=12)).isoformat()},
    {"id": "log-2", "type": "action", "message": "Thermostat mode changed to Heating", "timestamp": (datetime.now(timezone.utc) - timedelta(minutes=30)).isoformat()},
    {"id": "log-3", "type": "info", "message": "Window B (East) opened to half position", "timestamp": (datetime.now(timezone.utc) - timedelta(minutes=35)).isoformat()},
    {"id": "log-4", "type": "alert", "message": "CO2 level briefly exceeded 600ppm", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()},
    {"id": "log-5", "type": "action", "message": "Guest Sarah Mitchell checked in", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=4)).isoformat()},
    {"id": "log-6", "type": "info", "message": "Occupancy detected - 2 persons", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=4, minutes=5)).isoformat()},
    {"id": "log-7", "type": "action", "message": "Auto-mode enabled for Main Thermostat", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=5)).isoformat()},
    {"id": "log-8", "type": "info", "message": "Room cleaned and prepared", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat()},
    {"id": "log-9", "type": "action", "message": "Target temperature set to 24C", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=6, minutes=10)).isoformat()},
    {"id": "log-10", "type": "info", "message": "Daily air quality check passed", "timestamp": (datetime.now(timezone.utc) - timedelta(hours=8)).isoformat()},
]

AUTOMATIONS_DATA = [
    {
        "id": "auto-1",
        "name": "Window Open -> Thermostat Off",
        "description": "When any window opens, pause heating/cooling to save energy",
        "trigger": "Window sensor opens",
        "action": "Pause thermostat",
        "enabled": True,
        "last_triggered": (datetime.now(timezone.utc) - timedelta(minutes=35)).isoformat()
    },
    {
        "id": "auto-2",
        "name": "Occupancy -> Climate Adjust",
        "description": "Adjust temperature based on occupancy detection",
        "trigger": "Room becomes empty",
        "action": "Set thermostat to eco mode (18C)",
        "enabled": True,
        "last_triggered": (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat()
    },
    {
        "id": "auto-3",
        "name": "High CO2 -> Open Window",
        "description": "Alert to open windows when CO2 exceeds 800ppm",
        "trigger": "CO2 > 800 ppm",
        "action": "Send alert notification",
        "enabled": True,
        "last_triggered": (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    },
    {
        "id": "auto-4",
        "name": "Night Mode",
        "description": "Reduce temperature and dim lights after 10 PM",
        "trigger": "Time is 22:00",
        "action": "Set temp to 20C, dim lights",
        "enabled": False,
        "last_triggered": None
    },
    {
        "id": "auto-5",
        "name": "Check-out Cleanup",
        "description": "Reset room settings when guest checks out",
        "trigger": "Guest checks out",
        "action": "Reset thermostat, close windows, run diagnostics",
        "enabled": True,
        "last_triggered": None
    }
]


async def seed_room_data():
    await db.rooms.delete_many({"room_id": "room-6"})
    await db.rooms.insert_one(ROOM_DATA.copy())
    logger.info("Seeded room data for Room 6")

    await db.logs.delete_many({"id": {"$regex": "^log-"}})
    await db.logs.insert_many([l.copy() for l in LOGS_DATA])
    logger.info("Seeded activity logs")

    await db.automations.delete_many({"id": {"$regex": "^auto-"}})
    await db.automations.insert_many([a.copy() for a in AUTOMATIONS_DATA])
    logger.info("Seeded automations")


@app.on_event("startup")
async def startup():
    await seed_room_data()


# --- Routes ---

@api_router.get("/")
async def root():
    return {"message": "Smart Room API"}


@api_router.get("/rooms/{room_id}")
async def get_room(room_id: str):
    room = await db.rooms.find_one({"room_id": room_id}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room


@api_router.put("/rooms/{room_id}/thermostats/{thermostat_id}")
async def update_thermostat(room_id: str, thermostat_id: str, update: ThermostatUpdate):
    room = await db.rooms.find_one({"room_id": room_id}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    thermostat_index = None
    for i, t in enumerate(room.get("thermostats", [])):
        if t["id"] == thermostat_id:
            thermostat_index = i
            break

    if thermostat_index is None:
        raise HTTPException(status_code=404, detail="Thermostat not found")

    update_fields = {}
    if update.target_temp is not None:
        update_fields[f"thermostats.{thermostat_index}.target_temp"] = update.target_temp
    if update.mode is not None:
        update_fields[f"thermostats.{thermostat_index}.mode"] = update.mode
    if update.auto_mode is not None:
        update_fields[f"thermostats.{thermostat_index}.auto_mode"] = update.auto_mode

    if update_fields:
        await db.rooms.update_one({"room_id": room_id}, {"$set": update_fields})

    updated_room = await db.rooms.find_one({"room_id": room_id}, {"_id": 0})
    for t in updated_room.get("thermostats", []):
        if t["id"] == thermostat_id:
            return t

    raise HTTPException(status_code=500, detail="Update failed")


@api_router.get("/rooms/{room_id}/logs")
async def get_room_logs(room_id: str):
    logs = await db.logs.find({}, {"_id": 0}).sort("timestamp", -1).to_list(50)
    return logs


@api_router.get("/rooms/{room_id}/automations")
async def get_room_automations(room_id: str):
    automations = await db.automations.find({}, {"_id": 0}).to_list(50)
    return automations


@api_router.put("/rooms/{room_id}/automations/{automation_id}")
async def toggle_automation(room_id: str, automation_id: str, body: AutomationToggle):
    result = await db.automations.update_one(
        {"id": automation_id},
        {"$set": {"enabled": body.enabled}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Automation not found")
    updated = await db.automations.find_one({"id": automation_id}, {"_id": 0})
    return updated


@api_router.put("/rooms/{room_id}/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(room_id: str, alert_id: str):
    result = await db.rooms.update_one(
        {"room_id": room_id, "alerts.id": alert_id},
        {"$set": {"alerts.$.acknowledged": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"status": "acknowledged"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
