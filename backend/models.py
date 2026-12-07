
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    Float,
)

from database import Base


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    room = Column(String, nullable=False)
    device_type = Column(String, nullable=False)
    is_on = Column(Boolean, default=False)
    power_watts = Column(Float, default=0)


class AutomationRule(Base):
    __tablename__ = "automation_rules"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    sensor = Column(String, nullable=False)

    operator = Column(String, nullable=False)

    threshold = Column(Float, nullable=False)

    device_id = Column(Integer, nullable=False)

    action = Column(Boolean, nullable=False)

    enabled = Column(Boolean, default=True)
