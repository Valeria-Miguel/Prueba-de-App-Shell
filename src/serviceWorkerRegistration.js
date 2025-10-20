

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
    window.location.hostname === '[::1]' ||
    window.location.hostname.match(/^127(?:\.[0-9]+){0,2}\.[0-9]+$/)
);

//registra el service worker si esta soportado por el navegador
export function register() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const swUrl = '/serviceWorker.js';
      navigator.serviceWorker
        .register(swUrl)
        .then(registration => {
          console.log('Service Worker registrado:', registration);
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    console.log('Nuevo contenido disponible, recarga para actualizar.');
                  } else {
                    console.log('Contenido cacheado para uso offline.');
                  }
                }
              };
            }
          };
        })
        .catch(error => {
          console.error('Error registrando Service Worker:', error);
        });
    });
  } else {
    console.log('Service Worker no soportado en este navegador.');
  }
}


//registra un service worker valido y maneja actualizaciones
function registerValidSW(swUrl, config) {
  navigator.serviceWorker
    .register(swUrl)
    .then(registration => {
      registration.onupdatefound = () => {
        const installingWorker = registration.installing;
        if (installingWorker == null) {
          return;
        }
        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              console.log(
                'New content is available and will be used when all ' +
                  'tabs for this page are closed. See https://cra.link/PWA.'
              );

              if (config && config.onUpdate) {
                config.onUpdate(registration);
              }
            } else {
              console.log('Content is cached for offline use.');
              if (config && config.onSuccess) {
                config.onSuccess(registration);
              }
            }
          }
        };
      };
    })
    .catch(error => {
      console.error('Error during service worker registration:', error);
    });
}

//verifica si el service worker es válido y lo registra, o recarga la página si no se encuentra
function checkValidServiceWorker(swUrl, config) {
  //verifica si se puede encontrar el service worker. si no, recarga la página
  fetch(swUrl, {
    headers: { 'Service-Worker': 'script' },
  })
    .then(response => {
      //asegura que el service worker exista y que realmente se esté obteniendo un archivo JS
      const contentType = response.headers.get('content-type');
      if (
        response.status === 404 ||
        (contentType != null && contentType.indexOf('javascript') === -1)
      ) {
        //no se encontró el service worker. probablemente sea una aplicación diferente. recarga la página
        navigator.serviceWorker.ready.then(registration => {
          registration.unregister().then(() => {
            window.location.reload();
          });
        });
      } else {
        //service worker encontrado. procede normalmente
        registerValidSW(swUrl, config);
      }
    })
    .catch(() => {
      console.log('No se encontró conexión a internet. La aplicación está funcionando en modo offline.');
    });
}

//desregistra el service worker si está soportado
export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then(registration => {
        registration.unregister();
      })
      .catch(error => {
        console.error('Error desregistrando Service Worker:', error);
      });
  }
}
