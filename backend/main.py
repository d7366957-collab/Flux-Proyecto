import os
import random
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func
from dotenv import load_dotenv

load_dotenv()

from database import get_db, engine, Base
import models
from models import User, Transaction, Trade, Referral, RankingFakeUser
from admin_routes import router as admin_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="FLUX Copy Trading API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(admin_router)


class SessionRequest(BaseModel):
    telegram_id: int
    username: Optional[str] = None
    name: Optional[str] = None
    first_name: Optional[str] = None
    photo_url: Optional[str] = None
    lang: Optional[str] = "es"
    referrer_id: Optional[int] = None
    start_param: Optional[str] = None
    init_data: Optional[str] = None


class TradeCompleteRequest(BaseModel):
    telegram_id: int
    gain: Optional[Decimal] = None
    rate: Optional[Decimal] = None


class WithdrawRequest(BaseModel):
    telegram_id: int
    username: Optional[str] = None
    amount: Decimal = Field(..., gt=0)
    network: str = Field(..., pattern="^(TRC20|BEP20|TON|ERC20)$")
    wallet: Optional[str] = None
    wallet_address: Optional[str] = None


def _now_utc() -> datetime:
    return datetime.now(timezone.utc)


def _sync_daily_ops(user: User) -> None:
    """Recarga 1 operación diaria cada 24h y reinicia contador diario si cambió la fecha."""
    now = _now_utc()
    today = now.date()

    if user.last_ops_reset_date != today:
        user.ops_used_today = 0
        user.last_ops_reset_date = today

    anchor = user.last_daily_op_at or user.created_at
    if anchor is not None and anchor.tzinfo is None:
        anchor = anchor.replace(tzinfo=timezone.utc)

    if anchor is not None and user.daily_ops_available == 0:
        if now >= anchor + timedelta(hours=24) and user.ops_used_today < user.daily_ops_cap:
            user.daily_ops_available = 1


def _has_deposit_credit(user: User, db: Session) -> bool:
    """Verifica si el usuario tiene depósito acreditado."""
    if bool(user.deposit_credited):
        return True
    dep = (
        db.query(Transaction)
        .filter(
            Transaction.user_telegram_id == user.telegram_id,
            Transaction.tx_type.in_(["admin_credit", "mass_credit"]),
            Transaction.status == "completed",
            Transaction.amount > 0,
        )
        .first()
    )
    return dep is not None


def _parse_referrer_id(
    start_param: Optional[str],
    referrer_id: Optional[int],
    referred_telegram_id: int,
) -> Optional[int]:
    if referrer_id and referrer_id != referred_telegram_id:
        return referrer_id
    if not start_param:
        return None
    clean = start_param.strip()
    if clean.startswith("ref_"):
        raw_id = clean.replace("ref_", "", 1).strip()
        if raw_id.isdigit():
            ref_id = int(raw_id)
            if ref_id != referred_telegram_id:
                return ref_id
    return None


def _build_ranking(user: User, db: Session) -> list[dict]:
    """Devuelve ranking público mostrando solo nombre y saldo (sin @username)."""
    real_users = (
        db.query(User)
        .filter(User.is_banned == False)  # noqa: E712
        .order_by(User.withdrawable.desc(), User.id.asc())
        .limit(15)
        .all()
    )
    fake_users = (
        db.query(RankingFakeUser)
        .filter(RankingFakeUser.is_active == True)  # noqa: E712
        .order_by(RankingFakeUser.balance.desc(), RankingFakeUser.id.asc())
        .limit(15)
        .all()
    )

    combined: list[dict] = []
    for u in real_users:
        display = (u.first_name or "Usuario").strip() or "Usuario"
        combined.append({
            "name": display,
            "profit": float(u.withdrawable),
            "is_self": u.telegram_id == user.telegram_id,
        })

    for f in fake_users:
        display = (f.display_name or "Trader").strip() or "Trader"
        combined.append({
            "name": display,
            "profit": float(f.balance),
            "is_self": False,
        })

    combined.sort(key=lambda item: item["profit"], reverse=True)
    return combined[:10]


