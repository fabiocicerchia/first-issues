// Service-worker cleanup.
//
// CRA generated a workbox service worker at build time and shipped this module
// to register or unregister it. index.jsx has always called unregister(), so
// the register() half was dead code — and under Vite there is no generated
// service-worker.js for it to point at, nor a process.env.PUBLIC_URL to build
// the URL from. It is gone.
//
// unregister() stays, and matters: a browser that visited an earlier CRA build
// of this app may still hold a registered worker serving the old bundle from
// cache. This is what tears it down.

export function unregister() {
  if (!("serviceWorker" in navigator)) return;

  navigator.serviceWorker.ready
    .then((registration) => registration.unregister())
    .catch((error) => {
      console.error(error.message);
    });
}
