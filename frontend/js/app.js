(function () {
  "use strict";

  var BOT_USERNAME = "FluxTradeBot";

  var WALLETS = {
    TRC20: { address: "TX8hQ7F3eK2m9a1V4p6Z8tQ3sN7c9Fm9K3zL", color: "#FF3B5C", label: "T" },
    BEP20: { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", color: "#F3BA2F", label: "B" },
    TON:   { address: "UQBx79x9823kLmPq92sA01vN84jKlMnOpQrStUvWxYz12Ab", color: "#0098EA", label: "V" },
    ERC20: { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", color: "#8C9EFF", label: "E" }
  };

  var I18N = {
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

  var state = {
    lang: "es",
    hide: false,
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
    }, 3000);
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

  function fmt(n) {
    if (state.hide) return "••••••";
    return "$ " + Number(n || 0).toFixed(2);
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

  function applyLang(code) {
    if (!I18N[code]) return;
    state.lang = code;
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
  }

  function renderQR() {
    var box = byId("deposit-qr-svg");
    if (!box) return;

    var w = WALLETS[state.depNet] || WALLETS.TRC20;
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

  function renderAll() {
    var u = state.user;
    var tot = Number(u.bonus) + Number(u.withdrawable);
    var cap = Math.min(5, 1 + Number(u.referrals));

    setText("user-username", u.username);
    setText("user-id", String(u.id));

    setText("home-total-balance", fmt(tot));
    setText("home-bonus-balance", fmt(u.bonus));
    setText("home-withdrawable-balance", fmt(u.withdrawable));

    setText("wallet-total-balance", fmt(tot));
    setText("wallet-withdrawable-inline", fmt(u.withdrawable));
    setHtml("withdraw-available-balance", fmt(u.withdrawable) + " <small>USDT</small>");

    setText("home-daily-cap", cap + "/5 ops/día");
    setText("home-ops-count", String(u.ops));

    setHtml("ref-earnings", "$ " + Number(u.refEarnings).toFixed(2) + " <small>USDT</small>");
    setText("ref-count", String(u.referrals));

    var refInp = byId("ref-link-input");
    if (refInp) refInp.value = "https://t.me/" + BOT_USERNAME + "?start=ref_" + u.id;

    var txBox = byId("tx-list");
    if (txBox) {
      var txHtml = "";
      for (var i = 0; i < state.txs.length; i++) {
        var tx = state.txs[i];
        var ok = tx.amount >= 0;
        txHtml +=
          '<div class="tx-item">' +
          '<div class="tx-left">' +
          '<div class="tx-icon ' + (ok ? "green" : "") + '">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' + (ok ? "#00E676" : "#00E5FF") + '" stroke-width="2.2">' +
          (ok ? '<path d="M12 5v14M5 12l7 7 7-7"/>' : '<path d="M12 19V5M5 12l7-7 7 7"/>') +
          "</svg></div>" +
          '<div><div class="tx-title">' + tx.title + '</div><div class="tx-sub">' + tx.sub + "</div></div>" +
          "</div>" +
          '<div class="tx-right">' +
          '<div class="tx-amount ' + (ok ? "text-green" : "text-danger") + '">' + (ok ? "+ " : "- ") + Math.abs(tx.amount).toFixed(2) + " USDT</div>" +
          '<div class="tx-date">' + tx.date + "</div>" +
          "</div></div>";
      }
      txBox.innerHTML = txHtml;
    }

    var pod = byId("podium-container");
    var rList = byId("ranking-list");
    if (pod && rList) {
      var top3 = state.leaders.slice(0, 3);
      var order = [
        { idx: 1, tag: "#2", cls: "rank-2" },
        { idx: 0, tag: "#1", cls: "rank-1" },
        { idx: 2, tag: "#3", cls: "rank-3" }
      ];
      var podHtml = "";
      for (var p = 0; p < order.length; p++) {
        var item = order[p];
        var pl = top3[item.idx] || { username: "---", profit: 0 };
        podHtml +=
          '<div class="podium-col ' + item.cls + '">' +
          '<span class="podium-medal">' + item.tag + "</span>" +
          '<div class="podium-name">' + pl.username + "</div>" +
          '<div class="podium-profit">$' + Number(pl.profit).toFixed(2) + "</div>" +
          "</div>";
      }
      pod.innerHTML = podHtml;

      var listHtml = "";
      for (var k = 3; k < state.leaders.length; k++) {
        var row = state.leaders[k];
        listHtml +=
          '<div class="rank-row">' +
          '<div class="rank-left"><span class="rank-pos">#' + (k + 1) + "</span><strong>" + row.username + "</strong></div>" +
          '<span class="text-green"><strong>+$' + Number(row.profit).toFixed(2) + "</strong></span>" +
          "</div>";
      }
      listHtml +=
        '<div class="rank-row me">' +
        '<div class="rank-left"><span class="rank-pos text-cyan">TÚ</span><strong>' + u.username + "</strong></div>" +
        '<span class="text-cyan"><strong>+$' + Number(u.withdrawable).toFixed(2) + "</strong></span>" +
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
        var cap = Number(state.user.bonus) + Number(state.user.withdrawable);
        var pctGain = +(1.2 + Math.random() * 0.8).toFixed(2);
        var gain = +(cap * (pctGain / 100)).toFixed(2);

        state.user.withdrawable = +(Number(state.user.withdrawable) + gain).toFixed(2);
        state.user.ops = Math.max(0, Number(state.user.ops) - 1);

        state.txs.unshift({
          title: "Ganancia de trading",
          sub: "Copy Trading (+" + pctGain + "%)",
          amount: gain,
          date: "Ahora"
        });

        setText("trade-profit-amount", "+ $ " + gain.toFixed(2) + " USDT");
        setText("trade-profit-rate", "Rendimiento: +" + pctGain + "% • Acreditado en Retirable");
        if (banner) banner.classList.remove("hidden");

        renderAll();
      }
    }, 100);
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
    var copyRef2 = byId("btn-copy-ref-main");
    var doCopyRef = function () {
      var r = byId("ref-link-input");
      copyVal(r ? r.value : "https://t.me/" + BOT_USERNAME + "?start=ref_" + state.user.id);
    };
    if (copyRef1) copyRef1.onclick = doCopyRef;
    if (copyRef2) copyRef2.onclick = doCopyRef;

    var tradeBtn = byId("btn-start-trade");
    if (tradeBtn) tradeBtn.onclick = startOp;

    var finBtn = byId("btn-finish-trade");
    if (finBtn) {
      finBtn.onclick = function () {
        state.trading = false;
        openView("home");
      };
    }

    var closeTradeBtn = byId("btn-close-trading");
    if (closeTradeBtn) {
      closeTradeBtn.onclick = function () {
        var b = byId("trade-result-banner");
        if (b && !b.classList.contains("hidden")) {
          state.trading = false;
          openView("home");
        }
      };
    }

    var goDep = byId("btn-go-deposit");
    if (goDep) goDep.onclick = function () { openView("deposit"); };

    var goWith = byId("btn-go-withdraw");
    if (goWith) {
      goWith.onclick = function () {
        if (!state.user.hasDeposited) {
          showToast(I18N[state.lang].no_deposit, true);
          return;
        }
        openView("withdraw");
      };
    }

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

    var maxBtn = byId("btn-max-withdraw");
    if (maxBtn) {
      maxBtn.onclick = function () {
        var a = byId("withdraw-amount");
        if (a) a.value = Number(state.user.withdrawable).toFixed(2);
      };
    }

    var subWith = byId("btn-submit-withdraw");
    if (subWith) {
      subWith.onclick = function () {
        var dict = I18N[state.lang];
        if (!state.user.hasDeposited) {
          showToast(dict.no_deposit, true);
          return;
        }
        var addrEl = byId("withdraw-address");
        var amtEl = byId("withdraw-amount");
        var addr = addrEl ? addrEl.value.trim() : "";
        var amt = amtEl ? parseFloat(amtEl.value) : 0;

        if (addr.length < 12) { showToast(dict.invalid_addr_err, true); return; }
        if (isNaN(amt) || amt < 3) { showToast(dict.min_withdraw_err, true); return; }
        if (amt > state.user.withdrawable) { showToast(dict.insufficient_err, true); return; }

        state.user.withdrawable = +(Number(state.user.withdrawable) - amt).toFixed(2);
        state.txs.unshift({
          title: "Retiro USDT",
          sub: "Red " + state.withNet + " • Pendiente",
          amount: -amt,
          date: "Ahora"
        });
        if (amtEl) amtEl.value = "";
        showToast(dict.withdraw_ok, false);
        renderAll();
        openView("wallet");
      };
    }
  }

  function init() {
    if (window.Telegram && window.Telegram.WebApp) {
      try {
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.expand();
      } catch (e) {}
    }
    wireEvents();
    applyLang(state.lang);
    renderAll();
    openView("home");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
