// src/test/setup.ts: dijalankan Vitest sebelum setiap file tes (lihat setupFiles di vite.config.ts)
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup(); // globals tidak dinyalakan, jadi pembersihan DOM antar tes dipanggil sendiri
  localStorage.clear(); // tidak ada state yang bocor dari satu tes ke tes berikutnya
});

// jsdom tidak punya matchMedia (dipakai PilihTema di Minggu 22), jadi dibuatkan tiruan yang selalu "tidak cocok"
if (typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
