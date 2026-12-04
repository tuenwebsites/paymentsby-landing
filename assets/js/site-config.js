/* Payments by SITE — variables de publicación.
   Cambia aquí los datos operativos sin reconstruir el HTML. */
window.PBS_CONFIG = {
  EMAIL: 'admon@enfa.digital',

  /* WhatsApp de ventas, definitivo (4 dic 2026). Formato internacional sin «+».
     Enlace: https://wa.me/5215556208890 */
  WHATSAPP_NUMBER: '5215556208890',
  WHATSAPP_TEXT: 'Hola, quiero conocer Payments by SITE para los pagos de mi empresa.',

  /* FormSubmit (compatible con GitHub Pages). Las solicitudes llegan a admon@enfa.digital.
     ACTIVACIÓN: FormSubmit envía un correo de confirmación a esa bandeja con el primer
     envío real. Hasta que se confirme, no se entregan los mensajes.
     No se ha activado ni se ha enviado ningún formulario de prueba desde este paquete.
     Si cambias de proveedor (p. ej. Formspree), sustituye solo esta URL. */
  FORM_ENDPOINT: 'https://formsubmit.co/ajax/admon@enfa.digital',

  /* Confirmado 4 dic 2026. Solo se usa como enlace de «Iniciar sesión». No abrir desde el armado. */
  LOGIN_URL: 'https://portal.site-payments-api.com',

  /* Borrador para revisión legal. */
  PRIVACY_URL: '/aviso-de-privacidad/',

  /* PENDIENTE. Sin página hasta tener el texto aprobado. */
  TERMS_URL: ''
};

(function (C) {
  if (!C) return;
  function waHref(text) {
    if (!C.WHATSAPP_NUMBER) return '';
    var t = text || C.WHATSAPP_TEXT || '';
    return 'https://wa.me/' + C.WHATSAPP_NUMBER + (t ? ('?text=' + encodeURIComponent(t)) : '');
  }
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('a[data-wa], a.btn-wa, a.lp-wa').forEach(function (a) {
      var href = waHref(a.getAttribute('data-wa-text') || C.WHATSAPP_TEXT);
      if (href) a.href = href;
      else a.setAttribute('hidden', '');
    });
    if (C.EMAIL) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
        if (!a.getAttribute('data-keep-mailto')) a.href = 'mailto:' + C.EMAIL;
      });
    }
    if (C.LOGIN_URL) {
      document.querySelectorAll('a.login, a.mm-login').forEach(function (a) {
        a.href = C.LOGIN_URL;
        a.removeAttribute('aria-disabled');
        a.removeAttribute('data-login-pending');
      });
    }
    if (C.FORM_ENDPOINT) {
      document.querySelectorAll('form[data-endpoint]').forEach(function (f) {
        f.setAttribute('data-endpoint', C.FORM_ENDPOINT);
      });
    }
    if (C.PRIVACY_URL) {
      document.querySelectorAll('a[data-privacy], .lf-priv a').forEach(function (a) {
        a.href = C.PRIVACY_URL;
      });
    }
  });
}(window.PBS_CONFIG));
