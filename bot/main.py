import os
import asyncio
import logging
from pathlib import Path
from urllib.parse import quote
from dotenv import load_dotenv

from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandStart
from aiogram.types import (
    Message,
    CallbackQuery,
    InlineKeyboardMarkup,
    InlineKeyboardButton,
    WebAppInfo,
    FSInputFile,
)
from sqlalchemy import create_engine, text

BASE_DIR = Path(__file__).resolve().parent.parent
for env_candidate in (BASE_DIR / "backend" / ".env", BASE_DIR / ".env", Path.cwd() / ".env"):
    if env_candidate.is_file():
        load_dotenv(dotenv_path=env_candidate, override=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("flux-bot")

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
WEBAPP_URL = os.getenv("WEBAPP_URL", "https://fluxtradebot.duckdns.org/").strip()
PAYMENT_PROOFS_URL = os.getenv("PAYMENT_PROOFS_URL", "https://t.me/+Mx6Czs4-tu85MTEx").strip()
WELCOME_IMAGE_URL = os.getenv("WELCOME_IMAGE_URL", "https://fluxtradebot.duckdns.org/Bienvenida.jpg").strip()
LOCAL_BANNER_PATH = BASE_DIR / "frontend" / "Bienvenida.jpg"
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://flux_admin:FluxSeguro2026!@127.0.0.1:5432/flux_db",
).strip()

if not BOT_TOKEN:
    raise RuntimeError("BOT_TOKEN no está configurado en el entorno (.env)")

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

db_engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# ============================================================
# TEXTOS DE BIENVENIDA (3 idiomas) — EXACTAMENTE COMO PEDISTE
# ============================================================
WELCOME_TEXTS = {
    "es": (
        "👋 <b>Bienvenido a FLUX Copy Trading</b>\n"
        "<i>⚡️ Algoritmo de evaluación y operación de mercados en tiempo real ⚡️</i>\n\n"
        "🎁 Bono de Bienvenida: <b>15 USDT</b>\n\n"
        "📈 Rendimiento por operación: <b>1.2% a 2.0%</b>\n\n"
        "👥 Referidos: <b>+1 operación por referencia / +5% de las ganancias</b>\n\n"
        "💸 Retiros y depósitos: <b>Sistemas Automáticos sin validación de administradores</b>\n\n"
        "<i>👇 Selecciona tu idioma y abre la Mini App para comenzar</i>"
    ),
    "en": (
        "👋 <b>Welcome to FLUX Copy Trading</b>\n"
        "<i>⚡️ Real-time market evaluation and trading algorithm ⚡️</i>\n\n"
        "🎁 Welcome Bonus: <b>15 USDT</b>\n\n"
        "📈 Yield per operation: <b>1.2% to 2.0%</b>\n\n"
        "👥 Referrals: <b>+1 operation per referral / +5% of earnings</b>\n\n"
        "💸 Deposits & Withdrawals: <b>Automatic systems without admin validation</b>\n\n"
        "<i>👇 Select your language and open the Mini App to start</i>"
    ),
    "ru": (
        "👋 <b>Добро пожаловать в FLUX Copy Trading</b>\n"
        "<i>⚡️ Алгоритм оценки и торговли на рынке в реальном времени ⚡️</i>\n\n"
        "🎁 Приветственный бонус: <b>15 USDT</b>\n\n"
        "📈 Доходность за операцию: <b>1.2% – 2.0%</b>\n\n"
        "👥 Рефералы: <b>+1 операция за реферала / +5% от прибыли</b>\n\n"
        "💸 Депозиты и выводы: <b>Автоматическая система без проверки администратором</b>\n\n"
        "<i>👇 Выберите язык и откройте Mini App, чтобы начать</i>"
    ),
}

BUTTON_TEXTS = {
    "es": "🚀 Abrir FLUX",
    "en": "🚀 Open FLUX",
    "ru": "🚀 Открыть FLUX",
}

PROOF_BUTTON_TEXTS = {
    "es": "Pruebas de Pago💸",
    "en": "Payment Proofs💸",
    "ru": "Пруфы выплат💸",
}

LANG_SELECTOR_TEXTS = {
    "es": "🌐 Selecciona tu idioma:",
    "en": "🌐 Select your language:",
    "ru": "🌐 Выберите язык:",
}

