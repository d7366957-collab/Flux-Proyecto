import json
import os
import threading
import time
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional

import requests
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import text, create_engine
from sqlalchemy.orm import Session, sessionmaker
from dotenv import load_dotenv

from database import get_db
from models import User, Transaction, RankingFakeUser

load_dotenv()

router = APIRouter(prefix="/api/admin", tags=["Admin Panel"])

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "ChangeMeAdminPass2026!")
BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()


class LoginRequest(BaseModel):
    password: str


class BanRequest(BaseModel):
    banned: bool


class DepositCreditRequest(BaseModel):
    credited: bool
    amount: Optional[Decimal] = None


class AddUserBalanceRequest(BaseModel):
    user: str = Field(..., min_length=1)
    amount: Decimal = Field(..., gt=0)
    note: Optional[str] = "Ganancias de trading"


class AddMassBalanceRequest(BaseModel):
    amount: Decimal = Field(..., gt=0)
    note: Optional[str] = "Premio a ganador del sorteo"


class MultilangMessages(BaseModel):
    es: str = ""
    en: str = ""
    ru: str = ""


class MultilangBroadcastRequest(BaseModel):
    messages: MultilangMessages
    image_url: Optional[str] = None
    button_text: Optional[str] = None
    button_url: Optional[str] = None
    delay_seconds: float = Field(default=0.15, ge=0.0, le=10.0)


class FakeRankingCreateRequest(BaseModel):
    username: Optional[str] = None
    display_name: Optional[str] = None
    balance: Decimal = Field(..., ge=0)


class FakeRankingCreditRequest(BaseModel):
    amount: Decimal


def verify_admin_auth(
    authorization: Optional[str] = Header(default=None),
    x_admin_token: Optional[str] = Header(default=None),
    x_admin_secret: Optional[str] = Header(default=None),
    x_admin_key: Optional[str] = Header(default=None),
):
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "", 1).strip()
    elif x_admin_secret:
        token = x_admin_secret.strip()
    elif x_admin_token:
        token = x_admin_token.strip()
    elif x_admin_key:
        token = x_admin_key.strip()

    if not token or token != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="No autorizado para el panel admin")
    return True


def _now_utc() -> datetime:
    return datetime.now(timezone.utc)


def _resolve_user(identifier: str, db: Session) -> Optional[User]:
    raw = (identifier or "").strip()
    if not raw:
        return None
    if raw.isdigit():
        u = db.query(User).filter(User.telegram_id == int(raw)).first()
        if u:
            return u
    clean = raw.lstrip("@").strip().lower()
    return db.query(User).filter(User.username.isnot(None), User.username.ilike(clean)).first()


def _send_telegram_message_sync(
    bot_token: str,
    chat_id: int,
    text_msg: str,
    photo_url: Optional[str],
    button_text: Optional[str],
    button_url: Optional[str],
) -> tuple[bool, str]:
    if not bot_token:
        return False, "BOT_TOKEN no configurado en el servidor"

    clean_btn_text = (button_text or "").strip()
    clean_btn_url = (button_url or "").strip()
    clean_photo_url = (photo_url or "").strip()

    reply_markup: Optional[dict] = None
    if clean_btn_text and clean_btn_url:
        # Telegram con payload JSON espera reply_markup como objeto (dict), no string JSON
        reply_markup = {
            "inline_keyboard": [[{"text": clean_btn_text, "url": clean_btn_url}]]
        }

    for attempt in range(2):
        try:
            if clean_photo_url:
                payload = {
                    "chat_id": chat_id,
                    "photo": clean_photo_url,
                    "caption": text_msg,
                    "parse_mode": "HTML",
                }
                if reply_markup is not None:
                    payload["reply_markup"] = reply_markup

                resp = requests.post(
                    f"https://api.telegram.org/bot{bot_token}/sendPhoto",
                    json=payload,
                    timeout=15,
                )
            else:
                payload = {
                    "chat_id": chat_id,
                    "text": text_msg,
                    "parse_mode": "HTML",
                    "disable_web_page_preview": False,
                }
                if reply_markup is not None:
                    payload["reply_markup"] = reply_markup

                resp = requests.post(
                    f"https://api.telegram.org/bot{bot_token}/sendMessage",
                    json=payload,
                    timeout=15,
                )

            data = resp.json() if resp.content else {}
            if resp.status_code == 200 and bool(data.get("ok")):
                return True, "ok"

            if resp.status_code == 429 and attempt == 0:
                retry_after = (
                    data.get("parameters", {}).get("retry_after")
                    if isinstance(data, dict)
                    else 2
                )
                time.sleep(min(float(retry_after or 2), 10.0))
                continue

            return False, data.get("description") or f"HTTP {resp.status_code}"
        except Exception as exc:
            return False, str(exc)

    return False, "Error al enviar mensaje"


