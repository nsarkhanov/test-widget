from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone, timedelta
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# --- Models ---
class ThermostatUpdate(BaseModel):
    target_temp: Optional[float] = None
    mode: Optional[str] = None
    preset: Optional[str] = None

class AutomationToggle(BaseModel):
    enabled: bool

class DeviceConfig(BaseModel):
    thermostats: int = Field(default=2, ge=0, le=4)
    windows: int = Field(default=3, ge=0, le=4)
    air_quality: int = Field(default=1, ge=0, le=2)
    occupancy: int = Field(default=2, ge=0, le=2)
    water_leak: int = Field(default=2, ge=0, le=2)
    noise: int = Field(default=1, ge=0, le=1)

# --- Mock Data Generation ---
THERMO_NAMES = ["Main Thermostat", "Bathroom TRV", "Bedroom TRV", "Living Room TRV"]
THERMO_MODELS = ["Aqara E1 TRV", "Sonoff TRVZB", "Moes BRT-100", "Tuya ZS-TRV"]
WINDOW_NAMES = [("Window A", "North"), ("Window B", "East"), ("Window C", "South"), ("Window D", "West")]
WINDOW_MODELS = ["Aqara MCCGQ11LM", "Sonoff SNZB-04", "Tuya TS0203", "Xiaomi RTCGQ01LM"]
AQ_NAMES = ["Main Sensor", "Secondary Sensor"]
AQ_MODELS = ["Milesight AM308", "Milesight AM319"]
OCC_NAMES = ["Main Room", "Bathroom"]
OCC_MODELS = ["Aqara FP2", "Philips Hue Motion"]
WL_NAMES = ["Bathroom Floor", "Kitchen Sink"]
WL_MODELS = ["Aqara SJCGQ11LM", "Tuya TS0207"]
NOISE_MODELS = ["Milesight AM308"]
TRV_MODES = ["auto", "heat", "eco", "off"]
WINDOW_STATES = ["closed", "half_open", "open"]

now = datetime.now(timezone.utc)

def gen_last_seen(mins_ago=None):
    m = mins_ago or random.randint(1, 120)
    return (now - timedelta(minutes=m)).isoformat()

def gen_thermostats(count):
    result = []
    for i in range(count):
        result.append({
            "id": f"thermo-{i+1}",
            "name": THERMO_NAMES[i] if i < len(THERMO_NAMES) else f"TRV {i+1}",
            "model": THERMO_MODELS[i] if i < len(THERMO_MODELS) else "Generic TRV",
            "current_temp": round(random.uniform(18, 24), 1),
            "target_temp": round(random.uniform(20, 26), 1),
            "humidity": random.randint(40, 70),
            "mode": random.choice(["auto", "heat", "eco"]),
            "preset": random.choice(["eco", "comfort", "manual"]),
            "battery": random.randint(40, 99),
            "last_seen": gen_last_seen(random.randint(1, 30)),
            "valve_position": random.randint(0, 100)
        })
    return result

def gen_windows(count):
    result = []
    for i in range(count):
        name, loc = WINDOW_NAMES[i] if i < len(WINDOW_NAMES) else (f"Window {i+1}", "Unknown")
        result.append({
            "id": f"win-{i+1}",
            "name": name,
            "location": loc,
            "model": WINDOW_MODELS[i] if i < len(WINDOW_MODELS) else "Generic Sensor",
            "status": "closed" if i == 0 else random.choice(WINDOW_STATES),
            "battery": random.randint(50, 100),
            "last_seen": gen_last_seen(random.randint(1, 60))
        })
    return result

def gen_aq(count):
    result = []
    for i in range(count):
        result.append({
            "id": f"aq-{i+1}",
            "name": AQ_NAMES[i] if i < len(AQ_NAMES) else f"AQ Sensor {i+1}",
            "model": AQ_MODELS[i] if i < len(AQ_MODELS) else "Generic AQ",
            "overall": random.choice(["good", "good", "good", "poor"]),
            "temperature": round(random.uniform(19, 25), 1),
            "humidity": random.randint(40, 65),
            "co2": random.randint(350, 600),
            "co2_unit": "ppm",
            "tvoc": round(random.uniform(0.05, 0.5), 2),
            "tvoc_unit": "mg/m3",
            "pm25": random.randint(3, 25),
            "pm25_unit": "ug/m3",
            "light": random.randint(100, 500),
            "light_unit": "lux",
            "barometric_pressure": round(random.uniform(1008, 1020), 1),
            "pressure_unit": "hPa",
            "battery": None,
            "last_seen": gen_last_seen(random.randint(1, 15))
        })
    return result

