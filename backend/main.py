
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import Base, engine, SessionLocal, get_db
from models import Device

from sensors import (
    SensorUpdate,
    get_sensor_state,
    update_sensor_state,
    reset_sensors
)

from automation import (
    run_automation,
    get_activity_logs,
    set_automation_status
)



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


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    initialize_devices()
    yield


app = FastAPI(
    title="SmartLiving API",
    description="Virtual Smart Home Automation System",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


class DeviceUpdate(BaseModel):
    is_on: bool


@app.get("/")
def home():
    return {
        "project": "SmartLiving",
        "status": "Backend running successfully",
        "mode": "Software Simulation"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/devices")
def get_devices(db: Session = Depends(get_db)):
    return db.query(Device).all()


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

    device.is_on = update.is_on
    db.commit()
    db.refresh(device)

    return device


@app.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    devices = db.query(Device).all()

    active_devices = [
        device for device in devices
        if device.is_on
    ]

    total_power = sum(
        device.power_watts
        for device in active_devices
    )

    return {
        "total_devices": len(devices),
        "active_devices": len(active_devices),
        "inactive_devices": len(devices) - len(active_devices),
        "current_power_watts": total_power,
        "mode": "Simulation"
    }

@app.get("/sensors")
def read_sensors():
    return get_sensor_state()


@app.patch("/sensors")
def change_sensors(
    update: SensorUpdate,
    db: Session = Depends(get_db)
):
    sensors = update_sensor_state(update)

    result = run_automation(db, sensors)

    return {
        "sensors": sensors,
        "automation": result
    }


@app.post("/sensors/reset")
def reset_sensor_values(
    db: Session = Depends(get_db)
):
    sensors = reset_sensors()

    result = run_automation(db, sensors)

    return {
        "sensors": sensors,
        "automation": result
    }


@app.get("/activity")
def activity():
    return get_activity_logs()


class AutomationUpdate(BaseModel):
    enabled: bool


@app.post("/automation")
def automation_control(
    update: AutomationUpdate,
    db: Session = Depends(get_db)
):
    set_automation_status(update.enabled)

    return run_automation(
        db,
        get_sensor_state()
    )

# ==========================================
# CUSTOM AUTOMATION RULES
# ==========================================

from models import AutomationRule

from rules import RuleCreate, RuleStatus

from automation import get_automation_status


@app.get("/automation/status")
def automation_status():

    return get_automation_status()


@app.get("/rules")
def get_rules(
    db: Session = Depends(get_db)
):

    return db.query(AutomationRule).order_by(
        AutomationRule.id
    ).all()


@app.post("/rules")
def create_rule(
    rule: RuleCreate,
    db: Session = Depends(get_db)
):

    device = db.get(Device, rule.device_id)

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

    new_rule = AutomationRule(
        **rule.model_dump()
    )

    db.add(new_rule)
    db.commit()
    db.refresh(new_rule)

    run_automation(
        db,
        get_sensor_state()
    )

    return new_rule


@app.patch("/rules/{rule_id}")
def update_rule(
    rule_id: int,
    update: RuleStatus,
    db: Session = Depends(get_db)
):

    rule = db.get(AutomationRule, rule_id)

    if rule is None:

        raise HTTPException(
            status_code=404,
            detail="Rule not found"
        )

    rule.enabled = update.enabled

    db.commit()
    db.refresh(rule)

    run_automation(
        db,
        get_sensor_state()
    )

    return rule


@app.delete("/rules/{rule_id}")
def delete_rule(
    rule_id: int,
    db: Session = Depends(get_db)
):

    rule = db.get(AutomationRule, rule_id)

    if rule is None:

        raise HTTPException(
            status_code=404,
            detail="Rule not found"
        )

    db.delete(rule)
    db.commit()

    run_automation(
        db,
        get_sensor_state()
    )

    return {
        "message": "Rule deleted successfully"
    }
