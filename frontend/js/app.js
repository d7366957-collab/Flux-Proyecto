// ==========================================
// INICIALIZACIÓN Y TELEGRAM SDK
// ==========================================
const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#020408');
    tg.setBackgroundColor?.('#020408');
}

// ==========================================
// NAVEGACIÓN ENTRE PANTALLAS
// ==========================================
function navigateTo(screenId) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    
    // Mostrar la pantalla seleccionada
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');

    // Actualizar el menú inferior
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    if (screenId === 'screen-home') {
        document.querySelector('.nav-item[data-target="screen-home"]')?.classList.add('active');
    } else if (screenId === 'screen-wallet' || screenId === 'screen-deposit' || screenId === 'screen-withdraw') {
        document.querySelector('.nav-item[data-target="screen-wallet"]')?.classList.add('active');
    } else if (screenId === 'screen-referrals') {
        document.querySelector('.nav-item[data-target="screen-referrals"]')?.classList.add('active');
    } else if (screenId === 'screen-ranking') {
        document.querySelector('.nav-item[data-target="screen-ranking"]')?.classList.add('active');
    }

    window.scrollTo(0, 0);
}

// Conectar los botones del menú inferior
document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        if (target) navigateTo(target);
    });
});

// Conectar los botones de "Volver" (flechas)
document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        if (target) navigateTo(target);
    });
});

// Conectar los botones de Depositar y Retirar en la Billetera
document.getElementById('btn-go-deposit')?.addEventListener('click', () => navigateTo('screen-deposit'));
document.getElementById('btn-go-withdraw')?.addEventListener('click', () => navigateTo('screen-withdraw'));


// ==========================================
// LÓGICA DEL MODAL DE OPERACIÓN (10 Segundos)
// ==========================================
let opTimer;

function startOperation() {
    const modal = document.getElementById('modal-operation');
    const progress = document.getElementById('op-progress-circle');
    const percentText = document.getElementById('op-percent-text');
    
    // Mostrar modal y resetear estado
    modal.classList.remove('hidden');
    document.getElementById('op-profit-banner').classList.add('hidden');
    document.getElementById('btn-close-op-modal').classList.add('hidden');
    document.getElementById('op-status-headline').innerText = 'Analizando mercado...';
    
    // Resetear pasos
    document.querySelectorAll('.op-step-item').forEach(step => {
        step.classList.remove('active', 'done');
        step.querySelector('.step-state').innerText = 'Pendiente';
    });

    let progressVal = 0;
    const circumference = 389.55; // 2 * PI * 62

    clearInterval(opTimer);
    opTimer = setInterval(() => {
        progressVal += 1; // Incrementa 1% cada 100ms (10 segundos en total)
        
        // Actualizar anillo y texto
        progress.style.strokeDashoffset = circumference - (progressVal / 100) * circumference;
        percentText.innerText = `${progressVal}%`;

        // Cambiar pasos según el progreso
        if (progressVal === 25) setStep(2);
        if (progressVal === 50) setStep(3);
        if (progressVal === 75) setStep(4);

        // Finalizar
        if (progressVal >= 100) {
            clearInterval(opTimer);
            finishOperation();
        }
    }, 100);
}

function setStep(stepNum) {
    // Marcar paso anterior como completado
    const prev = document.getElementById(`op-step-${stepNum - 1}`);
    if (prev) { 
        prev.classList.remove('active'); 
        prev.classList.add('done'); 
        prev.querySelector('.step-state').innerText = 'Completado'; 
    }
    
    // Activar paso actual
    const curr = document.getElementById(`op-step-${stepNum}`);
    if (curr) { 
        curr.classList.add('active'); 
        curr.querySelector('.step-state').innerText = 'En proceso...'; 
    }
}

function finishOperation() {
    // Mostrar resultado
    document.getElementById('op-profit-amount').innerText = '+0.13 USDT';
    document.getElementById('op-profit-banner').classList.remove('hidden');
    document.getElementById('op-status-headline').innerText = '¡Operación Exitosa!';
    document.getElementById('btn-close-op-modal').classList.remove('hidden');
    
    // Marcar último paso
    const last = document.getElementById('op-step-4');
    last.classList.remove('active'); 
    last.classList.add('done'); 
    last.querySelector('.step-state').innerText = 'Completado';
}

// Conectar el botón de OPERAR (Tanto el del Home como el del Modal)
document.getElementById('btn-execute-trade')?.addEventListener('click', startOperation);

// Conectar el botón de cerrar el modal
document.getElementById('btn-close-op-modal')?.addEventListener('click', () => {
    document.getElementById('modal-operation').classList.add('hidden');
    navigateTo('screen-home');
});
