// ==========================================
// INICIALIZACIÓN Y TELEGRAM SDK
// ==========================================
const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#060B19');
    tg.setBackgroundColor?.('#060B19');
}

// ==========================================
// ESTADO GLOBAL (Datos de prueba)
// ==========================================
const state = {
    userId: '12345678',
    username: 'Carlos',
    balances: {
        bonus: 10.00,
        withdrawable: 0.00,
        total: 10.00
    },
    ops: {
        max: 5,
        available: 5,
        extra: 0
    },
    referrals: {
        count: 0,
        earned: 0.00
    },
    hasDeposited: true, // Cambia a false para probar la regla de oro
    currentOpAmount: 0
};

// ==========================================
// FUNCIONES UTILITARIAS (Toast y Copiar)
// ==========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span style="font-weight:bold; color: ${type === 'error' ? '#FFB800' : '#00FFA3'}">
            ${type === 'error' ? '!' : '✓'}
        </span>
        ${message}
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function copyToClipboard(text, msg = 'Copiado') {
    navigator.clipboard.writeText(text).then(() => {
        showToast(msg);
    }).catch(() => {
        showToast('Error al copiar', 'error');
    });
}

// ==========================================
// RENDERIZADO DE DATOS EN EL HTML
// ==========================================
function renderUI() {
    // Actualizar Home
    if (document.getElementById('home-total-balance')) {
        document.getElementById('home-total-balance').innerText = state.balances.total.toFixed(2);
        document.getElementById('home-bonus-balance').innerText = state.balances.bonus.toFixed(2);
        document.getElementById('home-withdrawable-balance').innerText = state.balances.withdrawable.toFixed(2);
        document.getElementById('user-id').innerText = state.userId;
        document.getElementById('user-username').innerText = `@${state.username}`;
        document.getElementById('ops-remaining').innerText = state.ops.available;
    }

    // Actualizar Billetera
    if (document.getElementById('wallet-total-balance')) {
        document.getElementById('wallet-total-balance').innerText = state.balances.total.toFixed(2);
    }

    // Actualizar Retiro
    if (document.getElementById('withdraw-available-balance')) {
        document.getElementById('withdraw-available-balance').innerText = state.balances.withdrawable.toFixed(2);
    }

    // Actualizar Referidos
    if (document.getElementById('ref-total-count')) {
        document.getElementById('ref-total-count').innerText = state.referrals.count;
        document.getElementById('ref-total-earned').innerText = state.referrals.earned.toFixed(2);
        document.getElementById('referral-link-input').value = `https://t.me/FluxTradeBot?start=ref_${state.userId}`;
    }
}

// ==========================================
// NAVEGACIÓN ENTRE PANTALLAS
// ==========================================
function navigateTo(screenId) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    // Mostrar la seleccionada
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');

    // Actualizar el menú inferior
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    // Lógica para iluminar el botón correcto
    if (screenId === 'screen-home') {
        document.querySelector('.nav-item[data-target="screen-home"]')?.classList.add('active');
    } else if (screenId === 'screen-wallet' || screenId === 'screen-deposit' || screenId === 'screen-withdraw') {
        document.querySelector('.nav-item[data-target="screen-wallet"]')?.classList.add('active');
    } else if (screenId === 'screen-referrals') {
        document.querySelector('.nav-item[data-target="screen-referrals"]')?.classList.add('active');
    }

    window.scrollTo(0, 0);
}

// ==========================================
// LÓGICA DEL MODAL DE OPERACIÓN (10 Segundos)
// ==========================================
let opTimer;
function startOperation() {
    if (state.ops.available <= 0) {
        showToast('Límite diario alcanzado', 'error');
        return;
    }
    if (state.balances.total <= 0) {
        showToast('Saldo insuficiente para operar', 'error');
        return;
    }

    state.currentOpAmount = state.balances.total;
    
    const modal = document.getElementById('modal-operation');
    modal.classList.remove('hidden');

    // Resetear UI del modal
    document.getElementById('op-profit-banner').classList.add('hidden');
    document.getElementById('btn-close-op-modal').classList.add('hidden');
    document.querySelectorAll('.op-step-item').forEach(step => {
        step.classList.remove('active', 'done');
        step.querySelector('.step-state').innerText = 'Pendiente';
    });
    
    // Configurar animación
    const circle = document.getElementById('op-progress-circle');
    const percentText = document.getElementById('op-percent-text');
    const circumference = 389.55; // 2 * PI * 62
    let progress = 0;

    clearInterval(opTimer);
    opTimer = setInterval(() => {
        progress += 1; // Incrementar 1% cada 100ms (10 segundos total)
        
        // Actualizar círculo y texto
        circle.style.strokeDashoffset = circumference - (progress / 100) * circumference;
        percentText.innerText = `${progress}%`;

        // Actualizar pasos
        if (progress === 25) setStepActive(2);
        if (progress === 50) setStepActive(3);
        if (progress === 75) setStepActive(4);

        // Finalizar
        if (progress >= 100) {
            clearInterval(opTimer);
            finishOperation();
        }
    }, 100);
}

