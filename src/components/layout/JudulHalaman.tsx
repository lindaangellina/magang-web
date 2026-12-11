interface JudulHalamanProps {
  judul: string;
}

// React 19 memindahkan <title> yang dirender di komponen mana pun ke <head>. Tiap halaman perlu judul sendiri:
// di aplikasi satu halaman, pindah rute tidak memuat ulang dokumen, jadi judul inilah yang diumumkan pembaca layar
// dan muncul di tab dan riwayat (WCAG 2.4.2).
export default function JudulHalaman({ judul }: JudulHalamanProps) {
  return <title>{`${judul} | Jurnal Magang`}</title>;
}
