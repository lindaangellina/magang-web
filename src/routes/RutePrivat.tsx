// src/routes/RutePrivat.tsx
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/useAuth";
import HalamanGalatSesi from "../pages/HalamanGalatSesi";
import HalamanMemeriksaSesi from "../pages/HalamanMemeriksaSesi";

// Penjaga pintu: semua rute di bawahnya butuh login. Empat keadaan auth, empat jawaban.
export default function RutePrivat() {
  const { auth } = useAuth();
  const lokasi = useLocation();

  switch (auth.status) {
    case "memeriksa":
      return <HalamanMemeriksaSesi />; // jangan lempar ke login dulu: pengguna yang sudah login akan kedip

    case "galat":
      return <HalamanGalatSesi error={auth.error} />; // server bermasalah, BUKAN belum login: tawarkan "Muat ulang"

    case "keluar":
      // Ingat halaman yang dituju (termasuk ?halaman=2) agar bisa kembali setelah login.
      // Kecuali pengguna sendiri menekan Keluar: akun berikutnya yang login di komputer ini tidak boleh mewarisi halaman akun sebelumnya.
      return (
        <Navigate
          to="/login"
          replace
          state={auth.alasan === "keluar" ? undefined : { dari: lokasi.pathname + lokasi.search }}
        />
      );

    case "masuk":
      return <Outlet />;
  }
}
