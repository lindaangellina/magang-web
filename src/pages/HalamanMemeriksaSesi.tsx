import appStyles from "../App.module.css";

// Tampil sekejap saat aplikasi dibuka, selagi menanyakan ke server apakah ada sesi yang masih berlaku.
// Tanpa layar ini, pengguna yang sebenarnya sudah login akan sekejap dilempar ke halaman login (kedip).
export default function HalamanMemeriksaSesi() {
  return (
    <div className={appStyles.halaman}>
      <main className={appStyles.utama}>
        <p role="status">Memeriksa sesi...</p>
      </main>
    </div>
  );
}
