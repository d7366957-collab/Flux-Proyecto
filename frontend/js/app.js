(function () {
  "use strict";

  var BOT_USERNAME = "flux_ia_bot";
  var SUPPORT_USERNAME = "Flux_Supportt";
  var API_BASE = "/api";
  var LANG_STORAGE_KEY = "flux_lang_v1";

  var WALLETS = {
    BEP20: { address: "0xA426B5f7970135D9651B4523a70c9871F2c03E7b", color: "#F3BA2F", label: "B" },
    TRC20: { address: "TWbhSCsVSQ2Nihoc2jzzheM9Exv8y11LXF", color: "#FF3B5C", label: "T" },
    ERC20: { address: "0xA426B5f7970135D9651B4523a70c9871F2c03E7b", color: "#8C9EFF", label: "E" },
    TON:   { address: "UQA1jdxwaZ9m8yibRDs_iv5dzUIkRUr_LQvw_oU9cUhF1KTE", color: "#0098EA", label: "V" }
  };

  var I18N = {
    es: {
      total_balance: "Saldo Total",
      bonus_pocket: "Bono",
      withdrawable_pocket: "Retirable",
      wallet_withdrawable_title: "Saldo retirable",
      available_ops_title: "Operaciones Disponibles",
      daily_limit_label: "Límite:",
      daily_limit_val: "5 operaciones al día",
      yield_label: "Rendimiento:",
      op_reset_note: "+1 operación cada 24 horas",
      ops_remaining: "Operaciones disponibles:",
      btn_operate: "OPERAR",
      btn_operate_sub: "TU PRÓXIMA OPORTUNIDAD",
      audited_system: "Sistema Auditado",
      security_title: "Seguridad 256-bit",
      security_desc: "Tus fondos y datos están protegidos con tecnología de nivel institucional.",
      wallet_title: "Billetera",
      wallet_subtitle: "Gestiona tus fondos de forma segura",
      deposit_btn: "Depositar",
      withdraw_btn: "Retirar",
      tx_history: "Historial de Transacciones",
      referrals_title: "Referidos",
      referrals_subtitle: "Gana comisiones invitando amigos",
      earned_commissions: "Comisiones Ganadas",
      total_referrals: "Total Referidos",
      your_ref_link: "Tu enlace de referido",
      share_telegram_btn: "Compartir en Telegram",
      benefits_title: "Beneficios para ti",
      benefit_1: "Gana <strong>5%</strong> de las ganancias de tus amigos.",
      benefit_2: "Cada amigo te da <strong>+1 operación extra</strong>.",
      how_it_works: "¿Cómo funciona?",
      step_1_title: "Invita a tus amigos",
      step_1_desc: "Comparte tu enlace único",
      step_2_title: "Ellos se registran",
      step_2_desc: "Reciben 15 USDT de bono y comienzan a operar",
      step_3_title: "Ganas comisiones (5%)",
      step_3_desc: "Y obtienes una operación extra por amigo",
      ranking_title: "Ranking Global",
      ranking_subtitle: "Top 10 traders por ganancias de trading en FLUX",
      deposit_title: "Depositar USDT",
      deposit_subtitle: "Selecciona la red y envía tus fondos",
      deposit_addr_label: "Dirección de depósito",
      min_deposit_title: "Mínimo 7 USDT",
      min_deposit_desc: "Los depósitos por debajo de este monto no serán acreditados.",
      deposit_footnote: "⚡ Depósitos automáticos: Deposite saldo en la red deseada y se acreditará a su cuenta de forma instantánea 💎",
      withdraw_title: "Retirar USDT",
      withdraw_subtitle: "Envía tus fondos a tu billetera",
      available_withdrawable: "Saldo retirable disponible",
      wallet_address_label: "Dirección de billetera",
      wallet_address_placeholder: "Ingresa la dirección USDT",
      amount_to_withdraw: "Monto a retirar",
      min_3_usdt: "Mínimo 3 USDT",
      min_withdraw_title: "Mínimo 3 USDT",
      min_withdraw_desc: "Los retiros por debajo de este monto no serán procesados.",
      withdraw_usdt_btn: "Retirar USDT",
      withdraw_footnote: "⚡ Retiros automáticos sin validación previa de administrador 🚀",
      analyzing_market: "Analizando mercado...",
      analyzing_sub: "Nuestro algoritmo está evaluando las mejores oportunidades para ti.",
      tstep_1: "Conectando con los exchanges",
      tstep_2: "Ejecutando estrategia",
      tstep_3: "Calculando resultados",
      tstep_4: "Finalizando operación",
      state_pending: "Pendiente",
      state_progress: "En proceso...",
      state_done: "Completado",
      op_completed: "¡Operación Exitosa!",
      continue_btn: "Continuar",
      quote_text: "\"La disciplina hoy, la libertad mañana\"",
      support_btn: "Soporte",
      nav_home: "Casa",
      nav_referrals: "Referidos",
      nav_ranking: "Ranking",
      nav_wallet: "Billetera",
      copied: "Copiado al portapapeles",
      no_ops: "No tienes operaciones disponibles hoy.",
      no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      min_withdraw_err: "Mínimo de retiro 3 USDT",
      insufficient_err: "Saldo retirable insuficiente",
      invalid_addr_err: "Ingresa una dirección de billetera válida",
      withdraw_ok: "Solicitud de retiro enviada al panel admin",
      tx_bonus_title: "Bono recibido",
      tx_bonus_sub: "Bono de bienvenida",
      tx_profit_title: "Ganancia de trading",
      tx_profit_sub: "Copy Trading",
      tx_ref_title: "5% ganado",
      tx_ref_sub: "Comisión de referido",
      tx_admin_title: "Ganancias de trading",
      tx_admin_sub: "Acreditado en retirable",
      tx_mass_title: "Premio a ganador del sorteo",
      tx_mass_sub: "Premio especial FLUX",
      tx_deposit_title: "Depósito completado",
      tx_deposit_sub: "Depósito verificado",
      tx_withdraw_title: "Retiro USDT",
      tx_withdraw_sub: "Solicitud de retiro",
      status_pending: "Pendiente Admin",
      status_completed: "Completado",
      status_rejected: "Rechazado",
      date_today: "Hoy",
      date_now: "Ahora",
      share_msg: "Únete a FLUX y obtén 15 USDT de bono de bienvenida para operar: ",
      profit_summary: "Rendimiento: +{rate}% • Acreditado en Retirable",
      empty_ranking: "Aún no hay operaciones registradas en el ranking.",
      empty_txs: "Sin movimientos registrados todavía."
    },
    en: {
      total_balance: "Total Balance",
      bonus_pocket: "Bonus",
      withdrawable_pocket: "Withdrawable",
      wallet_withdrawable_title: "Withdrawable balance",
      available_ops_title: "Available Operations",
      daily_limit_label: "Limit:",
      daily_limit_val: "5 operations per day",
      yield_label: "Yield:",
      op_reset_note: "+1 operation every 24 hours",
      ops_remaining: "Available operations:",
      btn_operate: "TRADE",
      btn_operate_sub: "YOUR NEXT OPPORTUNITY",
      audited_system: "Audited System",
      security_title: "256-bit Security",
      security_desc: "Your funds and data are protected with institutional-grade technology.",
      wallet_title: "Wallet",
      wallet_subtitle: "Manage your funds securely",
      deposit_btn: "Deposit",
      withdraw_btn: "Withdraw",
      tx_history: "Transaction History",
      referrals_title: "Referrals",
      referrals_subtitle: "Earn commissions by inviting friends",
      earned_commissions: "Earned Commissions",
      total_referrals: "Total Referrals",
      your_ref_link: "Your referral link",
      share_telegram_btn: "Share on Telegram",
      benefits_title: "Benefits for you",
      benefit_1: "Earn <strong>5%</strong> of your friends' profits.",
      benefit_2: "Each friend gives you <strong>+1 extra operation</strong>.",
      how_it_works: "How does it work?",
      step_1_title: "Invite your friends",
      step_1_desc: "Share your unique referral link",
      step_2_title: "They register",
      step_2_desc: "They get a 15 USDT bonus and start trading",
      step_3_title: "Earn commissions (5%)",
      step_3_desc: "And get one extra operation per friend",
      ranking_title: "Global Ranking",
      ranking_subtitle: "Top 10 traders by trading profits on FLUX",
      deposit_title: "Deposit USDT",
      deposit_subtitle: "Select network and send your funds",
      deposit_addr_label: "Deposit address",
      min_deposit_title: "Minimum 7 USDT",
      min_deposit_desc: "Deposits below this amount will not be credited.",
      deposit_footnote: "⚡ Automatic deposits: Deposit funds on your selected network and they will be credited to your account instantly 💎",
      withdraw_title: "Withdraw USDT",
      withdraw_subtitle: "Send your funds to your wallet",
      available_withdrawable: "Available withdrawable balance",
      wallet_address_label: "Wallet address",
      wallet_address_placeholder: "Enter USDT wallet address",
      amount_to_withdraw: "Amount to withdraw",
      min_3_usdt: "Minimum 3 USDT",
      min_withdraw_title: "Minimum 3 USDT",
      min_withdraw_desc: "Withdrawals below this amount will not be processed.",
      withdraw_usdt_btn: "Withdraw USDT",
      withdraw_footnote: "⚡ Automatic withdrawals with no prior administrator validation 🚀",
      analyzing_market: "Analyzing market...",
      analyzing_sub: "Our algorithm is evaluating the best opportunities for you.",
      tstep_1: "Connecting to exchanges",
      tstep_2: "Executing strategy",
      tstep_3: "Calculating results",
      tstep_4: "Finalizing operation",
      state_pending: "Pending",
      state_progress: "In progress...",
      state_done: "Completed",
      op_completed: "Trade Successful!",
      continue_btn: "Continue",
      quote_text: "\"Discipline today, freedom tomorrow\"",
      support_btn: "Support",
      nav_home: "Home",
      nav_referrals: "Referrals",
      nav_ranking: "Ranking",
      nav_wallet: "Wallet",
      copied: "Copied to clipboard",
      no_ops: "No operations available today.",
      no_deposit: "Withdrawals are only enabled for users with at least 1 deposit.",
      min_withdraw_err: "Minimum withdrawal is 3 USDT",
      insufficient_err: "Insufficient withdrawable balance",
      invalid_addr_err: "Enter a valid wallet address",
      withdraw_ok: "Withdrawal request sent to admin panel",
      tx_bonus_title: "Bonus received",
      tx_bonus_sub: "Welcome bonus",
      tx_profit_title: "Trading profit",
      tx_profit_sub: "Copy Trading",
      tx_ref_title: "5% earned",
      tx_ref_sub: "Referral commission",
      tx_admin_title: "Trading profits",
      tx_admin_sub: "Credited to withdrawable",
      tx_mass_title: "Giveaway winner prize",
      tx_mass_sub: "FLUX special prize",
      tx_deposit_title: "Deposit completed",
      tx_deposit_sub: "Verified deposit",
      tx_withdraw_title: "USDT Withdrawal",
      tx_withdraw_sub: "Withdrawal request",
      status_pending: "Pending Admin",
      status_completed: "Completed",
      status_rejected: "Rejected",
      date_today: "Today",
      date_now: "Just now",
      share_msg: "Join FLUX and get a 15 USDT welcome bonus to start trading: ",
      profit_summary: "Yield: +{rate}% • Credited to Withdrawable",
      empty_ranking: "No trading activity recorded in the ranking yet.",
      empty_txs: "No transactions recorded yet."
    },
    ru: {
      total_balance: "Общий баланс",
      bonus_pocket: "Бонус",
      withdrawable_pocket: "Доступно к выводу",
      wallet_withdrawable_title: "Доступно к выводу",
      available_ops_title: "Доступные операции",
      daily_limit_label: "Лимит:",
      daily_limit_val: "5 операций в день",
      yield_label: "Доходность:",
      op_reset_note: "+1 операция каждые 24 часа",
      ops_remaining: "Доступно операций:",
      btn_operate: "ТОРГОВАТЬ",
      btn_operate_sub: "ВАША СЛЕДУЮЩАЯ ВОЗМОЖНОСТЬ",
      audited_system: "Система проверена",
      security_title: "Защита 256-бит",
      security_desc: "Ваши средства и данные защищены технологиями институционального уровня.",
      wallet_title: "Кошелек",
      wallet_subtitle: "Безопасное управление средствами",
      deposit_btn: "Пополнить",
      withdraw_btn: "Вывести",
      tx_history: "История транзакций",
      referrals_title: "Рефералы",
      referrals_subtitle: "Зарабатывайте на приглашении друзей",
      earned_commissions: "Заработано комиссий",
      total_referrals: "Всего рефералов",
      your_ref_link: "Ваша реферальная ссылка",
      share_telegram_btn: "Поделиться в Telegram",
      benefits_title: "Ваши преимущества",
      benefit_1: "Получайте <strong>5%</strong> от прибыли ваших друзей.",
      benefit_2: "Каждый друг дает <strong>+1 доп. операцию</strong>.",
      how_it_works: "Как это работает?",
      step_1_title: "Пригласите друзей",
      step_1_desc: "Поделитесь своей уникальной ссылкой",
      step_2_title: "Они регистрируются",
      step_2_desc: "Получают бонус 15 USDT и начинают торговать",
      step_3_title: "Получайте комиссии (5%)",
      step_3_desc: "И получайте дополнительную операцию за каждого друга",
      ranking_title: "Глобальный рейтинг",
      ranking_subtitle: "Топ-10 трейдеров по прибыли от сделок в FLUX",
      deposit_title: "Пополнить USDT",
      deposit_subtitle: "Выберите сеть и отправьте средства",
      deposit_addr_label: "Адрес пополнения",
      min_deposit_title: "Минимум 7 USDT",
      min_deposit_desc: "Депозиты ниже этой суммы не зачисляются.",
      deposit_footnote: "⚡ Автопополнение: Внесите средства в выбранной сети, и они мгновенно зачислятся на ваш счет 💎",
      withdraw_title: "Вывести USDT",
      withdraw_subtitle: "Отправьте средства на ваш кошелек",
      available_withdrawable: "Доступно для вывода",
      wallet_address_label: "Адрес кошелька",
      wallet_address_placeholder: "Введите адрес USDT",
      amount_to_withdraw: "Сумма вывода",
      min_3_usdt: "Минимум 3 USDT",
      min_withdraw_title: "Минимум 3 USDT",
      min_withdraw_desc: "Заявки ниже этой суммы не обрабатываются.",
      withdraw_usdt_btn: "Вывести USDT",
      withdraw_footnote: "⚡ Автоматический вывод средств без предварительной проверки администратором 🚀",
      analyzing_market: "Анализ рынка...",
      analyzing_sub: "Наш алгоритм оценивает лучшие возможности для вас.",
      tstep_1: "Подключение к биржам",
      tstep_2: "Выполнение стратегии",
      tstep_3: "Расчет результатов",
      tstep_4: "Завершение операции",
      state_pending: "Ожидание",
      state_progress: "В процессе...",
      state_done: "Завершено",
      op_completed: "Операция успешна!",
      continue_btn: "Продолжить",
      quote_text: "«Дисциплина сегодня — свобода завтра»",
      support_btn: "Поддержка",
      nav_home: "Главная",
      nav_referrals: "Рефералы",
      nav_ranking: "Рейтинг",
      nav_wallet: "Кошелек",
      copied: "Скопировано в буфер обмена",
      no_ops: "На сегодня нет доступных операций.",
      no_deposit: "Вывод доступен только пользователям с минимум 1 депозитом.",
      min_withdraw_err: "Минимальная сумма вывода — 3 USDT",
      insufficient_err: "Недостаточно средств на балансе",
      invalid_addr_err: "Введите корректный адрес кошелька",
      withdraw_ok: "Заявка на вывод отправлена в админ-панель",
      tx_bonus_title: "Получен бонус",
      tx_bonus_sub: "Приветственный бонус",
      tx_profit_title: "Прибыль от торговли",
      tx_profit_sub: "Copy Trading",
      tx_ref_title: "5% заработано",
      tx_ref_sub: "Реферальная комиссия",
      tx_admin_title: "Прибыль от торговли",
      tx_admin_sub: "Зачислено на баланс вывода",
      tx_mass_title: "Приз победителю розыгрыша",
      tx_mass_sub: "Специальный приз FLUX",
      tx_deposit_title: "Депозит завершен",
      tx_deposit_sub: "Депозит подтвержден",
      tx_withdraw_title: "Вывод USDT",
      tx_withdraw_sub: "Заявка на вывод",
      status_pending: "Ожидает админа",
      status_completed: "Завершено",
      status_rejected: "Отклонено",
      date_today: "Сегодня",
      date_now: "Только что",
      share_msg: "Присоединяйся к FLUX и получи бонус 15 USDT для торговли: ",
      profit_summary: "Доходность: +{rate}% • Зачислено на баланс вывода",
      empty_ranking: "В рейтинге пока нет торговых операций.",
      empty_txs: "История транзакций пока пуста."
    }
  };

  var state = {
    lang: "es",
    hide: false,
    view: "home",
    depNet: "BEP20",
    withNet: "TRC20",
    trading: false,
    user: {
      id: 0,
      name: "Usuario",
      username: "",
      photoUrl: "",
      bonus: 15.00,
      withdrawable: 0.00,
      ops: 1,
      totalAvailableOps: 1,
      referrals: 0,
      refEarnings: 0.00,
      hasDeposited: false,
      referrerId: null,
      userRank: 1,
      tradingProfit: 0.00
    },
    txs: [],
    leaders: []
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, val) {
    var el = byId(id);
    if (el) el.textContent = val;
  }

  function setHtml(id, val) {
    var el = byId(id);
    if (el) el.innerHTML = val;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  var toastTimer = null;
  function showToast(msg, isWarn) {
    var t = byId("toast");
    if (!t) {
      alert(msg);
      return;
    }
    t.textContent = msg;
    if (isWarn) t.classList.add("error");
    else t.classList.remove("error");
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("show");
    }, 3400);
  }

  function copyVal(text) {
    var s = String(text || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).catch(function () {});
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = s;
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {}
    showToast(I18N[state.lang].copied, false);
  }

  function openSupport() {
    var url = "https://t.me/" + SUPPORT_USERNAME;
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.openTelegramLink) {
      try {
        window.Telegram.WebApp.openTelegramLink(url);
        return;
      } catch (e) {}
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function shareOnTelegram() {
    var dict = I18N[state.lang];
    var link = "https://t.me/" + BOT_USERNAME + "?start=ref_" + state.user.id;
    var shareUrl = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(dict.share_msg);

    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.openTelegramLink) {
      try {
        window.Telegram.WebApp.openTelegramLink(shareUrl);
        return;
      } catch (e) {}
    }
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  }

  function fmt(n) {
    if (state.hide) return "••••••";
    return "$ " + Number(n || 0).toFixed(2);
  }

  function extractStartRef() {
    try {
      var tgParam = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe
        ? window.Telegram.WebApp.initDataUnsafe.start_param
        : null;
      var qParam = new URLSearchParams(window.location.search).get("startapp") || new URLSearchParams(window.location.search).get("start");
      var raw = String(tgParam || qParam || "").trim();
      if (!raw) return null;
      if (raw.indexOf("ref_") === 0) raw = raw.slice(4);
      var num = parseInt(raw, 10);
      return !isNaN(num) && num > 0 ? num : null;
    } catch (e) {
      return null;
    }
  }

  function applyBackendUser(data) {
    if (!data || typeof data !== "object") return;
    if (data.telegram_id || data.id) state.user.id = data.telegram_id || data.id;
    if (data.name || data.first_name) state.user.name = data.name || data.first_name;
    if (typeof data.username === "string") state.user.username = data.username;
    if (typeof data.photo_url === "string" && data.photo_url) state.user.photoUrl = data.photo_url;
    if (data.bonus !== undefined) state.user.bonus = Number(data.bonus) || 0;
    if (data.withdrawable_balance !== undefined) state.user.withdrawable = Number(data.withdrawable_balance) || 0;
    else if (data.withdrawable !== undefined) state.user.withdrawable = Number(data.withdrawable) || 0;

    if (data.ops !== undefined) state.user.ops = Number(data.ops) || 0;
    else if (data.ops_available !== undefined) state.user.ops = Number(data.ops_available) || 0;

    if (data.total_available_ops !== undefined) state.user.totalAvailableOps = Number(data.total_available_ops) || state.user.ops;
    else if (data.available_ops !== undefined) state.user.totalAvailableOps = Number(data.available_ops) || state.user.ops;
    else state.user.totalAvailableOps = state.user.ops;

    if (data.referrals !== undefined) state.user.referrals = Number(data.referrals) || 0;
    else if (data.referrals_count !== undefined) state.user.referrals = Number(data.referrals_count) || 0;

    if (data.ref_earnings !== undefined) state.user.refEarnings = Number(data.ref_earnings) || 0;
    else if (data.refEarnings !== undefined) state.user.refEarnings = Number(data.refEarnings) || 0;

    if (data.deposit_credited !== undefined) state.user.hasDeposited = Boolean(data.deposit_credited);
    else if (data.has_deposited !== undefined) state.user.hasDeposited = Boolean(data.has_deposited);

    if (data.ranking_position !== undefined) state.user.userRank = Number(data.ranking_position) || 1;
    else if (data.user_rank !== undefined) state.user.userRank = Number(data.user_rank) || 1;

    if (Array.isArray(data.txs)) state.txs = data.txs;
    else if (Array.isArray(data.transactions)) state.txs = data.transactions;

    if (Array.isArray(data.leaders)) state.leaders = data.leaders;
    else if (Array.isArray(data.ranking)) state.leaders = data.ranking;

    var foundSelfProfit = null;
    for (var i = 0; i < state.leaders.length; i++) {
      if (state.leaders[i] && state.leaders[i].is_self) {
        foundSelfProfit = Number(state.leaders[i].profit) || 0;
        break;
      }
    }
    if (foundSelfProfit !== null) {
      state.user.tradingProfit = foundSelfProfit;
    } else {
      var sumTrades = 0;
      for (var t = 0; t < state.txs.length; t++) {
        if (state.txs[t] && state.txs[t].tx_type === "trade_profit") {
          sumTrades += Number(state.txs[t].amount) || 0;
        }
      }
      state.user.tradingProfit = sumTrades;
    }
  }

  function syncWithBackend() {
    if (!state.user.id) return Promise.resolve(null);
    var initData = (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) || "";
    var payload = {
      telegram_id: state.user.id,
      name: state.user.name,
      username: state.user.username,
      photo_url: state.user.photoUrl,
      lang: state.lang,
      referrer_id: state.user.referrerId,
      init_data: initData
    };

    return fetch(API_BASE + "/session", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
      },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return null;
        applyBackendUser(data.user || data);
        if (Array.isArray(data.ranking)) state.leaders = data.ranking;
        if (Array.isArray(data.transactions)) state.txs = data.transactions;
        renderAll();
        return data;
      })
      .catch(function () { return null; });
  }

  function persistLangToBackend(code) {
    if (!state.user.id) return;
    fetch(API_BASE + "/user/lang", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
      },
      body: JSON.stringify({
        telegram_id: state.user.id,
        lang: code
      })
    }).catch(function () {});
  }

  function renderUserPhoto() {
    var img = byId("user-avatar") || byId("user-photo") || byId("profile-avatar");
    var fallback = byId("user-avatar-fallback");
    if (!img) return;
    if (state.user.photoUrl) {
      img.onload = function () {
        img.style.display = "";
        if (fallback) fallback.style.display = "none";
      };
      img.onerror = function () {
        img.style.display = "none";
        if (fallback) fallback.style.display = "";
      };
      img.src = state.user.photoUrl;
    } else {
      img.style.display = "none";
      if (fallback) fallback.style.display = "";
    }
  }

  function openView(name) {
    if (state.trading && name !== "trading") return;
    state.view = name;

    var views = document.querySelectorAll(".view");
    for (var i = 0; i < views.length; i++) {
      views[i].classList.remove("active");
    }
    var cur = byId("view-" + name);
    if (cur) cur.classList.add("active");

    var nav = byId("bottom-nav");
    if (nav) {
      if (name === "trading") {
        nav.classList.add("hidden");
      } else {
        nav.classList.remove("hidden");
        var navBtns = document.querySelectorAll(".nav-item");
        for (var j = 0; j < navBtns.length; j++) {
          if (navBtns[j].getAttribute("data-target") === name) {
            navBtns[j].classList.add("active");
          } else {
            navBtns[j].classList.remove("active");
          }
        }
      }
    }

    var back = byId("btn-back");
    if (back) {
      var isTop = (name === "home" || name === "referrals" || name === "ranking" || name === "wallet" || name === "trading");
      if (isTop) back.classList.add("hidden");
      else back.classList.remove("hidden");
    }

    var sup = byId("floating-support");
    if (sup) {
      if (name === "wallet" || name === "deposit" || name === "withdraw") {
        sup.classList.remove("hidden");
      } else {
        sup.classList.add("hidden");
      }
    }

    var cont = byId("views-container");
    if (cont) cont.scrollTop = 0;
  }

  function applyLang(code, syncRemote) {
    if (!I18N[code]) return;
    var shouldSync = (syncRemote !== false);
    state.lang = code;
    try { localStorage.setItem(LANG_STORAGE_KEY, code); } catch (e) {}
    if (shouldSync) {
      persistLangToBackend(code);
    }
    var dict = I18N[code];

    setText("current-lang-label", code.toUpperCase());

    var opts = document.querySelectorAll(".lang-option");
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].getAttribute("data-lang") === code) opts[i].classList.add("active");
      else opts[i].classList.remove("active");
    }

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var j = 0; j < nodes.length; j++) {
      var k = nodes[j].getAttribute("data-i18n");
      if (dict[k] !== undefined) nodes[j].innerHTML = dict[k];
    }

    var phs = document.querySelectorAll("[data-i18n-placeholder]");
    for (var m = 0; m < phs.length; m++) {
      var pk = phs[m].getAttribute("data-i18n-placeholder");
      if (dict[pk] !== undefined) phs[m].setAttribute("placeholder", dict[pk]);
    }

    renderAll();
  }

  function renderQR() {
    var box = byId("deposit-qr-svg");
    if (!box) return;

    var w = WALLETS[state.depNet] || WALLETS.BEP20;
    setText("deposit-net-label", state.depNet);
    var inp = byId("deposit-address-input");
    if (inp) inp.value = w.address;

    var grid = 21;
    var px = 7;
    var total = grid * px;
    var sum = 0;
    for (var i = 0; i < w.address.length; i++) {
      sum += w.address.charCodeAt(i) * (i + 1);
    }

    var rects = "";
    for (var r = 0; r < grid; r++) {
      for (var c = 0; c < grid; c++) {
        var eyeArea = (r < 7 && c < 7) || (r < 7 && c >= grid - 7) || (r >= grid - 7 && c < 7);
        var midArea = (r >= 8 && r <= 12 && c >= 8 && c <= 12);
        if (eyeArea || midArea) continue;
        if (((r * 13 + c * 7 + sum) % 2) === 0) {
          rects += '<rect x="' + (c * px) + '" y="' + (r * px) + '" width="' + px + '" height="' + px + '" rx="1.2" fill="#071324"/>';
        }
      }
    }

    function corner(x, y) {
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + (7 * px) + '" height="' + (7 * px) + '" rx="6" fill="none" stroke="#071324" stroke-width="4.5"/>' +
        '<rect x="' + (x + 2 * px) + '" y="' + (y + 2 * px) + '" width="' + (3 * px) + '" height="' + (3 * px) + '" rx="2.5" fill="#071324"/>'
      );
    }

    var half = total / 2;
    box.innerHTML =
      '<svg width="168" height="168" viewBox="0 0 ' + total + ' ' + total + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="' + total + '" height="' + total + '" fill="#FFFFFF"/>' +
      rects +
      corner(2, 2) +
      corner((grid - 7) * px - 2, 2) +
      corner(2, (grid - 7) * px - 2) +
      '<circle cx="' + half + '" cy="' + half + '" r="16" fill="' + w.color + '"/>' +
      '<text x="' + half + '" y="' + (half + 5) + '" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="900" font-family="sans-serif">' + w.label + "</text>" +
      "</svg>";
  }

  function formatTxDate(isoStr, dict) {
    if (!isoStr) return dict.date_today;
    try {
      var d = new Date(isoStr);
      if (isNaN(d.getTime())) return dict.date_today;
      var now = new Date();
      var sameDay = d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate();
      var hh = String(d.getHours()).padStart(2, "0");
      var mm = String(d.getMinutes()).padStart(2, "0");
      if (sameDay) return dict.date_today + " " + hh + ":" + mm;
      var dd = String(d.getDate()).padStart(2, "0");
      var mo = String(d.getMonth() + 1).padStart(2, "0");
      return dd + "/" + mo + " " + hh + ":" + mm;
    } catch (e) {
      return dict.date_today;
    }
  }

  function formatTxItem(tx, dict) {
    var type = tx.tx_type || tx.kind || "";
    var title = "";
    var sub = "";

    if (type === "welcome_bonus" || type === "bonus") {
      title = dict.tx_bonus_title;
      sub = tx.note || dict.tx_bonus_sub;
    } else if (type === "trade_profit" || type === "profit") {
      title = dict.tx_profit_title;
      sub = tx.note || dict.tx_profit_sub;
    } else if (type === "referral_commission" || type === "ref") {
      title = dict.tx_ref_title;
      sub = tx.note || dict.tx_ref_sub;
    } else if (type === "admin_credit") {
      title = dict.tx_admin_title;
      sub = tx.note || dict.tx_admin_sub;
    } else if (type === "mass_credit") {
      title = dict.tx_mass_title;
      sub = tx.note || dict.tx_mass_sub;
    } else if (type === "deposit") {
      title = dict.tx_deposit_title;
      sub = tx.note || dict.tx_deposit_sub;
    } else {
      title = dict.tx_withdraw_title;
      var stLabel = dict.tx_withdraw_sub;
      if (tx.status === "pending") stLabel = dict.status_pending;
      else if (tx.status === "completed") stLabel = dict.status_completed;
      else if (tx.status === "rejected") stLabel = dict.status_rejected;
      sub = (tx.network || tx.net ? (tx.network || tx.net) + " • " : "") + stLabel;
    }

    return {
      title: title,
      sub: sub,
      date: formatTxDate(tx.created_at, dict)
    };
  }

  function renderAll() {
    var u = state.user;
    var dict = I18N[state.lang];
    var tot = Number(u.bonus) + Number(u.withdrawable);

    setText("user-username", u.name);
    setText("user-id", u.id ? String(u.id) : "---");
    renderUserPhoto();

    setText("home-total-balance", fmt(tot));
    setText("home-bonus-balance", fmt(u.bonus));
    setText("home-withdrawable-balance", fmt(u.withdrawable));

    setText("wallet-withdrawable-balance", fmt(u.withdrawable));
    setText("wallet-bonus-inline", fmt(u.bonus));

    setHtml("withdraw-available-balance", fmt(u.withdrawable) + " <small>USDT</small>");

    var opsLabel = String(u.ops);
    if (Number(u.totalAvailableOps) > Number(u.ops)) {
      opsLabel = String(u.ops) + " (" + String(u.totalAvailableOps) + ")";
    }
    setText("home-ops-count", opsLabel);

    setHtml("ref-earnings", "$ " + Number(u.refEarnings).toFixed(2) + " <small>USDT</small>");
    setText("ref-count", String(u.referrals));

    var refInp = byId("ref-link-input");
    if (refInp) refInp.value = "https://t.me/" + BOT_USERNAME + "?start=ref_" + u.id;

    var txBox = byId("tx-list");
    if (txBox) {
      if (!state.txs.length) {
        txBox.innerHTML = '<div class="tx-item"><div class="tx-sub">' + escapeHtml(dict.empty_txs) + "</div></div>";
      } else {
        var txHtml = "";
        for (var i = 0; i < state.txs.length; i++) {
          var tx = state.txs[i];
          var meta = formatTxItem(tx, dict);
          var ok = Number(tx.amount) >= 0;
          txHtml +=
            '<div class="tx-item">' +
            '<div class="tx-left">' +
            '<div class="tx-icon ' + (ok ? "green" : "") + '">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' + (ok ? "#00E676" : "#00E5FF") + '" stroke-width="2.2">' +
            (ok ? '<path d="M12 5v14M5 12l7 7 7-7"/>' : '<path d="M12 19V5M5 12l7-7 7-7"/>') +
            "</svg></div>" +
            '<div><div class="tx-title">' + escapeHtml(meta.title) + '</div><div class="tx-sub">' + escapeHtml(meta.sub) + "</div></div>" +
            "</div>" +
            '<div class="tx-right">' +
            '<div class="tx-amount ' + (ok ? "text-green" : "text-danger") + '">' + (ok ? "+ " : "- ") + Math.abs(Number(tx.amount)).toFixed(2) + " USDT</div>" +
            '<div class="tx-date">' + escapeHtml(meta.date) + "</div>" +
            "</div></div>";
        }
        txBox.innerHTML = txHtml;
      }
    }

    var pod = byId("podium-container");
    var rList = byId("ranking-list");
    if (pod && rList) {
      var top10 = state.leaders.slice(0, 10);
      var top3 = top10.slice(0, 3);
      var order = [
        { idx: 1, tag: "#2", cls: "rank-2" },
        { idx: 0, tag: "#1", cls: "rank-1" },
        { idx: 2, tag: "#3", cls: "rank-3" }
      ];
      var podHtml = "";
      for (var p = 0; p < order.length; p++) {
        var item = order[p];
        var pl = top3[item.idx] || { name: "---", profit: 0 };
        podHtml +=
          '<div class="podium-col ' + item.cls + '">' +
          '<span class="podium-medal">' + item.tag + "</span>" +
          '<div class="podium-name">' + escapeHtml(pl.name) + "</div>" +
          '<div class="podium-profit">$' + Number(pl.profit).toFixed(2) + "</div>" +
          "</div>";
      }
      pod.innerHTML = podHtml;

      var listHtml = "";
      if (!top10.length) {
        listHtml += '<div class="rank-row"><span class="tx-sub">' + escapeHtml(dict.empty_ranking) + "</span></div>";
      } else {
        for (var k = 3; k < top10.length; k++) {
          var row = top10[k];
          listHtml +=
            '<div class="rank-row">' +
            '<div class="rank-left"><span class="rank-pos">#' + (k + 1) + "</span><strong>" + escapeHtml(row.name) + "</strong></div>" +
            '<span class="text-green"><strong>+$' + Number(row.profit).toFixed(2) + "</strong></span>" +
            "</div>";
        }
      }

      listHtml +=
        '<div class="rank-row me">' +
        '<div class="rank-left"><span class="rank-pos text-cyan">#' + Number(u.userRank || 1) + "</span><strong>" + escapeHtml(u.name) + "</strong></div>" +
        '<span class="text-cyan"><strong>+$' + Number(u.tradingProfit || 0).toFixed(2) + "</strong></span>" +
        "</div>";
      rList.innerHTML = listHtml;
    }

    renderQR();
  }

  function startOp() {
    if (state.trading) return;
    if (state.user.ops <= 0) {
      showToast(I18N[state.lang].no_ops, true);
      return;
    }

    state.trading = true;
    openView("trading");

    var circ = byId("trade-progress-circle");
    var pctEl = byId("trade-percent");
    var banner = byId("trade-result-banner");
    var totalLen = 464.96;

    if (banner) banner.classList.add("hidden");
    if (circ) circ.style.strokeDashoffset = String(totalLen);
    if (pctEl) pctEl.textContent = "0%";

    var ids = ["t-step-1", "t-step-2", "t-step-3", "t-step-4"];
    for (var i = 0; i < ids.length; i++) {
      var stEl = byId(ids[i]);
      if (stEl) {
        stEl.classList.remove("active");
        stEl.classList.remove("done");
        var lbl = stEl.querySelector(".t-step-state");
        if (lbl) lbl.textContent = I18N[state.lang].state_pending;
      }
    }

    var start = Date.now();
    var dur = 15000;

    var iv = setInterval(function () {
      var elapsed = Date.now() - start;
      var ratio = Math.min(1, elapsed / dur);
      var pct = Math.floor(ratio * 100);

      if (pctEl) pctEl.textContent = pct + "%";
      if (circ) circ.style.strokeDashoffset = String(totalLen * (1 - ratio));

      var activeIdx = Math.min(3, Math.floor(ratio * 4));
      for (var s = 0; s < ids.length; s++) {
        var el = byId(ids[s]);
        if (!el) continue;
        var sLbl = el.querySelector(".t-step-state");
        if (s < activeIdx || ratio >= 1) {
          el.classList.remove("active");
          el.classList.add("done");
          if (sLbl) sLbl.textContent = I18N[state.lang].state_done;
        } else if (s === activeIdx) {
          el.classList.add("active");
          if (sLbl) sLbl.textContent = I18N[state.lang].state_progress;
        }
      }

      if (ratio >= 1) {
        clearInterval(iv);
        var dict = I18N[state.lang];

        fetch(API_BASE + "/trades/complete", {
          method: "POST",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          },
          body: JSON.stringify({
            telegram_id: state.user.id
          })
        })
          .then(function (r) {
            return r.json().then(function (body) {
              return { ok: r.ok, body: body };
            });
          })
          .then(function (res) {
            if (!res.ok || !res.body || !res.body.ok) {
              showToast((res.body && res.body.detail) || dict.no_ops, true);
              syncWithBackend();
              return;
            }

            var gain = Number(res.body.profit_amount || 0);
            var pctGain = Number(res.body.rate_pct || 0);

            applyBackendUser(res.body.user || {});
            setText("trade-profit-amount", "+ $ " + gain.toFixed(2) + " USDT");
            setText("trade-profit-rate", dict.profit_summary.replace("{rate}", pctGain.toFixed(2)));
            if (banner) banner.classList.remove("hidden");
            renderAll();
            syncWithBackend();
          })
          .catch(function () {
            showToast("Error de conexión al guardar en el servidor", true);
            syncWithBackend();
          });
      }
    }, 100);
  }

  function validateAndWithdraw() {
    var dict = I18N[state.lang];
    var addrEl = byId("withdraw-address");
    var amtEl = byId("withdraw-amount");
    var addr = addrEl ? addrEl.value.trim() : "";
    var amt = amtEl ? parseFloat(amtEl.value) : 0;

    if (isNaN(amt) || amt < 3) {
      showToast(dict.min_withdraw_err, true);
      return;
    }

    if (!state.user.hasDeposited) {
      showToast(dict.no_deposit, true);
      return;
    }

    if (addr.length < 8) {
      showToast(dict.invalid_addr_err, true);
      return;
    }

    if (amt > state.user.withdrawable) {
      showToast(dict.insufficient_err, true);
      return;
    }

    fetch(API_BASE + "/withdrawals", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache"
      },
      body: JSON.stringify({
        telegram_id: state.user.id,
        username: state.user.username,
        amount: amt,
        network: state.withNet,
        wallet: addr
      })
    })
      .then(function (r) {
        return r.json().then(function (body) {
          return { ok: r.ok, body: body };
        });
      })
      .then(function (res) {
        if (!res.ok || !res.body || !res.body.ok) {
          showToast((res.body && res.body.detail) || dict.insufficient_err, true);
          syncWithBackend();
          return;
        }
        applyBackendUser(res.body.user || {});
        if (amtEl) amtEl.value = "";
        if (addrEl) addrEl.value = "";
        showToast(dict.withdraw_ok, false);
        renderAll();
        openView("wallet");
      })
      .catch(function () {
        showToast("Error de conexión al enviar el retiro", true);
      });
  }

  function wireEvents() {
    var navBtns = document.querySelectorAll(".nav-item");
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].onclick = function () {
        openView(this.getAttribute("data-target"));
      };
    }

    var secCards = document.querySelectorAll("[data-nav]");
    for (var j = 0; j < secCards.length; j++) {
      secCards[j].onclick = function () {
        openView(this.getAttribute("data-nav"));
      };
    }

    var backBtn = byId("btn-back");
    if (backBtn) backBtn.onclick = function () { openView("wallet"); };

    var langBtn = byId("btn-lang");
    var langMenu = byId("lang-dropdown");
    if (langBtn && langMenu) {
      langBtn.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        if (langMenu.classList.contains("hidden")) langMenu.classList.remove("hidden");
        else langMenu.classList.add("hidden");
      };
    }

    var langOpts = document.querySelectorAll(".lang-option");
    for (var k = 0; k < langOpts.length; k++) {
      langOpts[k].onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        applyLang(this.getAttribute("data-lang"));
        if (langMenu) langMenu.classList.add("hidden");
      };
    }

    var supBtn = byId("floating-support");
    if (supBtn) supBtn.onclick = openSupport;

    var eyeBtn = byId("btn-toggle-balance");
    if (eyeBtn) {
      eyeBtn.onclick = function () {
        state.hide = !state.hide;
        renderAll();
      };
    }

    var copyIdBtn = byId("btn-copy-id");
    if (copyIdBtn) {
      copyIdBtn.onclick = function () {
        copyVal(state.user.id);
      };
    }

    var copyRef1 = byId("btn-copy-ref-icon");
    if (copyRef1) {
      copyRef1.onclick = function () {
        var r = byId("ref-link-input");
        copyVal(r ? r.value : "https://t.me/" + BOT_USERNAME + "?start=ref_" + state.user.id);
      };
    }

    var shareTgBtn = byId("btn-share-telegram");
    if (shareTgBtn) {
      shareTgBtn.onclick = shareOnTelegram;
    }

    var tradeBtn = byId("btn-start-trade");
    if (tradeBtn) tradeBtn.onclick = startOp;

    var finBtn = byId("btn-finish-trade");
    if (finBtn) {
      finBtn.onclick = function () {
        state.trading = false;
        syncWithBackend();
        openView("home");
      };
    }

    var closeTradeBtn = byId("btn-close-trading");
    if (closeTradeBtn) {
      closeTradeBtn.onclick = function () {
        var b = byId("trade-result-banner");
        if (b && !b.classList.contains("hidden")) {
          state.trading = false;
          syncWithBackend();
          openView("home");
        }
      };
    }

    var goDep = byId("btn-go-deposit");
    if (goDep) goDep.onclick = function () { openView("deposit"); };

    var goWith = byId("btn-go-withdraw");
    if (goWith) goWith.onclick = function () { openView("withdraw"); };

    var depTabs = document.querySelectorAll("#deposit-networks .net-tab");
    for (var d = 0; d < depTabs.length; d++) {
      depTabs[d].onclick = function () {
        for (var x = 0; x < depTabs.length; x++) depTabs[x].classList.remove("active");
        this.classList.add("active");
        state.depNet = this.getAttribute("data-net");
        renderQR();
      };
    }

    var copyDep = byId("btn-copy-deposit");
    if (copyDep) {
      copyDep.onclick = function () {
        var inp = byId("deposit-address-input");
        copyVal(inp ? inp.value : "");
      };
    }

    var withTabs = document.querySelectorAll("#withdraw-networks .net-tab");
    for (var w = 0; w < withTabs.length; w++) {
      withTabs[w].onclick = function () {
        for (var y = 0; y < withTabs.length; y++) withTabs[y].classList.remove("active");
        this.classList.add("active");
        state.withNet = this.getAttribute("data-net");
      };
    }

    var pasteBtn = byId("btn-paste-address");
    if (pasteBtn) {
      pasteBtn.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function (clip) {
            var a = byId("withdraw-address");
            if (a && clip) a.value = clip.trim();
          }).catch(function () {});
        }
      };
    }

    var maxBtn = byId("btn-max-withdraw");
    if (maxBtn) {
      maxBtn.onclick = function () {
        var a = byId("withdraw-amount");
        if (a) a.value = Number(state.user.withdrawable).toFixed(2);
      };
    }

    var subWith = byId("btn-submit-withdraw");
    if (subWith) {
      subWith.onclick = validateAndWithdraw;
    }
  }

  function init() {
    state.user.referrerId = extractStartRef();
    try {
      var savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang && I18N[savedLang]) state.lang = savedLang;
    } catch (e) {}

    if (window.Telegram && window.Telegram.WebApp) {
      try {
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.expand();
        var tgUser = window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
        if (tgUser) {
          if (tgUser.id) state.user.id = tgUser.id;
          var fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim();
          if (fullName) state.user.name = fullName;
          if (tgUser.username) state.user.username = tgUser.username;
          if (tgUser.photo_url) state.user.photoUrl = tgUser.photo_url;
          var savedLangCheck = null;
          try { savedLangCheck = localStorage.getItem(LANG_STORAGE_KEY); } catch (e2) {}
          if (!savedLangCheck && tgUser.language_code && I18N[tgUser.language_code.slice(0, 2).toLowerCase()]) {
            state.lang = tgUser.language_code.slice(0, 2).toLowerCase();
          }
        }
      } catch (e) {}
    }

    wireEvents();
    applyLang(state.lang, false);
    renderAll();
    openView("home");
    syncWithBackend();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
