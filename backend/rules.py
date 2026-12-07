
from typing import Literal

from pydantic import BaseModel, Field

from models import AutomationRule, Device


class RuleCreate(BaseModel):

    name: str = Field(min_length=1, max_length=100)

    sensor: Literal[
        "temperature",
        "humidity",
        "light_intensity",
        "water_tank_level"
    ]

    operator: Literal[">", "<", ">=", "<=", "=="]

    threshold: float = Field(allow_inf_nan=False)

    device_id: int

    action: bool

    enabled: bool = True


class RuleStatus(BaseModel):

    enabled: bool


def check_condition(value, operator, threshold):

    if operator == ">":
        return value > threshold

    if operator == "<":
        return value < threshold

    if operator == ">=":
        return value >= threshold

    if operator == "<=":
        return value <= threshold

    if operator == "==":
        return value == threshold

    return False


def execute_custom_rules(db, sensors):

    messages = []

    rules = db.query(AutomationRule).filter(
        AutomationRule.enabled == True
    ).order_by(AutomationRule.id).all()

    actions = {}

    for rule in rules:

        value = sensors.get(rule.sensor)

        if value is None:
            continue

        if check_condition(
            value,
            rule.operator,
            rule.threshold
        ):
            actions[rule.device_id] = rule

    for device_id, rule in actions.items():

        device = db.get(Device, device_id)

        if device is None:
            continue

        if device.device_type == "pump":
            if sensors.get("water_leak"):
                continue

            if (
                rule.action
                and sensors.get("water_tank_level", 0) >= 90
            ):
                continue

        if device.is_on != rule.action:

            device.is_on = rule.action

            status = "ON" if rule.action else "OFF"

            messages.append(
                f"Rule '{rule.name}': "
                f"{device.name} switched {status}"
            )

    db.commit()

    return messages
