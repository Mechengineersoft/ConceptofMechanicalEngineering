// Registers the service worker for offline app-shell caching. Safe no-op if
// the browser doesn't support it or in dev (Vite dev server + SW can conflict,
// so this only registers in production builds).
export function registerServiceWorker() {
  if ("serviceWorker" in navigator && import.meta.env.PROD) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("SW registration failed:", err));
    });
  }
}
