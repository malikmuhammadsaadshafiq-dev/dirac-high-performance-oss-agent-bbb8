import uuid
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr
from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


# ── ORM models ──────────────────────────────────────────────────────────────

class Run(Base):
    __tablename__ = "runs"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    task: Mapped[str] = mapped_column(Text)
    model: Mapped[str] = mapped_column(String(100), default="kimi-k2-instruct")
    status: Mapped[str] = mapped_column(String(20), default="running")
    started_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    finished_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    steps: Mapped[List["Step"]] = relationship(
        "Step", back_populates="run", order_by="Step.idx"
    )


class Step(Base):
    __tablename__ = "steps"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    run_id: Mapped[str] = mapped_column(String(36), ForeignKey("runs.id"))
    idx: Mapped[int] = mapped_column(Integer)
    kind: Mapped[str] = mapped_column(String(30))  # thought|tool_call|observation|final
    content: Mapped[str] = mapped_column(Text)
    run: Mapped["Run"] = relationship("Run", back_populates="steps")


class WaitlistEntry(Base):
    __tablename__ = "waitlist"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Benchmark(Base):
    __tablename__ = "benchmarks"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    agent_name: Mapped[str] = mapped_column(String(100))
    suite: Mapped[str] = mapped_column(String(100))
    score: Mapped[float] = mapped_column(Float)
    run_date: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


# ── Pydantic schemas ─────────────────────────────────────────────────────────

class RunRequest(BaseModel):
    task: str
    model: Optional[str] = "kimi-k2-instruct"


class StepOut(BaseModel):
    id: str
    idx: int
    kind: str
    content: str
    model_config = {"from_attributes": True}


class RunOut(BaseModel):
    id: str
    task: str
    model: str
    status: str
    started_at: datetime
    finished_at: Optional[datetime]
    steps: List[StepOut] = []
    model_config = {"from_attributes": True}


class WaitlistIn(BaseModel):
    email: EmailStr


class BenchmarkOut(BaseModel):
    id: str
    agent_name: str
    suite: str
    score: float
    run_date: datetime
    model_config = {"from_attributes": True}