def _run_broadcast_thread(
    broadcast_id: int,
    recipients: list,
    texts: dict,
    photo_url: Optional[str],
    button_text: Optional[str],
    button_url: Optional[str],
    delay_seconds: float,
    db_url: str,
    bot_token: str,
) -> None:
    eng = create_engine(db_url)
    SessionLocal = sessionmaker(bind=eng)
    db = SessionLocal()

    sent = 0
    failed = 0
    last_error = ""
    try:
        fallback_text = texts.get("es") or texts.get("en") or texts.get("ru") or ""
        for idx, r in enumerate(recipients):
            lang = r["lang"] if r["lang"] in ("es", "en", "ru") else "es"
            template = texts.get(lang) or fallback_text
            if not template:
                failed += 1
                continue

            uname = (
                f"@{r['username']}"
                if r.get("username")
                else (r.get("first_name") or str(r["telegram_id"]))
            )
            formatted_text = template.replace("{username}", uname)

            ok, err_detail = _send_telegram_message_sync(
                bot_token=bot_token,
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
                last_error = err_detail

            if delay_seconds > 0 and idx < len(recipients) - 1:
                time.sleep(delay_seconds)

        try:
            db.execute(
                text(
                    "UPDATE broadcasts SET sent_count = :s, failed_count = :f, last_error = :err WHERE id = :bid"
                ),
                {"s": sent, "f": failed, "err": last_error[:500] if last_error else None, "bid": broadcast_id},
            )
        except Exception:
            db.rollback()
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
    return {"ok": True, "token": ADMIN_PASSWORD, "token_type": "Bearer"}


@router.get("/stats", dependencies=[Depends(verify_admin_auth)])
def get_stats(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    banned_users = db.query(User).filter(User.is_banned == True).count()  # noqa: E712
    active_users = max(0, total_users - banned_users)
    return {
        "ok": True,
        "total_users": total_users,
        "active_users": active_users,
        "banned_users": banned_users,
    }


@router.get("/users/by-username", dependencies=[Depends(verify_admin_auth)])
def get_user_by_username(username: str = Query(...), db: Session = Depends(get_db)):
    user = _resolve_user(username, db)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return {
        "ok": True,
        "id": user.id,
        "telegram_id": user.telegram_id,
        "username": user.username,
        "first_name": user.first_name,
        "lang": user.lang,
        "bonus": float(user.bonus),
        "withdrawable_balance": float(user.withdrawable),
        "deposit_credited": bool(user.deposit_credited),
        "is_banned": bool(user.is_banned),
    }


@router.post("/users/{user_id}/ban", dependencies=[Depends(verify_admin_auth)])
def set_user_ban(user_id: str, payload: BanRequest, db: Session = Depends(get_db)):
    user = _resolve_user(user_id, db)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    user.is_banned = bool(payload.banned)
    user.banned_at = _now_utc() if payload.banned else None
    db.commit()
    return {"ok": True, "telegram_id": user.telegram_id, "is_banned": user.is_banned}


@router.post("/users/{user_id}/deposit-credit", dependencies=[Depends(verify_admin_auth)])
def set_user_deposit_credit(user_id: str, payload: DepositCreditRequest, db: Session = Depends(get_db)):
    user = _resolve_user(user_id, db)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    now = _now_utc()
    credited = bool(payload.credited)
    user.deposit_credited = credited
    user.deposit_credited_at = now if credited else None

    if credited:
        dep_amount = (
            payload.amount.quantize(Decimal("0.01"))
            if payload.amount and payload.amount > Decimal("0.00")
            else Decimal("7.00")
        )
        db.add(
            Transaction(
                user_telegram_id=user.telegram_id,
                tx_type="deposit",
                amount=dep_amount,
                status="completed",
                note="Depósito completado",
                processed_at=now,
            )
        )

    db.commit()
    return {
        "ok": True,
        "telegram_id": user.telegram_id,
        "deposit_credited": user.deposit_credited,
    }


@router.post("/balance/add-user", dependencies=[Depends(verify_admin_auth)])
def add_user_balance(payload: AddUserBalanceRequest, db: Session = Depends(get_db)):
    user = _resolve_user(payload.user, db)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    amount = payload.amount.quantize(Decimal("0.01"))
    user.withdrawable = (Decimal(str(user.withdrawable)) + amount).quantize(Decimal("0.01"))

    clean_note = (payload.note or "").strip()
    if not clean_note or clean_note == "Saldo retirable acreditado por admin":
        clean_note = "Ganancias de trading"

    db.add(
        Transaction(
            user_telegram_id=user.telegram_id,
            tx_type="admin_credit",
            amount=amount,
            status="completed",
            note=clean_note,
            processed_at=_now_utc(),
        )
    )
    db.commit()
    db.refresh(user)
    return {
        "ok": True,
        "telegram_id": user.telegram_id,
        "withdrawable_balance": float(user.withdrawable),
    }


@router.post("/balance/add-mass", dependencies=[Depends(verify_admin_auth)])
def add_mass_balance(payload: AddMassBalanceRequest, db: Session = Depends(get_db)):
    amount = payload.amount.quantize(Decimal("0.01"))
    now = _now_utc()
    clean_note = (payload.note or "").strip()
    if not clean_note or clean_note == "Saldo masivo FLUX":
        clean_note = "Premio a ganador del sorteo"

    active_users = db.query(User).filter(User.is_banned == False).all()  # noqa: E712
    affected = 0
    for u in active_users:
        u.withdrawable = (Decimal(str(u.withdrawable)) + amount).quantize(Decimal("0.01"))
        db.add(
            Transaction(
                user_telegram_id=u.telegram_id,
                tx_type="mass_credit",
                amount=amount,
                status="completed",
                note=clean_note,
                processed_at=now,
            )
        )
        affected += 1
    db.commit()
    return {"ok": True, "affected": affected, "amount_per_user": float(amount)}


@router.get("/withdrawals", dependencies=[Depends(verify_admin_auth)])
def list_withdrawals(db: Session = Depends(get_db)):
    rows = (
        db.query(Transaction, User)
        .join(User, User.telegram_id == Transaction.user_telegram_id)
        .filter(Transaction.tx_type == "withdraw", Transaction.status == "pending")
        .order_by(Transaction.created_at.asc())
        .all()
    )
    items = [
        {
            "id": tx.id,
            "transaction_id": tx.id,
            "telegram_id": u.telegram_id,
            "username": u.username,
            "first_name": u.first_name,
            "network": tx.network,
            "wallet": tx.wallet_address,
            "wallet_address": tx.wallet_address,
            "amount": float(abs(tx.amount)),
            "deposit_credited": bool(u.deposit_credited),
            "status": tx.status,
        }
        for tx, u in rows
    ]
    return {"ok": True, "items": items, "withdrawals": items}


@router.post("/withdrawals/{tx_id}/{action}", dependencies=[Depends(verify_admin_auth)])
def decide_withdrawal_by_path(tx_id: int, action: str, db: Session = Depends(get_db)):
    if action not in ("approve", "reject"):
        raise HTTPException(status_code=400, detail="Acción inválida")
    tx = db.query(Transaction).filter(Transaction.id == tx_id, Transaction.tx_type == "withdraw").first()
    if not tx:
        raise HTTPException(status_code=404, detail="Retiro no encontrado")
    if tx.status != "pending":
        raise HTTPException(status_code=400, detail=f"El retiro ya está en estado {tx.status}")

    user = db.query(User).filter(User.telegram_id == tx.user_telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    now = _now_utc()
    if action == "approve":
        tx.status = "completed"
        tx.processed_at = now
        tx.note = "Retiro completado"
    else:
        refund_amount = abs(Decimal(str(tx.amount))).quantize(Decimal("0.01"))
        user.withdrawable = (Decimal(str(user.withdrawable)) + refund_amount).quantize(Decimal("0.01"))
        tx.status = "rejected"
        tx.processed_at = now
        tx.note = "Retiro rechazado y devuelto a saldo retirable"

    db.commit()
    return {"ok": True, "id": tx.id, "status": tx.status, "user_withdrawable": float(user.withdrawable)}


@router.post("/broadcast/multilang", dependencies=[Depends(verify_admin_auth)])
def send_multilang_broadcast_v2(payload: MultilangBroadcastRequest, db: Session = Depends(get_db)):
    if (payload.button_text and not payload.button_url) or (payload.button_url and not payload.button_text):
        raise HTTPException(status_code=400, detail="Debes enviar button_text y button_url juntos o ninguno")

    t_es = payload.messages.es.strip()
    t_en = payload.messages.en.strip()
    t_ru = payload.messages.ru.strip()
    if not t_es and not t_en and not t_ru:
        raise HTTPException(status_code=400, detail="Debes escribir al menos un mensaje en ES, EN o RU")

    base_fallback = t_es or t_en or t_ru
    texts = {
        "es": t_es or base_fallback,
        "en": t_en or base_fallback,
        "ru": t_ru or base_fallback,
    }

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

    try:
        res = db.execute(
            text(
                """
                INSERT INTO broadcasts (
                    admin_telegram_id, text_es, text_en, text_ru,
                    photo_url, button_text, button_url, delay_seconds
                )
                VALUES (:admin_id, :es, :en, :ru, :photo, :btext, :burl, :delay)
                RETURNING id
                """
            ),
            {
                "admin_id": 0,
                "es": texts["es"],
                "en": texts["en"],
                "ru": texts["ru"],
                "photo": payload.image_url,
                "btext": payload.button_text,
                "burl": payload.button_url,
                "delay": payload.delay_seconds,
            },
        )
    except Exception:
        db.rollback()
        res = db.execute(
            text(
                """
                INSERT INTO broadcasts (
                    admin_telegram_id, text_es, text_en, text_ru,
                    photo_url, button_text, button_url
                )
                VALUES (:admin_id, :es, :en, :ru, :photo, :btext, :burl)
                RETURNING id
                """
            ),
            {
                "admin_id": 0,
                "es": texts["es"],
                "en": texts["en"],
                "ru": texts["ru"],
                "photo": payload.image_url,
                "btext": payload.button_text,
                "burl": payload.button_url,
            },
        )

    broadcast_id = res.scalar_one()
    db.commit()

    db_url = os.getenv("DATABASE_URL", "postgresql://flux_admin:FluxSeguro2026!@127.0.0.1:5432/flux_db")
    active_token = os.getenv("BOT_TOKEN", "").strip() or BOT_TOKEN

    worker = threading.Thread(
        target=_run_broadcast_thread,
        args=(
            broadcast_id,
            recipients,
            texts,
            payload.image_url,
            payload.button_text,
            payload.button_url,
            payload.delay_seconds,
            db_url,
            active_token,
        ),
        daemon=True,
    )
    worker.start()

    return {
        "ok": True,
        "broadcast_id": broadcast_id,
        "sent": len(recipients),
        "queued_recipients": len(recipients),
        "bot_token_configured": bool(active_token),
    }


@router.get("/ranking/fake-users", dependencies=[Depends(verify_admin_auth)])
def list_fake_ranking_users(db: Session = Depends(get_db)):
    rows = (
        db.query(RankingFakeUser)
        .filter(RankingFakeUser.is_active == True)  # noqa: E712
        .order_by(RankingFakeUser.balance.desc(), RankingFakeUser.id.asc())
        .all()
    )
    items = [
        {
            "id": r.id,
            "username": r.display_name,
            "display_name": r.display_name,
            "balance": float(r.balance),
        }
        for r in rows
    ]
    return {"ok": True, "items": items}


@router.post("/ranking/fake-users", dependencies=[Depends(verify_admin_auth)])
def upsert_fake_ranking_user(payload: FakeRankingCreateRequest, db: Session = Depends(get_db)):
    raw_label = payload.username or payload.display_name or ""
    clean_name = raw_label.lstrip("@").strip()[:128]
    if not clean_name:
        raise HTTPException(status_code=400, detail="Nombre/alias inválido")
    bal = payload.balance.quantize(Decimal("0.01"))
    now = _now_utc()

    existing = (
        db.query(RankingFakeUser)
        .filter(RankingFakeUser.display_name.ilike(clean_name), RankingFakeUser.is_active == True)  # noqa: E712
        .first()
    )
    if existing:
        existing.balance = bal
        existing.updated_at = now
        db.commit()
        db.refresh(existing)
        return {
            "ok": True,
            "id": existing.id,
            "username": existing.display_name,
            "display_name": existing.display_name,
            "balance": float(existing.balance),
        }

    row = RankingFakeUser(
        display_name=clean_name,
        admin_tag=clean_name,
        balance=bal,
        is_active=True,
        created_at=now,
        updated_at=now,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {
        "ok": True,
        "id": row.id,
        "username": row.display_name,
        "display_name": row.display_name,
        "balance": float(row.balance),
    }


@router.post("/ranking/fake-users/{fake_id}/credit", dependencies=[Depends(verify_admin_auth)])
def credit_fake_ranking_user(fake_id: int, payload: FakeRankingCreditRequest, db: Session = Depends(get_db)):
    row = db.query(RankingFakeUser).filter(RankingFakeUser.id == fake_id, RankingFakeUser.is_active == True).first()  # noqa: E712
    if not row:
        raise HTTPException(status_code=404, detail="Usuario falso no encontrado")
    add_amt = payload.amount.quantize(Decimal("0.01"))
    new_bal = (Decimal(str(row.balance)) + add_amt).quantize(Decimal("0.01"))
    if new_bal < Decimal("0.00"):
        new_bal = Decimal("0.00")
    row.balance = new_bal
    row.updated_at = _now_utc()
    db.commit()
    return {"ok": True, "id": row.id, "balance": float(row.balance)}


@router.delete("/ranking/fake-users/{fake_id}", dependencies=[Depends(verify_admin_auth)])
def delete_fake_ranking_user(fake_id: int, db: Session = Depends(get_db)):
    row = db.query(RankingFakeUser).filter(RankingFakeUser.id == fake_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Usuario falso no encontrado")
    db.delete(row)
    db.commit()
    return {"ok": True, "deleted_id": fake_id}