# ============================================================
# MENSAJE DE NUEVO REFERIDO (3 idiomas) — CORTO Y ADORNADO
# ============================================================
REFERRAL_TEXTS = {
    "es": (
        "🎉 <b>¡Nuevo referido!</b>\n\n"
        "👤 <b>{name}</b> se ha unido con tu enlace.\n"
        "💰 Has ganado <b>+1 operación extra</b>.\n"
        "📈 Desde ahora ganas el <b>5% de sus ganancias</b>."
    ),
    "en": (
        "🎉 <b>New referral!</b>\n\n"
        "👤 <b>{name}</b> has joined with your link.\n"
        "💰 You earned <b>+1 extra operation</b>.\n"
        "📈 From now on you earn <b>5% of their profits</b>."
    ),
    "ru": (
        "🎉 <b>Новый реферал!</b>\n\n"
        "👤 <b>{name}</b> присоединился по вашей ссылке.\n"
        "💰 Вы получили <b>+1 дополнительную операцию</b>.\n"
        "📈 Теперь вы получаете <b>5% от его прибыли</b>."
    ),
}

LANG_KEYBOARD = InlineKeyboardMarkup(
    inline_keyboard=[
        [
            InlineKeyboardButton(text="🇪🇸 ES", callback_data="lang:es"),
            InlineKeyboardButton(text="🇺🇸 EN", callback_data="lang:en"),
            InlineKeyboardButton(text="🇷🇺 RU", callback_data="lang:ru"),
        ]
    ]
)


def _detect_lang(lang_code: str | None) -> str:
    if not lang_code:
        return "es"
    code = lang_code.lower()
    if code.startswith("ru"):
        return "ru"
    if code.startswith("en"):
        return "en"
    return "es"


def _build_webapp_url(base_url: str, start_param: str | None) -> str:
    sep = "&" if "?" in base_url else "?"
    if start_param:
        return f"{base_url}{sep}startapp={quote(start_param)}"
    return base_url


def _set_user_lang_sync(telegram_id: int, lang: str) -> None:
    if lang not in ("es", "en", "ru"):
        return
    try:
        with db_engine.begin() as conn:
            conn.execute(
                text("UPDATE users SET lang = :lang WHERE telegram_id = :tg_id"),
                {"lang": lang, "tg_id": telegram_id},
            )
    except Exception as exc:
        logger.warning("No se pudo actualizar lang=%s para telegram_id=%s: %s", lang, telegram_id, exc)


def _get_user_lang_sync(telegram_id: int) -> str:
    try:
        with db_engine.connect() as conn:
            row = conn.execute(
                text("SELECT lang FROM users WHERE telegram_id = :tg_id"),
                {"tg_id": telegram_id},
            ).fetchone()
            if row and row[0] in ("es", "en", "ru"):
                return row[0]
    except Exception as exc:
        logger.warning("No se pudo obtener lang para telegram_id=%s: %s", telegram_id, exc)
    return "es"


def build_welcome_keyboard(lang: str, app_url: str) -> InlineKeyboardMarkup:
    """Devuelve el teclado con: selector de idioma, abrir FLUX y canal de pruebas de pago."""
    rows = [
        [
            InlineKeyboardButton(text="🇪🇸 ES", callback_data="lang:es"),
            InlineKeyboardButton(text="🇺🇸 EN", callback_data="lang:en"),
            InlineKeyboardButton(text="🇷🇺 RU", callback_data="lang:ru"),
        ],
        [
            InlineKeyboardButton(
                text=BUTTON_TEXTS.get(lang, BUTTON_TEXTS["es"]),
                web_app=WebAppInfo(url=app_url),
            )
        ],
    ]
    if PAYMENT_PROOFS_URL:
        rows.append(
            [
                InlineKeyboardButton(
                    text=PROOF_BUTTON_TEXTS.get(lang, PROOF_BUTTON_TEXTS["es"]),
                    url=PAYMENT_PROOFS_URL,
                )
            ]
        )
    return InlineKeyboardMarkup(inline_keyboard=rows)


