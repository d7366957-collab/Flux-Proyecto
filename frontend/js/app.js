/* ============================================================
   FLUX · Mini App Frontend Logic (CORREGIDO)
   ============================================================ */

// ---------- TELEGRAM SDK ----------
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor?.('#08080C');
  tg.setBackgroundColor?.('#08080C');
}
const haptic = (style = 'light') => {
  try { tg?.HapticFeedback?.impactOccurred(style); } catch {}
};
const hapticNotif = (type = 'success') => {
  try { tg?.HapticFeedback?.notificationOccurred(type); } catch {}
};

// ---------- STATE ----------
const state = {
  lang: 'es',
  user: {
    id: 12345,
    name: 'Carlos',
    balance_bonus: 10.00,
    balance_withdraw: 1238.75,
    referrals: 12,
    referral_earnings: 124.50,
    ops_today: 5,
    ops_max: 5,
    ops_base: 1,
    ops_referral_ops: 4,
    has_deposited: true, // ⚠️ Cambiar a false para probar la regla de oro
  },
  btc: { price: 67432.10, change: 1.24 },
  recent_txs: [
    { type: 'win', title: 'Ganancia', amount: 1.24, time: 'Hoy, 10:24' },
    { type: 'deposit', title: 'Depósito', amount: 50.00, time: 'Ene 25, 2025' },
    { type: 'withdraw', title: 'Retiro', amount: -20.00, time: 'Ene 24, 2025' },
  ],
  currentOp: null,
  selectedNetwork: 'TRC20',
  selectedWithdrawNetwork: 'TRC20',
};

