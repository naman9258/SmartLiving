
from datetime import datetime, timezone

from models import Device
from rules import execute_custom_rules


automation_enabled = True
activity_logs = []


def add_log(message, level="info"):

    activity_logs.insert(0, {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "message": message,
        "level": level
    })

    if len(activity_logs) > 200:
        activity_logs.pop()


def set_device(db, name, state):

    device = db.query(Device).filter(
        Device.name == name
    ).first()

    if device and device.is_on != state:

        device.is_on = state

        status = "ON" if state else "OFF"

        add_log(
            f"{name} automatically switched {status}"
        )


def run_automation(db, sensors):

    alerts = []

    if sensors["gas_detected"]:
        alerts.append("Simulated gas leakage detected")

    if sensors["smoke_detected"]:
        alerts.append("Simulated smoke detected")

    if sensors["water_leak"]:
        alerts.append("Simulated water leakage detected")

    if automation_enabled:

        set_device(
            db,
            "Bedroom Fan",
            sensors["temperature"] > 30
        )

        set_device(
            db,
            "Outdoor Light",
            sensors["light_intensity"] < 25
        )

        set_device(
            db,
            "Living Room Light",
            sensors["motion_detected"]
        )

        if sensors["water_tank_level"] < 20:
            set_device(db, "Water Pump", True)

        elif sensors["water_tank_level"] >= 90:
            set_device(db, "Water Pump", False)

        db.commit()

        messages = execute_custom_rules(
            db,
            sensors
        )

        for message in messages:
            add_log(message)

    # Water safety takes priority over automation rules.

    if (
        sensors["water_leak"]
        or sensors["water_tank_level"] >= 100
    ):
        set_device(db, "Water Pump", False)

    db.commit()

    return {
        "automation_enabled": automation_enabled,
        "alerts": alerts,
        "safety_status": (
            "ALERT" if alerts else "NORMAL"
        )
    }


def get_activity_logs():
    return activity_logs


def get_automation_status():

    return {
        "automation_enabled": automation_enabled
    }


def set_automation_status(enabled):

    global automation_enabled

    automation_enabled = enabled

    add_log(
        "Automation enabled"
        if enabled
        else "Automation disabled"
    )

    return {
        "automation_enabled": automation_enabled
    }
