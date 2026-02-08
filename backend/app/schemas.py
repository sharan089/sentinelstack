from pydantic import BaseModel
from datetime import datetime


class AgentCreate(BaseModel):
    name: str


class AgentResponse(BaseModel):
    id: int
    name: str
    api_key: str

    class Config:
        from_attributes = True


class MetricCreate(BaseModel):
    cpu_usage: float
    memory_usage: float


class MetricLatestResponse(BaseModel):
    agent_name: str
    cpu_usage: float
    memory_usage: float
    timestamp: datetime

    class Config:
        from_attributes = True


class MetricHistoryResponse(BaseModel):
    cpu_usage: float
    memory_usage: float
    timestamp: datetime

    class Config:
        from_attributes = True

class AlertCreate(BaseModel):
    agent_name: str
    metric: str  # cpu or memory
    threshold: float
    duration_seconds: int

class AlertEventResponse(BaseModel):
    agent_name: str
    metric: str
    triggered_value: float
    timestamp: datetime

    class Config:
        from_attributes = True
