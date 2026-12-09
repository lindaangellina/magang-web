import { Outlet } from "react-router";
import AppShell from "./AppShell";

// Rute LAYOUT: membungkus semua halaman yang butuh login dengan kerangka yang sama (header, menu, konten).
// Dipasang di dalam RutePrivat, bukan di halaman login.
export default function LayoutAplikasi() {
  return (
    <AppShell>
      <Outlet /> {/* tempat halaman anak ditampilkan */}
    </AppShell>
  );
}
