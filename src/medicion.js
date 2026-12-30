// Google Analytics 4: propiedad «Lukas Beeckman». Solo mide en el dominio público.
const ID = 'G-G761CCJJPB';

if (location.hostname === 'lukas-beeckman.nni.ai') {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const etiqueta = document.createElement('script');
  etiqueta.async = true;
  etiqueta.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(etiqueta);

  const canales = [['https://wa.me/', 'whatsapp'], ['mailto:', 'correo'], ['tel:', 'telefono']];

  // El enlace de WhatsApp lleva el código postal del comprador: solo se envían la obra y el canal.
  document.addEventListener('click', (e) => {
    const enlace = e.target.closest?.('a[href]');
    if (!enlace) return;
    if (enlace.matches('[data-comprar], [data-comprar-visor]')) {
      const obra = enlace.closest('.obra')?.dataset.titulo ?? document.querySelector('.visor-pie b')?.textContent;
      window.gtag('event', 'quiero_comprar', { obra });
      return;
    }
    const canal = canales.find(([inicio]) => enlace.href.startsWith(inicio))?.[1];
    if (!canal) return;
    const obra = enlace.closest('#canal') ? document.querySelector('#t-canal').textContent : 'general';
    window.gtag('event', `contacto_${canal}`, { obra });
  }, true);
}
