
from sqlalchemy import Column, Integer, String, Boolean, Float
from database import Base


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    room = Column(String, nullable=False)
    device_type = Column(String, nullable=False)
    is_on = Column(Boolean, default=False)
    power_watts = Column(Float, default=0)
