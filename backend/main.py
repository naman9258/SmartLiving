
import os

from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import (
    Base,
    engine,
    SessionLocal,
    get_db
)

from models import Device, AutomationRule

from sensors import (
    SensorUpdate,
    get_sensor_state,
    update_sensor_state,
    reset_sensors
)

from automation import (
    run_automation,
    get_activity_logs,
    set_automation_status,
    get_automation_status,
    add_log
)

from rules import RuleCreate, RuleStatus


# ==========================================
# INITIALIZE VIRTUAL DEVICES
# ==========================================

def initialize_devices():

    db = SessionLocal()

    try:

        if db.query(Device).count() == 0:

            devices = [

                Device(
                    name="Living Room Light",
                    room="Living Room",
                    device_type="light",
                    is_on=False,
                    power_watts=12
                ),

                Device(
                    name="Bedroom Fan",
                    room="Bedroom",
                    device_type="fan",
                    is_on=False,
                    power_watts=60
                ),

                Device(
                    name="Kitchen Light",
                    room="Kitchen",
                    device_type="light",
                    is_on=False,
                    power_watts=12
                ),

                Device(
                    name="Outdoor Light",
                    room="Outdoor",
                    device_type="light",
                    is_on=False,
                    power_watts=15
                ),

                Device(
                    name="Air Conditioner",
                    room="Bedroom",
                    device_type="ac",
                    is_on=False,
                    power_watts=1500
                ),

                Device(
                    name="Water Pump",
                    room="Utility",
                    device_type="pump",
                    is_on=False,
                    power_watts=500
                )

            ]

            db.add_all(devices)
            db.commit()

    finally:

        db.close()


# ==========================================
# APPLICATION STARTUP
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    initialize_devices()

    print("SmartLiving backend started successfully.")

    yield

    print("SmartLiving backend shutting down.")


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="SmartLiving API",
    description=(
        "Intelligent Home Automation, "
        "Safety Monitoring and Resource Management "
        "Software Simulation System"
    ),
    version="2.0.0",
    lifespan=lifespan
)


# ==========================================
# CORS CONFIGURATION
# LOCAL AND PUBLIC DEPLOYMENT
# ==========================================

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173"
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:

    allowed_origins.append(
        frontend_url.strip().rstrip("/")
    )


app.add_middleware(
    CORSMiddleware,

    allow_origins=allowed_origins,

    allow_credentials=False,

    allow_methods=["*"],

    allow_headers=["*"]
)


# ==========================================
# REQUEST MODELS
# ==========================================

class DeviceUpdate(BaseModel):

    is_on: bool


class AutomationUpdate(BaseModel):

    enabled: bool


# ==========================================
# HOME API
# ==========================================

@app.get("/")
def home():

    return {

        "project": "SmartLiving",

        "description": (
            "Intelligent Home Automation and "
            "Resource Management System"
        ),

        "status": "Backend running successfully",

        "version": "2.0.0",

        "mode": "Software Simulation",

        "hardware_required": False,

        "documentation": "/docs"

    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():

    return {

        "status": "healthy"

    }


# ==========================================
# DEVICE MANAGEMENT
# ==========================================

@app.get("/devices")
def get_devices(
    db: Session = Depends(get_db)
):

    return db.query(Device).order_by(
        Device.id
    ).all()


@app.patch("/devices/{device_id}")
def update_device(

    device_id: int,

    update: DeviceUpdate,

    db: Session = Depends(get_db)

):

    device = db.get(Device, device_id)

    if device is None:

        raise HTTPException(

            status_code=404,

            detail="Device not found"

        )

    # Prevent unsafe simulated pump activation.

    if device.device_type == "pump" and update.is_on:

        sensors = get_sensor_state()

        if sensors["water_leak"]:

            raise HTTPException(

                status_code=409,

                detail=(
                    "Cannot activate water pump "
                    "while water leakage is detected."
                )

            )

        if sensors["water_tank_level"] >= 100:

            raise HTTPException(

                status_code=409,

                detail="Water tank is already full."

            )

    if device.is_on != update.is_on:

        device.is_on = update.is_on

        db.commit()
        db.refresh(device)

        status = "ON" if device.is_on else "OFF"

        add_log(
            f"{device.name} manually switched {status}"
        )

    return device


# ==========================================
# DASHBOARD STATISTICS
# ==========================================

@app.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db)
):

    devices = db.query(Device).all()

    active_devices = [

        device

        for device in devices

        if device.is_on

    ]

    total_power = sum(

        device.power_watts

        for device in active_devices

    )

    return {

        "total_devices": len(devices),

        "active_devices": len(active_devices),

        "inactive_devices": (
            len(devices) - len(active_devices)
        ),

        "current_power_watts": round(
            total_power, 2
        ),

        "mode": "Simulation"

    }


