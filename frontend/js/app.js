// ==========================================
// 1. INICIALIZACIÓN Y TELEGRAM
// ==========================================
const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
if (tg) {
    tg.ready();
    tg.expand();
    if (tg.setHeaderColor) tg.setHeaderColor('#050912');
    if (tg.setBackgroundColor) tg.setBackgroundColor('#050912');
}

// ==========================================
// 2. NAVEGACIÓN ENTRE PANTALLAS
// ==========================================
const MAIN_VIEWS = ["home", "referrals", "ranking", "wallet"];

function navigateTo(viewName) {
    // Ocultar todas las vistas
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    // Mostrar la vista seleccionada
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    // Actualizar el menú inferior
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navItem = document.querySelector(`.nav-item[data-target="${viewName}"]`);
    if (navItem) navItem.classList.add('active');

    // Mostrar u ocultar el botón de volver
    const btnBack = document.getElementById('btn-back');
    if (btnBack) {
        if (MAIN_VIEWS.includes(viewName)) {
            btnBack.classList.add('hidden');
        } else {
            btnBack.classList.remove('hidden');
        }
    }

    // Mostrar u ocultar el botón de soporte
    const supportBtn = document.getElementById('floating-support');
    if (supportBtn) {
        if (["wallet", "deposit", "withdraw"].includes(viewName)) {
            supportBtn.classList.remove('hidden');
        } else {
            supportBtn.classList.add('hidden');
        }
    }
}

// Enganchar los botones del menú inferior
document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', function() {
        const target = this.dataset.target;
        if (target) navigateTo(target);
    });
});

// Enganchar el botón de volver (Atrás)
const btnBack = document.getElementById('btn-back');
if (btnBack) {
    btnBack.addEventListener('click', () => {
        navigateTo('wallet'); // Siempre vuelve a la billetera
    });
}

// ==========================================
// 3. BOTÓN DE IDIOMA
// ==========================================
const btnLang = document.getElementById('btn-lang');
const langMenu = document.getElementById('lang-dropdown');
if (btnLang && langMenu) {
    btnLang.addEventListener('click', (e) => {
        e.stopPropagation();
        langMenu.classList.toggle('hidden');
    });
    // Cerrar al hacer clic fuera
    document.addEventListener('click', (e) => {
        if (!langMenu.contains(e.target) && !btnLang.contains(e.target)) {
            langMenu.classList.add('hidden');
        }
    });
    // Seleccionar idioma (solo visual por ahora)
    document.querySelectorAll('.lang-option').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.lang-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            langMenu.classList.add('hidden');
        });
    });
}

