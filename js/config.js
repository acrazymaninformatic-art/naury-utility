/* ==========================================================================
   Configuración de la web (edita solo este archivo)
   Naury Utility es GRATIS: se desbloquea con 5 invitaciones verificadas en Discord
   (rol de recompensa del bot). No hay pagos.
   ========================================================================== */
window.NAURY_CONFIG = {
    links: {
        discord: 'https://discord.gg/ffsYNMg9zA',   // invitación permanente del servidor
        // La descarga pasa SIEMPRE por la web: hay que iniciar sesión con Discord en download.html.
        download: 'https://acrazymaninformatic-art.github.io/naury-utility/download.html',
    },
    // Descarga protegida: el backend valida la sesión de Discord (y VPN/proxy) y entrega el instalador.
    backend: 'https://backend-seven-gray-99.vercel.app',
    discordClientId: '1530348728572186635',
    // Datos del titular (LSSI art. 10 y RGPD art. 13). Se muestran en Aviso legal, Términos y Privacidad.
    legal: {
        owner: '',          // nombre y apellidos, o razón social
        taxId: '',          // NIF / DNI / CIF
        address: '',        // domicilio completo
        email: '',          // correo de contacto y de privacidad
        country: 'Spain',
        registry: '',       // solo si es sociedad: datos del Registro Mercantil
        updated: '2026-12-02',
    },
};