// ---------- I18N ----------
const I18N = {
  es: {
    'greeting': 'Hola, {name} 👋', 'live': 'En vivo', 'total-balance': 'Saldo Total', 'bonus': 'Bono', 'withdrawable': 'Retirable',
    'available-ops': 'Operaciones disponibles', 'daily-base': 'Base diaria', 'referral-ops': 'Operaciones por referidos', 'used-today': 'Usadas hoy',
    'operate-now': 'OPERAR AHORA', 'recent-ops': 'Últimas operaciones', 'nav-home': 'Inicio', 'nav-operate': 'Operar', 'nav-referrals': 'Referidos', 'nav-wallet': 'Billetera',
    'deposit': 'Depositar', 'withdraw': 'Retirar', 'tx-history': 'Historial de transacciones', 'invite-earn': 'Invita y Gana', 'invite-desc': 'Comparte tu enlace y gana comisiones por cada amigo.',
    'your-earnings': 'Tus Ganancias', 'total-commissions': 'Comisiones totales', 'friends': 'Amigos', 'extra-ops': 'Operaciones', 'your-link': 'TU ENLACE DE REFERIDO',
    'share-link': 'COMPARTIR ENLACE', 'how-it-works': 'Cómo funciona', 'hiw-1': 'Comparte tu enlace', 'hiw-2': 'Ellos se registran', 'hiw-3': 'Ganas 10% para siempre',
    'analyzing-sub': 'El sistema está buscando las mejores oportunidades.', 'step-1': 'Conectando con el mercado...', 'step-2': 'Ejecutando orden BTC/USDT...', 'step-3': 'Calculando ganancias...', 'step-4': 'Finalizando proceso...',
    'analyzing-title-1': 'Analizando mercado...', 'analyzing-title-2': 'Ejecutando orden...', 'analyzing-title-3': 'Confirmando transacción...', 'analyzing-title-4': 'Cerrando posición...',
    'op-completed': '¡Operación completada!', 'op-completed-sub': 'Todas las operaciones se han cerrado exitosamente.', 'total-investment': 'Inversión total', 'total-profit': 'Ganancia total', 'back-home': 'Volver al inicio',
    'deposit-usdt': 'Depositar USDT', 'deposit-desc': 'Realiza un depósito para comenzar a operar y generar ganancias.', 'recommended': 'Recomendado', 'fastest-network': 'Red más rápida y económica',
    'deposit-address': 'Dirección de depósito', 'min-deposit': 'Mínimo de depósito', 'send-only': 'Envía solo USDT por la red', 'sent-deposit': 'Ya envié el depósito', 'contact-support': 'Contactar soporte',
    'withdraw-usdt': 'Retirar USDT', 'withdraw-desc': 'Solicita un retiro a tu billetera personal.', 'available-balance': 'Saldo disponible', 'network': 'Red', 'wallet-address': 'Dirección de tu billetera',
    'amount-usdt': 'Monto (USDT)', 'min-withdraw': 'Retiro mínimo', 'process-24h': 'Los retiros se procesan en un plazo de 24 horas.', 'request-withdraw': 'Solicitar retiro',
    'toast-no-deposit': 'Retiro habilitado solo para usuarios con al menos 1 depósito', 'toast-copied': '¡Copiado!', 'toast-op-success': '¡Operación exitosa!', 'toast-fill': 'Completa todos los campos',
    'toast-min-withdraw': 'Mínimo 3 USDT', 'toast-deposit-sent': 'Será acreditado en unos minutos',
  },
  en: {
    'greeting': 'Hello, {name} 👋', 'live': 'Live', 'total-balance': 'Total Balance', 'bonus': 'Bonus', 'withdrawable': 'Withdrawable',
    'available-ops': 'Available operations', 'daily-base': 'Daily base', 'referral-ops': 'Referral operations', 'used-today': 'Used today',
    'operate-now': 'OPERATE NOW', 'recent-ops': 'Recent operations', 'nav-home': 'Home', 'nav-operate': 'Operate', 'nav-referrals': 'Referrals', 'nav-wallet': 'Wallet',
    'deposit': 'Deposit', 'withdraw': 'Withdraw', 'tx-history': 'Transaction history', 'invite-earn': 'Invite & Earn', 'invite-desc': 'Share your link and earn commissions for each friend.',
    'your-earnings': 'Your Earnings', 'total-commissions': 'Total commissions', 'friends': 'Friends', 'extra-ops': 'Operations', 'your-link': 'YOUR REFERRAL LINK',
    'share-link': 'SHARE LINK', 'how-it-works': 'How it works', 'hiw-1': 'Share your link', 'hiw-2': 'They sign up', 'hiw-3': 'Earn 10% forever',
    'analyzing-sub': 'The system is looking for the best opportunities.', 'step-1': 'Connecting to market...', 'step-2': 'Executing BTC/USDT order...', 'step-3': 'Calculating profits...', 'step-4': 'Finalizing process...',
    'analyzing-title-1': 'Analyzing market...', 'analyzing-title-2': 'Executing order...', 'analyzing-title-3': 'Confirming transaction...', 'analyzing-title-4': 'Closing position...',
    'op-completed': 'Operation completed!', 'op-completed-sub': 'All operations have been closed successfully.', 'total-investment': 'Total investment', 'total-profit': 'Total profit', 'back-home': 'Back to home',
    'deposit-usdt': 'Deposit USDT', 'deposit-desc': 'Make a deposit to start operating and earning profits.', 'recommended': 'Recommended', 'fastest-network': 'Fastest & cheapest network',
    'deposit-address': 'Deposit address', 'min-deposit': 'Minimum deposit', 'send-only': 'Send only USDT via', 'sent-deposit': 'I already sent deposit', 'contact-support': 'Contact support',
    'withdraw-usdt': 'Withdraw USDT', 'withdraw-desc': 'Request a withdrawal to your personal wallet.', 'available-balance': 'Available balance', 'network': 'Network', 'wallet-address': 'Your wallet address',
    'amount-usdt': 'Amount (USDT)', 'min-withdraw': 'Minimum withdrawal', 'process-24h': 'Withdrawals are processed within 24 hours.', 'request-withdraw': 'Request withdrawal',
    'toast-no-deposit': 'Withdrawal enabled only for users with at least 1 deposit', 'toast-copied': 'Copied!', 'toast-op-success': 'Operation successful!', 'toast-fill': 'Complete all fields',
    'toast-min-withdraw': 'Minimum 3 USDT', 'toast-deposit-sent': 'Will be credited in a few minutes',
  },
  ru: {
    'greeting': 'Привет, {name} 👋', 'live': 'Онлайн', 'total-balance': 'Общий баланс', 'bonus': 'Бонус', 'withdrawable': 'Выводимый',
    'available-ops': 'Доступные операции', 'daily-base': 'Базовые в день', 'referral-ops': 'Реферальные операции', 'used-today': 'Использовано',
    'operate-now': 'ТОРГОВАТЬ', 'recent-ops': 'Последние операции', 'nav-home': 'Главная', 'nav-operate': 'Торг', 'nav-referrals': 'Рефералы', 'nav-wallet': 'Кошелёк',
    'deposit': 'Депозит', 'withdraw': 'Вывод', 'tx-history': 'История транзакций', 'invite-earn': 'Приглашай и зарабатывай', 'invite-desc': 'Делись ссылкой и получай комиссию с каждого друга.',
    'your-earnings': 'Твой доход', 'total-commissions': 'Всего комиссий', 'friends': 'Друзей', 'extra-ops': 'Операций', 'your-link': 'ТВОЯ РЕФЕРАЛЬНАЯ ССЫЛКА',
    'share-link': 'ПОДЕЛИТЬСЯ', 'how-it-works': 'Как это работает', 'hiw-1': 'Делись ссылкой', 'hiw-2': 'Они регистрируются', 'hiw-3': 'Получай 10% навсегда',
    'analyzing-sub': 'Система ищет лучшие возможности.', 'step-1': 'Подключение к рынку...', 'step-2': 'Исполнение ордера BTC/USDT...', 'step-3': 'Расчёт прибыли...', 'step-4': 'Завершение процесса...',
    'analyzing-title-1': 'Анализ рынка...', 'analyzing-title-2': 'Исполнение ордера...', 'analyzing-title-3': 'Подтверждение транзакции...', 'analyzing-title-4': 'Закрытие позиции...',
    'op-completed': 'Операция завершена!', 'op-completed-sub': 'Все операции успешно закрыты.', 'total-investment': 'Всего вложено', 'total-profit': 'Всего прибыль', 'back-home': 'На главную',
    'deposit-usdt': 'Депозит USDT', 'deposit-desc': 'Сделай депозит, чтобы начать зарабатывать.', 'recommended': 'Рекомендуется', 'fastest-network': 'Самая быстрая и дешёвая сеть',
    'deposit-address': 'Адрес для депозита', 'min-deposit': 'Минимум депозит', 'send-only': 'Отправляй только USDT в сети', 'sent-deposit': 'Я отправил депозит', 'contact-support': 'Связаться с поддержкой',
    'withdraw-usdt': 'Вывод USDT', 'withdraw-desc': 'Запроси вывод на свой кошелёк.', 'available-balance': 'Доступно', 'network': 'Сеть', 'wallet-address': 'Адрес кошелька',
    'amount-usdt': 'Сумма (USDT)', 'min-withdraw': 'Минимум вывод', 'process-24h': 'Выводы обрабатываются в течение 24 часов.', 'request-withdraw': 'Запросить вывод',
    'toast-no-deposit': 'Вывод доступен только пользователям с депозитом', 'toast-copied': 'Скопировано!', 'toast-op-success': 'Операция успешна!', 'toast-fill': 'Заполни все поля',
    'toast-min-withdraw': 'Минимум 3 USDT', 'toast-deposit-sent': 'Будет зачислено в ближайшее время',
  },
};