// ==========================================
// 4. BOTÓN OPERAR (15 Segundos)
// ==========================================
let opTimer;
const btnOperate = document.getElementById('btn-start-trade');
if (btnOperate) {
    btnOperate.addEventListener('click', () => {
        // 1. Ir a la vista de trading
        navigateTo('trading');

        // 2. Resetear el progreso
        const circle = document.getElementById('trade-progress-circle');
        const percentText = document.getElementById('trade-percent');
        const resultBanner = document.getElementById('trade-result-banner');
        const statusTitle = document.getElementById('trade-status-title');
        const statusSub = document.getElementById('trade-status-sub');
        
        if (resultBanner) resultBanner.classList.add('hidden');
        if (circle) circle.style.strokeDashoffset = '464.96';
        if (percentText) percentText.innerText = '0%';
        if (statusTitle) statusTitle.innerText = 'Analizando mercado...';
        if (statusSub) statusSub.innerText = 'Nuestro algoritmo está evaluando las mejores oportunidades para ti.';

        // Resetear pasos
        document.querySelectorAll('.t-step').forEach(step => {
            step.classList.remove('active', 'done');
            const stateSpan = step.querySelector('.t-step-state');
            if (stateSpan) stateSpan.innerText = 'Pendiente';
        });

        // 3. Iniciar animación
        let progress = 0;
        const totalDuration = 15000; // 15 segundos
        const interval = 100; // Actualiza cada 100ms
        const stepTime = totalDuration / 4;

        clearInterval(opTimer);
        opTimer = setInterval(() => {
            progress += interval;
            const percent = Math.min(100, Math.floor((progress / totalDuration) * 100));
            
            if (percentText) percentText.innerText = `${percent}%`;
            if (circle) {
                const offset = 464.96 - (464.96 * (percent / 100));
                circle.style.strokeDashoffset = offset;
            }

            // Actualizar pasos
            const currentStep = Math.floor(progress / stepTime);
            document.querySelectorAll('.t-step').forEach((step, index) => {
                const stateSpan = step.querySelector('.t-step-state');
                if (index < currentStep) {
                    step.classList.remove('active');
                    step.classList.add('done');
                    if (stateSpan) stateSpan.innerText = 'Completado';
                } else if (index === currentStep) {
                    step.classList.add('active');
                    if (stateSpan) stateSpan.innerText = 'En proceso...';
                }
            });

            // 4. Finalizar
            if (progress >= totalDuration) {
                clearInterval(opTimer);
                
                // Marcar último paso
                const lastStep = document.querySelector('.t-step:last-child');
                if (lastStep) {
                    lastStep.classList.remove('active');
                    lastStep.classList.add('done');
                    if (lastStep.querySelector('.t-step-state')) lastStep.querySelector('.t-step-state').innerText = 'Completado';
                }

                // Mostrar resultado
                if (statusTitle) statusTitle.innerText = '¡Operación Exitosa!';
                if (statusSub) statusSub.innerText = 'Los fondos han sido acreditados.';
                
                const profitAmount = document.getElementById('trade-profit-amount');
                const profitRate = document.getElementById('trade-profit-rate');
                if (profitAmount) profitAmount.innerText = '+ $ 0.15 USDT';
                if (profitRate) profitRate.innerText = 'Rendimiento: +1.5% • Acreditado en Retirable';
                
                if (resultBanner) resultBanner.classList.remove('hidden');
            }
        }, interval);
    });
}

// Botón de continuar en el resultado
const btnFinishTrade = document.getElementById('btn-finish-trade');
if (btnFinishTrade) {
    btnFinishTrade.addEventListener('click', () => {
        navigateTo('home');
    });
}

// Botón de cerrar (X) en la vista de trading
const btnCloseTrading = document.getElementById('btn-close-trading');
if (btnCloseTrading) {
    btnCloseTrading.addEventListener('click', () => {
        const resultBanner = document.getElementById('trade-result-banner');
        if (resultBanner && !resultBanner.classList.contains('hidden')) {
            navigateTo('home');
        }
    });
}

// ==========================================
// 5. BOTÓN COPIAR ID
// ==========================================
const btnCopyId = document.getElementById('btn-copy-id');
if (btnCopyId) {
    btnCopyId.addEventListener('click', () => {
        const userId = document.getElementById('user-id') ? document.getElementById('user-id').innerText : '12345678';
        navigator.clipboard.writeText(userId).then(() => {
            showToast('ID copiado al portapapeles');
        }).catch(() => {
            showToast('Error al copiar');
        });
    });
}

// ==========================================
// 6. TOAST (Mensajes flotantes)
// ==========================================
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ==========================================
// 7. BOTONES DE DEPÓSITO Y RETIRO
// ==========================================
const btnGoDeposit = document.getElementById('btn-go-deposit');
if (btnGoDeposit) {
    btnGoDeposit.addEventListener('click', () => navigateTo('deposit'));
}

const btnGoWithdraw = document.getElementById('btn-go-withdraw');
if (btnGoWithdraw) {
    btnGoWithdraw.addEventListener('click', () => {
        // Aquí luego pondremos la validación del depósito
        navigateTo('withdraw');
    });
        }
