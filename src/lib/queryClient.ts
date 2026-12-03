// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "../api/errors";

// SATU QueryClient untuk seluruh aplikasi: di sinilah cache hidup. Dibuat di luar komponen supaya tidak
// dibuat ulang (dan cache-nya hilang) setiap kali komponen dirender.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // data dianggap segar selama 30 detik (dibahas Selasa)
      retry: (jumlahGagal, error) => {
        // Kesalahan klien (4xx) hasilnya SAMA bila diulang, jadi jangan diulang
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
        // Jaringan putus (status 0) atau 5xx mungkin hanya sementara: coba paling banyak 2 kali lagi
        return jumlahGagal < 2;
      },
    },
  },
});
