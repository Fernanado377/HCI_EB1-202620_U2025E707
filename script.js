document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Interacción de Búsqueda ---
    const searchBar = document.getElementById('searchBar');
    const searchExpanded = document.querySelector('.search-expanded');
    searchBar.addEventListener('click', () => {
        searchBar.style.display = 'none';
        searchExpanded.style.display = 'flex';
        searchExpanded.querySelector('input').focus(); // Enfocar el primer input
    });

    // --- 2 y 9. Selección de Segmentos y Recomendaciones ---
    const segments = document.querySelectorAll('.segment');
    const alertsList = document.getElementById('routesList').children;

    segments.forEach(segment => {
        segment.addEventListener('click', () => {
            // Quitar clase activa de todos
            segments.forEach(s => s.classList.remove('active'));
            // Agregar clase activa al seleccionado
            segment.classList.add('active');

            // Simular carga al cambiar de segmento
            showLoading();

            // Actualizar alertas visibles según el tipo
            const type = segment.getAttribute('data-type');
            for (let alert of alertsList) {
                if (alert.classList.contains(`${type}-alert`)) {
                    alert.style.display = 'block';
                } else {
                    alert.style.display = 'none';
                }
            }
        });
    });

    // --- 4. Modo Manos Ocupadas (Activado por Voz Simulado) ---
    const btnVoice = document.getElementById('btnVoiceCommand');
    btnVoice.addEventListener('click', () => {
        alert("Modo de voz activado. Di 'Llévame al centro' o 'Cancelar'. (Simulado)");
        // Aquí se integraría la Web Speech API real
    });

    // --- 6. Pop-up de Cargando ---
    function showLoading() {
        const loader = document.querySelector('.loading-overlay');
        loader.style.display = 'flex';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 1500); // Simular 1.5 segundos de carga
    }

    // --- 7. Sistema Inclusivo (Simulado al iniciar viaje) ---
    const btnStartTrip = document.getElementById('btnStartTrip');
    const popupAccessibility = document.getElementById('accessibilityPopup');
    const btnClosePopup = document.querySelector('.btn-close-popup');

    btnStartTrip.addEventListener('click', () => {
        // Al iniciar el viaje, comprobar si el destino es inclusivo.
        // (Aquí iría la lógica de la base de datos)
        // Mostramos el pop-up para este ejemplo.
        popupAccessibility.style.display = 'flex';
    });

    btnClosePopup.addEventListener('click', () => {
        popupAccessibility.style.display = 'none';
    });

    // --- 8. Modo de un Solo Uso ---
    const chkSingleUse = document.getElementById('chkSingleUse');
    chkSingleUse.addEventListener('change', () => {
        if (chkSingleUse.checked) {
            alert("Modo de un solo uso activado. Al cerrar la sesión se borrarán los datos de ubicación y pago.");
        }
    });

    // Simular carga inicial al cargar la página
    showLoading();

});
