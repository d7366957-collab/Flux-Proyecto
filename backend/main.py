import os
import random
import logging
import threading
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from typing import Optional

import requests
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from dotenv import load_dotenv

load_dotenv()

from database import get_db, engine, Base
from models import User, Transaction, Trade, Referral, RankingFakeUser
from admin_routes import router as admin_router

logger = logging.getLogger("flux.api")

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


# ============================================================
# NOTIFICACIÓN DE NUEVO REFERIDO
# ============================================================
def _notify_referrer(referrer_telegram_id: int, referrer_lang: str, new_user_name: str):
    """Envía un mensaje de Telegram al patrocinador avisándole del nuevo referido."""
    bot_token = os.getenv("BOT_TOKEN", "").strip()
    if not bot_token:
        logger.warning("BOT_TOKEN no configurado; no se pudo notificar al referidor %s", referrer_telegram_id)
        return

    texts = {
        "es": (
            f"🎉 <b>¡Nuevo referido!</b>\n\n"
            f"👤 <b>{new_user_name}</b> se ha unido con tu enlace.\n"
            f"💰 Has ganado <b>+1 operación extra</b>.\n"
            f"📈 Desde ahora ganas el <b>5% de sus ganancias</b>."
        ),
        "en": (
            f"🎉 <b>New referral!</b>\n\n"
            f"👤 <b>{new_user_name}</b> has joined with your link.\n"
            f"💰 You earned <b>+1 extra operation</b>.\n"
            f"📈 From now on you earn <b>5% of their profits</b>."
        ),
        "ru": (
            f"🎉 <b>Новый реферал!</b>\n\n"
            f"👤 <b>{new_user_name}</b> присоединился по вашей ссылке.\n"
            f"💰 Вы получили <b>+1 дополнительную операцию</b>.\n"
            f"📈 Теперь вы получаете <b>5% от его прибыли</b>."
        ),
    }

    lang = referrer_lang if referrer_lang in ("es", "en", "ru") else "es"
    text = texts[lang]

    try:
        resp = requests.post(
            f"https://api.telegram.org/bot{bot_token}/sendMessage",
            json={
                "chat_id": referrer_telegram_id,
                "text": text,
                "parse_mode": "HTML",
            },
            timeout=10,
        )
        if not resp.ok:
            logger.warning(
                "Error de Telegram al notificar referidor %s: HTTP %s - %s",
                referrer_telegram_id,
                resp.status_code,
                resp.text[:200],
            )
    except Exception as exc:
        logger.warning("Excepción al notificar referidor %s: %s", referrer_telegram_id, exc)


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


class UserLangRequest(BaseModel):
    telegram_id: int
    lang: str = Field(..., pattern="^(es|en|ru)$")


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