function t(key, vars = {}) {
  let str = I18N[state.lang]?.[key] ?? I18N.es[key] ?? key;
  Object.entries(vars).forEach(([k, v]) => { str = str.replace(`{${k}}`, v); });
  return str;
}

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const val = t(key, { name: state.user.name });
    if (val) el.textContent = val;
  });
  document.documentElement.lang = state.lang;
}

// ---------- UTILS ----------
const $ = id => document.getElementById(id);
const fmt = (n, dec = 2) => Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

const ADDRESSES = {
  TRC20: 'TQ7a3p9XbKfV8mNh2Ls4Wd6Yc1Zj5rUuE',
  BEP20: '0x8a3F9c2B4d1E5f7A9b6C8d0E2f4A6b8C9d1E',
  TON: 'UQD8a3F9c2B4d1E5f7A9b6C8d0E2f4A6b8C9d1E',
};

// ---------- TOAST ----------
let toastTimer;
function showToast(message, type = 'success') {
  const toast = $('toast');
  if (!toast) return;
  const icon = $('toast-icon');
  const text = $('toast-text');
  text.textContent = message;
  icon.textContent = type === 'error' ? '!' : '✓';
  toast.classList.toggle('error', type === 'error');
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---------- NAVIGATION ----------
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = $(`screen-${name}`);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.screen === name);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  haptic('light');
}

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const screen = btn.dataset.screen;
    if (screen === 'operate') {
      startOperation();
    } else {
      showScreen(screen);
    }
  });
});