def gen_occupancy(count):
    result = []
    for i in range(count):
        occ = i == 0
        result.append({
            "id": f"occ-{i+1}",
            "name": OCC_NAMES[i] if i < len(OCC_NAMES) else f"Zone {i+1}",
            "model": OCC_MODELS[i] if i < len(OCC_MODELS) else "Generic Motion",
            "status": "occupied" if occ else "empty",
            "person_count": random.randint(1, 3) if occ else 0,
            "last_motion": gen_last_seen(3 if occ else 60),
            "battery": None if i == 0 else random.randint(60, 100),
            "last_seen": gen_last_seen(random.randint(1, 20))
        })
    return result

def gen_water_leak(count):
    result = []
    for i in range(count):
        leak = i == 0 and random.random() < 0.5
        result.append({
            "id": f"wl-{i+1}",
            "name": WL_NAMES[i] if i < len(WL_NAMES) else f"Sensor {i+1}",
            "model": WL_MODELS[i] if i < len(WL_MODELS) else "Generic Leak",
            "status": "leak_detected" if leak else "safe",
            "detected_at": gen_last_seen(12) if leak else None,
            "battery": random.randint(60, 100),
            "last_seen": gen_last_seen(random.randint(1, 45))
        })
    return result

def gen_noise(count):
    if count < 1:
        return None
    db_level = random.randint(25, 70)
    return {
        "id": "noise-1",
        "model": NOISE_MODELS[0],
        "level_db": db_level,
        "status": "quiet" if db_level < 40 else ("moderate" if db_level < 55 else "noisy"),
        "description": "Quiet" if db_level < 40 else ("Normal conversation" if db_level < 55 else "Loud"),
        "battery": None,
        "last_seen": gen_last_seen(random.randint(1, 10))
    }

def generate_mock_devices(config):
    return {
        "thermostats": gen_thermostats(config.thermostats),
        "windows": gen_windows(config.windows),
        "air_quality_sensors": gen_aq(config.air_quality),
        "occupancy_sensors": gen_occupancy(config.occupancy),
        "water_leak_sensors": gen_water_leak(config.water_leak),
        "noise_sensor": gen_noise(config.noise),
    }

# Default seeded room
DEFAULT_CONFIG = DeviceConfig(thermostats=2, windows=3, air_quality=1, occupancy=2, water_leak=2, noise=1)

ROOM_STATIC = {
    "room_id": "room-6",
    "name": "Room 6",
    "floor": "2nd Floor",
    "building": "Main Building",
    "status": "online",
    "booking": {
        "status": "checked_in",
        "guest_name": "Sarah Mitchell",
        "check_in": (now - timedelta(hours=4)).isoformat(),
        "check_out": (now + timedelta(days=2)).isoformat()
    }
}

LOGS_DATA = [
    {"id": "log-1", "type": "alert", "message": "Water leak detected - Bathroom floor sensor", "timestamp": (now - timedelta(minutes=12)).isoformat()},
    {"id": "log-2", "type": "action", "message": "Thermostat mode changed to Heating", "timestamp": (now - timedelta(minutes=30)).isoformat()},
    {"id": "log-3", "type": "info", "message": "Window B opened to half position", "timestamp": (now - timedelta(minutes=35)).isoformat()},
    {"id": "log-4", "type": "alert", "message": "CO2 level briefly exceeded 600ppm", "timestamp": (now - timedelta(hours=1)).isoformat()},
    {"id": "log-5", "type": "action", "message": "Guest Sarah Mitchell checked in", "timestamp": (now - timedelta(hours=4)).isoformat()},
    {"id": "log-6", "type": "info", "message": "Occupancy detected - 2 persons", "timestamp": (now - timedelta(hours=4, minutes=5)).isoformat()},
    {"id": "log-7", "type": "action", "message": "Auto-mode enabled for Main Thermostat", "timestamp": (now - timedelta(hours=5)).isoformat()},
    {"id": "log-8", "type": "info", "message": "Room cleaned and prepared", "timestamp": (now - timedelta(hours=6)).isoformat()},
]

AUTOMATIONS_DATA = [
    {"id": "auto-1", "name": "Window Open -> TRV Off", "description": "When any window opens, pause TRV to save energy", "trigger": "Window opens", "action": "Pause TRV", "enabled": True, "last_triggered": (now - timedelta(minutes=35)).isoformat()},
    {"id": "auto-2", "name": "Occupancy -> Eco Mode", "description": "Switch to eco preset when room is empty", "trigger": "Room empty", "action": "Set preset: eco", "enabled": True, "last_triggered": (now - timedelta(hours=6)).isoformat()},
    {"id": "auto-3", "name": "High CO2 -> Alert", "description": "Alert when CO2 exceeds 800ppm", "trigger": "CO2 > 800ppm", "action": "Send notification", "enabled": True, "last_triggered": (now - timedelta(hours=1)).isoformat()},
    {"id": "auto-4", "name": "Night Mode", "description": "Set eco preset after 10 PM", "trigger": "Time is 22:00", "action": "Set preset: eco", "enabled": False, "last_triggered": None},
    {"id": "auto-5", "name": "Check-out Reset", "description": "Reset room on guest checkout", "trigger": "Guest checks out", "action": "Reset all devices", "enabled": True, "last_triggered": None},
]

