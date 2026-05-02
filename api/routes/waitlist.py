from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import WaitlistEntry, WaitlistIn

router = APIRouter()


@router.post("/waitlist", status_code=201)
async def join_waitlist(
    body: WaitlistIn,
    db: AsyncSession = Depends(get_db),
):
    existing = await db.execute(
        select(WaitlistEntry).where(WaitlistEntry.email == body.email)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Email already on waitlist")

    entry = WaitlistEntry(email=body.email)
    db.add(entry)
    await db.commit()
    return {"message": "Added to waitlist", "email": body.email}
