(function () {
  "use strict";

  const BOT_USERNAME = "FluxTradeBot";

  const WALLETS = {
    TRC20: { address: "TX8hQ7F3eK2m9a1V4p6Z8tQ3sN7c9Fm9K3zL", color: "#FF3B5C", label: "T" },
    BEP20: { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", color: "#F3BA2F", label: "B" },
    TON:   { address: "UQBx79x9823kLmPq92sA01vN84jKlMnOpQrStUvWxYz12Ab", color: "#0098EA", label: "V" },
    ERC20: { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", color: "#8C9EFF", label: "E" }
  };

  const TEXTS = {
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
      copied: "Copiado al portapapeles",
      no_ops: "No tienes operaciones disponibles hoy.",
      no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      min_withdraw_err: "El monto mínimo de retiro es 3 USDT",
      insufficient_err: "Saldo retirable insuficiente",
      invalid_addr_err: "Ingresa una dirección de billetera válida",
      withdraw_ok: "Solicitud de retiro registrada en historial"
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
      copied: "Copied to clipboard",
      no_ops: "No operations available today.",
      no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      min_withdraw_err: "Minimum withdrawal is 3 USDT",
      insufficient_err: "Insufficient withdrawable balance",
      invalid_addr_err: "Enter a valid wallet address",
      withdraw_ok: "Withdrawal recorded in history"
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
      copied: "Скопировано в буфер обмена",
      no_ops: "На сегодня нет доступных операций.",
      no_deposit: "Retiro habilitado solo para usuarios con al menos 1 depósito",
      min_withdraw_err: "Минимальная сумма вывода — 3 USDT",
      insufficient_err: "Недостаточно средств на балансе",
      invalid_addr_err: "Введите корректный адрес кошелька",
      withdraw_ok: "Заявка добавлена в историю"
    }
  };

  const appState = {
    lang: "es",
    hideBalance: false,
    view: "home",
    depNet: "TRC20",
    withNet: "TRC20",
    trading: false,
    user: {
      id: 78394215,
      username: "@trader",
      bonus: 10.00,
      withdrawable: 0.00,
      ops: 1,
      referrals: 0,
      refEarnings: 0.00,
      hasDeposited: false
    },
    txs: [
      { title: "Bono recibido", sub: "Promoción bienvenida", amount: 10.00, date: "Hoy" }
    ],
    leaders: [
      { username: "@alex_pro", profit: 14820.50 },
      { username: "@kripto_king", profit: 11340.80 },
      { username: "@sofia_fx", profit: 9650.25 },
      { username: "@dmitry_v", profit: 7410.00 },
      { username: "@carlos_vip", profit: 5890.40 },
      { username: "@elena_quant", profit: 4320.15 },
      { username: "@marco_usdt", profit: 3190.00 }
    ]
  };

  let toastTimeout = null;
  function notify(message, isWarning) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle("error", Boolean(isWarning));
    toast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      toast.classList.remove("show");
    }, 3000);
  }

  function copyText(value) {
    const str = String(value || "");
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).catch(function () {});
    } else {
      const temp = document.createElement("textarea");
      temp.value = str;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(temp);
    }
    notify(TEXTS[appState.lang].copied, false);
  }

  function fmt(num) {
    if (appState.hideBalance) return "••••••";
    return "$ " + Number(num || 0).toFixed(2);
  }

  function goView(name) {
    if (appState.trading && name !== "trading") return;
    appState.view = name;

    const allViews = document.querySelectorAll(".view");
    allViews.forEach(function (v) {
      v.classList.remove("active");
    });

    const activeView = document.getElementById("view-" + name);
    if (activeView) activeView.classList.add("active");

    const bottomNav = document.getElementById("bottom-nav");
    if (bottomNav) {
      if (name === "trading") {
        bottomNav.classList.add("hidden");
      } else {
        bottomNav.classList.remove("hidden");
        document.querySelectorAll(".nav-item").forEach(function (btn) {
          btn.classList.toggle("active", btn.getAttribute("data-target") === name);
        });
      }
    }

    const backBtn = document.getElementById("btn-back");
    if (backBtn) {
      const isMain = (name === "home" || name === "referrals" || name === "ranking" || name === "wallet" || name === "trading");
      backBtn.classList.toggle("hidden", isMain);
    }

    const supportBtn = document.getElementById("floating-support");
    if (supportBtn) {
      const showSupport = (name === "wallet" || name === "deposit" || name === "withdraw");
      supportBtn.classList.toggle("hidden", !showSupport);
    }

    const container = document.getElementById("views-container");
    if (container) container.scrollTop = 0;
  }

  function setLang(code) {
    if (!TEXTS[code]) return;
    appState.lang = code;
    const dict = TEXTS[code];

    const lbl = document.getElementById("current-lang-label");
    if (lbl) lbl.textContent = code.toUpperCase();

    document.querySelectorAll(".lang-option").forEach(function (opt) {
      opt.classList.toggle("active", opt.getAttribute("data-lang") === code);
    });

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
    });
  }

  function drawQR() {
    const box = document.getElementById("deposit-qr-svg");
    if (!box) return;

    const info = WALLETS[appState.depNet] || WALLETS.TRC20;
    const netLabel = document.getElementById("deposit-net-label");
    if (netLabel) netLabel.textContent = appState.depNet;

    const addrInput = document.getElementById("deposit-address-input");
    if (addrInput) addrInput.value = info.address;

    const grid = 21;
    const px = 7;
    const total = grid * px;
    let h = 2166136261;
    for (let i = 0; i < info.address.length; i++) {
      h ^= info.address.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }

    let cells = "";
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const finder = (r < 7 && c < 7) || (r < 7 && c >= grid - 7) || (r >= grid - 7 && c < 7);
        const center = (r >= 8 && r <= 12 && c >= 8 && c <= 12);
        if (finder || center) continue;
        h ^= (r * 31 + c * 17);
        h = Math.imul(h, 16777619);
        if ((h >>> 0) % 2 === 0) {
          cells += '<rect x="' + (c * px) + '" y="' + (r * px) + '" width="' + px + '" height="' + px + '" rx="1.3" fill="#071324"/>';
        }
      }
    }

    function eye(x, y) {
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + (7 * px) + '" height="' + (7 * px) + '" rx="6" fill="none" stroke="#071324" stroke-width="4.5"/>' +
        '<rect x="' + (x + 2 * px) + '" y="' + (y + 2 * px) + '" width="' + (3 * px) + '" height="' + (3 * px) + '" rx="2.5" fill="#071324"/>'
      );
    }

    const mid = total / 2;
    box.innerHTML =
      '<svg width="168" height="168" viewBox="0 0 ' + total + ' ' + total + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="' + total + '" height="' + total + '" fill="#FFFFFF"/>' +
      cells +
      eye(2, 2) +
      eye((grid - 7) * px - 2, 2) +
      eye(2, (grid - 7) * px - 2) +
      '<circle cx="' + mid + '" cy="' + mid + '" r="16" fill="' + info.color + '"/>' +
      '<text x="' + mid + '" y="' + (mid + 5) + '" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="900" font-family="sans-serif">' + info.label + "</text>" +
      "</svg>";
  }

  function renderUI() {
    const u = appState.user;
    const total = Number(u.bonus) + Number(u.withdrawable);
    const cap = Math.min(5, 1 + Number(u.referrals));

    const elUser = document.getElementById("user-username");
    if (elUser) elUser.textContent = u.username;

    const elId = document.getElementById("user-id");
    if (elId) elId.textContent = String(u.id);

    const hTotal = document.getElementById("home-total-balance");
    if (hTotal) hTotal.textContent = fmt(total);

    const hBonus = document.getElementById("home-bonus-balance");
    if (hBonus) hBonus.textContent = fmt(u.bonus);

    const hWith = document.getElementById("home-withdrawable-balance");
    if (hWith) hWith.textContent = fmt(u.withdrawable);

    const wTotal = document.getElementById("wallet-total-balance");
    if (wTotal) wTotal.textContent = fmt(total);

    const wInline = document.getElementById("wallet-withdrawable-inline");
    if (wInline) wInline.textContent = fmt(u.withdrawable);

    const wdAvail = document.getElementById("withdraw-available-balance");
    if (wdAvail) wdAvail.innerHTML = fmt(u.withdrawable) + " <small>USDT</small>";

    const hCap = document.getElementById("home-daily-cap");
    if (hCap) hCap.textContent = cap + "/5 ops/día";

    const hOps = document.getElementById("home-ops-count");
    if (hOps) hOps.textContent = String(u.ops);

    const rEarn = document.getElementById("ref-earnings");
    if (rEarn) rEarn.innerHTML = "$ " + Number(u.refEarnings).toFixed(2) + " <small>USDT</small>";

    const rCount = document.getElementById("ref-count");
    if (rCount) rCount.textContent = String(u.referrals);

    const rLink = document.getElementById("ref-link-input");
    if (rLink) rLink.value = "https://t.me/" + BOT_USERNAME + "?start=ref_" + u.id;

    // Transacciones
    const txList = document.getElementById("tx-list");
    if (txList) {
      txList.innerHTML = appState.txs.map(function (tx) {
        const pos = tx.amount >= 0;
        return (
          '<div class="tx-item">' +
          '<div class="tx-left">' +
          '<div class="tx-icon ' + (pos ? "green" : "") + '">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' + (pos ? "#00E676" : "#00E5FF") + '" stroke-width="2.2">' +
          (pos ? '<path d="M12 5v14M5 12l7 7 7-7"/>' : '<path d="M12 19V5M5 12l7-7 7 7"/>') +
          "</svg></div>" +
          '<div><div class="tx-title">' + tx.title + '</div><div class="tx-sub">' + tx.sub + "</div></div>" +
          "</div>" +
          '<div class="tx-right">' +
          '<div class="tx-amount ' + (pos ? "text-green" : "text-danger") + '">' + (pos ? "+ " : "- ") + Math.abs(tx.amount).toFixed(2) + " USDT</div>" +
          '<div class="tx-date">' + tx.date + "</div>" +
          "</div></div>"
        );
      }).join("");
    }

    // Ranking
    const podium = document.getElementById("podium-container");
    const rankList = document.getElementById("ranking-list");
    if (podium && rankList) {
      const top3 = appState.leaders.slice(0, 3);
      const slots = [
        { i: 1, tag: "#2", cls: "rank-2" },
        { i: 0, tag: "#1", cls: "rank-1" },
        { i: 2, tag: "#3", cls: "rank-3" }
      ];
      podium.innerHTML = slots.map(function (s) {
        const item = top3[s.i] || { username: "---", profit: 0 };
        return (
          '<div class="podium-col ' + s.cls + '">' +
          '<span class="podium-medal">' + s.tag + "</span>" +
          '<div class="podium-name">' + item.username + "</div>" +
          '<div class="podium-profit">$' + Number(item.profit).toLocaleString("en-US", { minimumFractionDigits: 2 }) + "</div>" +
          "</div>"
        );
      }).join("");

      const others = appState.leaders.slice(3).map(function (p, idx) {
        return (
          '<div class="rank-row">' +
          '<div class="rank-left"><span class="rank-pos">#' + (idx + 4) + "</span><strong>" + p.username + "</strong></div>" +
          '<span class="text-green"><strong>+$' + Number(p.profit).toFixed(2) + "</strong></span>" +
          "</div>"
        );
      }).join("");

      const meRow =
        '<div class="rank-row me">' +
        '<div class="rank-left"><span class="rank-pos text-cyan">TÚ</span><strong>' + u.username + "</strong></div>" +
        '<span class="text-cyan"><strong>+$' + Number(u.withdrawable).toFixed(2) + "</strong></span>" +
        "</div>";

      rankList.innerHTML = others + meRow;
    }

    drawQR();
  }

  function runTrade() {
    if (appState.trading) return;
    if (appState.user.ops <= 0) {
      notify(TEXTS[appState.lang].no_ops, true);
      return;
    }

    appState.trading = true;
    goView("trading");

    const circle = document.getElementById("trade-progress-circle");
    const pctEl = document.getElementById("trade-percent");
    const banner = document.getElementById("trade-result-banner");
    const len = 464.96;

    if (banner) banner.classList.add("hidden");
    if (circle) circle.style.strokeDashoffset = String(len);
    if (pctEl) pctEl.textContent = "0%";

    const stepIds = ["t-step-1", "t-step-2", "t-step-3", "t-step-4"];
    stepIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove("active", "done");
      const st = el.querySelector(".t-step-state");
      if (st) st.textContent = TEXTS[appState.lang].state_pending;
    });

    const totalMs = 15000;
    const t0 = Date.now();

    const timer = setInterval(function () {
      const elapsed = Date.now() - t0;
      const ratio = Math.min(1, elapsed / totalMs);
      const pct = Math.floor(ratio * 100);

      if (pctEl) pctEl.textContent = pct + "%";
      if (circle) circle.style.strokeDashoffset = String(len * (1 - ratio));

      const activeIdx = Math.min(3, Math.floor(ratio * 4));
      stepIds.forEach(function (id, idx) {
        const el = document.getElementById(id);
        if (!el) return;
        const st = el.querySelector(".t-step-state");
        if (idx < activeIdx || ratio >= 1) {
          el.classList.remove("active");
          el.classList.add("done");
          if (st) st.textContent = TEXTS[appState.lang].state_done;
        } else if (idx === activeIdx) {
          el.classList.add("active");
          if (st) st.textContent = TEXTS[appState.lang].state_progress;
        }
      });

      if (ratio >= 1) {
        clearInterval(timer);
        finishTrade();
      }
    }, 100);
  }

  function finishTrade() {
    const capital = Number(appState.user.bonus) + Number(appState.user.withdrawable);
    const rate = +(1.2 + Math.random() * 0.8).toFixed(2);
    const gain = +(capital * (rate / 100)).toFixed(2);

    appState.user.withdrawable = +(Number(appState.user.withdrawable) + gain).toFixed(2);
    appState.user.ops = Math.max(0, Number(appState.user.ops) - 1);

    appState.txs.unshift({
      title: "Ganancia de trading",
      sub: "Copy Trading (+" + rate + "%)",
      amount: gain,
      date: "Ahora"
    });

    const pAmt = document.getElementById("trade-profit-amount");
    if (pAmt) pAmt.textContent = "+ $ " + gain.toFixed(2) + " USDT";

    const pRate = document.getElementById("trade-profit-rate");
    if (pRate) pRate.textContent = "Rendimiento: +" + rate + "% • Acreditado en Retirable";

    const banner = document.getElementById("trade-result-banner");
    if (banner) banner.classList.remove("hidden");

    renderUI();
  }

  function submitWithdraw() {
    const dict = TEXTS[appState.lang];
    if (!appState.user.hasDeposited) {
      notify(dict.no_deposit, true);
      return;
    }

    const addrInput = document.getElementById("withdraw-address");
    const amtInput = document.getElementById("withdraw-amount");
    const addr = addrInput ? addrInput.value.trim() : "";
    const amt = amtInput ? parseFloat(amtInput.value) : 0;

    if (addr.length < 12) {
      notify(dict.invalid_addr_err, true);
      return;
    }
    if (isNaN(amt) || amt < 3) {
      notify(dict.min_withdraw_err, true);
      return;
    }
    if (amt > appState.user.withdrawable) {
      notify(dict.insufficient_err, true);
      return;
    }

    appState.user.withdrawable = +(Number(appState.user.withdrawable) - amt).toFixed(2);
    appState.txs.unshift({
      title: "Retiro USDT",
      sub: "Red " + appState.withNet + " • Pendiente",
      amount: -amt,
      date: "Ahora"
    });

    if (amtInput) amtInput.value = "";
    notify(dict.withdraw_ok, false);
    renderUI();
    goView("wallet");
  }

  function attachClicks() {
    // Delegación global para botones de navegación
    document.addEventListener("click", function (e) {
      const target = e.target;

      // Cerrar menú idioma si se toca fuera
      const langMenu = document.getElementById("lang-dropdown");
      const langBtn = document.getElementById("btn-lang");
      if (langMenu && !langMenu.classList.contains("hidden")) {
        if (!langMenu.contains(target) && (!langBtn || !langBtn.contains(target))) {
          langMenu.classList.add("hidden");
        }
      }

      const navBtn = target.closest(".nav-item");
      if (navBtn && navBtn.getAttribute("data-target")) {
        goView(navBtn.getAttribute("data-target"));
        return;
      }

      const dataNav = target.closest("[data-nav]");
      if (dataNav && dataNav.getAttribute("data-nav")) {
        goView(dataNav.getAttribute("data-nav"));
        return;
      }

      if (target.closest("#btn-back")) {
        goView("wallet");
        return;
      }

      if (target.closest("#btn-lang")) {
        if (langMenu) langMenu.classList.toggle("hidden");
        return;
      }

      const langOpt = target.closest(".lang-option");
      if (langOpt && langOpt.getAttribute("data-lang")) {
        setLang(langOpt.getAttribute("data-lang"));
        if (langMenu) langMenu.classList.add("hidden");
        return;
      }

      if (target.closest("#btn-toggle-balance")) {
        appState.hideBalance = !appState.hideBalance;
        renderUI();
        return;
      }

      if (target.closest("#btn-copy-id")) {
        copyText(appState.user.id);
        return;
      }

      if (target.closest("#btn-copy-ref-icon") || target.closest("#btn-copy-ref-main")) {
        const inp = document.getElementById("ref-link-input");
        copyText(inp ? inp.value : "https://t.me/" + BOT_USERNAME + "?start=ref_" + appState.user.id);
        return;
      }

      if (target.closest("#btn-start-trade")) {
        runTrade();
        return;
      }

      if (target.closest("#btn-finish-trade")) {
        appState.trading = false;
        goView("home");
        return;
      }

      if (target.closest("#btn-close-trading")) {
        const banner = document.getElementById("trade-result-banner");
        if (banner && !banner.classList.contains("hidden")) {
          appState.trading = false;
          goView("home");
        }
        return;
      }

      if (target.closest("#btn-go-deposit")) {
        goView("deposit");
        return;
      }

      if (target.closest("#btn-go-withdraw")) {
        if (!appState.user.hasDeposited) {
          notify(TEXTS[appState.lang].no_deposit, true);
          return;
        }
        goView("withdraw");
        return;
      }

      const depTab = target.closest("#deposit-networks .net-tab");
      if (depTab && depTab.getAttribute("data-net")) {
        document.querySelectorAll("#deposit-networks .net-tab").forEach(function (t) {
          t.classList.remove("active");
        });
        depTab.classList.add("active");
        appState.depNet = depTab.getAttribute("data-net");
        drawQR();
        return;
      }

      if (target.closest("#btn-copy-deposit")) {
        const inp = document.getElementById("deposit-address-input");
        copyText(inp ? inp.value : "");
        return;
      }

      const withTab = target.closest("#withdraw-networks .net-tab");
      if (withTab && withTab.getAttribute("data-net")) {
        document.querySelectorAll("#withdraw-networks .net-tab").forEach(function (t) {
          t.classList.remove("active");
        });
        withTab.classList.add("active");
        appState.withNet = withTab.getAttribute("data-net");
        return;
      }

      if (target.closest("#btn-max-withdraw")) {
        const amtInp = document.getElementById("withdraw-amount");
        if (amtInp) amtInp.value = Number(appState.user.withdrawable).toFixed(2);
        return;
      }

      if (target.closest("#btn-paste-address")) {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function (txt) {
            const addrInp = document.getElementById("withdraw-address");
            if (txt && addrInp) addrInp.value = txt;
          }).catch(function () {});
        }
        return;
      }

      if (target.closest("#btn-submit-withdraw")) {
        submitWithdraw();
      }
    });
  }

  function startApp() {
    if (window.Telegram && window.Telegram.WebApp) {
      try {
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.expand();
      } catch (e) {}
    }
    attachClicks();
    setLang(appState.lang);
    renderUI();
    goView("home");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp);
  } else {
    startApp();
  }
})();
