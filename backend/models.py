from sqlalchemy import (
    Column,
    BigInteger,
    String,
    Numeric,
    Boolean,
    DateTime,
    Integer,
    Date,
    ForeignKey,
    Text,
    CheckConstraint,
    func,
)
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(BigInteger, primary_key=True, index=True)
    telegram_id = Column(BigInteger, unique=True, index=True, nullable=False)
    username = Column(String(64), index=True, nullable=True)
    first_name = Column(String(128), nullable=False, default="Usuario")
    photo_url = Column(Text, nullable=True)
    lang = Column(String(4), nullable=False, default="es")

    bonus = Column(Numeric(18, 2), nullable=False, default=15.00)
    withdrawable = Column(Numeric(18, 2), nullable=False, default=0.00)

    deposit_credited = Column(Boolean, nullable=False, default=False)
    deposit_credited_at = Column(DateTime(timezone=True), nullable=True)

    referred_by_telegram_id = Column(BigInteger, ForeignKey("users.telegram_id"), nullable=True)
    referrals_count = Column(Integer, nullable=False, default=0)
    ref_earnings = Column(Numeric(18, 2), nullable=False, default=0.00)

    daily_ops_available = Column(Integer, nullable=False, default=1)
    extra_ops = Column(Integer, nullable=False, default=0)
    ops_used_today = Column(Integer, nullable=False, default=0)
    daily_ops_cap = Column(Integer, nullable=False, default=5)
    last_daily_op_at = Column(DateTime(timezone=True), nullable=True)
    last_ops_reset_date = Column(Date, nullable=True)

    is_banned = Column(Boolean, nullable=False, default=False)
    banned_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    transactions = relationship("Transaction", back_populates="user")
    trades = relationship("Trade", back_populates="user")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(BigInteger, primary_key=True, index=True)
    user_telegram_id = Column(BigInteger, ForeignKey("users.telegram_id"), nullable=False, index=True)
    tx_type = Column(String(32), nullable=False)
    network = Column(String(16), nullable=True)
    wallet_address = Column(String(160), nullable=True)
    amount = Column(Numeric(18, 2), nullable=False)
    status = Column(String(20), nullable=False, default="completed")
    note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="transactions")


class Trade(Base):
    __tablename__ = "trades"

    id = Column(BigInteger, primary_key=True, index=True)
    user_telegram_id = Column(BigInteger, ForeignKey("users.telegram_id"), nullable=False, index=True)
    capital_base = Column(Numeric(18, 2), nullable=False)
    rate_pct = Column(Numeric(5, 2), nullable=False)
    profit_amount = Column(Numeric(18, 2), nullable=False)
    used_extra_op = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="trades")


class Referral(Base):
    __tablename__ = "referrals"

    id = Column(BigInteger, primary_key=True, index=True)
    referrer_telegram_id = Column(BigInteger, ForeignKey("users.telegram_id"), nullable=False, index=True)
    referred_telegram_id = Column(BigInteger, ForeignKey("users.telegram_id"), nullable=False, unique=True)
    extra_op_granted = Column(Boolean, nullable=False, default=True)
    commission_earned = Column(Numeric(18, 2), nullable=False, default=0.00)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Broadcast(Base):
    __tablename__ = "broadcasts"

    id = Column(BigInteger, primary_key=True, index=True)
    admin_telegram_id = Column(BigInteger, nullable=False)
    text_es = Column(Text, nullable=False)
    text_en = Column(Text, nullable=False)
    text_ru = Column(Text, nullable=False)
    photo_url = Column(Text, nullable=True)
    button_text = Column(String(120), nullable=True)
    button_url = Column(Text, nullable=True)
    delay_seconds = Column(Numeric(6, 2), nullable=False, default=0.15)
    sent_count = Column(Integer, nullable=False, default=0)
    failed_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class RankingFakeUser(Base):
    __tablename__ = "ranking_fake_users"
    __table_args__ = (
        CheckConstraint("balance >= 0", name="ck_ranking_fake_balance_nonneg"),
    )

    id = Column(BigInteger, primary_key=True, index=True)
    display_name = Column(String(128), nullable=False)
    admin_tag = Column(String(64), nullable=True)
    balance = Column(Numeric(18, 2), nullable=False, default=0.00)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