def _as_utc(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _sync_daily_ops(user: User) -> None:
    """
    Cada 24h desde registro / última recarga:
    - Reinicia ops_used_today a 0 (tope diario = 5).
    - Suma +1 operación diaria a daily_ops_available.
    - Las extra_ops por referidos permanecen acumuladas sin perderse.
    """
    now = _now_utc()
    cap = user.daily_ops_cap or 5
    user.daily_ops_cap = cap

    anchor = _as_utc(user.last_daily_op_at) or _as_utc(user.created_at) or now
    elapsed = now - anchor
    cycles_24h = int(elapsed.total_seconds() // 86400)

    if cycles_24h > 0:
        user.ops_used_today = 0
        user.last_ops_reset_date = now.date()
        user.daily_ops_available = (user.daily_ops_available or 0) + cycles_24h
        user.last_daily_op_at = anchor + timedelta(hours=24 * cycles_24h)
    else:
        today = now.date()
        if user.last_ops_reset_date != today:
            user.ops_used_today = 0
            user.last_ops_reset_date = today


def _has_deposit_credit(user: User) -> bool:
    """Solo se considera depósito acreditado cuando el admin lo marca explícitamente."""
    return bool(user.deposit_credited)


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
    elif clean.isdigit():
        ref_id = int(clean)
        if ref_id != referred_telegram_id:
            return ref_id
    return None


def _build_ranking(user: User, db: Session) -> tuple[list[dict], int]:
    """
    Ranking basado exclusivamente en ganancias generadas por operaciones de trading
    de usuarios reales + usuarios ficticios activos. No cae a 0 al retirar ni incluye
    créditos manuales de administración.
    Devuelve Top 10 (mostrando solo nombre, sin @username) y el puesto real del usuario.
    """
    trade_profit_rows = (
        db.query(
            Trade.user_telegram_id,
            func.coalesce(func.sum(Trade.profit_amount), 0).label("trading_profit"),
        )
        .group_by(Trade.user_telegram_id)
        .all()
    )
    profit_by_tg: dict[int, Decimal] = {
        int(row.user_telegram_id): Decimal(str(row.trading_profit or 0)).quantize(Decimal("0.01"))
        for row in trade_profit_rows
    }

    real_users = (
        db.query(User)
        .filter(User.is_banned == False)  # noqa: E712
        .all()
    )

    fake_users = (
        db.query(RankingFakeUser)
        .filter(RankingFakeUser.is_active == True)  # noqa: E712
        .order_by(RankingFakeUser.balance.desc(), RankingFakeUser.id.asc())
        .all()
    )

    combined: list[dict] = []
    for u in real_users:
        t_profit = profit_by_tg.get(u.telegram_id, Decimal("0.00"))
        if t_profit > Decimal("0.00") or u.telegram_id == user.telegram_id:
            display = (u.first_name or "Usuario").strip() or "Usuario"
            combined.append({
                "name": display,
                "profit": float(t_profit),
                "is_self": u.telegram_id == user.telegram_id,
            })

    for f in fake_users:
        display = (f.display_name or "Trader").strip() or "Trader"
        f_bal = Decimal(str(f.balance or 0)).quantize(Decimal("0.01"))
        combined.append({
            "name": display,
            "profit": float(f_bal),
            "is_self": False,
        })

    combined.sort(key=lambda item: item["profit"], reverse=True)

    user_rank = 1
    found_self = False
    for idx, entry in enumerate(combined, start=1):
        if entry.get("is_self"):
            user_rank = idx
            found_self = True
            break

    if not found_self:
        user_rank = len(combined) + 1

    return combined[:10], user_rank


def _serialize_user(user: User, db: Session) -> dict:
    _sync_daily_ops(user)
    cap = user.daily_ops_cap or 5
    used_today = user.ops_used_today or 0
    daily_avail = max(0, user.daily_ops_available or 0)
    extra_avail = max(0, user.extra_ops or 0)

    remaining_daily_cap = max(0, cap - used_today)
    total_available_ops = daily_avail + extra_avail
    usable_ops_today = min(remaining_daily_cap, total_available_ops)

    has_dep = _has_deposit_credit(user)
    top_ranking, user_rank = _build_ranking(user, db)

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
        "total_balance": float(Decimal(str(user.bonus)) + Decimal(str(user.withdrawable))),
        "deposit_credited": has_dep,
        "has_deposited": has_dep,
        "referred_by_telegram_id": user.referred_by_telegram_id,
        "referrals": user.referrals_count,
        "referrals_count": user.referrals_count,
        "ref_earnings": float(user.ref_earnings),
        "ops": usable_ops_today,
        "ops_available": usable_ops_today,
        "available_ops": total_available_ops,
        "total_available_ops": total_available_ops,
        "daily_ops_available": daily_avail,
        "extra_ops": extra_avail,
        "ops_used_today": used_today,
        "daily_ops_cap": cap,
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
        "ranking": top_ranking,
        "ranking_position": user_rank,
        "user_rank": user_rank,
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

    ref_id = _parse_referrer_id(payload.start_param, payload.referrer_id, payload.telegram_id)
    valid_referrer = None
    if ref_id:
        valid_referrer = (
            db.query(User)
            .filter(User.telegram_id == ref_id, User.is_banned == False)  # noqa: E712
            .first()
        )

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

        newly_linked_referrer = None
        if valid_referrer and not user.referred_by_telegram_id and valid_referrer.referred_by_telegram_id != user.telegram_id:
            existing_ref = (
                db.query(Referral)
                .filter(Referral.referred_telegram_id == user.telegram_id)
                .first()
            )
            if not existing_ref:
                try:
                    user.referred_by_telegram_id = valid_referrer.telegram_id
                    db.add(
                        Referral(
                            referrer_telegram_id=valid_referrer.telegram_id,
                            referred_telegram_id=user.telegram_id,
                            extra_op_granted=True,
                            commission_earned=Decimal("0.00"),
                        )
                    )
                    valid_referrer.referrals_count = (valid_referrer.referrals_count or 0) + 1
                    valid_referrer.extra_ops = (valid_referrer.extra_ops or 0) + 1
                    newly_linked_referrer = valid_referrer
                except Exception as exc:
                    logger.warning("No se pudo vincular referido tardío para %s: %s", user.telegram_id, exc)

        db.commit()
        db.refresh(user)

        if newly_linked_referrer:
            try:
                threading.Thread(
                    target=_notify_referrer,
                    args=(
                        newly_linked_referrer.telegram_id,
                        newly_linked_referrer.lang or "es",
                        user.first_name or "Usuario",
                    ),
                    daemon=True,
                ).start()
            except Exception as exc:
                logger.warning("Error lanzando hilo de notificación tardía: %s", exc)

        return {"ok": True, "user": _serialize_user(user, db)}

    now = _now_utc()
    new_user = User(
        telegram_id=payload.telegram_id,
        username=clean_username,
        first_name=first_name,
        photo_url=photo_url,
        lang=lang,
        bonus=Decimal("15.00"),
        withdrawable=Decimal("0.00"),
        referred_by_telegram_id=None,
        daily_ops_available=1,
        extra_ops=0,
        ops_used_today=0,
        daily_ops_cap=5,
        last_ops_reset_date=now.date(),
        last_daily_op_at=now,
        is_banned=False,
    )
    db.add(new_user)
    # Persistir primero el usuario en la transacción para cumplir la FK de referrals
    db.flush()

    db.add(
        Transaction(
            user_telegram_id=new_user.telegram_id,
            tx_type="welcome_bonus",
            amount=Decimal("15.00"),
            status="completed",
            note="Bono de bienvenida",
        )
    )

    attached_referrer = None
    if valid_referrer and valid_referrer.referred_by_telegram_id != new_user.telegram_id:
        try:
            new_user.referred_by_telegram_id = valid_referrer.telegram_id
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
            attached_referrer = valid_referrer
        except IntegrityError as exc:
            logger.warning("IntegrityError al crear referido %s -> %s: %s", valid_referrer.telegram_id, new_user.telegram_id, exc)
            new_user.referred_by_telegram_id = None
            attached_referrer = None
        except Exception as exc:
            logger.warning("Error al procesar referido %s -> %s: %s", valid_referrer.telegram_id, new_user.telegram_id, exc)
            new_user.referred_by_telegram_id = None
            attached_referrer = None

    db.commit()
    db.refresh(new_user)

    # ✅ NOTIFICAR AL PATROCINADOR (después del commit, en background)
    if attached_referrer:
        try:
            threading.Thread(
                target=_notify_referrer,
                args=(
                    attached_referrer.telegram_id,
                    attached_referrer.lang or "es",
                    new_user.first_name or "Usuario",
                ),
                daemon=True,
            ).start()
        except Exception as exc:
            logger.warning("Error lanzando hilo de notificación de referido: %s", exc)

    return {"ok": True, "user": _serialize_user(new_user, db)}


@app.post("/api/user/lang")
def update_user_lang(payload: UserLangRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.telegram_id == payload.telegram_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user.is_banned:
        raise HTTPException(status_code=403, detail="Usuario bloqueado del sistema")

    user.lang = payload.lang
    db.commit()
    db.refresh(user)
    return {"ok": True, "lang": user.lang}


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
    cap = user.daily_ops_cap or 5
    used_today = user.ops_used_today or 0
    daily_avail = max(0, user.daily_ops_available or 0)
    extra_avail = max(0, user.extra_ops or 0)

    if used_today >= cap:
        raise HTTPException(status_code=400, detail="Has alcanzado el límite de 5 operaciones por día")

    if daily_avail + extra_avail <= 0:
        raise HTTPException(status_code=400, detail="No tienes operaciones disponibles")

    used_extra = False
    if daily_avail > 0:
        user.daily_ops_available = daily_avail - 1
        if not user.last_daily_op_at:
            user.last_daily_op_at = _now_utc()
    else:
        user.extra_ops = extra_avail - 1
        used_extra = True

    user.ops_used_today = used_today + 1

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
            note=f"Ganancia de trading (+{rate_pct}%)",
            processed_at=now,
        )
    )

    # Comisión del 5% al referidor en saldo retirable + historial "5% ganado"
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

                ref_label = f"@{user.username}" if user.username else f"ID {user.telegram_id}"
                db.add(
                    Transaction(
                        user_telegram_id=referrer.telegram_id,
                        tx_type="referral_commission",
                        amount=commission,
                        status="completed",
                        note=f"5% ganado ({ref_label})",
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

    amount = payload.amount.quantize(Decimal("0.01"))
    if amount < Decimal("3.00"):
        raise HTTPException(status_code=400, detail="Mínimo de retiro 3 USDT")

    if not _has_deposit_credit(user):
        raise HTTPException(
            status_code=403,
            detail="Retiro habilitado solo para usuarios con al menos 1 depósito",
        )

    wallet_addr = (payload.wallet_address or payload.wallet or "").strip()
    if len(wallet_addr) < 8:
        raise HTTPException(status_code=400, detail="Dirección de billetera inválida")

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
        note=f"Retiro pendiente ({payload.network})",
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
