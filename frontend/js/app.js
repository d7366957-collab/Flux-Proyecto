/**
 * FLUX Mini App - Core Engine (v1.1 Fixed & Hardened)
 * Cada bloque está protegido para que ningún error detenga la UI ni los eventos.
 */

(() => {
  "use strict";

  const API_BASE = "/api/v1";
  const BOT_USERNAME = "FluxTradeBot";

  const DEPOSIT_WALLETS = {
    TRC20: { address: "TX8hQ7F3eK2m9a1V4p6Z8tQ3sN7c9Fm9K3zL", color: "#FF3B5C", symbol: "T" },
    BEP20: { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", color: "#F3BA2F", symbol: "B" },
    TON:   { address: "UQBx79x9823kLmPq92sA01vN84jKlMnOpQrStUvWxYz12Ab", color: "#0098EA", symbol: "V" },
    ERC20: { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", color: "#8C9EFF", symbol: "E" }
  };

  const I18N = {
    es: {
      total_balance: "Saldo Total",
      bonus_pocket: "Bono",
      withdrawable_pocket: "Retirable",
      available_ops_title: "Operaciones Disponibles",
      daily_limit_label: "Límite:",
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
      copy_link_btn: "Copiar Enlace",
      benefits_title: "Beneficios para ti",
      benefit_1: "Gana <strong>5%</strong> de las ganancias de tus amigos.",
      benefit_2: "Cada amigo te da <strong>+1 operación extra</strong>.",
      how_it_works: "¿Cómo funciona?",
      step_1_title: "Invita a tus amigos",
      step_1_desc: "Comparte tu enlace único",
      step_2_title: "Ellos se registran",
      step_2_desc: "Reciben 10 USDT de bono y comienzan a operar",
      step_3_title: "Ganas comisiones (5%)",
      step_3_desc: "Y obtienes +1 operación extra por amigo (máx. 5/día)",
      ranking_title: "Ranking Global",
      ranking_subtitle: "Top traders y líderes de volumen en FLUX",
      deposit_title: "Depositar USDT",
      deposit_subtitle: "Selecciona la red y envía tus fondos",
      deposit_addr_label: "Dirección de depósito",
      min_deposit_title: "Mínimo 7 USDT",
      min_deposit_desc: "Los depósitos por debajo de este monto no serán acreditados.",
      deposit_footnote: "ⓘ Tu depósito será acreditado tras la verificación en la blockchain.",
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
      toast_copied: "Copiado al portapapeles",
      toast_no_ops: "No tienes operaciones disponibles hoy. Invita amigos o espera 24h.",
      toast_no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      toast_min_withdraw: "El monto mínimo de retiro es 3 USDT",
      toast_insufficient: "Saldo retirable insuficiente",
      toast_invalid_addr: "Ingresa una dirección de billetera válida",
      toast_withdraw_sent: "Solicitud de retiro enviada a revisión"
    },
    en: {
      total_balance: "Total Balance",
      bonus_pocket: "Bonus",
      withdrawable_pocket: "Withdrawable",
      available_ops_title: "Available Operations",
      daily_limit_label: "Limit:",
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
      copy_link_btn: "Copy Link",
      benefits_title: "Benefits for you",
      benefit_1: "Earn <strong>5%</strong> of your friends' profits.",
      benefit_2: "Each friend gives you <strong>+1 extra operation</strong>.",
      how_it_works: "How does it work?",
      step_1_title: "Invite your friends",
      step_1_desc: "Share your unique referral link",
      step_2_title: "They register",
      step_2_desc: "They get a 10 USDT bonus and start trading",
      step_3_title: "Earn commissions (5%)",
      step_3_desc: "Plus +1 extra operation per friend (max 5/day)",
      ranking_title: "Global Ranking",
      ranking_subtitle: "Top traders and volume leaders on FLUX",
      deposit_title: "Deposit USDT",
      deposit_subtitle: "Select network and send your funds",
      deposit_addr_label: "Deposit address",
      min_deposit_title: "Minimum 7 USDT",
      min_deposit_desc: "Deposits below this amount will not be credited.",
      deposit_footnote: "ⓘ Your deposit will be credited after blockchain verification.",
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
      toast_copied: "Copied to clipboard",
      toast_no_ops: "No operations available today. Invite friends or wait 24h.",
      toast_no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      toast_min_withdraw: "Minimum withdrawal amount is 3 USDT",
      toast_insufficient: "Insufficient withdrawable balance",
      toast_invalid_addr: "Please enter a valid wallet address",
      toast_withdraw_sent: "Withdrawal request submitted"
    },
    ru: {
      total_balance: "Общий баланс",
      bonus_pocket: "Бонус",
      withdrawable_pocket: "Доступно к выводу",
      available_ops_title: "Доступные операции",
      daily_limit_label: "Лимит:",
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
      copy_link_btn: "Копировать ссылку",
      benefits_title: "Ваши преимущества",
      benefit_1: "Получайте <strong>5%</strong> от прибыли ваших друзей.",
      benefit_2: "Каждый друг дает <strong>+1 доп. операцию</strong>.",
      how_it_works: "Как это работает?",
      step_1_title: "Пригласите друзей",
      step_1_desc: "Поделитесь своей уникальной ссылкой",
      step_2_title: "Они регистрируются",
      step_2_desc: "Получают бонус 10 USDT и начинают торговать",
      step_3_title: "Получайте комиссии (5%)",
      step_3_desc: "И +1 доп. операцию за друга (макс. 5/день)",
      ranking_title: "Глобальный рейтинг",
      ranking_subtitle: "Топ трейдеров и лидеров объема в FLUX",
      deposit_title: "Пополнить USDT",
      deposit_subtitle: "Выберите сеть и отправьте средства",
      deposit_addr_label: "Адрес пополнения",
      min_deposit_title: "Минимум 7 USDT",
      min_deposit_desc: "Депозиты ниже этой суммы не зачисляются.",
      deposit_footnote: "ⓘ Депозит будет зачислен после подтверждения в блокчейне.",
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
      toast_copied: "Скопировано в буфер обмена",
      toast_no_ops: "На сегодня нет доступных операций. Пригласите друзей или подождите 24ч.",
      toast_no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      toast_min_withdraw: "Минимальная сумма вывода — 3 USDT",
      toast_insufficient: "Недостаточно средств на балансе",
      toast_invalid_addr: "Введите корректный адрес кошелька",
      toast_withdraw_sent: "Заявка на вывод отправлена"
    }
  };

  const state = {
    lang: "es",
    hideBalances: false,
    currentView: "home",
    selectedDepositNet: "TRC20",
    selectedWithdrawNet: "TRC20",
    isTrading: false,
    user: {
      id: 78394215,
      username: "@trader",
      bonus_balance: 10.00,
      withdrawable_balance: 0.00,
      ops_available: 1,
      daily_ops_cap: 1,
      referrals_count: 0,
      referral_earnings: 0.00,
      has_deposited: false
    },
    transactions: [
      { type: "bonus", title: "Bono recibido", sub: "Promoción bienvenida", amount: 10.00, date: "Hoy" }
    ],
    ranking: [
      { username: "@alex_pro", profit: 14820.50 },
      { username: "@kripto_king", profit: 11340.80 },
      { username: "@sofia_fx", profit: 9650.25 },
      { username: "@dmitry_v", profit: 7410.00 },
      { username: "@carlos_vip", profit: 5890.40 },
      { username: "@elena_quant", profit: 4320.15 },
      { username: "@marco_usdt", profit: 3190.00 }
    ]
  };

  const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;

  function initTelegram() {
    try {
      if (!tg) return;
      tg.ready();
      tg.expand();
      if (tg.setHeaderColor) tg.setHeaderColor("#050912");
      if (tg.setBackgroundColor) tg.setBackgroundColor("#050912");

      const tgUser = tg.initDataUnsafe && tg.initDataUnsafe.user;
      if (tgUser) {
        if (tgUser.id) state.user.id = tgUser.id;
        if (tgUser.username) state.user.username = `@${tgUser.username}`;
        else if (tgUser.first_name) state.user.username = tgUser.first_name;
        if (tgUser.language_code && I18N[tgUser.language_code]) {
          state.lang = tgUser.language_code;
        }
      }
    } catch (_) {}
  }

  async function syncUserWithBackend() {
    if (!tg || !tg.initData) return;
    try {
      const res = await fetch(`${API_BASE}/user/me`, {
        headers: { "X-Telegram-Init-Data": tg.initData }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) Object.assign(state.user, data.user);
      if (Array.isArray(data.transactions)) state.transactions = data.transactions;
      if (Array.isArray(data.ranking)) state.ranking = data.ranking;
      renderAll();
    } catch (_) {}
  }

  const MAIN_VIEWS = ["home", "referrals", "ranking", "wallet"];
  const SUPPORT_VIEWS = ["wallet", "deposit", "withdraw"];

  function navigateTo(viewName) {
    if (state.isTrading && viewName !== "trading") return;

    state.currentView = viewName;

    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    const navBar = document.getElementById("bottom-nav");
    if (navBar) {
      if (viewName === "trading") {
        navBar.classList.add("hidden");
      } else {
        navBar.classList.remove("hidden");
        document.querySelectorAll(".nav-item").forEach(btn => {
          btn.classList.toggle("active", btn.dataset.target === viewName);
        });
      }
    }

    const btnBack = document.getElementById("btn-back");
    if (btnBack) {
      btnBack.classList.toggle("hidden", MAIN_VIEWS.includes(viewName) || viewName === "trading");
    }

    const supportBtn = document.getElementById("floating-support");
    if (supportBtn) {
      supportBtn.classList.toggle("hidden", !SUPPORT_VIEWS.includes(viewName));
    }

    const scroller = document.getElementById("views-container");
    if (scroller) scroller.scrollTop = 0;

    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.selectionChanged(); } catch (_) {}
    }
  }

  function formatMoney(val) {
    if (state.hideBalances) return "••••••";
    return `$ ${Number(val || 0).toFixed(2)}`;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function renderAll() {
    try {
      const u = state.user;
      const totalBalance = Number(u.bonus_balance || 0) + Number(u.withdrawable_balance || 0);
      const effectiveCap = Math.min(5, 1 + Number(u.referrals_count || 0));

      setText("user-username", u.username);
      setText("user-id", String(u.id));

      setText("home-total-balance", formatMoney(totalBalance));
      setText("home-bonus-balance", formatMoney(u.bonus_balance));
      setText("home-withdrawable-balance", formatMoney(u.withdrawable_balance));
      setText("wallet-total-balance", formatMoney(totalBalance));
      setText("wallet-withdrawable-inline", formatMoney(u.withdrawable_balance));
      setHTML("withdraw-available-balance", `${formatMoney(u.withdrawable_balance)} <small>USDT</small>`);

      setText("home-daily-cap", `${effectiveCap}/5 ops/día`);
      setText("home-ops-count", String(u.ops_available));

      setHTML("ref-earnings", `$ ${Number(u.referral_earnings || 0).toFixed(2)} <small>USDT</small>`);
      setText("ref-count", String(u.referrals_count || 0));

      const refInput = document.getElementById("ref-link-input");
      if (refInput) refInput.value = `https://t.me/${BOT_USERNAME}?start=ref_${u.id}`;

      renderTransactions();
      renderRanking();
      renderDepositQR();
    } catch (_) {}
  }

  function renderTransactions() {
    const container = document.getElementById("tx-list");
    if (!container) return;
    container.innerHTML = state.transactions.map(tx => {
      const isPositive = tx.amount >= 0;
      const sign = isPositive ? "+" : "-";
      const colorClass = isPositive ? "text-green" : "text-danger";
      const iconBg = isPositive ? "green" : "";

      return `
        <div class="tx-item">
          <div class="tx-left">
            <div class="tx-icon ${iconBg}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${isPositive ? "#00E676" : "#00E5FF"}" stroke-width="2.2">
                ${isPositive
                  ? '<path d="M12 5v14M5 12l7 7 7-7"/>'
                  : '<path d="M12 19V5M5 12l7-7 7 7"/>'}
              </svg>
            </div>
            <div>
              <div class="tx-title">${tx.title}</div>
              <div class="tx-sub">${tx.sub}</div>
            </div>
          </div>
          <div class="tx-right">
            <div class="tx-amount ${colorClass}">${sign} ${Math.abs(tx.amount).toFixed(2)} USDT</div>
            <div class="tx-date">${tx.date}</div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderRanking() {
    const podium = document.getElementById("podium-container");
    const list = document.getElementById("ranking-list");
    if (!podium || !list) return;

    const top3 = state.ranking.slice(0, 3);
    const order = [
      { idx: 1, label: "#2", cls: "rank-2" },
      { idx: 0, label: "#1", cls: "rank-1" },
      { idx: 2, label: "#3", cls: "rank-3" }
    ];

    podium.innerHTML = order.map(item => {
      const player = top3[item.idx] || { username: "---", profit: 0 };
      return `
        <div class="podium-col ${item.cls}">
          <span class="podium-medal">${item.label}</span>
          <div class="podium-name">${player.username}</div>
          <div class="podium-profit">$${Number(player.profit).toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
        </div>
      `;
    }).join("");

    const rest = state.ranking.slice(3);
    list.innerHTML = rest.map((p, i) => `
      <div class="rank-row">
        <div class="rank-left">
          <span class="rank-pos">#${i + 4}</span>
          <strong>${p.username}</strong>
        </div>
        <span class="text-green"><strong>+$${Number(p.profit).toFixed(2)}</strong></span>
      </div>
    `).join("") + `
      <div class="rank-row me">
        <div class="rank-left">
          <span class="rank-pos text-cyan">TÚ</span>
          <strong>${state.user.username}</strong>
        </div>
        <span class="text-cyan"><strong>+$${Number(state.user.withdrawable_balance).toFixed(2)}</strong></span>
      </div>
    `;
  }

  function renderDepositQR() {
    const qrBox = document.getElementById("deposit-qr-svg");
    if (!qrBox) return;

    const net = state.selectedDepositNet;
    const wallet = DEPOSIT_WALLETS[net] || DEPOSIT_WALLETS.TRC20;
    setText("deposit-net-label", net);

    const addrInput = document.getElementById("deposit-address-input");
    if (addrInput) addrInput.value = wallet.address;

    const size = 21;
    const cell = 7;
    let seed = 1337;
    for (let i = 0; i < wallet.address.length; i++) {
      seed = ((seed * 31) + wallet.address.charCodeAt(i)) % 1000003;
    }

    let rects = "";
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    const isCenterLogo = (r, c) => r >= 8 && r <= 12 && c >= 8 && c <= 12;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c) || isCenterLogo(r, c)) continue;
        seed = ((seed * 1103515245) + 12345) % 2147483647;
        if (seed % 2 === 0) {
          rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" rx="1.4" fill="#071324"/>`;
        }
      }
    }

    const totalPx = size * cell;
    const finderSVG = (x, y) => `
      <rect x="${x}" y="${y}" width="${7 * cell}" height="${7 * cell}" rx="6" fill="none" stroke="#071324" stroke-width="4.5"/>
      <rect x="${x + 2 * cell}" y="${y + 2 * cell}" width="${3 * cell}" height="${3 * cell}" rx="2.5" fill="#071324"/>
    `;

    qrBox.innerHTML = `
      <svg width="168" height="168" viewBox="0 0 ${totalPx} ${totalPx}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${totalPx}" height="${totalPx}" fill="#FFFFFF"/>
        ${rects}
        ${finderSVG(2, 2)}
        ${finderSVG((size - 7) * cell - 2, 2)}
        ${finderSVG(2, (size - 7) * cell - 2)}
        <circle cx="${totalPx / 2}" cy="${totalPx / 2}" r="16" fill="${wallet.color}"/>
        <text x="${totalPx / 2}" y="${totalPx / 2 + 5}" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="900" font-family="sans-serif">${wallet.symbol}</text>
      </svg>
    `;
  }

  function startTradingOperation() {
    if (state.isTrading) return;

    if (state.user.ops_available <= 0) {
      showToast(I18N[state.lang].toast_no_ops, true);
      return;
    }

    state.isTrading = true;
    navigateTo("trading");

    const circle = document.getElementById("trade-progress-circle");
    const percentLabel = document.getElementById("trade-percent");
    const resultBanner = document.getElementById("trade-result-banner");
    const circumference = 464.96;

    if (resultBanner) resultBanner.classList.add("hidden");
    if (circle) circle.style.strokeDashoffset = String(circumference);
    if (percentLabel) percentLabel.textContent = "0%";

    const steps = [
      document.getElementById("t-step-1"),
      document.getElementById("t-step-2"),
      document.getElementById("t-step-3"),
      document.getElementById("t-step-4")
    ];

    steps.forEach(s => {
      if (!s) return;
      s.classList.remove("active", "done");
      const st = s.querySelector(".t-step-state");
      if (st) st.textContent = I18N[state.lang].state_pending;
    });

    const durationMs = 15000;
    const startTime = performance.now();

    function updateFrame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const pct = Math.floor(progress * 100);

      if (percentLabel) percentLabel.textContent = `${pct}%`;
      if (circle) circle.style.strokeDashoffset = String(circumference * (1 - progress));

      const currentStepIdx = Math.min(3, Math.floor(progress * 4));
      steps.forEach((stepEl, idx) => {
        if (!stepEl) return;
        const stateText = stepEl.querySelector(".t-step-state");
        if (idx < currentStepIdx || progress === 1) {
          stepEl.classList.remove("active");
          stepEl.classList.add("done");
          if (stateText) stateText.textContent = I18N[state.lang].state_done;
        } else if (idx === currentStepIdx) {
          stepEl.classList.add("active");
          if (stateText) stateText.textContent = I18N[state.lang].state_progress;
        }
      });

      if (progress < 1) {
        requestAnimationFrame(updateFrame);
      } else {
        completeTradeCalculation();
      }
    }

    requestAnimationFrame(updateFrame);
  }

  async function completeTradeCalculation() {
    const totalCapital = Number(state.user.bonus_balance) + Number(state.user.withdrawable_balance);
    const yieldPct = +(1.2 + Math.random() * 0.8).toFixed(2);
    const profit = +(totalCapital * (yieldPct / 100)).toFixed(2);

    if (tg && tg.initData) {
      try {
        const res = await fetch(`${API_BASE}/operations/execute`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Telegram-Init-Data": tg.initData
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user) Object.assign(state.user, data.user);
        }
      } catch (_) {}
    }

    state.user.withdrawable_balance = +(Number(state.user.withdrawable_balance) + profit).toFixed(2);
    state.user.ops_available = Math.max(0, Number(state.user.ops_available) - 1);

    state.transactions.unshift({
      type: "profit",
      title: "Ganancia de trading",
      sub: `Copy Trading (+${yieldPct}%)`,
      amount: profit,
      date: "Ahora"
    });

    setText("trade-profit-amount", `+ $ ${profit.toFixed(2)} USDT`);
    setText("trade-profit-rate", `Rendimiento: +${yieldPct}% • Acreditado en Retirable`);
    const banner = document.getElementById("trade-result-banner");
    if (banner) banner.classList.remove("hidden");

    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.notificationOccurred("success"); } catch (_) {}
    }

    renderAll();
  }

  function handleWithdrawSubmit() {
    const dict = I18N[state.lang];

    if (!state.user.has_deposited) {
      showToast("Retiro habilitado solo para usuarios con al menos 1 depósito", true);
      if (tg && tg.HapticFeedback) {
        try { tg.HapticFeedback.notificationOccurred("warning"); } catch (_) {}
      }
      return;
    }

    const addressEl = document.getElementById("withdraw-address");
    const amountEl = document.getElementById("withdraw-amount");
    const address = addressEl ? addressEl.value.trim() : "";
    const amount = amountEl ? parseFloat(amountEl.value) : 0;

    if (address.length < 12) {
      showToast(dict.toast_invalid_addr, true);
      return;
    }

    if (isNaN(amount) || amount < 3) {
      showToast(dict.toast_min_withdraw, true);
      return;
    }

    if (amount > state.user.withdrawable_balance) {
      showToast(dict.toast_insufficient, true);
      return;
    }

    state.user.withdrawable_balance = +(state.user.withdrawable_balance - amount).toFixed(2);
    state.transactions.unshift({
      type: "withdraw",
      title: "Retiro USDT",
      sub: `Red ${state.selectedWithdrawNet} • Pendiente`,
      amount: -amount,
      date: "Ahora"
    });

    if (amountEl) amountEl.value = "";
    showToast(dict.toast_withdraw_sent, false);
    renderAll();
    navigateTo("wallet");
  }

  let toastTimer = null;
  function showToast(msg, isError = false) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function copyToClipboard(text) {
    const val = String(text || "");
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => fallbackCopy(val));
    } else {
      fallbackCopy(val);
    }
    showToast(I18N[state.lang].toast_copied);
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (_) {}
  }

  function applyLanguage(lang) {
    if (!I18N[lang]) return;
    state.lang = lang;
    const dict = I18N[lang];

    setText("current-lang-label", lang.toUpperCase());
    document.querySelectorAll(".lang-option").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (dict[key]) el.innerHTML = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.placeholder = dict[key];
    });
  }

  function on(id, eventName, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(eventName, handler);
  }

  function bindEvents() {
    on("bottom-nav", "click", e => {
      const btn = e.target.closest(".nav-item");
      if (btn && btn.dataset.target) navigateTo(btn.dataset.target);
    });

    on("btn-back", "click", () => navigateTo("wallet"));

    document.querySelectorAll("[data-nav]").forEach(el => {
      el.addEventListener("click", () => {
        if (el.dataset.nav) navigateTo(el.dataset.nav);
      });
    });

    const btnLang = document.getElementById("btn-lang");
    const langMenu = document.getElementById("lang-dropdown");
    if (btnLang && langMenu) {
      btnLang.addEventListener("click", e => {
        e.stopPropagation();
        langMenu.classList.toggle("hidden");
      });
      langMenu.addEventListener("click", e => {
        const opt = e.target.closest(".lang-option");
        if (!opt) return;
        applyLanguage(opt.dataset.lang);
        langMenu.classList.add("hidden");
      });
      document.addEventListener("click", () => langMenu.classList.add("hidden"));
    }

    on("btn-toggle-balance", "click", () => {
      state.hideBalances = !state.hideBalances;
      renderAll();
    });

    on("btn-copy-id", "click", () => copyToClipboard(state.user.id));

    const copyRef = () => {
      const input = document.getElementById("ref-link-input");
      copyToClipboard(input ? input.value : `https://t.me/${BOT_USERNAME}?start=ref_${state.user.id}`);
    };
    on("btn-copy-ref-icon", "click", copyRef);
    on("btn-copy-ref-main", "click", copyRef);

    on("btn-start-trade", "click", startTradingOperation);

    on("btn-finish-trade", "click", () => {
      state.isTrading = false;
      navigateTo("home");
    });

    on("btn-close-trading", "click", () => {
      const banner = document.getElementById("trade-result-banner");
      if (banner && !banner.classList.contains("hidden")) {
        state.isTrading = false;
        navigateTo("home");
      }
    });

    on("btn-go-deposit", "click", () => navigateTo("deposit"));

    on("btn-go-withdraw", "click", () => {
      if (!state.user.has_deposited) {
        showToast("Retiro habilitado solo para usuarios con al menos 1 depósito", true);
        if (tg && tg.HapticFeedback) {
          try { tg.HapticFeedback.notificationOccurred("warning"); } catch (_) {}
        }
        return;
      }
      navigateTo("withdraw");
    });

    on("deposit-networks", "click", e => {
      const tab = e.target.closest(".net-tab");
      if (!tab) return;
      document.querySelectorAll("#deposit-networks .net-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      state.selectedDepositNet = tab.dataset.net;
      renderDepositQR();
    });

    on("btn-copy-deposit", "click", () => {
      const inp = document.getElementById("deposit-address-input");
      copyToClipboard(inp ? inp.value : "");
    });

    on("withdraw-networks", "click", e => {
      const tab = e.target.closest(".net-tab");
      if (!tab) return;
      document.querySelectorAll("#withdraw-networks .net-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      state.selectedWithdrawNet = tab.dataset.net;
    });

    on("btn-paste-address", "click", async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          const text = await navigator.clipboard.readText();
          const inp = document.getElementById("withdraw-address");
          if (text && inp) inp.value = text;
        }
      } catch (_) {}
    });

    on("btn-max-withdraw", "click", () => {
      const inp = document.getElementById("withdraw-amount");
      if (inp) inp.value = Number(state.user.withdrawable_balance).toFixed(2);
    });

    on("btn-submit-withdraw", "click", handleWithdrawSubmit);
  }

  function boot() {
    initTelegram();
    bindEvents();
    applyLanguage(state.lang);
    renderAll();
    syncUserWithBackend();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
