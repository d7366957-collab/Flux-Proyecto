const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }

// --- NAVEGACIÓN ---
function navigateTo(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');
    
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (screenId === 'screen-home') document.querySelector('.nav-item[data-target="screen-home"]')?.classList.add('active');
    if (screenId === 'screen-referrals') document.querySelector('.nav-item[data-target="screen-referrals"]')?.classList.add('active');
    if (screenId === 'screen-ranking') document.querySelector('.nav-item[data-target="screen-ranking"]')?.classList.add('active');
    if (screenId === 'screen-wallet' || screenId === 'screen-deposit' || screenId === 'screen-withdraw') {
        document.querySelector('.nav-item[data-target="screen-wallet"]')?.classList.add('active');
    }
    window.scrollTo(0, 0);
}

document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.target));
});

document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.target));
});

document.getElementById('btn-go-deposit')?.addEventListener('click', () => navigateTo('screen-deposit'));
document.getElementById('btn-go-withdraw')?.addEventListener('click', () => navigateTo('screen-withdraw'));

// --- MODAL OPERAR (10 Segundos) ---
let opTimer;
function startOperation() {
    const modal = document.getElementById('modal-operation');
    const progress = document.getElementById('op-progress-circle');
    const percentText = document.getElementById('op-percent-text');
    
    modal.classList.remove('hidden');
    document.getElementById('op-profit-banner').classList.add('hidden');
    document.getElementById('btn-close-op-modal').classList.add('hidden');
    
    // Resetear pasos
    document.querySelectorAll('.op-step-item').forEach(step => {
        step.classList.remove('active', 'done');
        step.querySelector('.step-state').innerText = 'Pendiente';
    });

    let progressVal = 0;
    const circumference = 389.55;

    clearInterval(opTimer);
    opTimer = setInterval(() => {
        progressVal += 1;
        progress.style.strokeDashoffset = circumference - (progressVal / 100) * circumference;
        percentText.innerText = `${progressVal}%`;

        if (progressVal === 25) setStep(2);
        if (progressVal === 50) setStep(3);
        if (progressVal === 75) setStep(4);

        if (progressVal >= 100) {
            clearInterval(opTimer);
            finishOperation();
        }
    }, 100);
}

function setStep(stepNum) {
    const prev = document.getElementById(`op-step-${stepNum - 1}`);
    if (prev) { prev.classList.remove('active'); prev.classList.add('done'); prev.querySelector('.step-state').innerText = 'Completado'; }
    const curr = document.getElementById(`op-step-${stepNum}`);
    if (curr) { curr.classList.add('active'); curr.querySelector('.step-state').innerText = 'En proceso...'; }
}

function finishOperation() {
    document.getElementById('op-profit-amount').innerText = '+0.13 USDT';
    document.getElementById('op-profit-banner').classList.remove('hidden');
    document.getElementById('op-status-headline').innerText = '¡Operación Exitosa!';
    document.getElementById('btn-close-op-modal').classList.remove('hidden');
    
    const last = document.getElementById('op-step-4');
    last.classList.remove('active'); last.classList.add('done'); last.querySelector('.step-state').innerText = 'Completado';
}

document.getElementById('btn-execute-trade')?.addEventListener('click', startOperation);
document.getElementById('btn-close-op-modal')?.addEventListener('click', () => {
    document.getElementById('modal-operation').classList.add('hidden');
    navigateTo('screen-home');
});
