"""Dirac Agent API — Vercel serverless entry point (api/index.py)."""
import os
import sys

# Make sibling modules importable when Vercel executes api/index.py
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

from database import init_db
from limiter import limiter
from routes.benchmarks import router as benchmark_router
from routes.health import router as health_router
from routes.run import router as run_router
from routes.waitlist import router as waitlist_router

# ── App ──────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Dirac Agent API",
    description="High-performance OSS agent demo + waitlist + benchmarks",
    version="1.0.0",
)

# ── Rate limiter ─────────────────────────────────────────────────────────────

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ─────────────────────────────────────────────────────────────────────

_raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "https://*.vercel.app,http://localhost:3000,http://localhost:5173",
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Startup ───────────────────────────────────────────────────────────────────

@app.on_event("startup")
async def startup() -> None:
    await init_db()

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(run_router, prefix="/api")
app.include_router(benchmark_router, prefix="/api")
app.include_router(waitlist_router, prefix="/api")
app.include_router(health_router, prefix="/api")