def build_alerts(devices):
    alerts = []
    for wl in devices.get("water_leak_sensors", []):
        if wl["status"] == "leak_detected":
            alerts.append({"id": f"alert-wl-{wl['id']}", "type": "critical", "title": "Water Leak Detected", "message": f"{wl['name']} sensor triggered", "timestamp": now.isoformat(), "acknowledged": False})
    for win in devices.get("windows", []):
        if win["status"] in ["open", "half_open"]:
            has_heat = any(t["mode"] == "heat" for t in devices.get("thermostats", []))
            if has_heat:
                alerts.append({"id": f"alert-win-{win['id']}", "type": "warning", "title": "Window Open While Heating", "message": f"{win['name']} ({win['location']}) is {win['status'].replace('_',' ')}", "timestamp": now.isoformat(), "acknowledged": False})
    return alerts

async def seed_room_data():
    await db.rooms.delete_many({"room_id": "room-6"})
    devices = generate_mock_devices(DEFAULT_CONFIG)
    room = {**ROOM_STATIC, **devices, "alerts": build_alerts(devices), "device_config": DEFAULT_CONFIG.model_dump()}
    await db.rooms.insert_one(room)
    logger.info("Seeded room data")
    await db.logs.delete_many({"id": {"$regex": "^log-"}})
    await db.logs.insert_many([l.copy() for l in LOGS_DATA])
    await db.automations.delete_many({"id": {"$regex": "^auto-"}})
    await db.automations.insert_many([a.copy() for a in AUTOMATIONS_DATA])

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
    idx = next((i for i, t in enumerate(room.get("thermostats", [])) if t["id"] == thermostat_id), None)
    if idx is None:
        raise HTTPException(status_code=404, detail="Thermostat not found")
    fields = {}
    if update.target_temp is not None:
        fields[f"thermostats.{idx}.target_temp"] = update.target_temp
    if update.mode is not None:
        fields[f"thermostats.{idx}.mode"] = update.mode
    if update.preset is not None:
        fields[f"thermostats.{idx}.preset"] = update.preset
    if fields:
        await db.rooms.update_one({"room_id": room_id}, {"$set": fields})
    updated = await db.rooms.find_one({"room_id": room_id}, {"_id": 0})
    return next(t for t in updated["thermostats"] if t["id"] == thermostat_id)

@api_router.get("/rooms/{room_id}/logs")
async def get_room_logs(room_id: str):
    return await db.logs.find({}, {"_id": 0}).sort("timestamp", -1).to_list(50)

@api_router.get("/rooms/{room_id}/automations")
async def get_room_automations(room_id: str):
    return await db.automations.find({}, {"_id": 0}).to_list(50)

@api_router.put("/rooms/{room_id}/automations/{automation_id}")
async def toggle_automation(room_id: str, automation_id: str, body: AutomationToggle):
    r = await db.automations.update_one({"id": automation_id}, {"$set": {"enabled": body.enabled}})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Automation not found")
    return await db.automations.find_one({"id": automation_id}, {"_id": 0})

@api_router.put("/rooms/{room_id}/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(room_id: str, alert_id: str):
    r = await db.rooms.update_one({"room_id": room_id, "alerts.id": alert_id}, {"$set": {"alerts.$.acknowledged": True}})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"status": "acknowledged"}

@api_router.post("/rooms/{room_id}/configure")
async def configure_room(room_id: str, config: DeviceConfig):
    room = await db.rooms.find_one({"room_id": room_id}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    devices = generate_mock_devices(config)
    update = {**devices, "alerts": build_alerts(devices), "device_config": config.model_dump()}
    await db.rooms.update_one({"room_id": room_id}, {"$set": update})
    return await db.rooms.find_one({"room_id": room_id}, {"_id": 0})

@api_router.get("/rooms/{room_id}/config")
async def get_room_config(room_id: str):
    room = await db.rooms.find_one({"room_id": room_id}, {"_id": 0})
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room.get("device_config", DEFAULT_CONFIG.model_dump())

app.include_router(api_router)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','), allow_methods=["*"], allow_headers=["*"])

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
