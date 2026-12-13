import os
import threading
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional

import requests
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from database import get_db
from models import User, Transaction

load_dotenv()

router = APIRouter(prefix="/api/admin", tags=["Admin Panel"])

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "ChangeMeAdminPass2026!")
BOT_TOKEN = os.getenv("BOT_TOKEN", "")


class LoginRequest(BaseModel):
    password: str


class ManualDepositRequest(BaseModel):
    telegram_id: int
    amount: Decimal = Field(..., gt=0)
    note: Optional[str] = "Depósito acreditado por soporte"


class WithdrawDecisionRequest(BaseModel):
    transaction_id: int
    action: str = Field(..., pattern="^(approve|reject)$")
    note: Optional[str] = None


class MassLotteryRequest(BaseModel):
    amount: Decimal = Field(..., gt=0)
    note: Optional[str] = "Sorteo masivo FLUX"


class BroadcastRequest(BaseModel):
    text_es: str = Field(..., min_length=1)
    text_en: str = Field(..., min_length=1)
    text_ru: str = Field(..., min_length=1)
    photo_url: Optional[str] = None
    button_text: Optional[str] = None
    button_url: Optional[str] = None


def verify_admin_auth(authorization: Optional[str] = Header(default=None), x_admin_token: Optional[str] = Header(default=None)):
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "", 1).strip()
    elif x_admin_token:
        token = x_admin_token.strip()

    if not token or token != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="No autorizado para el panel admin")
    return True


def _now_utc() -> datetime:
    return datetime.now(timezone.utc)


def _send_telegram_message_sync(chat_id: int, text_msg: str, photo_url: Optional[str], button_text: Optional[str], button_url: Optional[str]) -> bool:
    if not BOT_TOKEN:
        return False
    reply_markup = None
    if button_text and button_url:
        reply_markup = {
            "inline_keyboard": [[{"text": button_text, "url": button_url}]]
        }

    try:
        if photo_url:
            resp = requests.post(
                f"https://api.telegram.org/bot{BOT_TOKEN}/sendPhoto",
                json={
                    "chat_id": chat_id,
                    "photo": photo_url,
                    "caption": text_msg,
                    "parse_mode": "HTML",
                    "reply_markup": reply_markup,
                },
                timeout=15,
            )
        else:
            resp = requests.post(
                f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
                json={
                    "chat_id": chat_id,
                    "text": text_msg,
                    "parse_mode": "HTML",
                    "disable_web_page_preview": False,
                    "reply_markup": reply_markup,
                },
                timeout=15,
            )
        return resp.status_code == 200 and bool(resp.json().get("ok"))
    except Exception:
        return False


def _run_broadcast_thread(
    broadcast_id: int,
    recipients: list,
    texts: dict,
    photo_url: Optional[str],
    button_text: Optional[str],
    button_url: Optional[str],
    db_url: str,
) -> None:
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    eng = create_engine(db_url)
    SessionLocal = sessionmaker(bind=eng)
    db = SessionLocal()

    sent = 0
    failed = 0
    try:
        for r in recipients:
            lang = r["lang"] if r["lang"] in ("es", "en", "ru") else "es"
            template = texts.get(lang) or texts["es"]
            uname = f"@{r['username']}" if r.get("username") else (r.get("first_name") or str(r["telegram_id"]))
            formatted_text = template.replace("{username}", uname)

            ok = _send_telegram_message_sync(
                chat_id=r["telegram_id"],
                text_msg=formatted_text,
                photo_url=photo_url,
                button_text=button_text,
                button_url=button_url,
            )
            if ok:
                sent += 1
            else:
                failed += 1

        db.execute(
            text("UPDATE broadcasts SET sent_count = :s, failed_count = :f WHERE id = :bid"),
            {"s": sent, "f": failed, "bid": broadcast_id},
        )
        db.commit()
    finally:
        db.close()
        eng.dispose()


@router.post("/login")
def admin_login(payload: LoginRequest):
    if payload.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")
    return {
        "ok": True,
        "token": ADMIN_PASSWORD,
        "token_type": "Bearer",
    }


