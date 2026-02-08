from fastapi import FastAPI, Depends, HTTPException, Header, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from datetime import datetime, timedelta, timezone
import secrets
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, get_db
from app import models
from app.models import Agent, Metric, Alert, AlertEvent
from app.schemas import (
    AgentCreate,
    AgentResponse,
    MetricCreate,
    MetricHistoryResponse,
    AlertCreate,
    AlertEventResponse
)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SentinelStack Monitoring API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"status": "SentinelStack backend running"}


# -------------------------
# Agent Registration
# -------------------------
@app.post("/agents/register", response_model=AgentResponse)
def register_agent(agent: AgentCreate, db: Session = Depends(get_db)):
    api_key = secrets.token_hex(16)

    db_agent = Agent(name=agent.name, api_key=api_key)
    db.add(db_agent)

    try:
        db.commit()
        db.refresh(db_agent)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Agent name already exists")

    return db_agent


# -------------------------
# Metrics Ingestion
# -------------------------
@app.post("/metrics")
def ingest_metrics(
    metric: MetricCreate,
    db: Session = Depends(get_db),
    api_key: str = Header(None, alias="X-API-Key")
):
    agent = db.query(Agent).filter(Agent.api_key == api_key).first()
    if not agent:
        raise HTTPException(status_code=401, detail="Invalid API Key")

    db_metric = Metric(
        agent_id=agent.id,
        cpu_usage=metric.cpu_usage,
        memory_usage=metric.memory_usage
    )

    db.add(db_metric)
    db.commit()

    return {"status": "metric stored"}


# -------------------------
# Latest Metrics (FIXED)
# -------------------------
@app.get("/metrics/latest")
def get_latest_metrics(db: Session = Depends(get_db)):
    subquery = (
        db.query(
            Metric.agent_id,
            func.max(Metric.timestamp).label("latest_ts")
        )
        .group_by(Metric.agent_id)
        .subquery()
    )

    rows = (
        db.query(
            Agent.id,
            Agent.name,
            Metric.cpu_usage,
            Metric.memory_usage,
            Metric.timestamp
        )
        .join(Metric, Metric.agent_id == Agent.id)
        .join(
            subquery,
            (Metric.agent_id == subquery.c.agent_id) &
            (Metric.timestamp == subquery.c.latest_ts)
        )
        .all()
    )

    now = datetime.now(timezone.utc)
    response = []

    for r in rows:
        ts = r.timestamp
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)

        online = (now - ts) <= timedelta(seconds=30)

        response.append({
            "agent_id": r.id,
            "agent_name": r.name,
            "cpu_usage": r.cpu_usage,
            "memory_usage": r.memory_usage,
            "timestamp": ts,
            "online": online
        })

    return response


# -------------------------
# Metrics History
# -------------------------
@app.get("/metrics/history", response_model=list[MetricHistoryResponse])
def get_metrics_history(
    agent_name: str = Query(...),
    minutes: int = Query(10, ge=1, le=1440),
    db: Session = Depends(get_db)
):
    agent = db.query(Agent).filter(Agent.name == agent_name).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    since_time = datetime.now(timezone.utc) - timedelta(minutes=minutes)

    metrics = (
        db.query(Metric)
        .filter(
            Metric.agent_id == agent.id,
            Metric.timestamp >= since_time
        )
        .order_by(Metric.timestamp.asc())
        .all()
    )

    return metrics


# -------------------------
# Alerts
# -------------------------
@app.post("/alerts")
def create_alert(alert: AlertCreate, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.name == alert.agent_name).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    db_alert = Alert(
        agent_id=agent.id,
        metric=alert.metric,
        threshold=alert.threshold,
        duration_seconds=alert.duration_seconds
    )

    db.add(db_alert)
    db.commit()

    return {"status": "alert created"}


@app.get("/alerts/events", response_model=list[AlertEventResponse])
def get_alert_events(db: Session = Depends(get_db)):
    events = (
        db.query(
            Agent.name.label("agent_name"),
            Alert.metric,
            AlertEvent.triggered_value,
            AlertEvent.timestamp
        )
        .join(Alert, AlertEvent.alert_id == Alert.id)
        .join(Agent, Alert.agent_id == Agent.id)
        .order_by(AlertEvent.timestamp.desc())
        .limit(50)
        .all()
    )
    return events


# -------------------------
# Dashboard Summary
# -------------------------
@app.get("/dashboard/summary")
def dashboard_summary(db: Session = Depends(get_db)):
    return {
        "agents": db.query(Agent).count(),
        "active_alerts": db.query(Alert).filter(Alert.is_active == True).count(),
        "metrics_last_1_min": db.query(Metric).filter(
            Metric.timestamp >= datetime.now(timezone.utc) - timedelta(minutes=1)
        ).count(),
        "alerts_last_1_hour": db.query(AlertEvent).filter(
            AlertEvent.timestamp >= datetime.now(timezone.utc) - timedelta(hours=1)
        ).count()
    }


# -------------------------
# List Agents (FRONTEND SAFE)
# -------------------------
@app.get("/agents")
def list_agents(db: Session = Depends(get_db)):
    agents = db.query(Agent).all()
    return [{"agent_name": a.name} for a in agents]