// ---------- RENDER ----------
function renderUser() {
  const u = state.user;
  if($('user-avatar')) $('user-avatar').textContent = u.name.charAt(0).toUpperCase();
  if($('user-id')) $('user-id').textContent = u.id;
  if($('balance-total')) $('balance-total').textContent = fmt(u.balance_bonus + u.balance_withdraw);
  if($('balance-bonus')) $('balance-bonus').textContent = fmt(u.balance_bonus) + ' USDT';
  if($('balance-withdraw')) $('balance-withdraw').textContent = fmt(u.balance_withdraw) + ' USDT';
  if($('wallet-balance')) $('wallet-balance').textContent = fmt(u.balance_bonus + u.balance_withdraw);
  if($('wallet-bonus')) $('wallet-bonus').textContent = fmt(u.balance_bonus) + ' USDT';
  if($('wallet-withdraw')) $('wallet-withdraw').textContent = fmt(u.balance_withdraw) + ' USDT';
  if($('withdraw-available')) $('withdraw-available').textContent = fmt(u.balance_withdraw);

  const total = u.balance_bonus + u.balance_withdraw;
  const bonusPct = total > 0 ? Math.max(1, (u.balance_bonus / total) * 100) : 1;
  const withdrawPct = 100 - bonusPct;
  if($('bar-bonus')) $('bar-bonus').style.width = bonusPct + '%';
  if($('bar-withdraw')) $('bar-withdraw').style.width = withdrawPct + '%';

  if($('ops-used')) $('ops-used').textContent = u.ops_today;
  if($('ops-max')) $('ops-max').textContent = u.ops_max;
  if($('ops-base')) $('ops-base').textContent = u.ops_base;
  if($('ops-referral')) $('ops-referral').textContent = '+' + u.ops_referral_ops;
  if($('ops-used-today')) $('ops-used-today').textContent = u.ops_today;

  if($('referral-earnings')) $('referral-earnings').textContent = fmt(u.referral_earnings);
  if($('referrals-count')) $('referrals-count').textContent = u.referrals;
  if($('referrals-ops')) $('referrals-ops').textContent = '+' + u.ops_referral_ops;
  if($('referral-link')) $('referral-link').value = `t.me/FluxBot?start=ref_${u.id}`;

  const greetEl = document.querySelector('.profile-greeting');
  if (greetEl) greetEl.textContent = t('greeting', { name: u.name });
}

