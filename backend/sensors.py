
from pydantic import BaseModel, Field
from typing import Optional


class SensorState(BaseModel):
    temperature: float = Field(default=27, ge=-10, le=60)
    humidity: float = Field(default=55, ge=0, le=100)
    light_intensity: float = Field(default=65, ge=0, le=100)

    motion_detected: bool = False
    gas_detected: bool = False
    smoke_detected: bool = False
    water_leak: bool = False

    water_tank_level: float = Field(default=75, ge=0, le=100)


class SensorUpdate(BaseModel):
    temperature: Optional[float] = Field(default=None, ge=-10, le=60)
    humidity: Optional[float] = Field(default=None, ge=0, le=100)
    light_intensity: Optional[float] = Field(default=None, ge=0, le=100)

    motion_detected: Optional[bool] = None
    gas_detected: Optional[bool] = None
    smoke_detected: Optional[bool] = None
    water_leak: Optional[bool] = None

    water_tank_level: Optional[float] = Field(default=None, ge=0, le=100)


sensor_state = SensorState()


def get_sensor_state():
    return sensor_state.model_dump()


def update_sensor_state(update: SensorUpdate):

    changes = update.model_dump(exclude_none=True)

    for key, value in changes.items():
        setattr(sensor_state, key, value)

    return sensor_state.model_dump()


def reset_sensors():

    defaults = SensorState().model_dump()

    for key, value in defaults.items():
        setattr(sensor_state, key, value)

    return sensor_state.model_dump()