@dp.message(CommandStart())
async def cmd_start(message: Message):
    if not message.from_user:
        return

    # Obtener lang del usuario desde la DB (si ya lo tiene guardado)
    lang = await asyncio.to_thread(_get_user_lang_sync, message.from_user.id)
    if lang not in ("es", "en", "ru"):
        lang = _detect_lang(message.from_user.language_code)

    # Guardar lang si es nuevo
    await asyncio.to_thread(_set_user_lang_sync, message.from_user.id, lang)

    start_param = None
    if message.text:
        parts = message.text.split(maxsplit=1)
        if len(parts) > 1 and parts[1].strip():
            start_param = parts[1].strip()

    app_url = _build_webapp_url(WEBAPP_URL, start_param)
    caption = WELCOME_TEXTS[lang]
    keyboard = build_welcome_keyboard(lang, app_url)

    # Intentar enviar con imagen (local primero, luego URL, luego solo texto)
    if LOCAL_BANNER_PATH.is_file():
        try:
            await message.answer_photo(
                photo=FSInputFile(LOCAL_BANNER_PATH),
                caption=caption,
                parse_mode="HTML",
                reply_markup=keyboard,
            )
            return
        except Exception as exc:
            logger.warning("No se pudo enviar Bienvenida.jpg local (%s): %s", LOCAL_BANNER_PATH, exc)

    if WELCOME_IMAGE_URL:
        try:
            await message.answer_photo(
                photo=WELCOME_IMAGE_URL,
                caption=caption,
                parse_mode="HTML",
                reply_markup=keyboard,
            )
            return
        except Exception as exc:
            logger.warning("No se pudo enviar WELCOME_IMAGE_URL (%s): %s", WELCOME_IMAGE_URL, exc)

    await message.answer(
        text=caption,
        parse_mode="HTML",
        reply_markup=keyboard,
    )


@dp.message(Command("lang"))
async def cmd_lang(message: Message):
    if not message.from_user:
        return
    lang = await asyncio.to_thread(_get_user_lang_sync, message.from_user.id)
    await message.answer(
        text=LANG_SELECTOR_TEXTS.get(lang, LANG_SELECTOR_TEXTS["es"]),
        reply_markup=LANG_KEYBOARD,
    )


@dp.callback_query(F.data.startswith("lang:"))
async def cb_set_lang(callback: CallbackQuery):
    if not callback.from_user or not callback.data:
        return
    chosen = callback.data.split(":", 1)[1].strip().lower()
    if chosen not in ("es", "en", "ru"):
        await callback.answer()
        return

    await asyncio.to_thread(_set_user_lang_sync, callback.from_user.id, chosen)

    confirmations = {
        "es": "✅ Idioma actualizado a Español (ES)",
        "en": "✅ Language updated to English (EN)",
        "ru": "✅ Язык изменён на Русский (RU)",
    }
    await callback.answer(confirmations[chosen], show_alert=False)
    if callback.message:
        await callback.message.answer(confirmations[chosen])


# ============================================================
# NOTA: El mensaje de "nuevo referido" se envía desde el BACKEND
# (main.py) cuando un usuario se registra con un enlace de referido.
# Aquí abajo te dejo la función comentada para que la pegues en
# el archivo `backend/main.py` si quieres activarla.
# ============================================================
"""
def _notify_referrer(referrer_telegram_id: int, referrer_lang: str, new_user_name: str):
    import requests
    bot_token = os.getenv("BOT_TOKEN", "").strip()
    if not bot_token:
        return
    
    texts = {
        "es": f"🎉 <b>¡Nuevo referido!</b>\\n\\n👤 <b>{new_user_name}</b> se ha unido con tu enlace.\\n💰 Has ganado <b>+1 operación extra</b>.\\n📈 Desde ahora ganas el <b>5% de sus ganancias</b>.",
        "en": f"🎉 <b>New referral!</b>\\n\\n👤 <b>{new_user_name}</b> has joined with your link.\\n💰 You earned <b>+1 extra operation</b>.\\n📈 From now on you earn <b>5% of their profits</b>.",
        "ru": f"🎉 <b>Новый реферал!</b>\\n\\n👤 <b>{new_user_name}</b> присоединился по вашей ссылке.\\n💰 Вы получили <b>+1 дополнительную операцию</b>.\\n📈 Теперь вы получаете <b>5% от его прибыли</b>.",
    }
    text = texts.get(referrer_lang, texts["es"])
    
    try:
        requests.post(
            f"https://api.telegram.org/bot{bot_token}/sendMessage",
            json={"chat_id": referrer_telegram_id, "text": text, "parse_mode": "HTML"},
            timeout=10,
        )
    except Exception:
        pass
"""


async def main():
    try:
        await bot.delete_webhook(drop_pending_updates=False)
        logger.info("Iniciando polling de FLUX Bot...")
        await dp.start_polling(bot)
    finally:
        await bot.session.close()
        db_engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