function renderTxList(containerId, txs) {
  const el = $(containerId);
  if (!el) return;
  el.innerHTML = txs.map(tx => {
    const isPositive = tx.amount > 0;
    const sign = isPositive ? '+' : '';
    const cls = isPositive ? 'positive' : 'negative';
    const percent = tx.type === 'win' ? '+1.30%' : '';
    return `
      <div class="tx-item">
        <div class="tx-icon ${tx.type}">
          ${tx.type === 'win' ? '✓' : tx.type === 'deposit' ? '↓' : '↑'}
        </div>
        <div class="tx-body">
          <div class="tx-title">${tx.title}</div>
          <div class="tx-time">${tx.time}</div>
        </div>
        <div class="tx-amount ${cls}">
          ${sign}${fmt(Math.abs(tx.amount))} USDT
          <div class="tx-percent">${percent}</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderAll() {
  applyLang();
  renderUser();
  renderTxList('recent-ops-list', state.recent_txs);
  renderTxList('tx-history-list', state.recent_txs);
}

// ---------- BTC LIVE ----------
async function fetchBtcPrice() {
  try {
    const drift = (Math.random() - 0.5) * 40;
    state.btc.price = 67432.10 + drift;
    state.btc.change = 1.24 + (Math.random() - 0.5) * 0.2;
  } catch (e) { }

  if($('btc-price')) $('btc-price').textContent = '$' + fmt(state.btc.price, 2);
  const changeEl = $('btc-change');
  if(changeEl) {
    changeEl.textContent = (state.btc.change >= 0 ? '+' : '') + state.btc.change.toFixed(2) + '%';
    changeEl.classList.toggle('negative', state.btc.change < 0);
  }
}

// ---------- OPERATION ----------
const OP_DURATION = 10; // 10 segundos
let opProgressTimer;
let opFinishTimer;

function startOperation() {
  if (state.user.ops_today >= state.user.ops_max) {
    showToast('Límite diario alcanzado', 'error');
    return;
  }
  const totalAmount = state.user.balance_bonus + state.user.balance_withdraw;
  if (totalAmount <= 0) {
    showToast('Saldo insuficiente para operar', 'error');
    return;
  }

  state.currentOp = { amount: totalAmount };
  
  document.querySelectorAll('.op-step').forEach(s => {
    s.classList.remove('active', 'done');
    if(s.querySelector('.op-step-icon')) s.querySelector('.op-step-icon').textContent = '';
  });
  if($('op-title')) $('op-title').textContent = t('analyzing-title-1');

  if($('modal-op')) $('modal-op').classList.add('open');

  const totalMs = OP_DURATION * 1000;
  const startedAt = Date.now();
  const circumference = 283;
  const ring = $('ring-progress');

  clearInterval(opProgressTimer);
  opProgressTimer = setInterval(() => {
    const elapsed = Date.now() - startedAt;
    const pct = Math.min(1, elapsed / totalMs);
    
    if($('op-progress-fill')) $('op-progress-fill').style.width = (pct * 100).toFixed(1) + '%';
    if(ring) ring.style.strokeDashoffset = (circumference * (1 - pct)).toFixed(1);

    const stepIdx = Math.min(4, Math.floor(pct * 4) + 1);
    document.querySelectorAll('.op-step').forEach(s => {
      const n = parseInt(s.dataset.step);
      s.classList.remove('active', 'done');
      if (n < stepIdx) s.classList.add('done');
      if (n === stepIdx) s.classList.add('active');
    });

    // Cambiar títulos según el paso
    if(stepIdx === 1 && $('op-title')) $('op-title').textContent = t('analyzing-title-1');
    if(stepIdx === 2 && $('op-title')) $('op-title').textContent = t('analyzing-title-2');
    if(stepIdx === 3 && $('op-title')) $('op-title').textContent = t('analyzing-title-3');
    if(stepIdx === 4 && $('op-title')) $('op-title').textContent = t('analyzing-title-4');

  }, 50);

  opFinishTimer = setTimeout(finishOperation, totalMs + 300);
}

function finishOperation() {
  clearInterval(opProgressTimer);
  const amount = state.currentOp.amount;
  const profit = amount * 0.013; // 1.3%
  const newBalanceWithdraw = state.user.balance_withdraw + amount + profit;

  state.user.balance_bonus = 0;
  state.user.balance_withdraw = newBalanceWithdraw;
  state.user.ops_today = Math.min(state.user.ops_max, state.user.ops_today + 1);

  if($('modal-op')) $('modal-op').classList.remove('open');

  setTimeout(() => {
    if($('result-investment')) $('result-investment').textContent = fmt(amount) + ' USDT';
    if($('result-profit')) $('result-profit').textContent = '+' + fmt(profit) + ' USDT';
    if($('modal-result')) $('modal-result').classList.add('open');
    hapticNotif('success');
    if (navigator.vibrate) navigator.vibrate(50);
  }, 350);
}

// ---------- COPY ----------
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t('toast-copied'));
    haptic('light');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(t('toast-copied'));
  }
}

// ---------- DEPOSIT ----------
function openDeposit() {
  state.selectedNetwork = 'TRC20';
  updateDepositNetwork('TRC20');
  if($('modal-deposit')) $('modal-deposit').classList.add('open');
  haptic('light');
}

function updateDepositNetwork(net) {
  state.selectedNetwork = net;
  document.querySelectorAll('#modal-deposit .net-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.network === net);
  });
  if($('deposit-address')) $('deposit-address').textContent = ADDRESSES[net];
  if($('warn-network')) $('warn-network').textContent = net;
  if($('net-recommend')) $('net-recommend').style.display = net === 'TRC20' ? 'flex' : 'none';
}

// ---------- WITHDRAW ----------
function openWithdraw() {
  if (!state.user.has_deposited) {
    showToast(t('toast-no-deposit'), 'error');
    hapticNotif('error');
    return;
  }
  if($('withdraw-address')) $('withdraw-address').value = '';
  if($('withdraw-amount')) $('withdraw-amount').value = '';
  state.selectedWithdrawNetwork = 'TRC20';
  document.querySelectorAll('#modal-withdraw .net-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.wnetwork === 'TRC20');
  });
  if($('modal-withdraw')) $('modal-withdraw').classList.add('open');
  haptic('light');
}

function submitWithdraw() {
  const address = $('withdraw-address').value.trim();
  const amount = parseFloat($('withdraw-amount').value);

  if (!address || !amount) {
    showToast(t('toast-fill'), 'error');
    return;
  }
  if (amount < 3) {
    showToast(t('toast-min-withdraw'), 'error');
    return;
  }
  if (amount > state.user.balance_withdraw) {
    showToast('Saldo insuficiente', 'error');
    return;
  }

  state.user.balance_withdraw -= amount;
  renderUser();
  if($('modal-withdraw')) $('modal-withdraw').classList.remove('open');
  showToast('Solicitud enviada · Procesando en 24h');
  hapticNotif('success');
}

// ---------- LANG SELECTOR ----------
function cycleLang() {
  const order = ['es', 'en', 'ru'];
  const idx = order.indexOf(state.lang);
  state.lang = order[(idx + 1) % order.length];
  applyLang();
  renderUser();
  showToast(`Idioma: ${state.lang.toUpperCase()}`);
}

// ---------- EVENT BINDINGS ----------
document.addEventListener('DOMContentLoaded', () => {
  renderAll();
  fetchBtcPrice();
  setInterval(fetchBtcPrice, 3000);

  if($('btn-operate')) $('btn-operate').addEventListener('click', startOperation);

  if($('btn-result-close')) $('btn-result-close').addEventListener('click', () => {
    if($('modal-result')) $('modal-result').classList.remove('open');
    setTimeout(() => { renderUser(); showScreen('home'); }, 250);
  });

  if($('btn-deposit')) $('btn-deposit').addEventListener('click', openDeposit);
  if($('btn-withdraw')) $('btn-withdraw').addEventListener('click', openWithdraw);

  if($('btn-deposit-back')) $('btn-deposit-back').addEventListener('click', () => {
    if($('modal-deposit')) $('modal-deposit').classList.remove('open');
  });
  
  if($('btn-copy-address')) $('btn-copy-address').addEventListener('click', () => {
    copyText(ADDRESSES[state.selectedNetwork]);
  });
  
  if($('btn-deposit-done')) $('btn-deposit-done').addEventListener('click', () => {
    if($('modal-deposit')) $('modal-deposit').classList.remove('open');
    showToast(t('toast-deposit-sent'));
  });
  
  document.querySelectorAll('#modal-deposit .net-tab').forEach(t => {
    t.addEventListener('click', () => {
      updateDepositNetwork(t.dataset.network);
      haptic('light');
    });
  });

  if($('btn-withdraw-back')) $('btn-withdraw-back').addEventListener('click', () => {
    if($('modal-withdraw')) $('modal-withdraw').classList.remove('open');
  });
  
  if($('btn-max-amount')) $('btn-max-amount').addEventListener('click', () => {
    if($('withdraw-amount')) $('withdraw-amount').value = state.user.balance_withdraw.toFixed(2);
    haptic('light');
  });
  
  if($('btn-withdraw-submit')) $('btn-withdraw-submit').addEventListener('click', submitWithdraw);
  
  document.querySelectorAll('#modal-withdraw .net-tab').forEach(t => {
    t.addEventListener('click', () => {
      state.selectedWithdrawNetwork = t.dataset.wnetwork;
      document.querySelectorAll('#modal-withdraw .net-tab').forEach(x => {
        x.classList.toggle('active', x === t);
      });
      haptic('light');
    });
  });

  if($('btn-copy-link')) $('btn-copy-link').addEventListener('click', () => {
    copyText($('referral-link').value);
  });
  
  if($('btn-share-referral')) $('btn-share-referral').addEventListener('click', () => {
    const link = 'https://' + $('referral-link').value;
    const text = `Únete a FLUX y comienza a ganar con cripto 🚀\n${link}`;
    if (tg && tg.openTelegramLink) {
      tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`);
    } else {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`, '_blank');
    }
  });

  if($('btn-copy-id')) $('btn-copy-id').addEventListener('click', () => {
    copyText(String(state.user.id));
  });

  if($('btn-lang')) $('btn-lang').addEventListener('click', cycleLang);

  ['modal-op', 'modal-result', 'modal-deposit', 'modal-withdraw'].forEach(id => {
    const el = $(id);
    if(!el) return;
    el.addEventListener('click', (e) => {
      if (e.target === el) {
        if (id === 'modal-op') return;
        el.classList.remove('open');
      }
    });
  });

  if (tg?.initDataUnsafe?.user) {
    const u = tg.initDataUnsafe.user;
    state.user.name = u.first_name || state.user.name;
    state.user.id = u.id || state.user.id;
    renderUser();
  }
});
