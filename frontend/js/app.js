// Inicializar Telegram WebApp
const tg = window.Telegram?.WebApp;
if (tg) tg.expand();

// Función para cambiar entre pantallas
function switchView(viewId) {
    // Ocultar todas las pantallas
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    // Mostrar la seleccionada
    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) targetView.classList.add('active');
    
    // Actualizar la barra de navegación inferior
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if(viewId === 'home') document.getElementById('nav-home').classList.add('active');
    if(viewId === 'wallet') document.getElementById('nav-wallet').classList.add('active');
}

// Función para copiar la dirección de depósito
function copyAddress() {
    const address = document.getElementById('depositAddress').innerText;
    navigator.clipboard.writeText(address).then(() => {
        alert('Dirección copiada al portapapeles');
    });
}

// Abrir modal de operación
function openOperationModal() {
    const modal = document.getElementById('modal-operation');
    const progress = document.getElementById('op-progress');
    const result = document.getElementById('op-result');
    const title = document.getElementById('modalTitle');

    modal.classList.add('active');
    progress.classList.remove('hidden');
    result.classList.add('hidden');
    title.innerText = "Analizando mercado...";

    // Lógica de los 10 segundos (Simulando pasos)
    // Aquí luego conectaremos con la API real
    setTimeout(() => { title.innerText = "Abriendo operaciones..."; }, 3000);
    setTimeout(() => { title.innerText = "Cerrando operaciones..."; }, 6000);
    setTimeout(() => { title.innerText = "Calculando ganancias..."; }, 8000);
    setTimeout(() => { 
        // Mostrar pantalla de resultado
        progress.classList.add('hidden');
        result.classList.remove('hidden');
    }, 10000);
}

// Cerrar modal de operación
function closeOperationModal() {
    document.getElementById('modal-operation').classList.remove('active');
}

// Función para el sidebar (Menú hamburguesa - Luego se implementa)
function toggleSidebar() {
    console.log("Sidebar clicked");
}