# ==========================================
# VIRTUAL SENSOR MANAGEMENT
# ==========================================

@app.get("/sensors")
def read_sensors():

    return get_sensor_state()


@app.patch("/sensors")
def change_sensors(

    update: SensorUpdate,

    db: Session = Depends(get_db)

):

    sensors = update_sensor_state(update)

    result = run_automation(

        db,

        sensors

    )

    return {

        "sensors": sensors,

        "automation": result

    }


@app.post("/sensors/reset")
def reset_sensor_values(

    db: Session = Depends(get_db)

):

    sensors = reset_sensors()

    result = run_automation(

        db,

        sensors

    )

    add_log("Virtual sensor readings reset.")

    return {

        "sensors": sensors,

        "automation": result

    }


# ==========================================
# ACTIVITY HISTORY
# ==========================================

@app.get("/activity")
def activity():

    return get_activity_logs()


# ==========================================
# GLOBAL AUTOMATION CONTROL
# ==========================================

@app.post("/automation")
def automation_control(

    update: AutomationUpdate,

    db: Session = Depends(get_db)

):

    set_automation_status(
        update.enabled
    )

    return run_automation(

        db,

        get_sensor_state()

    )


@app.get("/automation/status")
def automation_status():

    return get_automation_status()


# ==========================================
# CUSTOM AUTOMATION RULES
# ==========================================

@app.get("/rules")
def get_rules(

    db: Session = Depends(get_db)

):

    return db.query(
        AutomationRule
    ).order_by(
        AutomationRule.id
    ).all()


# ==========================================
# CREATE CUSTOM RULE
# ==========================================

@app.post("/rules")
def create_rule(

    rule: RuleCreate,

    db: Session = Depends(get_db)

):

    device = db.get(

        Device,

        rule.device_id

    )

    if device is None:

        raise HTTPException(

            status_code=404,

            detail="Device not found"

        )

    limits = {

        "temperature": (-10, 60),

        "humidity": (0, 100),

        "light_intensity": (0, 100),

        "water_tank_level": (0, 100)

    }

    minimum, maximum = limits[rule.sensor]

    if not minimum <= rule.threshold <= maximum:

        raise HTTPException(

            status_code=422,

            detail="Threshold outside sensor range"

        )

    rule_data = rule.model_dump()

    rule_data["name"] = rule_data["name"].strip()

    if not rule_data["name"]:

        raise HTTPException(

            status_code=422,

            detail="Rule name cannot be empty"

        )

    new_rule = AutomationRule(

        **rule_data

    )

    db.add(new_rule)

    db.commit()

    db.refresh(new_rule)

    add_log(
        f"Automation rule created: {new_rule.name}"
    )

    run_automation(

        db,

        get_sensor_state()

    )

    return new_rule


# ==========================================
# ENABLE OR DISABLE CUSTOM RULE
# ==========================================

@app.patch("/rules/{rule_id}")
def update_rule(

    rule_id: int,

    update: RuleStatus,

    db: Session = Depends(get_db)

):

    rule = db.get(

        AutomationRule,

        rule_id

    )

    if rule is None:

        raise HTTPException(

            status_code=404,

            detail="Rule not found"

        )

    rule.enabled = update.enabled

    db.commit()

    db.refresh(rule)

    status = (

        "enabled"

        if rule.enabled

        else "disabled"

    )

    add_log(

        f"Automation rule '{rule.name}' {status}"

    )

    run_automation(

        db,

        get_sensor_state()

    )

    return rule


# ==========================================
# DELETE CUSTOM AUTOMATION RULE
# ==========================================

@app.delete("/rules/{rule_id}")
def delete_rule(

    rule_id: int,

    db: Session = Depends(get_db)

):

    rule = db.get(

        AutomationRule,

        rule_id

    )

    if rule is None:

        raise HTTPException(

            status_code=404,

            detail="Rule not found"

        )

    rule_name = rule.name

    db.delete(rule)

    db.commit()

    add_log(

        f"Automation rule deleted: {rule_name}"

    )

    run_automation(

        db,

        get_sensor_state()

    )

    return {

        "message": "Rule deleted successfully"

    }
