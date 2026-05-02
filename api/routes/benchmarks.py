from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Benchmark, BenchmarkOut

router = APIRouter()


@router.get("/benchmarks", response_model=List[BenchmarkOut])
async def list_benchmarks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Benchmark).order_by(Benchmark.run_date.desc())
    )
    return result.scalars().all()