def _serialize_user(user: User, db: Session) -> dict:
    _sync_daily_ops(user)
    remaining_daily_cap = max(0, user.daily_ops_cap - user.ops_used_today)
    usable_ops = min(remaining_daily_cap, max(0, user.daily_ops_available) + max(0, user.extra_ops))

    txs = (
        db.query(Transaction)
        .filter(Transaction.user_telegram_id == user.telegram_id)
        .order_by(Transaction.created_at.desc())
        .limit(30)
        .all()
    )

    return {
        "telegram_id": user.telegram_id,
        "username": user.username,
        "name": user.first_name,
        "first_name": user.first_name,
        "photo_url": user.photo_url,
        "lang": user.lang,
        "bonus": float(user.bonus),
        "withdrawable": float(user.withdrawable),
        "withdrawable_balance": float(user.withdrawable),
        "total_balance": float(user.bonus + user.withdrawable),
        "deposit_credited": _has_deposit_credit(user, db),
        "has_deposited": _has_deposit_credit(user, db),
        "referred_by_telegram_id": user.referred_by_telegram_id,
        "referrals": user.referrals_count,
        "referrals_count": user.referrals_count,
        "ref_earnings": float(user.ref_earnings),
        "ops": usable_ops,
        "ops_available": usable_ops,
        "available_ops": usable_ops,
        "daily_ops_available": user.daily_ops_available,
        "extra_ops": user.extra_ops,
        "ops_used_today": user.ops_used_today,
        "daily_ops_cap": user.daily_ops_cap,
        "is_banned": user.is_banned,
        "transactions": [
            {
                "id": t.id,
                "tx_type": t.tx_type,
                "network": t.network,
                "wallet_address": t.wallet_address,
                "amount": float(t.amount),
                "status": t.status,
                "note": t.note,
                "created_at": t.created_at.isoformat() if t.created_at else None,
            }
            for t in txs
        ],
        "ranking": _build_ranking(user, db),
    }


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(func.now())
        return {"status": "ok", "service": "flux-api"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Database error: {exc}")


@app.post("/api/session")
@app.post("/api/user/register")
def session_or_register(payload: SessionRequest, db: Session = Depends(get_db)):
    lang = payload.lang if payload.lang in ("es", "en", "ru") else "es"
    clean_username = payload.username.lstrip("@").strip() if payload.username else None
    raw_name = payload.name or payload.first_name or "Usuario"
    first_name = raw_name.strip()[:128] or "Usuario"
    photo_url = payload.photo_url.strip() if payload.photo_url else None

    user = db.query(User).filter(User.telegram_id == payload.telegram_id).first()

    if user:
        if user.is_banned:
            raise HTTPException(status_code=403, detail="Usuario bloqueado del sistema")
        if clean_username:
            user.username = clean_username
        if first_name:
            user.first_name = first_name
        if photo_url:
            user.photo_url = photo_url
        _sync_daily_ops(user)
        db.commit()
        db.refresh(user)
        return {"ok": True, "user": _serialize_user(user, db)}

    ref_id = _parse_referrer_id(payload.start_param, payload.referrer_id, payload.telegram_id)
    valid_referrer = None
    if ref_id:
        valid_referrer = (
            db.query(User)
            .filter(User.telegram_id == ref_id, User.is_banned == False)  # noqa: E712
            .first()
        )

    now = _now_utc()
    new_user = User(
        telegram_id=payload.telegram_id,
        username=clean_username,
        first_name=first_name,
        photo_url=photo_url,
        lang=lang,
        bonus=Decimal("15.00"),
        withdrawable=Decimal("0.00"),
        referred_by_telegram_id=valid_referrer.telegram_id if valid_referrer else None,
        daily_ops_available=1,
        extra_ops=0,
        ops_used_today=0,
        daily_ops_cap=5,
        last_ops_reset_date=now.date(),
        is_banned=False,
    )
    db.add(new_user)

    db.add(
        Transaction(
            user_telegram_id=new_user.telegram_id,
            tx_type="welcome_bonus",
            amount=Decimal("15.00"),
            status="completed",
            note="Bono de bienvenida",
        )
    )

    if valid_referrer:
        db.add(
            Referral(
                referrer_telegram_id=valid_referrer.telegram_id,
                referred_telegram_id=new_user.telegram_id,
                extra_op_granted=True,
                commission_earned=Decimal("0.00"),
            )
        )
        valid_referrer.referrals_count = (valid_referrer.referrals_count or 0) + 1
        valid_referrer.extra_ops = (valid_referrer.extra_ops or 0) + 1

    db.commit()
    db.refresh(new_user)
    return {"ok": True, "user": _serialize_user(new_user, db)}


@app.get("/api/user/me")
def get_me(telegram_id: int = Query(...), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user.is_banned:
        raise HTTPException(status_code=403, detail="Usuario bloqueado del sistema")

    _sync_daily_ops(user)
    db.commit()
    db.refresh(user)
    return {"ok": True, "user": _serialize_user(user, db)}


@app.post("/api/trades/complete")
@app.post("/api/operate")
def complete_trade(payload: TradeCompleteRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == payload.telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user.is_banned:
        raise HTTPException(status_code=403, detail="Usuario bloqueado del sistema")

    _sync_daily_ops(user)
    remaining_daily_cap = max(0, user.daily_ops_cap - user.ops_used_today)
    total_usable = min(remaining_daily_cap, max(0, user.daily_ops_available) + max(0, user.extra_ops))

    if remaining_daily_cap <= 0 or total_usable <= 0:
        raise HTTPException(status_code=400, detail="No tienes operaciones disponibles hoy")

    used_extra = False
    if user.daily_ops_available > 0:
        user.daily_ops_available -= 1
        user.last_daily_op_at = _now_utc()
    elif user.extra_ops > 0:
        user.extra_ops -= 1
        used_extra = True
    else:
        raise HTTPException(status_code=400, detail="No tienes operaciones disponibles")

    user.ops_used_today += 1

    capital_base = Decimal(str(user.bonus)) + Decimal(str(user.withdrawable))
    rate_pct = Decimal(str(round(random.uniform(1.2, 2.0), 2)))
    profit_amount = (capital_base * rate_pct / Decimal("100")).quantize(Decimal("0.01"))
    if profit_amount <= Decimal("0.00"):
        profit_amount = Decimal("0.01")

    user.withdrawable = (Decimal(str(user.withdrawable)) + profit_amount).quantize(Decimal("0.01"))

    db.add(
        Trade(
            user_telegram_id=user.telegram_id,
            capital_base=capital_base.quantize(Decimal("0.01")),
            rate_pct=rate_pct,
            profit_amount=profit_amount,
            used_extra_op=used_extra,
        )
    )

    now = _now_utc()
    db.add(
        Transaction(
            user_telegram_id=user.telegram_id,
            tx_type="trade_profit",
            amount=profit_amount,
            status="completed",
            note=f"Copy Trading +{rate_pct}%",
            processed_at=now,
        )
    )

    # Comisión del 5% al referidor en saldo retirable
    if user.referred_by_telegram_id and profit_amount > Decimal("0.00"):
        commission = (profit_amount * Decimal("0.05")).quantize(Decimal("0.01"))
        if commission > Decimal("0.00"):
            referrer = db.query(User).filter(User.telegram_id == user.referred_by_telegram_id).first()
            if referrer and not referrer.is_banned:
                referrer.withdrawable = (Decimal(str(referrer.withdrawable)) + commission).quantize(Decimal("0.01"))
                referrer.ref_earnings = (Decimal(str(referrer.ref_earnings)) + commission).quantize(Decimal("0.01"))

                ref_link = (
                    db.query(Referral)
                    .filter(
                        Referral.referrer_telegram_id == referrer.telegram_id,
                        Referral.referred_telegram_id == user.telegram_id,
                    )
                    .first()
                )
                if ref_link:
                    ref_link.commission_earned = (Decimal(str(ref_link.commission_earned)) + commission).quantize(Decimal("0.01"))

                db.add(
                    Transaction(
                        user_telegram_id=referrer.telegram_id,
                        tx_type="referral_commission",
                        amount=commission,
                        status="completed",
                        note=f"Comisión 5% referido {user.telegram_id}",
                        processed_at=now,
                    )
                )

    db.commit()
    db.refresh(user)

    return {
        "ok": True,
        "profit_amount": float(profit_amount),
        "rate_pct": float(rate_pct),
        "user": _serialize_user(user, db),
    }


@app.post("/api/withdrawals")
@app.post("/api/withdraw")
def create_withdrawal(payload: WithdrawRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == payload.telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user.is_banned:
        raise HTTPException(status_code=403, detail="Usuario bloqueado del sistema")

    wallet_addr = (payload.wallet_address or payload.wallet or "").strip()
    if len(wallet_addr) < 12:
        raise HTTPException(status_code=400, detail="Dirección de billetera inválida")

    amount = payload.amount.quantize(Decimal("0.01"))
    if amount < Decimal("3.00"):
        raise HTTPException(status_code=400, detail="Mínimo de retiro 3 USDT")

    if not _has_deposit_credit(user, db):
        raise HTTPException(
            status_code=403,
            detail="Retiro habilitado solo para usuarios con depósito acreditado",
        )

    current_withdrawable = Decimal(str(user.withdrawable))
    if amount > current_withdrawable:
        raise HTTPException(status_code=400, detail="Saldo retirable insuficiente")

    user.withdrawable = (current_withdrawable - amount).quantize(Decimal("0.01"))

    tx = Transaction(
        user_telegram_id=user.telegram_id,
        tx_type="withdraw",
        network=payload.network,
        wallet_address=wallet_addr,
        amount=-amount,
        status="pending",
        note="Solicitud de retiro pendiente",
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    db.refresh(user)

    return {
        "ok": True,
        "transaction_id": tx.id,
        "status": tx.status,
        "user": _serialize_user(user, db),
    }
