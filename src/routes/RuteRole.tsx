// src/routes/RuteRole.tsx
import { Navigate, Outlet } from "react-router";
import type { Peran } from "../auth/context";
import { useAuth } from "../auth/useAuth";

interface RuteRoleProps {
  peran: readonly Peran[]; // peran yang boleh masuk
}

// Penjaga kedua, di dalam RutePrivat. INGAT: ini hanya soal pengalaman pengguna (UX); penegakan sesungguhnya di server.
export default function RuteRole({ peran }: RuteRoleProps) {
  const { auth } = useAuth();

  // RutePrivat sudah memastikan status "masuk"; guard ini untuk TypeScript dan kehati-hatian
  if (auth.status !== "masuk") return null;

  if (!peran.includes(auth.pengguna.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