@router.post("/deposit", dependencies=[Depends(verify_admin_auth)])
def credit_manual_deposit(payload: ManualDepositRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == payload.telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    amount = payload.amount.quantize(Decimal("0.01"))
    user.withdrawable = (Decimal(str(user.withdrawable)) + amount).quantize(Decimal("0.01"))

    tx = Transaction(
        user_telegram_id=user.telegram_id,
        tx_type="admin_credit",
        amount=amount,
        status="completed",
        note=payload.note or "Depósito acreditado por soporte",
        processed_at=_now_utc(),
    )
    db.add(tx)
    db.commit()
    db.refresh(user)

    return {
        "ok": True,
        "telegram_id": user.telegram_id,
        "withdrawable": float(user.withdrawable),
        "has_deposited": True,
    }


@router.get("/withdrawals/pending", dependencies=[Depends(verify_admin_auth)])
def list_pending_withdrawals(db: Session = Depends(get_db)):
    rows = (
        db.query(Transaction, User)
        .join(User, User.telegram_id == Transaction.user_telegram_id)
        .filter(Transaction.tx_type == "withdraw", Transaction.status == "pending")
        .order_by(Transaction.created_at.asc())
        .all()
    )

    items = []
    for tx, u in rows:
        items.append(
            {
                "transaction_id": tx.id,
                "telegram_id": u.telegram_id,
                "username": u.username,
                "first_name": u.first_name,
                "network": tx.network,
                "wallet_address": tx.wallet_address,
                "amount": float(abs(tx.amount)),
                "status": tx.status,
                "created_at": tx.created_at.isoformat() if tx.created_at else None,
            }
        )

    return {"ok": True, "withdrawals": items}


@router.post("/withdrawals/decision", dependencies=[Depends(verify_admin_auth)])
def decide_withdrawal(payload: WithdrawDecisionRequest, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.id == payload.transaction_id, Transaction.tx_type == "withdraw").first()
    if not tx:
        raise HTTPException(status_code=404, detail="Retiro no encontrado")
    if tx.status != "pending":
        raise HTTPException(status_code=400, detail=f"El retiro ya está en estado {tx.status}")

    user = db.query(User).filter(User.telegram_id == tx.user_telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    now = _now_utc()
    if payload.action == "approve":
        tx.status = "completed"
        tx.processed_at = now
        if payload.note:
            tx.note = payload.note
    else:
        refund_amount = abs(Decimal(str(tx.amount))).quantize(Decimal("0.01"))
        user.withdrawable = (Decimal(str(user.withdrawable)) + refund_amount).quantize(Decimal("0.01"))
        tx.status = "rejected"
        tx.processed_at = now
        tx.note = payload.note or "Retiro rechazado y devuelto a saldo retirable"

    db.commit()
    return {
        "ok": True,
        "transaction_id": tx.id,
        "status": tx.status,
        "user_withdrawable": float(user.withdrawable),
    }


@router.post("/lottery/mass", dependencies=[Depends(verify_admin_auth)])
def mass_lottery_credit(payload: MassLotteryRequest, db: Session = Depends(get_db)):
    amount = payload.amount.quantize(Decimal("0.01"))
    now = _now_utc()

    active_users = db.query(User).filter(User.is_banned == False).all()  # noqa: E712
    credited_count = 0

    for u in active_users:
        u.withdrawable = (Decimal(str(u.withdrawable)) + amount).quantize(Decimal("0.01"))
        db.add(
            Transaction(
                user_telegram_id=u.telegram_id,
                tx_type="mass_credit",
                amount=amount,
                status="completed",
                note=payload.note or "Sorteo masivo FLUX",
                processed_at=now,
            )
        )
        credited_count += 1

    db.commit()
    return {
        "ok": True,
        "credited_users": credited_count,
        "amount_per_user": float(amount),
    }


@router.post("/broadcast", dependencies=[Depends(verify_admin_auth)])
def send_multilang_broadcast(payload: BroadcastRequest, db: Session = Depends(get_db)):
    if (payload.button_text and not payload.button_url) or (payload.button_url and not payload.button_text):
        raise HTTPException(status_code=400, detail="Debes enviar button_text y button_url juntos o ninguno")

    users = db.query(User).filter(User.is_banned == False).all()  # noqa: E712
    recipients = [
        {
            "telegram_id": u.telegram_id,
            "username": u.username,
            "first_name": u.first_name,
            "lang": u.lang,
        }
        for u in users
    ]

    res = db.execute(
        text(
            """
            INSERT INTO broadcasts (admin_telegram_id, text_es, text_en, text_ru, photo_url, button_text, button_url)
            VALUES (:admin_id, :es, :en, :ru, :photo, :btext, :burl)
            RETURNING id
            """
        ),
        {
            "admin_id": 0,
            "es": payload.text_es,
            "en": payload.text_en,
            "ru": payload.text_ru,
            "photo": payload.photo_url,
            "btext": payload.button_text,
            "burl": payload.button_url,
        },
    )
    broadcast_id = res.scalar_one()
    db.commit()

    db_url = os.getenv("DATABASE_URL", "postgresql://flux_admin:FluxSeguro2026!@localhost:5432/flux_db")
    texts = {
        "es": payload.text_es,
        "en": payload.text_en,
        "ru": payload.text_ru,
    }

    worker = threading.Thread(
        target=_run_broadcast_thread,
        args=(broadcast_id, recipients, texts, payload.photo_url, payload.button_text, payload.button_url, db_url),
        daemon=True,
    )
    worker.start()

    return {
        "ok": True,
        "broadcast_id": broadcast_id,
        "queued_recipients": len(recipients),
    }
