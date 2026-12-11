import { useEffect, useState } from "react";
import { adalahGelap, adalahTema, bacaTema, simpanTema, type Tema } from "../../utils/tema";

// Pilihan tema: ikuti sistem / terang / gelap. Elemen <select> bawaan: bisa dipakai penuh dengan keyboard dan dibaca pembaca layar.
export default function PilihTema() {
  const [tema, setTema] = useState<Tema>(bacaTema); // nilai awal dibaca sekali dari penyimpanan

  // Menyamakan kelas "dark" di <html> dengan pilihan. Skrip di index.html sudah memasangnya sebelum React berjalan;
  // efek ini menangani perubahan pilihan dan perubahan pengaturan sistem saat halaman terbuka.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const terapkan = () => document.documentElement.classList.toggle("dark", adalahGelap(tema, mq.matches));
    terapkan();
    mq.addEventListener("change", terapkan);
    return () => mq.removeEventListener("change", terapkan); // cleanup, seperti Minggu 18
  }, [tema]);

  function ubah(nilai: string) {
    if (adalahTema(nilai)) {
      setTema(nilai);
      simpanTema(nilai);
    }
  }

  return (
    <label className="px-3 text-sm md:px-0">
      <span className="sr-only">Tema tampilan</span>
      <select
        value={tema}
        onChange={(e) => ubah(e.target.value)}
        className="rounded-md border border-slate-500 bg-white px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand dark:border-slate-400 dark:bg-slate-800 dark:focus-visible:outline-blue-300"
      >
        <option value="sistem">Ikuti sistem</option>
        <option value="terang">Terang</option>
        <option value="gelap">Gelap</option>
      </select>
    </label>
  );
}