function setStepActive(stepNum) {
    const prevStep = document.getElementById(`op-step-${stepNum - 1}`);
    if (prevStep) {
        prevStep.classList.remove('active');
        prevStep.classList.add('done');
        prevStep.querySelector('.step-state').innerText = 'Completado';
    }

    const currentStep = document.getElementById(`op-step-${stepNum}`);
    if (currentStep) {
        currentStep.classList.add('active');
        currentStep.querySelector('.step-state').innerText = 'En proceso...';
    }
}

function finishOperation() {
    const profit = state.currentOpAmount * 0.013; // 1.3%
    
    // Actualizar saldo
    state.balances.bonus = 0;
    state.balances.withdrawable += (state.currentOpAmount + profit);
    state.balances.total = state.balances.withdrawable;
    state.ops.available -= 1;

    // Actualizar UI
    renderUI();
    
    // Mostrar resultado en el modal
    document.getElementById('op-profit-amount').innerText = `+${profit.toFixed(2)} USDT`;
    document.getElementById('op-profit-banner').classList.remove('hidden');
    document.getElementById('op-status-headline').innerText = '¡Operación Exitosa!';
    document.getElementById('btn-close-op-modal').classList.remove('hidden');

    // Marcar último paso
    const lastStep = document.getElementById('op-step-4');
    lastStep.classList.remove('active');
    lastStep.classList.add('done');
    lastStep.querySelector('.step-state').innerText = 'Completado';

    showToast('Operación completada');
}

// ==========================================
// EVENT LISTENERS (Conectar HTML con JS)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    renderUI();

    // 1. Navegación (Menú inferior)
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            if (target) navigateTo(target);
        });
    });

    // 2. Botones "Volver" en pantallas secundarias
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            if (target) navigateTo(target);
        });
    });

    // 3. Home: Botón Operar
    document.getElementById('btn-execute-trade')?.addEventListener('click', startOperation);
    document.querySelector('.nav-item#nav-btn-operate')?.addEventListener('click', startOperation);

    // 4. Cerrar Modal Operación
    document.getElementById('btn-close-op-modal')?.addEventListener('click', () => {
        document.getElementById('modal-operation').classList.add('hidden');
        navigateTo('screen-home');
    });

    // 5. Billetera: Ir a Depósito / Retiro
    document.getElementById('btn-go-deposit')?.addEventListener('click', () => navigateTo('screen-deposit'));
    document.getElementById('btn-go-withdraw')?.addEventListener('click', () => navigateTo('screen-withdraw'));

    // 6. Copiar ID de usuario
    document.getElementById('btn-copy-id')?.addEventListener('click', () => copyToClipboard(state.userId, 'ID copiado'));

    // 7. Retiro: Botón Máximo
    document.getElementById('btn-withdraw-max')?.addEventListener('click', () => {
        const input = document.getElementById('withdraw-amount-input');
        if (input) input.value = state.balances.withdrawable.toFixed(2);
    });

    // 8. Selector de Redes (Depósito y Retiro)
    document.querySelectorAll('.net-pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            // Quitar activo a los hermanos
            const parent = e.target.closest('.network-pills');
            parent.querySelectorAll('.net-pill').forEach(p => p.classList.remove('active'));
            // Activar el seleccionado
            e.target.closest('.net-pill').classList.add('active');
            
            // Actualizar textos si es depósito
            if (parent.id === 'deposit-networks') {
                const net = e.target.closest('.net-pill').dataset.net;
                document.getElementById('selected-deposit-net').innerText = net;
                document.getElementById('qr-net-badge').innerText = net;
                showToast(`Red ${net} seleccionada`);
            }
        });
    });
});
