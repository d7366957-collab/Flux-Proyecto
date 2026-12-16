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

WELCOME_TEXTS = {
    "es": (
        "⚡ <b>Bienvenido a FLUX Copy Trading</b>\n\n"
        "• Bono de bienvenida: <b>15 USDT</b>\n"
        "• Rendimiento diario: <b>1.2% — 2.0%</b>\n"
        "• Comisión de referidos: <b>5%</b> directo a saldo retirable + <b>+1 operación</b> por amigo\n\n"
        "Abre la Mini App para comenzar:"
    ),
    "en": (
        "⚡ <b>Welcome to FLUX Copy Trading</b>\n\n"
        "• Welcome bonus: <b>15 USDT</b>\n"
        "• Daily yield: <b>1.2% — 2.0%</b>\n"
        "• Referral commission: <b>5%</b> to withdrawable balance + <b>+1 operation</b> per friend\n\n"
        "Open the Mini App to get started:"
    ),
    "ru": (
        "⚡ <b>Добро пожаловать в FLUX Copy Trading</b>\n\n"
        "• Приветственный бонус: <b>15 USDT</b>\n"
        "• Ежедневная доходность: <b>1.2% — 2.0%</b>\n"
        "• Реферальная комиссия: <b>5%</b> на баланс вывода + <b>+1 операция</b> за друга\n\n"
        "Откройте Mini App, чтобы начать:"
    ),
}

BUTTON_TEXTS = {
    "es": "🚀 Abrir FLUX Mini App",
    "en": "🚀 Open FLUX Mini App",
    "ru": "🚀 Открыть FLUX Mini App",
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


@dp.message(CommandStart())
async def cmd_start(message: Message):
    if not message.from_user:
        return

    lang = _detect_lang(message.from_user.language_code)
    await asyncio.to_thread(_set_user_lang_sync, message.from_user.id, lang)

    start_param = None
    if message.text:
        parts = message.text.split(maxsplit=1)
        if len(parts) > 1 and parts[1].strip():
            start_param = parts[1].strip()

    app_url = _build_webapp_url(WEBAPP_URL, start_param)

    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(text=BUTTON_TEXTS[lang], web_app=WebAppInfo(url=app_url))]
        ]
    )

    caption = WELCOME_TEXTS[lang]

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
    await message.answer(
        text="🌐 Selecciona tu idioma / Select language / Выберите язык:",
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
