// Adaptasi runtime website: di Muse main.tsx memakai QueryClient SDK Space
// dan root khusus Space; di website QueryClient biasa + PWA service worker.
// Komponen App dan seluruh UI adalah file asli Space, tidak diubah tampilannya.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);

// Status bar menyatu dengan latar aplikasi: theme-color selalu sama dengan
// --bg (terang #f3f0fc, gelap #191427), mengikuti mode HP saat berubah,
// jadi tidak ada strip warna asing di atas Beranda.
const modeGelap = window.matchMedia("(prefers-color-scheme: dark)");
const samakanStatusBar = () => {
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) =>
    m.setAttribute("content", modeGelap.matches ? "#191427" : "#f3f0fc"));
};
samakanStatusBar();
modeGelap.addEventListener?.("change", samakanStatusBar);

// PWA: service worker untuk offline + tangkap prompt install Chrome.
if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    }).catch(() => {
      // Offline tidak tersedia (mis. bukan HTTPS) — aplikasi tetap jalan online.
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  (window as unknown as Record<string, unknown>).__bpInstallPrompt = event;
});
