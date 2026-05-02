import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from agent.dirac import run_agent
from database import SessionLocal, get_db
from limiter import limiter
from models import Run, RunOut, RunRequest, Step

router = APIRouter()


@router.post("/run")
@limiter.limit("5/minute")
async def start_run(request: Request, body: RunRequest):
    """Create a run and stream agent steps via SSE."""
    model = body.model or "kimi-k2-instruct"

    async with SessionLocal() as db:
        run = Run(task=body.task, model=model)
        db.add(run)
        await db.commit()
        await db.refresh(run)
        run_id = run.id

    async def event_stream():
        async with SessionLocal() as session:
            try:
                async for step in run_agent(body.task, model):
                    s = Step(
                        run_id=run_id,
                        idx=step["idx"],
                        kind=step["kind"],
                        content=step["content"],
                    )
                    session.add(s)
                    await session.commit()
                    yield f"data: {json.dumps({'run_id': run_id, **step})}\n\n"

                # Mark completed
                obj = await session.get(Run, run_id)
                if obj:
                    obj.status = "completed"
                    obj.finished_at = datetime.utcnow()
                    await session.commit()
                yield f"data: {json.dumps({'run_id': run_id, 'kind': 'done'})}\n\n"

            except Exception as exc:
                obj = await session.get(Run, run_id)
                if obj:
                    obj.status = "failed"
                    obj.finished_at = datetime.utcnow()
                    await session.commit()
                payload = json.dumps({"run_id": run_id, "kind": "error", "content": str(exc)})
                yield f"data: {payload}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.get("/runs/{run_id}", response_model=RunOut)
async def get_run(run_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Run).where(Run.id == run_id).options(selectinload(Run.steps))
    )
    run = result.scalar_one_or_none()
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return run
