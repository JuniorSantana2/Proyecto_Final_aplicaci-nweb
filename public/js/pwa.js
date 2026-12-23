const instalar = document.getElementById('instalar');
let solicitudInstalacion;
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(console.error);
}
window.addEventListener('beforeinstallprompt', evento => {
    evento.preventDefault();
    solicitudInstalacion = evento;
    instalar.hidden = false;
});
instalar.addEventListener('click', async () => {
    if (!solicitudInstalacion) return;
    await solicitudInstalacion.prompt();
    solicitudInstalacion = null;
    instalar.hidden = true;
});
window.addEventListener('appinstalled', () => { instalar.hidden = true; });
function actualizarConexion() {
    const estado = document.getElementById('estadoConexion');
    if (estado) estado.textContent = navigator.onLine ?
        'Red disponible. La API requiere el servidor activo.' : 'Sin conexión a la red.';
}
window.addEventListener('online', actualizarConexion);
window.addEventListener('offline', actualizarConexion);
actualizarConexion();
