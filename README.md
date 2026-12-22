# magang-web

Aplikasi **Jurnal Interaktif** untuk peserta magang, dibangun dengan React + TypeScript + Vite. Ini proyek Fase 3 yang dikerjakan terpisah dari backend (`api-magang`). Di Minggu 18 aplikasi belum memakai API: semua data disimpan di state React dan `localStorage`. Pemanggilan API menyusul di Minggu 19.

## Menjalankan

Syarat: Node.js 22 LTS atau lebih baru.

```bash
git clone https://github.com/lindaangellina/magang-web.git
cd magang-web
npm install
npm run dev       # dev server di http://localhost:5173
npm run lint      # periksa gaya kode (ESLint)
npm run build     # periksa tipe (tsc) lalu bangun versi produksi ke dist/
npm run preview   # jalankan hasil build di http://localhost:4173
```

Catatan versi: TypeScript dipasang di 5.9 (`typescript@~5.9.0`) karena TypeScript 7 bentrok dengan `typescript-eslint`.

Halaman latihan harian dan galeri komponen dibuka lewat `?halaman=galeri`, `latihan`, `latihan-selasa`, `latihan-rabu`, atau `latihan-kamis`.

## Fitur

1. **Tambah jurnal** lewat formulir terkontrol dengan validasi di sisi klien (kegiatan 10 sampai 2000 karakter, link harus http/https). Hambatan dan link yang kosong disimpan sebagai `null`.
2. **Hapus jurnal dengan konfirmasi dua langkah**: tombol "Hapus" berubah menjadi "Yakin? [Ya] [Batal]". Status konfirmasi adalah state lokal di `JurnalCard`.
3. **Saklar peran Peserta/Mentor** (state di `App`). Hanya mode Mentor yang menampilkan tombol "Review", yang membuka panel catatan. Aturannya sama dengan `ReviewJurnalDto` di API: status "sudah" **wajib** disertai catatan minimal 5 karakter; mentor boleh mengembalikan ke "belum" dengan catatan opsional. Catatan tampil di kartu.
4. **Filter status** dan **pencarian** dengan debounce 300 ms.
5. **Pintasan `/`** memindahkan fokus ke kolom pencarian (listener dibersihkan saat komponen dilepas).
6. **Ringkasan** (total, sudah, belum) dihitung dari data, tidak disimpan.
7. **Persistensi** lewat hook `useLocalStorage` dengan type guard, sehingga data rusak di localStorage tidak membuat aplikasi crash.
8. **Judul tab** menampilkan jumlah jurnal yang belum direview.
9. **Dua keadaan kosong** yang berbeda: belum ada jurnal sama sekali, dan tidak ada hasil untuk filter/pencarian.

Bonus: draf formulir tersimpan di localStorage (`draf-jurnal-v1`) dan hilang setelah jurnal disimpan; pengurutan terbaru/terlama.

## Struktur Folder

```
src/
├── components/
│   ├── ui/          Button, Alert, Kartu, Badge (generik, tidak tahu soal data aplikasi)
│   ├── jurnal/      FormJurnal, DaftarJurnal, JurnalCard, PanelReview, RingkasanJurnal,
│   │                StatusBadge, PencarianJurnal, FilterJurnal, UrutanJurnal, DetailLampiran
│   ├── layout/      Header, SaklarPeran
│   └── profil/      FormProfil (latihan Rabu)
├── hooks/           useLocalStorage, usePenundaan
├── data/            data tiruan awal
├── types/           peserta.ts, jurnal.ts
├── utils/           cx, format, validasiJurnal, guard, jurnal, daftar
├── App.tsx          pemilik state, menyusun halaman
└── main.tsx
```

## Keputusan Desain

1. **State dimiliki oleh satu komponen paling atas yang membutuhkannya.** Daftar jurnal, filter, kata kunci, urutan, dan peran ada di `App` (dipakai banyak komponen). State yang hanya dipakai satu kartu (detail terbuka, konfirmasi hapus, panel review terbuka) tinggal di `JurnalCard`, dan isi catatan review tinggal di `PanelReview`.
2. **Data turunan tidak disimpan.** Jurnal tampil, ringkasan, jumlah belum direview, dan urutan dihitung saat render dari state. Hanya data sumber yang jadi state, sehingga tidak ada dua sumber kebenaran yang bisa berbeda.
3. **Aturan bisnis ada di fungsi murni.** `validasiFormJurnal`, `validasiReview`, dan `urutkanJurnal` ada di `utils`, tidak bergantung pada React, dan komponen hanya memanggilnya.
4. **Data dari luar dianggap tidak tepercaya.** localStorage dibaca lewat `JSON.parse` ke `unknown`, lalu diperiksa type guard (`adalahDaftarJurnal`, `adalahFormJurnalState`); bentuk salah memakai nilai awal. Tidak ada `any` dan tidak ada `as`.
5. **Komponen ui generik.** `Button`, `Alert`, `Badge`, `Kartu` tidak mengenal istilah jurnal, jadi bisa dipakai ulang.
6. **Aksesibilitas:** setiap kolom punya `label`, error memakai `role="alert"` dan `aria-describedby`, tombol buka/tutup memakai `aria-expanded` dan `aria-controls`, saklar peran memakai `aria-pressed`, dan fokus pertama pindah ke kolom yang error.

Keterbatasan: validasi di klien hanya untuk kenyamanan; keamanan sebenarnya tetap harus ditegakkan di server (API). Peran Mentor di sini hanya simulasi tampilan, bukan otorisasi sungguhan.

## Catatan Latihan Harian (Minggu 17)

Hasil percobaan dan jawaban soal Senin sampai Kamis.

## Catatan Minggu 17 Senin

### Soal 5: build dan preview

Hasil `npm run build`:

| File di `dist/`      | Ukuran    | Setelah gzip |
| -------------------- | --------- | ------------ |
| `index.html`         | 0.46 kB   | 0.29 kB      |
| `assets/index-*.css` | 1.91 kB   | 0.85 kB      |
| `assets/index-*.js`  | 220.07 kB | 68.84 kB     |

Dev server menyajikan kode apa adanya dengan HMR dan tanpa pemeriksaan tipe (port 5173). Build memeriksa tipe lebih dulu, menggabungkan dan memperkecil kode, dan hasilnya tidak punya HMR: perubahan di `App.tsx` baru terlihat di `npm run preview` (port 4173) setelah build ulang.

### Soal 6: tiga error JSX yang sengaja dibuat

| Error                                                           | Pesan yang muncul                                                                                                                                                           | Perbaikan                         |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Elemen bersebelahan tanpa pembungkus (menghapus `<>` dan `</>`) | Layar merah di browser dan terminal: `[PARSE_ERROR] Expected ',' or ')' but found 'Identifier'`                                                                             | Kembalikan Fragment `<> ... </>`  |
| Objek di dalam `{}` (`<p>{siswa}</p>`)                          | Halaman kosong; konsol: `Uncaught Error: Objects are not valid as a React child (found: object with keys {nama, sekolah})`                                                  | Ambil propertinya: `{siswa.nama}` |
| `class` bukan `className`                                       | VS Code: `ts(2322) Property 'class' does not exist ... Did you mean 'className'?`; konsol: `Invalid DOM property 'class'. Did you mean 'className'?` (halaman tetap tampil) | Ganti menjadi `className`         |

### Soal 8: jawaban

Pendekatan imperatif memerintahkan langkah demi langkah cara mengubah tampilan (membuat elemen, mengisi teks, lalu memasangnya), sedangkan pendekatan deklaratif seperti React hanya mendeskripsikan hasil akhirnya dan React yang mengurus langkahnya. Model mentalnya: tampilan = komponen(data), jadi saya cukup mengubah data dan React memperbarui layar secukupnya. Frontend dan backend dibuat sebagai dua aplikasi terpisah karena keduanya berjalan di tempat yang berbeda (browser pengguna dan server), punya tugas berbeda (menampilkan data dan menyediakan data), dan bisa dikembangkan, diuji, serta dipasang sendiri-sendiri. Keduanya berkomunikasi lewat HTTP dan JSON, itulah alasan API didokumentasikan dengan Swagger dan CORS disiapkan.

## Catatan Minggu 17 Selasa

### Struktur

```
src/
  components/   komponen (satu komponen per file, export default)
  types/        tipe (peserta.ts)
  data/         data tiruan (pesertaTiruan.ts)
  App.tsx       hanya menyusun halaman
```

Data tiruan ditaruh di `src/data` supaya `App.tsx` tetap hanya berisi penyusunan halaman, dan nanti mudah diganti dengan data asli dari API.

### Soal 2: tiga penolakan TypeScript

| Kesalahan                            | Pesan yang muncul                                                                                                                                                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fase="1"` (string, harusnya number) | `Type 'string' is not assignable to type 'number'.` ts(2322). Detail: `The expected type comes from property 'fase' which is declared here on type 'IntrinsicAttributes & PesertaRingkasProps'`                                                        |
| Prop tidak dikenal `umur={17}`       | `Type '{ nama: string; sekolah: string; fase: number; umur: number; }' is not assignable to type 'IntrinsicAttributes & PesertaRingkasProps'.` ts(2322). Detail: `Property 'umur' does not exist on type 'IntrinsicAttributes & PesertaRingkasProps'.` |
| Prop wajib `nama` tidak diberikan    | `Property 'nama' is missing in type '{ sekolah: string; fase: number; }' but required in type 'PesertaRingkasProps'.` ts(2741)                                                                                                                         |

Ketiganya ditolak di editor, sebelum aplikasi dijalankan.

### Soal 3: Pick vs Omit

`Pick<Peserta, "nama" | "sekolah" | "fase">` mengambil hanya field yang disebutkan. Saya pakai untuk `PesertaRingkas`, karena komponen itu cuma butuh tiga field.

`Omit<Peserta, "email">` mengambil semua field kecuali yang disebutkan. Saya pakai untuk `PesertaTanpaEmail`, karena komponen itu butuh hampir semua field dan hanya email yang tidak boleh ikut.

Kapan memilih yang mana:

- Pilih `Pick` kalau yang dibutuhkan hanya sedikit field.
- Pilih `Omit` kalau yang dibutuhkan hampir semua field dan hanya perlu membuang satu atau dua.

Perbedaan pentingnya: kalau nanti `Peserta` ditambah field baru, `Omit` otomatis ikut membawanya, jadi bisa tanpa sengaja menyertakan data sensitif. `Pick` tetap aman karena hanya mengambil field yang kita sebut sendiri.

### Soal 6: komponen murni

Komponen percobaan `NomorUrutTidakMurni` menaikkan variabel `urutan` yang ada di luar komponen setiap kali render. Dipakai tiga kali di dev (StrictMode), nomor yang tampil bukan 1, 2, 3 tetapi:

```
Nomor 2
Nomor 4
Nomor 6
```

Penyebabnya: StrictMode sengaja merender setiap komponen dua kali untuk membongkar efek samping, sehingga `urutan` naik dua kali per komponen. ESLint juga menolak pola ini (`react-hooks/globals`: `Cannot reassign variables declared outside of the component/hook`).

Perbaikannya `NomorUrut`, yang menerima `nomor` lewat props (`nomor={1}`). Komponen itu murni: props yang sama selalu menghasilkan tampilan yang sama, dan tidak mengubah apa pun di luar dirinya. File percobaan sudah dihapus dan tidak di-commit.

### Alur data (satu arah)

```
App
 └── Kartu (judul, children)
      └── PesertaCard (peserta, tampilkanEmail)
           └── InfoBaris (label, nilai)
```

Data hanya mengalir dari induk ke anak lewat props; anak hanya membaca props dan tidak mengubahnya.

## Catatan Minggu 17 Rabu

### Soal 1: peringatan key

Setelah `key={p.id}` dihapus dari `<li>` di `DaftarPeserta`, konsol browser menampilkan:

```
Each child in a list should have a unique "key" prop.

Check the render method of `DaftarPeserta`. See https://react.dev/link/warning-keys for more information.
```

Peringatan itu menunjuk `DaftarPeserta.tsx` baris 15 (`<li>` di dalam `.map`).

Diperbaiki dengan mengembalikan `key={p.id}`.

### Soal 2: keadaan kosong

`DaftarPeserta` memakai early return: kalau `peserta.length === 0`, komponen langsung mengembalikan `<p>Belum ada peserta.</p>`. Diuji dengan `<DaftarPeserta peserta={[]} />` di `App.tsx`.

### Soal 4: jebakan 0 &&

Dengan `{jumlah && <p>Total {jumlah} jurnal</p>}` dan `jumlah = 0`, yang tampil di layar adalah:

Angka `0` tampil sendiri sebagai satu baris di bawah "Total 4 jurnal", di kartu "Ringkasan Jurnal".

Penyebabnya: `0 && ...` menghasilkan angka `0`, dan React menampilkan angka 0 sebagai teks (berbeda dengan `false`, `null`, atau string kosong yang tidak tampil). Diperbaiki dengan perbandingan boolean: `{jumlah > 0 && <p>Total {jumlah} jurnal</p>}`.

### Soal 5: turunan data

`RingkasanJurnal` menghitung total, sudah direview, dan belum direview dengan `filter` langsung saat render dari props, tanpa menyimpan hasilnya di variabel terpisah di luar komponen. Kalau data berubah, hasilnya otomatis ikut berubah.

### Soal 6: urut tanpa merusak data

`JurnalTerbaru` mengurutkan salinan: `[...jurnal].sort(...)`. Buktinya, kartu "Jurnal (urutan asli)" di bawahnya tetap menampilkan urutan semula (id 1, 2, 3, 4), sedangkan kartu "Jurnal Terbaru" menampilkan id 4, 2, 3, 1.

### Soal 7: props union

`HasilJurnal` mendukung tiga status (`memuat`, `berhasil` dengan `data`, `gagal` dengan `pesan`), dan ketiganya diuji di `App.tsx`. Percobaan `<HasilJurnal status="berhasil" />` tanpa `data` ditolak TypeScript:

```
Type '{ status: "berhasil"; }' is not assignable to type 'IntrinsicAttributes & HasilJurnalProps'. ts(2322)
Property 'data' is missing in type '{ status: "berhasil"; }' but required in type '{ status: "berhasil"; data: Jurnal[]; }'.
'data' is declared here. (HasilJurnal.tsx, baris 7)
```

### Soal 8: kenapa key sebaiknya ID dari database, bukan indeks

Key dipakai React untuk mengenali item mana yang sama saat daftar berubah (ditambah, dihapus, atau diurutkan ulang). ID dari database melekat pada datanya sehingga tetap sama walaupun posisinya berpindah, sedangkan indeks menempel pada posisi. Kalau item pertama dihapus, item kedua berpindah ke indeks 0 dan React mengira itu item yang sama, sehingga kondisi seperti isi input bisa menempel di item yang salah. Karena itu key harus unik di antara saudaranya dan stabil, yaitu ID dari data, bukan indeks atau `Math.random()`.

## Catatan Minggu 17 Kamis

### Struktur komponen UI

```
src/
  index.css                  variabel desain (design token) dan gaya dasar
  utils/cx.ts                penggabung nama class
  components/
    ui/                      komponen dasar: Button, Alert, Badge, Kartu (masing-masing punya .module.css)
    jurnal/                  komponen khusus jurnal: StatusBadge, JurnalCard
  pages/GaleriKomponen.tsx   halaman sementara: semua varian komponen UI
```

### Soal 1: variabel desain

Warna, jari-jari, dan nilai lain ditulis sekali sebagai variabel di `:root` (`index.css`), lalu dipakai lewat `var(--warna-utama)`. Percobaan: saya mengubah `--warna-utama` dari `#2563eb` menjadi ungu (`#7c3aed`), dan tombol primary, tombol secondary, badge info, serta tautan ikut berubah warna tanpa saya menyentuh file komponennya satu per satu.

Manfaatnya: satu sumber kebenaran, jadi mengganti tema atau merek cukup mengubah satu tempat, tampilan seluruh aplikasi tetap konsisten, dan tidak ada warna yang tertinggal berbeda karena lupa diganti.

### Soal 2: Button

- `variant="ngasal"` ditolak TypeScript di editor:
  ```
  Type '"ngasal"' is not assignable to type '"primary" | "secondary" | "danger" | undefined'. ts(2322)
  The expected type comes from property 'variant' which is declared here on type 'IntrinsicAttributes & Omit<DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement...' (Button.tsx, baris 7)
  ```
- `Button` memakai `ComponentPropsWithoutRef<"button">`, jadi `disabled`, `onClick`, `type`, dan atribut tombol lain langsung bisa dipakai tanpa ditulis satu per satu.
- `type` bawaannya `button`, jadi tombol di dalam form tidak otomatis men-submit. Karena `{...rest}` ditaruh di akhir, pemakai bisa menimpanya dengan `type="submit"`. Buktinya di galeri: klik tombol bawaan tidak menulis apa-apa di konsol, klik tombol `type="submit"` menulis "form terkirim".

Varian berupa union string literal (bukan boolean `isPrimary`, `isDanger`) supaya nilai ngawur langsung error, dua varian tidak mungkin aktif bersamaan, dan autocomplete menampilkan semua pilihan.

### Soal 3 dan 4: Alert, Badge, Kartu, dan galeri

`Alert` (info, sukses, bahaya), `Badge` (netral, info, sukses, bahaya), dan `Kartu` dibuat dengan CSS Modules. `Alert` bahaya memakai `role="alert"`, sedangkan yang lain `role="status"`. `StatusBadge` memakai `Badge` (komposisi), jadi warna statusnya tidak ditulis ulang. Semua varian ditampilkan di halaman sementara `GaleriKomponen`.

CSS Modules membuat nama class otomatis unik per komponen, sehingga `.button` di satu komponen tidak bentrok dengan `.button` di komponen lain.

### Soal 5: callback onHapus

| Keadaan                                             | Hasil                                                                                                                                                                                                                      |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tanpa `onHapus`                                     | Tombol Hapus tidak muncul                                                                                                                                                                                                  |
| Dengan `onHapus={(id) => console.log("hapus", id)}` | Klik Hapus: konsol menulis `hapus 2`                                                                                                                                                                                       |
| Salah: `onClick={onHapus(jurnal.id)}`               | TypeScript menolak: `Type 'void' is not assignable to type 'MouseEventHandler<HTMLButtonElement> \| undefined'. ts(2322)`. Di konsol, `hapus 2` muncul sendiri saat halaman dimuat tanpa klik (dua kali karena StrictMode) |

Penjelasan: `onHapus(jurnal.id)` adalah pemanggilan fungsi, jadi dijalankan saat render dan yang diberikan ke `onClick` adalah hasilnya, bukan fungsinya. `() => onHapus(jurnal.id)` membungkusnya jadi fungsi yang baru dijalankan saat diklik.

### Soal 6: event bertipe

`cetakKoordinat(e: MouseEvent<HTMLButtonElement>)` mencetak `e.clientX` dan `e.clientY`. Hasil klik: `Diklik di posisi 94 806`.

### Soal 7: aksesibilitas dengan keyboard

| No  | Temuan                                                                                     | Perbaikan                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Tombol yang `disabled` dilewati saat Tab, jadi pengguna keyboard tidak tahu tombol itu ada | Tombol nonaktif memang tidak bisa difokus oleh browser; saya beri teks penjelasan di galeri bahwa tombol yang pucat sedang nonaktif |
| 2   | Kotak fokus di tombol berwarna kurang tegas, sehingga posisi fokus sulit diikuti           | Menambah `.button:focus-visible { outline: 3px solid var(--warna-teks); outline-offset: 2px; }` di `Button.module.css`              |
| 3   | Tiga tautan "Tautan Belajar" membuka tab baru (`target="_blank"`) tanpa pemberitahuan      | Menambahkan teks "(tab baru)" di setiap tautan                                                                                      |

Catatan: tombol Hapus yang kelak muncul berkali-kali di daftar akan terdengar sama bagi pembaca layar; perbaikannya `aria-label` yang menyebut kegiatannya, dikerjakan saat daftar jurnal dipakai di halaman sungguhan.

## Catatan Minggu 18 Senin: useState

### Soal 2: variabel biasa gagal

`PenghitungLet` memakai `let jumlah`. Setiap tombol diklik, `console.log` menampilkan angka yang naik (1, 2, 3), tetapi layar tetap "Jumlah (let): 0". Dua alasannya: (1) React tidak tahu variabel biasa berubah, jadi komponen tidak digambar ulang; (2) kalaupun digambar ulang, fungsi komponen dijalankan dari awal sehingga `jumlah` kembali 0. ESLint (`react-hooks/immutability`) juga menolak file ini dengan pesan "Cannot reassign variable after render completes... Consider using state instead", jadi saya mematikan aturan itu hanya untuk file demo tersebut dengan komentar penjelasan.

### Soal 3 dan 6: Penghitung dan state milik instans

`Penghitung` memakai `useState(0)` dengan tombol Tambah, Kurang (memakai `Math.max(0, j - 1)` supaya tidak di bawah 0), dan Reset. Dua `<Penghitung />` berdampingan punya state terpisah: mengklik satu tidak mengubah yang lain. Di React DevTools (tab Components) nilai `State` salah satunya bisa diubah langsung, dan hanya penghitung itu yang berubah angkanya.

### Soal 4: snapshot

| Fungsi            | Hasil setelah satu klik | Penjelasan                                                                                                 |
| ----------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| `tambahTigaSalah` | 1                       | Tiga kali `setJumlah(jumlah + 1)`, dan `jumlah` di render itu tetap 0, jadi ketiganya menjadwalkan nilai 1 |
| `tambahTigaBenar` | 3                       | `setJumlah((j) => j + 1)` memakai nilai terbaru dari antrean                                               |

`console.log(jumlah)` tepat setelah `setJumlah` menampilkan nilai lama (0) karena state adalah foto pada saat render. Setter hanya meminta React menggambar ulang dengan nilai baru, dan nilai itu baru terlihat di render berikutnya.

### Soal 5: toggle detail di JurnalCard

`JurnalCard` punya state `terbuka` (boolean). Tombol "Tampilkan detail" / "Sembunyikan detail" memakai `aria-expanded` dan `aria-controls`. Hambatan, catatan mentor, dan lampiran hanya dirender saat `terbuka` bernilai true. Tombol hanya muncul jika kartu punya detail (nilai turunan `adaDetail`, bukan state). Setiap kartu punya state sendiri, jadi membuka satu kartu tidak membuka kartu lain.

### Soal 7: mengetik state

| Pemanggilan                                  | Tipe              |
| -------------------------------------------- | ----------------- |
| `useState("")`                               | string (diinfer)  |
| `useState(false)`                            | boolean (diinfer) |
| `useState<Jurnal[]>([])`                     | array objek       |
| `useState<Jurnal \| null>(null)`             | objek atau null   |
| `useState<"semua" \| StatusReview>("semua")` | union literal     |

`useState([])` bermasalah karena TypeScript menginfer `never[]`: array yang tidak boleh berisi apa pun. Akibatnya `setDaftar(jurnalTiruan)` ditolak. Array kosong wajib diberi generic.

### Soal 8: melanggar aturan hooks

`useState` saya pindahkan ke dalam `if (jumlah > 0)` di `Penghitung`. ESLint langsung menegur: `React Hook "useState" is called conditionally. React Hooks must be called in the exact same order in every component render. (react-hooks/rules-of-hooks)`. Saat tombol Tambah diklik, konsol browser menampilkan `React has detected a change in the order of Hooks called by Penghitung` beserta `Uncaught Error: Rendered more hooks than during the previous render`, dan halaman menjadi kosong. Pada render pertama (jumlah 0) komponen memanggil satu hook, pada render kedua (jumlah 1) dua hook. React mengenali state dari urutan pemanggilan hook, sehingga urutannya harus sama di setiap render. Setelah blok itu dihapus, error hilang.

### Soal 9: props, state, dan data turunan

Props adalah data yang diberikan komponen induk dan hanya boleh dibaca, contohnya `jurnal` dan `onHapus` yang diterima `JurnalCard`. State adalah data milik komponen itu sendiri yang bisa berubah lewat setter dan membuat tampilan digambar ulang, contohnya `terbuka` di `JurnalCard` yang menentukan apakah detail tampil. Data turunan adalah nilai yang bisa dihitung dari props atau state yang sudah ada, sehingga tidak perlu disimpan sebagai state baru, contohnya jumlah jurnal yang belum direview dari `hitungRingkasan(jurnal)` yang dihitung saat render. Kalau nilai itu disimpan sebagai state, ia bisa tidak sinkron dengan data aslinya.

## Catatan Minggu 18 Selasa: state immutable dan lifting state up

### Soal 1 dan 2: Hapus dan ubah status

State jurnal (`useState<Jurnal[]>(jurnalTiruan)`) saya pindahkan ke `App`, sehingga `App` menjadi satu-satunya pemilik data. `hapusJurnal` memakai `filter`, sedangkan `ubahStatus` memakai `map` dan spread `{ ...j, statusReview: status }`. Keduanya mengembalikan array baru lewat bentuk fungsi `setJurnal((daftar) => ...)`. `DaftarJurnal` dan `JurnalCard` hanya menerima callback `onHapus` dan `onUbahStatus`, dan `RingkasanJurnal` ikut berubah otomatis karena angkanya dihitung dari state yang sama. Daftar jurnal per peserta tetap data turunan (`jurnal.filter(...)` saat render), bukan state kedua.

### Soal 3: readonly

Props array saya ketik `readonly Jurnal[]` (`DaftarJurnal`, `RingkasanJurnal`, `hitungRingkasan`, `urutkanTerbaru`). Saat saya menulis `jurnal.push(...)` di komponen anak, TypeScript menolak: `Property 'push' does not exist on type 'readonly Jurnal[]'. ts(2339)`. Setelah itu baris tersebut saya hapus.

### Soal 4: mutasi

`hapusSalah` memakai `splice` lalu `setDaftar(daftar)`. Gejalanya: konsol menampilkan isi array yang sudah berkurang, tetapi layar tidak berubah. Barisnya baru hilang setelah saya menekan "Picu render lain". Penyebabnya, array yang diberikan ke `setDaftar` masih referensi yang sama, sehingga React membandingkan dengan `Object.is`, menganggap tidak ada perubahan, dan tidak menggambar ulang. Versi benar memakai `filter`, yang menghasilkan array baru, sehingga baris langsung hilang.

### Soal 5: bug key indeks

Pada daftar `key={indeks}`, saya mengetik "AAA" di kolom samping "Satu", lalu menghapus yang pertama. "Satu" hilang, tetapi "AAA" berpindah ke samping "Dua". Pada daftar `key={nama}` saya mengetik "BBB" di samping "Satu" dengan cara yang sama, dan "BBB" ikut hilang bersama "Satu". React mengenali elemen lewat `key`. Setelah penghapusan, "Dua" berpindah ke indeks 0, sehingga React memakai ulang elemen `li` dengan key 0 beserta isi input-nya untuk "Dua". Input tidak dikontrol oleh data, jadi isinya tertinggal di elemen yang sama. Dengan `key={nama}` setiap item membawa identitasnya sendiri, sehingga isi inputnya ikut hilang bersama item itu.

### Soal 6: fungsi murni untuk daftar

`src/utils/daftar.ts` berisi `tambahPeserta`, `hapusPeserta`, `gantiPeserta`, `ubahStatusPeserta`, dan `urutkanPesertaByNama`. Semuanya menerima `readonly Peserta[]` dan mengembalikan `Peserta[]` baru. Di halaman latihan, data asli `pesertaTiruan` tetap utuh walau daftarnya diubah.

### Soal 7: objek bersarang

State `{ nama, alamat: { kota, kodePos } }` diubah dengan spread bertingkat: `{ ...lama, alamat: { ...lama.alamat, kota: kotaBaru } }`. Hanya `kota` yang berubah, `nama` dan `kodePos` tetap. Tiap tingkat yang berubah harus disalin: objek luar dan objek `alamat`.

### Soal 8: aliran data

```
App  (state: jurnal; hapusJurnal, ubahStatus)
 ├─ Header                (props: judul, namaPeserta)
 ├─ RingkasanJurnal       (props: jurnal)                          data turun
 └─ DaftarJurnal          (props: jurnal, onHapus, onUbahStatus)   data turun
      └─ JurnalCard       (props: jurnal, onHapus, onUbahStatus)   data turun
           ├─ StatusBadge
           ├─ DetailLampiran
           └─ Button      (klik) → onHapus(id) / onUbahStatus(id, status)  peristiwa naik
```

Data turun lewat props dari `App` ke `JurnalCard`. Peristiwa naik lewat callback: klik tombol di `JurnalCard` memanggil `onHapus` atau `onUbahStatus`, yang sebenarnya adalah `hapusJurnal` dan `ubahStatus` milik `App`. Hanya `App` yang memanggil `setJurnal`, lalu semua anak menerima data terbaru.

## Catatan Minggu 18 Rabu: form terkontrol dan validasi

### Soal 1: fungsi validasi

`validasiFormJurnal` (di `src/utils/validasiJurnal.ts`) adalah fungsi murni: menerima nilai form dan mengembalikan objek error per kolom (`Partial<Record<keyof FormJurnalState, string>>`). Hasil ujinya:

| Masukan                    | Hasil                                                                          |
| -------------------------- | ------------------------------------------------------------------------------ |
| Kegiatan 9 karakter        | `Kegiatan minimal 10 karakter`                                                 |
| Kegiatan 10 karakter       | tidak ada error                                                                |
| Kegiatan 2000 karakter     | tidak ada error                                                                |
| Kegiatan 2001 karakter     | `Kegiatan maksimal 2000 karakter`                                              |
| Kegiatan hanya spasi       | `Kegiatan minimal 10 karakter` (di-`trim` dulu)                                |
| Link `javascript:alert(1)` | `Link commit harus berupa URL yang valid` (protokol selain http/https ditolak) |
| Link kosong                | tidak ada error (kolom opsional)                                               |

### Soal 2: FormJurnal

`FormJurnal` memakai state terkontrol (`value` dan `onChange`), `label` dengan `htmlFor`, `aria-invalid`, `aria-describedby`, dan pesan error `role="alert"`. Form hanya memberi kabar lewat `onTambah`. `App` yang membuat objek `Jurnal` baru (`statusReview: "belum"`, `createdAt` sekarang) dan menaruhnya di paling atas daftar. Kolom opsional yang kosong dikirim sebagai `null`, seperti API. Form dikosongkan setelah berhasil, dan ringkasan ikut berubah karena dihitung dari state yang sama.

### Soal 3: satu handler

Satu fungsi `ubah` melayani semua kolom: `const { name, value } = e.target; setNilai((s) => ({ ...s, [name]: value }))`. Kurung siku membuat nama properti dihitung dari isi variabel `name` saat dijalankan, jadi `name="kegiatan"` mengubah `nilai.kegiatan`. Bahayanya, `name` bertipe `string` biasa sehingga TypeScript tidak bisa memeriksa bahwa nama itu benar-benar kunci state. Kalau atribut `name` salah ketik, state menerima properti baru yang salah tanpa error kompilasi, dan kolom aslinya tidak pernah berubah. Cara yang lebih aman adalah menambah type guard yang memeriksa `name` sebelum dipakai.

### Soal 4: perilaku error

Pesan error sebuah kolom dihapus saat kolom itu mulai diedit (`setErrors` menimpa kunci itu dengan `undefined`). Saat submit gagal, fokus dipindahkan ke kolom pertama yang salah memakai `useRef` pada tiap kolom, lalu `ref.current?.focus()` sesuai urutan kegiatan, hambatan, link commit.

### Soal 5: jebakan form terkontrol

| Kesalahan                                               | Peringatan di konsol                                                                                                                                                                                      | Perbaikan                                                     |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `<input value="tetap" />` tanpa `onChange`              | `You provided a value prop to a form field without an onChange handler. This will render a read-only field. If the field should be mutable use defaultValue. Otherwise, set either onChange or readOnly.` | Tambah `onChange`, atau `readOnly`, atau pakai `defaultValue` |
| State dimulai dari `undefined` lalu diisi saat mengetik | `A component is changing an uncontrolled input to be controlled. This is likely caused by the value changing from undefined to a defined value, which should not happen.`                                 | Mulai state dari string kosong `""`                           |

### Soal 6: keyboard

Form diisi dan dikirim hanya dengan keyboard. Urutan Tab: Kegiatan, Hambatan, Link commit, lalu tombol Simpan jurnal, dan Enter pada tombol itu mengirim form. Urutan ini mengikuti urutan elemen di HTML, tanpa `tabindex`. Fokus tampak jelas berkat `:focus-visible`, dan saat submit gagal fokus langsung pindah ke kolom yang salah.

### Soal 7: aman karena React

Jurnal dengan isi `<b>tebal</b>` dan `<img src=x onerror=alert(1)>` tampil persis sebagai teks, lengkap dengan tanda `<` dan `>`. Tidak ada teks tebal dan tidak ada `alert`. React meng-escape teks yang ditampilkan lewat `{}`, sehingga isinya diperlakukan sebagai teks, bukan HTML. Dengan `dangerouslySetInnerHTML`, string itu akan diurai sebagai HTML: `<img src=x>` gagal dimuat, lalu `onerror` menjalankan skrip penyerang. Itu adalah XSS. Karena itu `dangerouslySetInnerHTML` tidak boleh dipakai dengan data dari pengguna atau API tanpa pembersihan. Validasi di klien juga bukan pengaman, karena siapa pun bisa memanggil API langsung. Keamanan sesungguhnya ada di server.

### Soal 8: form Profil

`FormProfil` memakai pola yang sama dengan `FormJurnal`. Nama minimal 3 karakter, dan telepon opsional dengan pola `^08\d{8,12}$` (08 diikuti 8 sampai 12 digit). Fungsi `validasiFormProfil` murni, dan telepon yang kosong dikirim sebagai `null`.

| Telepon                      | Hasil   |
| ---------------------------- | ------- |
| `0812345678` (10 digit)      | valid   |
| `08123456789012` (14 digit)  | valid   |
| `081234567` (9 digit)        | ditolak |
| `081234567890123` (15 digit) | ditolak |
| `+62812345678`               | ditolak |

## Catatan Minggu 18 Kamis: data turunan, useEffect, dan custom hook

### Soal 1: data turunan

Di `App`, state hanya `jurnal`, `filter`, dan `kataKunci`. Daftar yang tampil dihitung setiap render: `jurnalPeserta.filter(status).filter(kegiatan)`, dan jumlah "Menampilkan x dari y jurnal" juga dihitung dari hasil itu. Urutan terbaru dulu dilakukan di `DaftarJurnal` pada salinan array (`[...jurnal].sort(...)`). Ringkasan tetap dihitung dari semua jurnal, bukan dari yang terfilter. Select status memakai type guard `adalahFilterStatus`, sehingga string dari `e.target.value` menjadi `FilterStatus` tanpa `as`.

### Soal 2: anti-pola

Di halaman latihan, hasil filter saya simpan sebagai state (`tampilSalah`) berdampingan dengan versi data turunan. Saat tombol "Tambah item" diklik, item baru muncul di daftar data turunan, tetapi tidak muncul di daftar yang disimpan sebagai state. Saat "Hapus item pertama" diklik, item hilang di daftar benar tetapi tetap tampil di daftar salah. Daftar salah baru kembali sinkron setelah filter diklik ulang. Penyebabnya, ada dua sumber kebenaran (`item` dan `tampilSalah`), dan setiap handler harus ingat memperbarui keduanya. Satu yang lupa membuat data basi. Perbaikannya, hitung saja saat render.

### Soal 3: judul dinamis

`useEffect(() => { document.title = ... }, [jurnal.length])` menyinkronkan judul tab dengan jumlah jurnal. Saat array dependency saya ubah menjadi `[]`, ESLint menegur `React Hook useEffect has a missing dependency: 'jurnal.length'`, dan judul tab hanya diatur sekali setelah render pertama. Setelah jurnal ditambah atau dihapus, judulnya tidak ikut berubah. Array dependency menentukan kapan efek dijalankan ulang, dan semua nilai yang dipakai di dalam efek harus tercantum.

### Soal 4: pintasan "/" dan cleanup

`PencarianJurnal` memasang pendengar `keydown` di `window` dan melepasnya lewat fungsi cleanup. Saat cleanup saya hapus dan `console.log` ditambahkan di `tekanTombol`, menekan "/" sekali membuat handler berjalan dua kali, karena ada dua pendengar yang tidak pernah dilepas (efek dipasang dua kali oleh StrictMode, dan tidak ada yang membersihkan). Setelah cleanup dikembalikan, handler hanya berjalan sekali.

### Soal 5: StrictMode

Efek dengan `console.log("pasang")` dan cleanup `console.log("lepas")` menampilkan urutan `pasang`, `lepas`, `pasang` di development. React sengaja memasang, melepas, lalu memasang lagi untuk memeriksa apakah cleanup benar-benar membatalkan apa yang dipasang efek. Efek yang benar aman dipasang berkali-kali. Di produksi hanya `pasang` sekali.

### Soal 6 dan 7: useLocalStorage dan data rusak

`useLocalStorage<T>(kunci, nilaiAwal, valid)` membaca localStorage sekali lewat inisialisasi malas, memeriksa bentuk datanya dengan type guard, dan menulis kembali lewat efek setiap nilai berubah. Jurnal yang ditambahkan tetap ada setelah halaman di-reload, dan terlihat di DevTools, Application, Local Storage, kunci `jurnal-magang-v1`.

Saya merusak isi `jurnal-magang-v1` dengan dua cara:

| Isi localStorage                     | Dengan type guard                                                          | Dengan `as` (guard dihapus)                                         |
| ------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Teks sembarang, bukan JSON           | Aplikasi jalan dengan data awal (`JSON.parse` gagal dan ditangkap `catch`) | Sama, karena `JSON.parse` ada di dalam `try`                        |
| `{"a":1}` (JSON valid, bentuk salah) | Aplikasi jalan dengan data awal                                            | Crash: `TypeError: jurnal.filter is not a function`, halaman kosong |

`as` hanya mengaku bahwa tipenya benar tanpa memeriksa. Data dari localStorage adalah input tidak tepercaya: pengguna bisa mengeditnya, atau isinya dari versi aplikasi yang lama. Interface TypeScript lenyap saat program berjalan (type erasure), jadi bentuk data harus diperiksa saat runtime. Guard saya juga memeriksa `pesertaId`, karena `App` memakainya untuk memfilter.

### Soal 8: usePenundaan

`usePenundaan(nilai, 300)` mengembalikan nilai yang baru berubah 300 ms setelah nilai berhenti berubah. Cleanup `clearTimeout` membatalkan pengatur waktu lama setiap kali nilai berubah lagi. Di halaman latihan, kata kunci asli berubah di setiap ketikan, sedangkan yang tertunda tertinggal sampai pengetikan berhenti. Pencarian di `App` memakai nilai yang tertunda ini.

### Soal 9: efek, event handler, atau data turunan

| Kasus                                                   | Jenis         | Alasan                                                                                        |
| ------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| a. Menghitung jumlah jurnal belum direview              | Data turunan  | Bisa dihitung dari `jurnal` saat render, tidak perlu state                                    |
| b. Mengosongkan form setelah berhasil disimpan          | Event handler | Terjadi karena pengguna menekan Simpan, jadi `setNilai(NILAI_AWAL)` ditaruh di handler submit |
| c. Menyimpan jurnal ke localStorage setiap berubah      | Efek          | Menyinkronkan state dengan sistem di luar React (penyimpanan browser)                         |
| d. Mengatur judul tab sesuai jumlah jurnal              | Efek          | `document.title` ada di luar React                                                            |
| e. Menampilkan pesan "Berhasil disimpan" setelah Simpan | Event handler | Respons langsung terhadap aksi pengguna                                                       |
| f. Mengurutkan daftar dari terbaru                      | Data turunan  | Hasil hitungan dari data yang ada, dilakukan pada salinan saat render                         |

## Catatan Minggu 18 Jumat: mini project dan "Coba Rusakkan Formulirku"

### Cara kerja review mentor

`PanelReview` memegang isi catatan sebagai state lokal, memanggil `validasiReview(status, catatan)`, lalu memberi kabar ke atas lewat `onSimpan`. `App.reviewJurnal` mengganti status dan catatan dalam satu `map` dengan objek baru (spread). Catatan kosong disimpan `null`.

### Pertanyaan laporan #12: localStorage berisi `{"a":1}`

Aplikasi tetap berjalan dan menampilkan data awal. `JSON.parse` berhasil (itu JSON valid), tetapi hasilnya bertipe `unknown`, lalu `adalahDaftarJurnal` memeriksa bahwa nilainya array dan setiap isinya punya bentuk `Jurnal`. `{"a":1}` bukan array, jadi guard mengembalikan `false` dan hook memakai nilai awal. Tanpa guard, nilai itu langsung dipakai sebagai daftar dan `jurnal.filter` akan crash ("jurnal.filter is not a function"). Crash itu sudah pernah kualami di latihan Kamis.

### Pertanyaan laporan #6: `<script>alert(1)</script>` diterima

Input itu tidak berbahaya karena React meng-escape semua nilai yang ditulis di `{}`: teks tersebut ditampilkan sebagai karakter biasa, bukan dijalankan sebagai HTML. Lapisan yang bertanggung jawab atas perlindungan XSS adalah lapisan **output/render** (React yang mengubah `<` menjadi teks), bukan validasi input. Jadi input itu sah diterima, dan validasi klien tidak dipakai sebagai pertahanan XSS. Bahayanya baru muncul jika memakai `dangerouslySetInnerHTML` atau menaruh URL tak tepercaya di `href` (karena itu link divalidasi hanya http/https, menolak `javascript:`). Server tetap wajib memvalidasi dan meng-encode saat output di konteks lain.

### Hasil sesi "Coba Rusakkan Formulirku"

Tabel 12 input untuk repo teman dan hasil perbaikan Issue masuk ditulis di bagian ini setelah sesinya dijalankan.

## Catatan Minggu 19 Senin: menyambungkan frontend dan backend

Frontend (`magang-web`, `localhost:5173`) dan backend (`api-magang`, `localhost:3000`) berjalan bersamaan di dua terminal. Backend memakai prefix `/api/v1`, jadi health check ada di `/api/v1/health`.

### Soal 2: eksperimen CORS

Origin adalah gabungan skema, host, dan port, sehingga `http://localhost:5173` dan `http://localhost:3000` adalah dua origin berbeda. Browser menerapkan same-origin policy: skrip dari satu origin tidak boleh membaca respons origin lain kecuali server tujuan mengizinkannya lewat header `Access-Control-Allow-Origin`. Konfigurasinya ada di **server** (di `api-magang`: `CORS_ORIGINS` yang dibaca middleware `cors`), tetapi yang menegakkannya adalah **browser**. `curl` dan Swagger tidak terkena karena mereka bukan skrip dari origin lain yang dijaga browser. Saat `http://localhost:5173` tidak ada di `CORS_ORIGINS`, permintaan sampai ke server tetapi browser menolak memberikan responsnya ke kode React, dan Console hanya menulis pesan error CORS yang singkat (detail ada di tab Network).

Hasil percobaanku: dengan `CORS_ORIGINS` sengaja kuubah ke `http://localhost:9999`, pemanggilan langsung ke `http://localhost:3000/api/v1/health` gagal. Pesan di Console: _"Access to fetch at 'http://localhost:3000/api/v1/health' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource."_ Di tab Network server tetap menjawab **200 OK**, tetapi respons tidak membawa `Access-Control-Allow-Origin` sehingga browser menolak memberikannya ke kode React. Setelah `CORS_ORIGINS=http://localhost:5173` dikembalikan dan backend di-restart, respons membawa `Access-Control-Allow-Origin: http://localhost:5173` dan panggilan berhasil.

### Soal 3: preflight

Permintaan lintas origin yang membawa header `Authorization` didahului permintaan `OPTIONS` (preflight). Browser menanyakan "bolehkah?" lewat `Access-Control-Request-Method` dan `Access-Control-Request-Headers: authorization`; server menjawab dengan `Access-Control-Allow-Origin`, `Access-Control-Allow-Headers`, dan `Access-Control-Allow-Credentials`. Jawaban itu dibuat middleware `cors` di Express, jadi satu panggilan tampak sebagai dua permintaan di tab Network.

Hasil percobaanku (permintaan `OPTIONS` ke `/api/v1/me`, status 204 No Content):

| Browser bertanya                                | Server menjawab                                                |
| ----------------------------------------------- | -------------------------------------------------------------- |
| `Origin: http://localhost:5173`                 | `Access-Control-Allow-Origin: http://localhost:5173`           |
| `Access-Control-Request-Method: GET`            | `Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE` |
| `Access-Control-Request-Headers: authorization` | `Access-Control-Allow-Headers: authorization`                  |
|                                                 | `Access-Control-Allow-Credentials: true`                       |

Setelah preflight lolos, barulah permintaan `GET /me` yang asli dikirim (dijawab 401 karena token palsu). Di tab Network keduanya tampil sebagai dua baris `me`.

### Soal 4: proxy Vite

`vite.config.ts` meneruskan semua permintaan `/api` ke `http://localhost:3000`. `CekServer` memanggil alamat relatif `/api/v1/health` dan berhasil tanpa `CORS_ORIGINS`, karena browser hanya melihat satu origin. Dokumentasi juga terbuka di `http://localhost:5173/api/docs/`.

### Soal 5: variabel environment

Alamat dasar dibaca di `src/api/konfigurasi.ts` dengan `import.meta.env.VITE_API_URL || "/api/v1"`. Tiga keadaan:

- variabel tidak ada: memakai `/api/v1`
- berisi alamat penuh: memakai alamat itu
- berisi string kosong: tetap memakai `/api/v1` karena `||` menganggap `""` sebagai "tidak ada", sedangkan `??` akan memakai `""` dan merusak semua alamat

Hasil percobaanku (dicetak dengan `console.log("BASE_URL:", BASE_URL)`, dan dev server di-restart tiap kali `.env` berubah):

| Isi `.env`                                  | `BASE_URL` yang terbaca        |
| ------------------------------------------- | ------------------------------ |
| variabel tidak ada (file kosong)            | `/api/v1`                      |
| `VITE_API_URL=http://localhost:3000/api/v1` | `http://localhost:3000/api/v1` |
| `VITE_API_URL=` (kosong)                    | `/api/v1`                      |

Rahasia tidak boleh ditaruh di variabel `VITE_` karena nilainya ditanam ke bundle JavaScript saat build, sehingga siapa pun yang membuka aplikasi bisa membacanya di DevTools.

### Soal 6: fetch dan status 401

Panggilan `/me` tanpa token membuat server menjawab 401, tetapi promise `fetch` tetap resolve: `res.ok` bernilai `false`, status 401, lalu `.then` berikutnya tetap berjalan dan membaca body error seolah-olah data. `.catch` tidak terpanggil karena `fetch` hanya menolak saat jaringan gagal. Karena itu `res.ok` harus diperiksa sendiri, dan di Rabu itu dipusatkan di satu klien API.

Hasil percobaanku:

```
ok? false, status: 401
then kedua tetap jalan: {"sukses":false,"error":{"kode":"UNAUTHORIZED","pesan":"Token tidak ditemukan", ...},"requestId":"..."}
```

Terbukti `.then` kedua tetap berjalan dan `.catch` tidak terpanggil. Body yang dibaca adalah objek error format baku API (`sukses`, `error.kode`, `error.pesan`, `requestId`), bukan data. Kode yang tidak memeriksa `res.ok` akan menganggap objek ini sebagai data.

### Soal 7: lupa Content-Type

Tanpa header `Content-Type: application/json`, `express.json()` tidak mem-parse body, sehingga server melihat body kosong dan validasi menolak (field wajib tidak ada). Dengan header yang benar, body terbaca dan server memvalidasi isinya sebenarnya.

Hasil percobaanku:

- **Tanpa header:** status **422**, `VALIDATION_ERROR` "Validasi gagal" dengan lima detail (email: format tidak valid dan maksimal 254; password: maksimal 72, wajib diisi, harus berupa teks). Artinya semua field dianggap tidak ada, padahal body sudah dikirim.
- **Dengan header:** status **401**, `UNAUTHORIZED` "Email atau password salah". Body terbaca dan lolos validasi, ditolak karena akunnya memang tidak ada.

Gejalanya menyesatkan: pesan 422 menyalahkan isi form, padahal penyebabnya header yang hilang. Kalau mendapat 422 "semua field wajib" padahal body terlihat benar, periksa `Content-Type` lebih dulu.

### Soal 8: proxy Vite dan nginx

Kode frontend hanya memanggil alamat relatif seperti `/api/v1/...`, tidak peduli siapa yang meneruskannya. Di development, Vite menjalankan peran proxy: ia meneruskan `/api` ke `localhost:3000`. Di produksi (Minggu 24), nginx menjalankan peran yang sama dengan meneruskan `/api` ke container API. Karena aplikasi selalu hanya "bicara" ke origin-nya sendiri, CORS tidak terlibat di kedua lingkungan, dan tidak ada baris kode frontend yang berubah saat berpindah; cukup konfigurasi proxy-nya yang berbeda.

## Catatan Minggu 19 Selasa: tipe TypeScript dari dokumen OpenAPI

### Soal 1: menghasilkan tipe

`openapi-typescript` (7.13.0) dipasang sebagai devDependency, dan script `api:types` membaca `http://localhost:3000/api/docs.json` lalu menulis `src/api/schema.d.ts`. File hasilnya **1610 baris** dan tidak boleh diedit tangan (dikomit supaya `npm run build` tidak butuh backend). Isinya:

- `paths`: setiap endpoint beserta parameter, body, dan response-nya
- `components["schemas"]`: 24 schema, antara lain `Peserta`, `Jurnal`, `Lampiran`, `CreateJurnalRequest`, `ReviewJurnalRequest`, `PaginationMeta`, `FieldError`, `ErrorResponse`, `LoginResponse`, `JurnalListResponse`
- `components["responses"]` (Unauthorized, Forbidden, NotFound, ValidationError, dst.), `parameters`, dan `headers`

### Soal 2: kelonggaran tipe

Versi pertama (sebelum dokumen diperbaiki) membuat hampir semua properti opsional, misalnya `readonly id?: number` dan `kegiatan?: string`:

- `Peserta`: `id`, `nama`, `sekolah`, `email`, `fase`, `status`, `role`, `createdAt`, `updatedAt` (hanya `telepon` yang memang boleh kosong)
- `Jurnal`: `id`, `pesertaId`, `kegiatan`, `statusReview`, `createdAt`
- pembungkus response: `sukses`, `pesan`, `data` (dan `meta` pada daftar)
- `PaginationMeta`: keenam propertinya; `FieldError`: `field` dan `pesan`; `ErrorResponse`: `sukses` dan `requestId`

Penyebabnya, OpenAPI menganggap properti wajib hanya jika disebut di `required`, dan schema di Minggu 16 belum mencantumkannya. Sebagai pembanding, `ErrorResponse.error.kode` dan `pesan` sudah wajib sejak awal karena objek itu memang punya `required: ["kode", "pesan"]`. Properti `readOnly` di dokumen (id, createdAt, dst.) muncul sebagai `readonly` di TypeScript.

### Soal 3: memperbaiki dokumen

Di `api-magang` (`src/docs/helpers.ts` dan `components.ts`) ditambahkan `required` pada pembungkus response, `Peserta`, `Jurnal`, `PaginationMeta`, `FieldError`, `ErrorResponse`, `JurnalSayaResponse`, dan isi `data` untuk `LoginResponse`, `RefreshResponse`, `StatsResponse`, serta `PesertaJurnalResponse`. Yang dimasukkan hanya kolom yang **selalu** ada di response. Pada `Jurnal`, `hambatan`, `linkCommit`, `reviewerId`, `catatanMentor`, dan `lampiran` sengaja tidak wajib karena boleh null atau tidak dikirim (misalnya pada response `POST`). Sebuah test baru (`tests/unit/docs/required.test.ts`) menjaga agar kontraknya tidak longgar lagi.

Hasil: `npm test` **26 suite dan 438 test lolos** (termasuk test baru `required.test.ts`; test `openapi.test.ts` sempat gagal saat `docs/openapi.json` belum diekspor ulang, lalu hijau setelah `npm run docs:export`); setelah `npm run api:types` ulang, `readonly id: number`, `kegiatan: string`, dan `statusReview: "belum" | "sudah"` tidak lagi bertanda `?`.

### Soal 4: alias tipe

`src/api/types.ts` membuat alias (`Peserta`, `Jurnal`, `Lampiran`, `StatusReview`, `JurnalBaru`, dst.) dari `components["schemas"]`. Contohnya `StatusReview = Jurnal["statusReview"]` menurunkan union dari tipe lain tanpa menulis ulang. Tipe tulisan tangan `Jurnal`, `Lampiran`, `StatusReview`, `JurnalBaru`, dan `Peserta` dihapus; di `src/types` tinggal tipe khusus tampilan (`FilterStatus`, `ReviewJurnal`, `UrutanJurnal`, `Peran`). Perubahan yang diperlukan:

- `FormJurnal` sekarang mengirim `undefined` (bukan `null`) untuk kolom opsional yang kosong, karena `CreateJurnalRequest` mendefinisikan `hambatan?: string` tanpa `null`.
- `App.tambahJurnal` menyimpan field yang tidak dikirim sebagai `null` (`data.hambatan ?? null`) agar bentuk jurnal tersimpan tetap sama.
- Data tiruan peserta butuh `createdAt` karena sekarang wajib di dokumen.

### Soal 5: eksperimen kontrak

Pada cabang percobaan di `api-magang`, properti `kegiatan` pada schema `Jurnal` diganti nama menjadi `aktivitas`, lalu `npm run api:types` dan `npm run build` dijalankan: muncul 14 error kompilasi di 4 file (`src/App.tsx` 2 error, `src/components/jurnal/JurnalCard.tsx` 4 error, `src/data/jurnal.ts` 6 error, `src/latihan/ContohTipeState.tsx` 2 error). Perubahan kemudian dikembalikan dan `api:types` dijalankan ulang sampai `git status` bersih. Compiler langsung menunjukkan setiap tempat yang memakai `jurnal.kegiatan`, sehingga ketidakcocokan kontrak ditemukan saat kompilasi, bukan saat pengguna menemukan layar yang rusak.

### Soal 6: skrip pemeriksa

```json
"api:types:check": "npm run api:types && git diff --exit-code src/api/schema.d.ts"
```

Skrip ini menghasilkan ulang tipe, lalu `git diff --exit-code` gagal (kode keluar 1) jika `schema.d.ts` yang dihasilkan berbeda dari yang sudah dikomit. Artinya dokumen backend berubah tetapi frontend belum memperbarui tipenya. Aku ingin memasangnya di **CI** (GitHub Actions), karena pemeriksaan itu harus dijalankan oleh semua orang dan tidak bisa dilewati; versi pre-commit bergantung pada backend yang sedang menyala di komputer lokal. Di CI, `openapi-typescript` bisa membaca `docs/openapi.json` hasil `docs:export` supaya tidak perlu menyalakan backend.

### Soal 7: dokumen longgar menghasilkan tipe longgar

Generator tipe hanya bisa menyalin apa yang tertulis di dokumen: tanpa `required`, ia tidak tahu properti mana yang selalu ada, sehingga semuanya dibuat opsional dan setiap pemakaian dipaksa memeriksa `undefined`. Tipe yang longgar membuat kompilator tidak bisa menangkap kesalahan, dan kode frontend jadi dipenuhi pemeriksaan yang sebenarnya tidak perlu. Ini persis pelajaran "tulis dokumen yang akurat" di Minggu 16: dokumen bukan sekadar bahan bacaan, tetapi kontrak yang diterjemahkan mesin menjadi tipe dan test. Tipe ini tetap hanya klaim: interface hilang saat runtime, jadi test dokumen di backend dan satu titik kepercayaan di klien API (Rabu) tetap diperlukan.

## Minggu 19 — Rabu: Klien API Sendiri

Semua permintaan ke backend lewat satu pintu. Komponen memanggil fungsi bertipe (`login`, `ambilJurnalSaya`, `buatJurnal`) dan hanya menerima data atau `ApiError`.

```
komponen --> src/api/jurnal.ts, auth.ts --> src/api/client.ts (request<T>) --> fetch --> /api/v1 (proxy Vite) --> Express
```

### Soal 1: ApiError

`src/api/errors.ts` berisi `KodeError`, `ApiError`, `adalahKode`, `keApiError`, dan `bacaErrorBody` (membaca body error dengan type narrowing, tanpa `any` dan `as`).

Kenapa properti `ApiError` ditulis eksplisit, tidak lewat parameter property? Parameter property (`constructor(readonly status: number)`) bukan sekadar anotasi tipe, karena compiler harus membuatkan kode penugasan `this.status = status`, sedangkan template Vite mengaktifkan `erasableSyntaxOnly` yang hanya mengizinkan sintaks yang bisa dihapus murni tanpa mengubah perilaku. Dengan properti ditulis eksplisit, setiap penugasan terlihat jelas di kode dan file tetap lolos aturan itu. Hasilnya, tipe cukup dihapus saat build dan tidak ada kode tersembunyi yang dibuat oleh sintaks pintasan.

### Soal 2: request

`src/api/client.ts` (`request<T>`) satu-satunya tempat yang memanggil `fetch`, memeriksa `res.ok`, membaca isi sebagai teks dulu (bisa kosong atau bukan JSON), lalu menerjemahkan format error baku menjadi `ApiError`. Bukti: pencarian `fetch(` di seluruh folder `src` (Ctrl+Shift+F, tidak termasuk `schema.d.ts`) hanya menemukan **1 hasil**, di `client.ts`. File eksperimen Senin (`LatihanMinggu19Senin.tsx` dan `CekServer.tsx`) sudah dihapus karena memanggil `fetch` langsung; hasil eksperimennya sudah tercatat di bagian Senin. Alamat dasar diambil dari `konfigurasi.ts` supaya hanya ada satu sumber `BASE_URL`.

Dua `as` yang disengaja, terkurung di `request`: `undefined as T` (status 204 memang tanpa isi) dan `json as T` (satu-satunya titik kepercayaan pada kontrak OpenAPI).

### Soal 3: fungsi per sumber daya

- `auth.ts`: `login(email, password)` menyimpan token dan mengembalikan `peserta`.
- `jurnal.ts`: `ambilJurnalSaya({ signal })` dan `buatJurnal(data: JurnalBaru)`.

Catatan penting: `GET /me/jurnal` di dokumen OpenAPI bertipe `JurnalSayaResponse` (ada `total`, **tanpa** `meta` dan tanpa pagination), bukan `JurnalListResponse`. Karena itu `ambilJurnalSaya` tidak punya parameter `halaman` dan mengembalikan `{ daftar, total }`. Memakai `JurnalListResponse` akan membuat `meta` bertipe ada tetapi nilainya `undefined` saat dijalankan: tipe yang berbohong. Tipe `JurnalSayaResponse` ditambahkan ke `src/api/types.ts`.

### Soal 4: uji klien lewat konsol

Halaman uji: `http://localhost:5173/?halaman=latihan-minggu19-rabu`.

| Pemanggilan                     | Hasil                                                                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| Ambil jurnal saya tanpa login   | `ApiError` status 401, kode `UNAUTHORIZED`, requestId `fc6a0b12-d0ef-4f35-a3b1-fc16cb06314c` |
| Login password salah            | `ApiError` status 401, kode `UNAUTHORIZED`, requestId `a3479cff-7614-4fd4-81a8-df978cc964a8` |
| Login benar                     | Berhasil, mengembalikan data peserta (id 92, nama lingling)                                  |
| Ambil jurnal saya setelah login | Berhasil, `{ daftar: [], total: 0 }` (akun baru belum punya jurnal)                          |

401 menghasilkan `ApiError`, bukan data.

### Soal 5: kasus ekstrem

- **Respons HTML** (jalur `/api/docs/` lewat `request`): `ApiError` status 200, kode `BAD_RESPONSE`, pesan "Server tidak mengirim JSON yang valid". Aplikasi tidak crash.
- **Backend dimatikan** lalu `ambilJurnalSaya`: hasilnya status **502**, kode `BAD_RESPONSE`, bukan `NETWORK_ERROR`. Penyebabnya, yang dipanggil browser adalah proxy Vite yang tetap hidup; proxy membalas "502 Bad Gateway" tanpa isi JSON, jadi itu respons nyata dan `fetch` tidak menolak. Klien mengklasifikasikannya sesuai aturan (respons 502 yang isinya tidak dikenali adalah `BAD_RESPONSE`) dan tidak crash.
- **Alamat API tidak terjangkau** (`VITE_API_URL=http://localhost:1/api/v1`, lalu dikembalikan): `ApiError` status 0, kode `NETWORK_ERROR`, tanpa `requestId` dan tanpa kode laporan. `NETWORK_ERROR` hanya muncul bila `fetch` sendiri gagal, yaitu browser tidak bisa menjangkau tujuan sama sekali.

### Soal 6: pesan untuk pengguna

`pesanUntukPengguna(error)` memetakan kode ke pesan ramah, dan `teksKodeLaporan(error)` mengembalikan `Kode laporan: ...` bila `requestId` ada (jika tidak, `null`).

| Skenario (kode, status) | Pesan yang diharapkan                                                       |
| ----------------------- | --------------------------------------------------------------------------- |
| NETWORK_ERROR (0)       | Tidak dapat terhubung ke server. Periksa koneksi internetmu lalu coba lagi. |
| UNAUTHORIZED (401)      | Sesimu berakhir atau belum login. Silakan login kembali.                    |
| FORBIDDEN (403)         | Kamu tidak memiliki akses untuk aksi ini.                                   |
| NOT_FOUND (404)         | Data yang dicari tidak ditemukan.                                           |
| VALIDATION_ERROR (422)  | Data yang dikirim belum valid. Periksa kembali isianmu.                     |
| INTERNAL_ERROR (500)    | Terjadi kesalahan di server. Coba lagi beberapa saat lagi.                  |

Keenam skenario diuji manual di bagian bawah halaman uji; pesan yang tampil sama dengan tabel ini.

Catatan: login dengan password salah juga berkode `UNAUTHORIZED`, sehingga pesannya "Sesimu berakhir atau belum login", padahal sesi tidak berakhir. Pemetaan hanya berdasar kode, dan satu kode dipakai untuk dua situasi. Untuk form login (Jumat) pesan dari server ("Email atau password salah") lebih tepat dipakai.

### Soal 7: peta kode ke perilaku

Perilaku diputuskan lewat **kode**, bukan teks pesan.

| Kode              | Yang dilakukan aplikasi                             | Dibangun  |
| ----------------- | --------------------------------------------------- | --------- |
| VALIDATION_ERROR  | Pesan di kolom yang bermasalah (dari `detail`)      | Jumat     |
| INVALID_JSON      | Pesan umum dan kode laporan (ini bug klien)         | Rabu      |
| UNAUTHORIZED      | Arahkan ke halaman login                            | Minggu 20 |
| TOKEN_EXPIRED     | Segarkan token lalu ulangi permintaan               | Minggu 20 |
| INVALID_TOKEN     | Hapus sesi, arahkan ke login                        | Minggu 20 |
| FORBIDDEN         | Tampilkan pesan tidak punya akses                   | Kamis     |
| NOT_FOUND         | Tampilkan pesan data tidak ditemukan                | Kamis     |
| CONFLICT          | Pesan data sudah ada (mis. email terdaftar) di form | Jumat     |
| PAYLOAD_TOO_LARGE | Pesan data terlalu besar                            | Rabu      |
| RATE_LIMITED      | Pesan tunggu, tombol dinonaktifkan sementara        | Jumat     |
| INTERNAL_ERROR    | Pesan umum, kode laporan, tombol coba lagi          | Kamis     |
| NETWORK_ERROR     | Pesan koneksi dan tombol coba lagi                  | Kamis     |
| BAD_RESPONSE      | Pesan umum dan kode laporan                         | Rabu      |
| UNKNOWN_ERROR     | Pesan umum                                          | Rabu      |

### Soal 8: header X-Request-Id

Ya, terbaca: baris "Kode laporan" di halaman uji menampilkan `requestId` dari respons (mis. 401 dan login salah).

Header itu terbaca karena frontend memanggil `/api/v1` lewat proxy Vite, sehingga browser menganggapnya **same-origin** dan tidak menyembunyikan header respons apa pun. Jika frontend dan API berbeda domain, browser hanya memperlihatkan header respons yang aman secara bawaan, jadi `X-Request-Id` baru terbaca bila server mengirim `Access-Control-Expose-Headers: X-Request-Id`. Backend sudah menyiapkannya (`exposedHeaders: ["Location", "X-Request-Id", "Retry-After"]` di konfigurasi CORS), dan alamat frontend juga harus ada di `CORS_ORIGINS`.

## Minggu 19 — Kamis: Mengambil Data di Komponen

Halaman uji: `http://localhost:5173/?halaman=jurnal-saya` (login sementara, form lengkap dibuat Jumat).

### Perubahan backend: pagination `GET /me/jurnal`

Layar Kamis membutuhkan pagination dan `meta` dari server, tetapi `GET /me/jurnal` semula hanya mengembalikan seluruh jurnal beserta `total` (schema `JurnalSayaResponse`). Karena itu endpoint diubah mengikuti alur kontrak Selasa: DTO query `ListJurnalSayaQueryDto` (page, limit, order, sortBy), controller memakai ulang `daftarJurnal` dengan `pesertaId` dari **token** (bukan dari query), response sekarang `JurnalListResponse` (data dan `meta`), dokumen OpenAPI diperbarui (`JurnalSayaResponse` dihapus), lalu `docs:export`, test, dan `npm run api:types`. Parameter yang tidak dikenal (mis. `pesertaId=999`) dibuang oleh whitelist dan tidak pernah sampai ke service.

### Soal 1: StatusPermintaan

`src/hooks/status.ts` berisi discriminated union `memuat | berhasil | gagal`.

Kenapa "kosong" bukan salah satu status? Karena permintaannya sendiri berhasil dan datanya valid; "kosong" hanya cara memandang isi data (`daftar.length === 0`) yang diputuskan oleh tampilan. Kalau dijadikan status, ada dua tempat yang harus selalu sama (status dan isi data), sehingga keadaan yang bertentangan bisa muncul.

### Soal 2 dan 3: hook dan layar

- `src/hooks/useJurnalSaya.ts`: tiap bagian (AbortController, `signal.aborted`, `kunci`, status turunan, `versi`) diberi komentar satu kalimat tentang masalah yang diselesaikannya.
- `src/components/jurnal/JurnalSaya.tsx`: empat keadaan (memuat dengan `role="status"`, gagal dengan pesan ramah, kode laporan, dan tombol "Coba lagi", kosong dengan ajakan bertindak, berhasil dengan pagination dari `meta`).
- `src/latihan/HalamanJurnalSaya.tsx`: login sementara (email dan password diketik di kolom, tidak ada di kode) lalu menampilkan `JurnalSaya`. Di dalamnya ada alat uji: isi 12 jurnal contoh dan hapus token (uji 401).

### Soal 4: bukti pembatalan

Pada development, tab Network (filter `jurnal`) menampilkan dua permintaan `jurnal?page=1&limit=5`: satu berstatus **(canceled)** dan satu **200**, keduanya berasal dari `client.ts:38`. Saat menekan "Berikutnya" hanya muncul permintaan baru `page=2` berstatus 200, tanpa permintaan canceled baru. Klik cepat berkali-kali tidak mungkin dilakukan, karena saat memuat layar berganti ke "Memuat jurnal..." dan tombol halaman hilang, jadi hanya satu permintaan berjalan pada satu waktu.

![Permintaan dibatalkan di tab Network](docs/screenshots/soal4-network.png)

Kenapa satu permintaan berstatus "cancelled" di development? Karena StrictMode sengaja memasang komponen, melepasnya, lalu memasangnya lagi untuk menguji cleanup. Efek pertama dibatalkan oleh `pengendali.abort()` di cleanup, dan efek kedua yang selesai. Di build produksi tidak ada pemasangan ganda, jadi permintaan itu hanya satu.

### Soal 5: race condition

Cara: perlindungan dihilangkan sementara, yaitu baris `pengendali.abort()` di cleanup diberi komentar dan pencocokan kunci pada `hasil` dihapus (`selesai !== null ? selesai : ...`). Agar jawaban halaman 2 pasti telat, `ambilJurnalSaya` ditambah penundaan 3 detik khusus `halaman === 2`. Lalu dari halaman 1, "Berikutnya" diklik dua kali berturut-turut tanpa menunggu.

Hasil: **bisa**. Selagi halaman 2 dimuat, data halaman 1 masih tampil (data lama) dan tombol halaman masih bisa diklik. Jawaban halaman 3 yang cepat tampil lebih dulu, lalu sekitar 3 detik kemudian jawaban halaman 2 yang lambat tiba terakhir dan menimpa tampilan menjadi "Halaman 2 dari 3", padahal pengguna sedang di halaman 3. Kode sudah dikembalikan ke versi terlindungi (dibuktikan dengan pencarian di VS Code, serta `npm run build` dan `npm run lint` bersih).

Kesimpulan: dengan perlindungan lengkap (abort dan pencocokan kunci) tampilan tidak pernah menampilkan data halaman lama; tanpa pencocokan kunci, data lama tetap tampil selagi halaman baru dimuat, sehingga tombol halaman masih bisa diklik dan jawaban yang lambat bisa tiba terakhir lalu menimpa halaman yang sedang dilihat. Kode dikembalikan ke versi terlindungi.

### Soal 6: semua keadaan

| Keadaan                       | Cara memaksa                                                                        | Tangkapan layar                                  |
| ----------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------ |
| a. memuat                     | Throttling Slow 4G                                                                  | ![memuat](docs/screenshots/a-memuat.png)         |
| b. gagal jaringan             | Backend dimatikan lalu klik "Berikutnya" (lewat proxy Vite menjadi 502, pesan umum) | ![gagal](docs/screenshots/b-gagal-jaringan.png)  |
| c. gagal 401                  | Tombol "Hapus token lalu muat ulang"                                                | ![401](docs/screenshots/c-gagal-401.png)         |
| d. kosong                     | Akun baru tanpa jurnal                                                              | ![kosong](docs/screenshots/d-kosong.png)         |
| e. berhasil dengan pagination | 12 jurnal contoh, 5 per halaman, 3 halaman                                          | ![pagination](docs/screenshots/e-pagination.png) |

### Soal 7: coba lagi

Backend dimatikan, klik "Berikutnya" menghasilkan kotak merah dengan tombol "Coba lagi" (permintaan `page=2` berstatus 502). Setelah backend dinyalakan lagi dan "Coba lagi" diklik, data halaman muncul **tanpa memuat ulang halaman**, karena tombol menaikkan `versi` sehingga `kunci` berubah dan efek berjalan lagi.

### Soal 8: ESLint

`npm run lint` bersih tanpa peringatan `react-hooks` dan tanpa ada yang dibungkam. `setState` hanya dipanggil di dalam callback `then` dan `catch`, bukan sinkron di badan efek, dan status "memuat" diturunkan, bukan disimpan.

### Soal 9: jawaban

Tiga masalah yang harus ditangani sendiri saat mengambil data di `useEffect` (dan tidak ada pada data statis) adalah keadaan permintaan (memuat, gagal, kosong), jawaban lama yang datang terlambat atau tidak berurutan (race condition) sehingga permintaan harus dibatalkan lewat cleanup, dan pengambilan ulang tanpa penyimpanan sementara sehingga layar berkedip dan tombol "coba lagi" harus dibuat manual. Hook yang kutulis harus menjaga ketiganya sendiri dengan kunci permintaan, AbortController, dan status turunan. Alat yang seharusnya mengurusnya adalah pustaka pengelola data server seperti TanStack Query, karena ia menyimpan data lama selagi memuat yang baru, membatalkan dan menggabungkan permintaan kembar, serta menyediakan coba ulang dan status memuat dan gagal siap pakai.

## Mini Project Jumat: Jurnal dari API (login sementara)

### Cara menjalankan (dua terminal)

Terminal 1 (backend, folder `api-magang`):

```
npm run dev
```

Terminal 2 (frontend, folder `magang-web`):

```
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya http://localhost:5173). Permintaan ke `/api/v1` diteruskan oleh proxy Vite ke backend di port 3000, jadi tidak ada masalah CORS saat pengembangan.

### Akun uji

Daftarkan akun lewat `POST /auth/register` di dokumentasi API (`http://localhost:3000/api/docs`), lalu login dengan akun itu di aplikasi.

- Email: `<isi email akun ujimu>`
- Password: `<isi password akun ujimu>`

### Alur kerja tipe (api:types)

1. Ubah kontrak di backend (skema atau anotasi rute), lalu `npm run docs:export` dan `npm test`.
2. Jalankan ulang backend.
3. Di frontend: `npm run api:types` menghasilkan `src/api/schema.d.ts` (jangan diedit tangan).
4. Perbaiki error compile yang muncul: itulah daftar tempat yang terdampak perubahan kontrak.
5. `npm run api:types:check` memastikan `schema.d.ts` sama dengan dokumen.

### Keputusan desain

- **Satu pintu ke jaringan:** hanya `src/api/client.ts` yang memanggil `fetch`. Komponen dan hook memakai fungsi di `auth.ts` dan `jurnal.ts`.
- **Dua `as` yang disetujui** (`undefined as T` untuk 204 dan `json as T` untuk respons sukses) hanya ada di `client.ts`. Body error dibaca dengan type narrowing (`bacaErrorBody`).
- **Status permintaan berupa union** (`memuat | berhasil | gagal`). Tidak ada boolean `loading` dan `error` yang bisa saling bertentangan. "Kosong" bukan status: itu keadaan berhasil dengan daftar kosong.
- **Hook `useJurnalSaya`** memakai `AbortController` dengan cleanup; status "memuat" diturunkan dari kunci (`halaman:versi`), bukan di-set di dalam efek.
- **Form mengirim lewat union juga** (`diam | mengirim | tersimpan | gagal`). Tombol nonaktif dan bertuliskan "Menyimpan..." saat mengirim, ditambah pengaman di handler agar Enter dua kali tidak mengirim ganda.
- **Kolom opsional dihilangkan, bukan `null`:** `CreateJurnalRequest` tidak menerima `null`, jadi `hambatan` dan `linkCommit` yang kosong tidak ikut dikirim.
- **Error 422 dipetakan ke kolom** oleh fungsi murni `detailKeErrors` (`src/utils/detailError.ts`). Kolom yang tidak dikenal form (mis. `lampiran.1.url`) tampil sebagai pesan umum.
- **Perilaku diputuskan dari kode error**, bukan dari teks pesan server. Pesan untuk pengguna berasal dari `pesanUntukPengguna` (dan `pesanUntukLogin` di layar login, tempat 401 berarti kredensial salah).
- **Sesi berakhir** (401, `TOKEN_EXPIRED`, `INVALID_TOKEN`) saat memuat jurnal menampilkan tombol "Login kembali", bukan "Coba lagi" yang pasti gagal lagi.
- **Token hanya di memori** (variabel di `client.ts`). Tidak ada di `localStorage` dan tidak ada di URL. Penyimpanan yang benar dibahas Minggu 20.
- **Server adalah sumber kebenaran:** tidak ada lagi data tiruan dan `localStorage` untuk jurnal. Setelah menyimpan, daftar dimuat ulang dari server dan kembali ke halaman 1.

### Tabel kode error ke perilaku

| Kode / keadaan                                   | Di mana              | Perilaku di layar                                                         |
| ------------------------------------------------ | -------------------- | ------------------------------------------------------------------------- |
| `UNAUTHORIZED` (login)                           | FormLogin            | "Email atau password salah." (tidak menyebut mana yang salah)             |
| `UNAUTHORIZED`, `TOKEN_EXPIRED`, `INVALID_TOKEN` | Daftar jurnal        | Pesan sesi berakhir + tombol "Login kembali"                              |
| `VALIDATION_ERROR` (422)                         | Login dan FormJurnal | Pesan per kolom; sisanya pesan umum; isian tidak dikosongkan              |
| `RATE_LIMITED` (429)                             | Login                | "Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi."          |
| `NETWORK_ERROR`                                  | Semua                | "Tidak dapat terhubung ke server..." + "Coba lagi" di daftar              |
| `BAD_RESPONSE` (mis. 502 dari proxy)             | Semua                | Pesan generik + kode laporan bila ada                                     |
| `INTERNAL_ERROR` (500)                           | Semua                | Pesan generik + "Kode laporan: <requestId>" (cocokkan dengan log backend) |

### Temuan Integrasi

1. **`GET /me/jurnal` di dokumen tidak berpagination, padahal frontend membutuhkan `meta`.** Gejala: tidak ada `meta` di respons, daftar tidak bisa dipaginasi. Yang salah: kode dan dokumen sama-sama kurang (endpoint belum mendukung). Perbaikan: `ListJurnalSayaQueryDto`, respons `JurnalListResponse`, `docs:export`, `api:types`. Commit: `feat: add pagination to my journal endpoint`.
2. **Query tak dikenal diabaikan diam-diam (bukan 422).** Gejala: `?foo=1` tetap 200. Yang salah: asumsi/komentar saya, bukan kode. Perbaikan: dokumen, komentar, dan test dikoreksi.
3. **Backend mati lewat proxy Vite menghasilkan 502 HTML (`BAD_RESPONSE`), bukan `NETWORK_ERROR`.** Dampak: klien memetakan keduanya ke pesan yang ramah; `NETWORK_ERROR` hanya muncul bila `fetch` sendiri gagal.

## Minggu 20 Senin: React Router

### Peta rute

| URL                           | Halaman               | Keterangan                                                   |
| ----------------------------- | --------------------- | ------------------------------------------------------------ |
| `/login`                      | `HalamanLogin`        | Form login. Jika sudah login, diarahkan ke `/jurnal`         |
| `/`                           | (redirect)            | `Navigate replace` ke `/jurnal`                              |
| `/jurnal?halaman=N`           | `HalamanJurnal`       | Daftar jurnal saya; nomor halaman ada di URL                 |
| `/jurnal/:id`                 | `HalamanDetailJurnal` | Detail satu jurnal; `id` divalidasi, tidak valid menjadi 404 |
| `/jurnal/:id/lampiran/:nomor` | `HalamanLampiran`     | Kerangka: menampilkan kedua parameter (keduanya divalidasi)  |
| `/profil`                     | `HalamanProfil`       | Kerangka                                                     |
| `*`                           | `Halaman404`          | Semua alamat lain                                            |

Semua halaman kecuali `/login` dan 404 dibungkus rute layout (`LayoutAplikasi`: header, menu `NavLink`, tombol Keluar, dan `Outlet`).

### Keputusan desain

- **URL adalah input dari luar.** `bacaBilanganPositif` (`src/utils/parameterUrl.ts`) hanya menerima bilangan bulat positif dengan batas yang sama seperti backend (`IdParamDto`: maks 2147483647, `page`: maks 1000000). `?halaman=abc`, `-5`, `2.5`, `0` menjadi halaman 1; `/jurnal/abc` menjadi 404 tanpa memanggil server.
- **Nomor halaman ada di URL, bukan di state.** Reload, tombol Back, dan tautan yang dibagikan tetap benar. `?halaman=99` (melewati halaman terakhir) menampilkan pesan "Halaman 99 tidak ada" dengan tombol ke halaman 1, bukan "Belum ada jurnal".
- **Id divalidasi sebelum hook dipanggil.** `HalamanDetailJurnal` memvalidasi, lalu merender `DetailJurnal` yang memanggil `useJurnal(id)`, karena hook tidak boleh dipanggil bersyarat.
- **`NOT_FOUND` dan `FORBIDDEN` tidak punya tombol "Coba lagi"**, karena mengulang tidak mengubah hasilnya.
- **Sementara:** status login masih di state `App` dan token hanya di memori, jadi reload mengembalikan ke `/login`. Pemeriksaan "belum login, arahkan ke /login" di `App.tsx` hanya mencegah halaman rusak; penjaga rute yang rapi dan pemulihan sesi dibuat Selasa sampai Kamis.

### Jawaban Soal 5: `Navigate replace`

`<Navigate to="/jurnal" replace />` pada `/` **mengganti** entri riwayat saat ini, sehingga `/` tidak tersimpan. Tanpa `replace`, `/` tetap ada di riwayat. Saat pengguna menekan Back dari `/jurnal`, ia kembali ke `/`, yang langsung mengarahkannya ke `/jurnal` lagi, sehingga ia terjebak dan tidak bisa mundur. Dengan `replace`, Back membawanya ke halaman sebelum `/`.

### Jawaban Soal 7: `Link` vs elemen `a`

Elemen `a` biasa membuat browser memuat ulang seluruh halaman, sehingga semua JavaScript dimulai dari awal. Token akses kita hanya disimpan di variabel memori (`client.ts`), jadi token itu hilang dan pengguna langsung dianggap belum login, lalu dikembalikan ke `/login`. State komponen ikut hilang. `Link` hanya mengganti tampilan lewat riwayat browser tanpa memuat ulang, sehingga token dan state tetap ada. Karena itu pada aplikasi yang menyimpan token di memori, pindah halaman internal harus selalu memakai `Link` atau `NavLink`.

### Catatan eksperimen Soal 2

Pada eksperimen ini, satu `NavLink` (Profil) kuganti sementara dengan elemen `<a href="/profil">`. Saat diklik, tab Network di DevTools mencatat 58 permintaan dengan total 5,3 MB: seluruh file aplikasi (komponen, CSS, dan modul lain) diunduh ulang karena browser memuat halaman dari awal. Akibatnya token akses yang hanya disimpan di memori ikut hilang, sehingga aku langsung dikembalikan ke halaman `/login` dan harus login lagi.

Sebaliknya, saat mengklik `NavLink` ke halaman Jurnal, tidak ada permintaan dokumen baru. Hanya tampilannya yang berganti lewat riwayat browser, dan sesiku tetap ada. Eksperimen ini membuktikan bahwa pada aplikasi yang menyimpan token di memori, perpindahan halaman internal harus memakai `Link` atau `NavLink`. Elemen `<a>` baru boleh dipakai untuk tautan ke luar aplikasi. Perubahan sementara itu sudah dikembalikan ke `NavLink`.

## Minggu 20 Selasa: menyimpan token dan serangan XSS

### Eksperimen: mencuri refresh token dari localStorage

Dilakukan di sistem sendiri (localhost), dengan akun sendiri, sebelum backend dimigrasi. Aku menambahkan satu baris sementara di `src/api/auth.ts` yang menyimpan `refreshToken` ke `localStorage` (baris itu sudah dihapus lagi).

1. Login, lalu DevTools → Application → Local Storage menampilkan kunci `refreshToken`.
2. Di Console, `localStorage.getItem("refreshToken")` mengembalikan JWT lengkap.
3. Token itu kutukar dari terminal (di luar browser) dengan `curl -X POST .../auth/refresh` dan server menjawab `200 OK` dengan `accessToken` baru.

**Berapa lama token curian berlaku, dan apa yang bisa dilakukan penyerang?** Berlaku 7 hari sejak login (selisih `exp` dan `iat` = 604800 detik) atau sampai dicabut lewat logout. Selama itu penyerang bisa meminta access token baru tiap 15 menit dari komputernya sendiri tanpa tahu password, lalu bertindak sebagai aku: membaca profil, membuat, mengubah, dan menghapus jurnal.

### Pilihan penyimpanan token

| Tempat               | Terbaca JavaScript (XSS)?           | Bertahan setelah reload? | Cocok untuk apa?                                          |
| -------------------- | ----------------------------------- | ------------------------ | --------------------------------------------------------- |
| Variabel / memori JS | Ya, tetapi hanya selama tab terbuka | Tidak                    | Access token berumur pendek (15 menit)                    |
| `localStorage`       | Ya, mudah                           | Ya                       | Preferensi tampilan (tema, bahasa). Bukan token           |
| `sessionStorage`     | Ya                                  | Hanya selama tab         | Data sementara non-rahasia (draf form)                    |
| Cookie biasa         | Ya (`document.cookie`)              | Ya                       | Preferensi sederhana. Bukan token                         |
| Cookie `httpOnly`    | **Tidak**                           | Ya                       | Refresh token (dikirim browser otomatis ke path tertentu) |

**Mengapa access token boleh di memori tetapi refresh token tidak boleh di localStorage?** Access token hanya berlaku 15 menit dan hilang saat tab ditutup, jadi kerugiannya kecil kalau tercuri. Refresh token berlaku 7 hari dan bisa menghasilkan access token baru terus-menerus. Di `localStorage`, satu skrip XSS cukup untuk membawanya pergi. Di cookie httpOnly, token tidak bisa dibaca atau dibawa keluar oleh skrip.

### Bukti di browser setelah migrasi

- Application → Cookies: `refreshToken` dengan kolom HttpOnly bercentang, SameSite Strict, Path `/api/v1/auth`.
- Console: `document.cookie` menghasilkan `''` dan `localStorage.getItem("refreshToken")` menghasilkan `null`. JavaScript tidak bisa melihat cookie itu sama sekali.
- Cookie tersimpan karena `fetch` ke `/api/v1/...` bersifat same-origin lewat proxy Vite. Kalau `VITE_API_URL` menunjuk ke origin lain, `fetch` perlu `credentials: "include"` dan CORS dengan `credentials: true`.

### Kenapa httpOnly belum cukup

httpOnly hanya mencegah skrip **membaca** cookie, bukan **memakainya**. Browser menyertakan cookie otomatis pada setiap request ke server yang sama, termasuk request yang dibuat skrip jahat. Skrip XSS tetap bisa memanggil `fetch("/api/v1/auth/refresh", { method: "POST" })`, menerima access token baru di respons, lalu memakainya untuk bertindak sebagai korban selama halamannya masih terbuka. Bedanya dengan localStorage: penyerang tidak bisa membawa token pulang untuk dipakai berhari-hari dari komputernya sendiri. Jadi httpOnly adalah pembatas kerusakan, bukan pengganti pencegahan XSS.

Tiga langkah pencegahan XSS (Minggu 18):

1. Biarkan React meng-escape semua nilai yang ditampilkan (`{nilai}`) dan jangan merakit HTML dari teks pengguna.
2. Jangan memakai `dangerouslySetInnerHTML`, `innerHTML`, atau `eval` dengan data pengguna.
3. Validasi input di server dan klien, serta hanya izinkan `http` dan `https` pada URL yang berasal dari pengguna.

### Perubahan di frontend

- `npm run api:types` dijalankan ulang: `LoginResponse` tidak lagi punya `refreshToken`. Kode frontend hanya memakai `accessToken` dan `peserta`, jadi build dan lint tetap bersih.
- Token akses tetap di memori (`client.ts`). Karena itu reload masih mengembalikan ke `/login`; pemulihan sesi lewat `/auth/refresh` dibuat pada langkah berikutnya.
- Detail implementasi cookie di backend ada di README `api-magang`.

## Minggu 20 Rabu: AuthContext, login, dan pemulihan sesi

Urutan pembungkus di `main.tsx`: `StrictMode` > `BrowserRouter` > `AuthProvider` > `App`.

### Empat keadaan auth

| Status      | Artinya                                      | Tampilan                      |
| ----------- | -------------------------------------------- | ----------------------------- |
| `memeriksa` | Baru dibuka, belum tahu ada sesi atau tidak  | "Memeriksa sesi..."           |
| `keluar`    | Tidak ada sesi                               | Dialihkan ke `/login`         |
| `masuk`     | Ada sesi, membawa `pengguna`                 | Aplikasi                      |
| `galat`     | Gagal memeriksa (server mati/jaringan putus) | Pesan dan tombol "Muat ulang" |

Pemulihan sesi: `POST /auth/refresh` (cookie ikut otomatis), lalu `GET /me`. Respons 401 berarti `keluar`; kegagalan lain menjadi `galat`.

### Soal 1: `useAuth` di luar Provider

Pesan error: `useAuth harus dipakai di dalam AuthProvider`. Hook sengaja melempar error karena lupa memasang Provider adalah kesalahan pemrogram. Kalau diam-diam mengembalikan `null`, aplikasi tetap jalan tetapi salah dan bug-nya sulit dilacak.

### Soal 5: `galat` dibedakan dari `keluar`

Server mati tidak berarti pengguna belum login, cookie sesinya masih sah. Kalau dianggap `keluar`, pengguna dilempar ke login padahal sesinya aman.

### Soal 7: identitas nilai context

Tanpa `useMemo` dan `useCallback`, nilai context berupa objek baru di setiap render, sehingga semua konsumen ikut render ulang. Di Profiler, saat `AuthProvider` dirender ulang tiap 1 detik tanpa perubahan `auth`: tanpa memo (9 commit) `App` sampai kartu jurnal ikut ter-render, dengan memo (12 commit) hanya `AuthProvider` dan `Context.Provider` yang ter-render. Kesimpulanku: menjaga identitas nilai mencegah render ulang seluruh pohon konsumen.

### Soal 8

Context cocok untuk data yang dipakai banyak komponen di berbagai kedalaman dan jarang berubah, seperti status login, karena tidak perlu dioper lewat props berlapis. Context kurang cocok untuk state yang sering berubah, sebab setiap perubahan membuat semua konsumen render ulang. Status auth butuh empat keadaan karena "belum tahu", "tidak ada sesi", "ada sesi", dan "gagal memeriksa" tidak bisa diwakili satu boolean. Dengan boolean, pengguna yang sebenarnya login akan sekejap dilempar ke login saat aplikasi baru dibuka, dan server mati terbaca sebagai belum login. Dengan union, tiap keadaan membawa datanya sendiri sehingga keadaan mustahil tidak bisa ditulis.

### Catatan sementara

- Access token kedaluwarsa dalam 15 menit. Penyegaran otomatis saat 401 dibuat Kamis; hari ini pengguna memilih "Login kembali".

## Minggu 20 Kamis: penyegaran token otomatis, protected route, dan role

### Susunan klien API (`src/api/client.ts`)

| Fungsi          | Tugas                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `kirim`         | Satu kali permintaan apa adanya (isi `request` Minggu 19), tidak tahu soal penyegaran                                       |
| `refreshSekali` | `POST /auth/refresh` yang dibagi bersama (single-flight): Promise yang sedang berjalan disimpan dan dipakai semua pemanggil |
| `request`       | `kirim` + bila `TOKEN_EXPIRED`: `refreshSekali`, lalu ulangi permintaan SATU kali                                           |

Bila penyegaran gagal 401, token di memori dikosongkan dan `AuthProvider` diberi tahu lewat `setSesiBerakhirHandler` (status menjadi `keluar`, `RutePrivat` mengarahkan ke login). Jaringan putus tidak memicu logout.

### Penjaga pintu

| Berkas                                                | Tugas                                                                                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/RutePrivat.tsx`                           | Empat keadaan: `memeriksa` (layar tunggu), `galat` ("Muat ulang"), `keluar` (ke `/login` membawa `state.dari`), `masuk` (`Outlet`) |
| `src/routes/RuteRole.tsx`                             | Peran tidak cocok: ke `/403`                                                                                                       |
| `src/auth/tujuan.ts`                                  | `ambilTujuan(state)`: hanya path internal yang boleh jadi tujuan setelah login                                                     |
| `src/pages/Halaman403.tsx`, `HalamanMentorJurnal.tsx` | Layar 403 dan panel mentor (`GET /jurnal`, menangani `FORBIDDEN`)                                                                  |

### Soal 2: uji dengan umur 10 detik

Dengan `JWT_ACCESS_EXPIRES_IN=10s`: urutan di Network `GET /me/jurnal` 401, `POST /auth/refresh` 200, `GET /me/jurnal` 200, dan halaman tampil normal. Lima permintaan serentak hanya memicu satu `POST /auth/refresh`. Saat cookie dihapus, penyegaran gagal 401 dan aplikasi diarahkan ke login.

### Soal 3: tanpa single-flight

Tanpa pengecekan `sedangRefresh`, lima permintaan serentak memicu lima `POST /auth/refresh` (hasilku: 5 baris `refresh`, semuanya 200 karena backendku tidak merotasi token; dengan single-flight hanya 1). Risikonya: boros, dan pada sistem yang merotasi refresh token, penyegaran pertama mencabut token lama sehingga empat lainnya gagal 401 lalu pengguna dilogout padahal sesinya sah.

### Soal 5: `ambilTujuan` dengan 10 input

| Input                           | Hasil               |
| ------------------------------- | ------------------- |
| `{ dari: "/jurnal?halaman=2" }` | `/jurnal?halaman=2` |
| `{ dari: "" }`                  | `/jurnal`           |
| `undefined`                     | `/jurnal`           |
| `"//evil.com"`                  | `/jurnal`           |
| `"https://evil.com"`            | `/jurnal`           |
| `"/\\evil.com"`                 | `/jurnal`           |
| `"/login"`                      | `/jurnal`           |
| `{ lain: 1 }` (tanpa `dari`)    | `/jurnal`           |
| `{ dari: 123 }`                 | `/jurnal`           |
| `{ dari: "/jurnal?x=1" }`       | `/jurnal?x=1`       |

Hanya path internal yang lolos; sisanya jatuh ke `/jurnal` agar tidak ada open redirect.

### Soal 7: UI bukan keamanan

Sebagai peserta, `GET /api/v1/jurnal` dijawab `403` dengan kode `FORBIDDEN` dan pesan "Aksi ini hanya untuk: mentor". Data mentor dijaga oleh server, bukan oleh rute di frontend. Kode frontend ada di browser pengguna sehingga `RuteRole` bisa dilewati dengan mengubah state di DevTools atau memanggil API langsung lewat curl. Server memeriksa token dan role di setiap permintaan dan tidak bisa dibujuk. Rute dan menu per role hanya membuat pengalaman pengguna lebih masuk akal.

### Catatan

- `RutePrivat` menyimpan `pathname + search` di `state` router, jadi `?halaman=2` ikut kembali setelah login.
- `HalamanLogin` menampilkan layar tunggu saat `memeriksa` supaya form tidak berkedip bagi pengguna yang sudah login.

## Autentikasi di Frontend (Minggu 20)

Aplikasi ini sekarang punya sesi login sungguhan. Access token (15 menit) hanya disimpan di variabel memori `client.ts`. Refresh token (7 hari) hanya ada di cookie `httpOnly`, jadi tidak bisa dibaca JavaScript. `client.ts` tidak tahu apa-apa soal React: kalau sesi berakhir, ia hanya memanggil handler yang didaftarkan `AuthProvider`.

### Alur login, refresh, dan logout

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant A as AuthProvider
    participant K as client.ts
    participant S as Server
    Note over U,S: Login
    U->>A: masuk(email, password)
    A->>K: login()
    K->>S: POST /auth/login
    S-->>K: accessToken di body, refresh token di cookie httpOnly
    K->>K: accessToken disimpan di memori
    A->>A: status = masuk
    Note over U,S: Access token habis
    K->>S: GET /me/jurnal
    S-->>K: 401 TOKEN_EXPIRED
    K->>S: POST /auth/refresh (cookie ikut otomatis)
    S-->>K: accessToken baru
    K->>S: GET /me/jurnal diulang satu kali
    S-->>K: 200
    Note over K,S: Refresh juga gagal 401
    K->>A: handler sesi berakhir
    A->>A: status = keluar, diarahkan ke /login
    Note over U,S: Logout
    U->>A: keluar()
    A->>K: logout()
    K->>S: POST /auth/logout
    S-->>K: 204, cookie dihapus
    K->>K: accessToken = null
    A->>A: status = keluar
```

Saat aplikasi dibuka, `AuthProvider` memulihkan sesi dengan `POST /auth/refresh` lalu `GET /me`. Selama itu statusnya `memeriksa`, jadi pengguna yang sudah login tidak sempat terlempar ke halaman login. Statusnya ada empat: `memeriksa`, `keluar`, `masuk`, dan `galat` (server tidak bisa dihubungi).

### Akun uji

Akun untuk pengembangan lokal saja. Role mentor diberikan manual di database:

```sql
UPDATE peserta SET role = 'mentor' WHERE email = 'tes.mentor01@mail.com';
```

| Role    | Email                   | Password        |
| ------- | ----------------------- | --------------- |
| peserta | `ling@mail.com`         | `harirabu123`   |
| mentor  | `tes.mentor01@mail.com` | `mentorbaru123` |

### Cara menguji penyegaran token (umur 10 detik)

1. Ubah `JWT_ACCESS_EXPIRES_IN=10s` di `.env` backend, lalu restart. Di DevTools > Network, centang Preserve log.
2. Login, tunggu lebih dari 10 detik, lalu pindah menu. Di Network terlihat `GET /me/jurnal` 401, `POST /auth/refresh` 200, lalu `GET /me/jurnal` 200, dan halaman tetap menampilkan data.
3. Untuk single-flight: muat ulang, tunggu lebih dari 10 detik, lalu di Console jalankan `const m = await import("/src/api/jurnal.ts")` dan `await Promise.all(Array.from({length: 5}, () => m.ambilJurnalSaya()))`. Hasilnya 5 permintaan 401, **satu** `POST /auth/refresh`, lalu 5 permintaan ulang 200.
4. Hapus cookie `refreshToken` di Application, tunggu lebih dari 10 detik, lalu pindah menu. Aplikasi mengarah ke `/login` dengan pesan "Sesimu berakhir, silakan login kembali."
5. Kembalikan `JWT_ACCESS_EXPIRES_IN=15m`.

### Keputusan desain

- `refreshSekali` memakai `kirim`, bukan `request`. Kalau memakai `request`, penyegaran yang gagal bisa memicu penyegaran lagi tanpa henti.
- Hanya `TOKEN_EXPIRED` yang memicu penyegaran. Kalau tokennya memang tidak ada (`UNAUTHORIZED`), penyegaran tidak akan menolong. Permintaan diulang satu kali saja.
- Penyegaran dibuat single-flight: Promise-nya disimpan dan dipakai bersama. Tanpa itu, 5 permintaan serentak memicu 5 refresh (sudah kubuktikan), dan di sistem yang merotasi token sebagian bisa gagal.
- Hanya 401 saat refresh yang mengakhiri sesi. Jaringan putus atau server mati tidak membuat pengguna keluar.
- Status `galat` dipisah dari `keluar`, karena server mati tidak berarti pengguna belum login.
- Nilai context dijaga `useMemo` dan `useCallback`, supaya render ulang provider tidak membuat semua konsumen ikut render (sudah kuukur di Profiler).
- `ambilTujuan` hanya menerima path internal, supaya redirect setelah login tidak bisa dipakai untuk open redirect.
- Kalau pengguna menekan Keluar, halaman asal tidak diingat, supaya akun berikutnya tidak mewarisi halaman akun sebelumnya.
- Halaman dan filter ada di URL dan selalu divalidasi, karena URL bisa diisi apa saja.
- `RuteRole` dan menu per role hanya soal pengalaman pengguna. Yang menjaga data adalah server: `GET /jurnal` sebagai peserta tetap 403 `FORBIDDEN`.

### Opsi penyimpanan token

| Opsi              | Bisa dibaca JavaScript (XSS)? | Dikirim otomatis (risiko CSRF)?                        | Bertahan setelah reload? | Dipakai?                                                          |
| ----------------- | ----------------------------- | ------------------------------------------------------ | ------------------------ | ----------------------------------------------------------------- |
| `localStorage`    | Ya                            | Tidak                                                  | Ya                       | Tidak. Token bisa dicuri skrip, sudah kucoba di eksperimen Selasa |
| `sessionStorage`  | Ya                            | Tidak                                                  | Hanya per tab            | Tidak                                                             |
| Memori (variabel) | Sulit, hilang saat reload     | Tidak                                                  | Tidak                    | Ya, untuk access token                                            |
| Cookie `httpOnly` | Tidak                         | Ya, dibatasi `SameSite=Strict` dan `Path=/api/v1/auth` | Ya                       | Ya, untuk refresh token                                           |

`httpOnly` tidak membuat XSS jadi aman, karena skrip jahat tetap bisa memanggil API atas nama pengguna selama halaman terbuka. Yang dikurangi adalah token yang dicuri lalu dipakai dari mesin lain.

## Minggu 21 Senin: TanStack Query

### Yang berubah

|                          | Sebelum (Minggu 19)                                                                     | Sesudah                                       |
| ------------------------ | --------------------------------------------------------------------------------------- | --------------------------------------------- |
| `useJurnalSaya.ts`       | 47 baris: `useEffect`, `AbortController`, kunci permintaan, union status, state `versi` | 11 baris: satu `useQuery`                     |
| Status di layar          | `hasil.status`: memuat, berhasil, gagal                                                 | `query.status`: pending, success, error       |
| Tombol "Coba lagi"       | `muatUlang` (menaikkan `versi`)                                                         | `query.refetch()`                             |
| Setelah jurnal tersimpan | `muatUlang()`                                                                           | `invalidateQueries({ queryKey: ["jurnal"] })` |

Yang tidak perlu ditulis lagi: pembatalan permintaan (`signal` diberikan otomatis), pengaman race condition (diganti `queryKey`), union status buatan sendiri, dan state `versi`. Klien API Minggu 19 dan autentikasi Minggu 20 tidak berubah; `ambilJurnalSaya` menjadi `queryFn`.

### Keputusan desain

- **`queryKey: ["jurnal", "saya", { halaman }]`**: tiap halaman punya entri cache sendiri.
- **Retry membedakan jenis galat.** 4xx (401, 403, 404, 422) tidak diulang karena hasilnya sama; jaringan putus dan 5xx diulang maksimal 2 kali. Penyegaran token tetap di `client.ts`, bukan tugas retry.
- **`Register.defaultError = ApiError`** (`src/lib/react-query.d.ts`): `query.error` bertipe `ApiError`, jadi `pesanUntukPengguna(query.error)` tidak perlu `as`.
- **`placeholderData: keepPreviousData`**: saat pindah halaman, data lama tetap tampil selagi data baru dimuat.
- **Simpan jurnal memakai `invalidateQueries`.** Tanpa itu, halaman 1 yang masih segar (`staleTime` 30 detik) tampil tanpa jurnal baru.
- Hook lain (`useJurnal`, `useJurnalMentor`, `useProfilSaya`) belum diganti; diganti bertahap.
- **Catatan:** cache belum dibersihkan saat logout, ditangani Selasa.

### Jawaban Soal 7

`status` menjawab "apakah kita punya data?" (pending, error, success), sedangkan `fetchStatus` menjawab "apakah sedang bertanya ke server?" (fetching, paused, idle). Keduanya bebas dikombinasikan. Contoh `success` + `fetching`: halaman jurnal yang sudah di cache tampil, tetapi sudah basi (lewat `staleTime` 30 detik), sehingga saat aku kembali ke halaman atau tab itu data diambil ulang di latar belakang dan data lama tetap terbaca dengan tulisan "Memperbarui...". Menyalin data server ke `useState` bermasalah karena ada dua sumber kebenaran yang bisa berbeda: salinannya tidak tahu kapan data di server berubah. Aku juga harus menulis sendiri pembatalan, race condition, cache, dan coba ulang, padahal itu sudah ditangani TanStack Query.

### Catatan eksperimen (Devtools dan Network)

| Soal | Yang kulihat                                                                                                                                                                                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3    | Entri `["jurnal","saya",{"halaman":1}]` berstatus `success` dan `fetchStatus: "idle"`, fresh selama 30 detik, lalu stale. Pindah halaman menambah entri `{"halaman":2}`. `gcTime` 300000 (5 menit).                                                                                        |
| 4a   | Kembali ke tab setelah lebih dari 30 detik memicu 1 request `me/jurnal` otomatis. Pernah kebetulan token kedaluwarsa: 401, `refresh` 200, lalu request diulang 200, dan query hanya melihat sukses. Tulisan "Memperbarui..." tidak sempat terlihat karena request hanya ratusan milidetik. |
| 4b   | Profil lalu kembali ke `/jurnal`: tidak ada kedip "Memuat...", daftar langsung tampil dari cache.                                                                                                                                                                                          |
| 4c   | Backend mati, halaman belum di cache: 3 request 502 (1 awal + 2 ulang), lalu pesan galat dengan tombol "Coba lagi".                                                                                                                                                                        |
| 4d   | Backend mati, halaman di cache sudah basi: jurnal lama sempat tampil, lalu diganti pesan galat. Gagal mengambil ulang tetap membuat `status` menjadi `error` walau data lama ada.                                                                                                          |
| 5    | Dua komponen memanggil `useJurnalSaya(1)`, tetapi hanya 1 request `me/jurnal` yang selesai (deduplikasi). Baris `(canceled)` adalah artefak StrictMode di mode dev.                                                                                                                        |
| 6    | Dengan kebijakanku: 1 request 403, langsung `error`. Tanpa kebijakan (bawaan): 4 request 403 dengan jeda sekitar 1, 2, dan 4 detik, sehingga tertahan di `pending` sekitar 7 detik.                                                                                                        |

Pelajaran dari 4d: kalau pengambilan ulang gagal, `query.data` masih ada, hanya `status`-nya `error`. `query.isRefetchError` bisa dipakai untuk tetap menampilkan data lama dengan peringatan, bukan menggantinya dengan pesan galat. Itu belum kuterapkan karena di luar tugas Senin.

## Minggu 21 Selasa: queryKey, cache, dan pagination mulus

### Keputusan desain

- **Semua kunci di `src/api/kunci.ts` (`kunciJurnal`, `kunciProfil`).** Tidak ada kunci yang diketik manual di komponen, jadi kunci untuk `useQuery`, `prefetchQuery`, dan `invalidateQueries` tidak bisa saling berbeda.
- **Semua yang memengaruhi hasil ada di kunci**: `["jurnal","mentor",{ halaman, status }]`. Kunci bersifat hierarkis, sehingga `invalidateQueries({ queryKey: ["jurnal"] })` menandai daftar saya, daftar mentor, dan detail sekaligus.
- **`staleTime`:** 30 detik untuk jurnal (sering berubah), 5 menit untuk profil (jarang berubah, diatur di `profilSayaOptions`).
- **`queryOptions`** (`src/hooks/jurnal.ts`) dipakai ulang oleh `useQuery` dan `prefetchQuery`, jadi kunci dan `queryFn` tidak bisa menyimpang.
- **Pagination:** `placeholderData: keepPreviousData` menahan data lama selagi halaman baru dimuat. Tombol Sebelumnya dan Berikutnya dinonaktifkan selama `isPlaceholderData`, karena `meta`-nya milik halaman sebelumnya. Daftar juga dipudarkan.
- **Prefetch** halaman berikutnya dilewati selama `isPlaceholderData`, supaya yang diambil benar-benar halaman setelah halaman yang sedang tampil.
- **Detail jurnal memakai `skipToken`:** id dari URL yang tidak valid menjadi `null`, query tidak berjalan, dan tidak ada permintaan ke server. Hook tetap dipanggil tanpa syarat, sehingga tidak perlu dipisah menjadi dua komponen.
- **Cache dibersihkan (`queryClient.clear()`) saat masuk, keluar, dan sesi berakhir.** Cache hidup di memori browser; tanpa ini, pengguna B yang login setelah pengguna A bisa melihat data A sekejap dari cache.
- **Hook Minggu 19 dihapus:** `status.ts`, `useJurnalSaya.ts`, `useJurnal.ts`, `useJurnalMentor.ts`, `useProfilSaya.ts` (diganti `hooks/jurnal.ts` dan `hooks/profil.ts`). `usePenundaan.ts` (Minggu 18) tidak ikut dihapus.

### Catatan eksperimen (Devtools dan Network)

| Soal | Yang kulihat                                                                                                                                                                                                                                                                                                                                                     |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2    | `staleTime` 30 detik: kembali ke Jurnal dalam kurang dari 10 detik tidak ada request; setelah lebih dari 30 detik ada 2 request (`page=1` dan prefetch `page=2`). `staleTime: 0`: setiap kembali ke Jurnal ada request, data lama tetap tampil dulu. `staleTime: Infinity`: tidak pernah ada request ulang. Baris `(canceled)` adalah artefak StrictMode di dev. |
| 3    | Tanpa `placeholderData` dan prefetch (Slow 4G): setiap pindah halaman daftar hilang dan muncul "Memuat jurnal..." (kedip). Dengan keduanya: tidak ada kedip, tidak ada lompatan halaman saat klik cepat bolak-balik.                                                                                                                                             |
| 4    | Setelah halaman 1 selesai, request `page=2` muncul sendiri sebelum diklik. Klik Berikutnya instan tanpa request baru. Di halaman terakhir tidak ada prefetch karena tidak ada halaman berikutnya.                                                                                                                                                                |
| 5    | Dengan `status` dibuang dari kunci mentor, Devtools hanya punya satu entri `["jurnal","mentor",{"halaman":1}]`. Dropdown berganti, tetapi daftar macet di hasil filter sebelumnya (semua kartu "Sudah direview" padahal filter "Belum direview"). Aturan: semua nilai yang dipakai `queryFn` harus ada di `queryKey`.                                            |
| 6    | `/jurnal/abc`, `/0`, `/-1`: halaman 404 tanpa request (`skipToken`). `/jurnal/99999`: 1 request, 404 dari server, tidak diulang (4xx tidak di-retry).                                                                                                                                                                                                            |
| 7    | Dengan `clear()`: setelah Keluar cache kosong (semua 0), akun berikutnya hanya melihat datanya sendiri. Tanpa `clear()`: setelah Keluar 2 entri masih ada (Inactive 2); login akun lain dalam 30 detik tidak membuat request `me/jurnal`, dan data akun sebelumnya yang tampil dari cache.                                                                       |

Pelajaran terbesar: kunci adalah "alamat" data di cache. Kunci yang kurang satu nilai (status filter, atau identitas pengguna) membuat dua pertanyaan berbeda dianggap sama. Identitas pengguna ditangani dengan membersihkan seluruh cache saat sesi berganti.

## Minggu 21 Rabu: useMutation, invalidasi, dan optimistic update

### Keputusan desain

- **Mutasi dibungkus hook** di `src/hooks/jurnal.ts` (`useBuatJurnal`, `useReviewJurnal`, `useReviewDetailOptimistis`); invalidasi ada di `onSuccess` hook, bukan di komponen, sedangkan navigasi ada di `mutate()` per pemanggilan.
- **Invalidasi lewat prefix** `kunciJurnal.sayaSemua` dan `mentorSemua`, dan `onSuccess` meng-`await` agar `isPending` selesai setelah data segar tiba.
- **`FormJurnal`** menurunkan status kirim, error, dan sukses dari status mutasi; tombol nonaktif selama `isPending`.
- **Optimistic update:** `onMutate` simpan data lama dan tulis perkiraan, `onError` rollback, `onSettled` selalu invalidasi.
- **`ParamReview`** dari OpenAPI: "sudah" wajib `catatan`, dibuktikan kompilator di `src/latihan/paramReviewCoba.ts`.

### Catatan eksperimen

| Soal | Yang kulihat                                                                                                                       |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 2    | Klik Simpan dua kali cepat: hanya 1 POST.                                                                                          |
| 3    | Backend mati: muncul pesan error, isian tetap, tidak ada retry.                                                                    |
| 4    | Detail yang baru direview langsung segar karena query aktif diambil ulang oleh invalidasi.                                         |
| 5    | Kompilator menolak review "sudah" tanpa catatan.                                                                                   |
| 7    | Sukses: status langsung "Sudah direview". Request `review` diblokir: kembali ke "Belum direview" dengan pesan jaringan (rollback). |

Catatan: mode Offline DevTools hanya _menjeda_ mutasi (`networkMode: "online"`), tidak membuatnya gagal; rollback diuji dengan memblokir request.

### Soal 8

Setelah mutasi, salinan lama di cache salah di beberapa tempat sekaligus (daftar dan detail). Mengubah satu `useState` hanya memperbaiki satu layar. `invalidateQueries` menandai kunci terkait dan mengambil ulang yang sedang tampil, jadi server tetap sumber kebenaran. Optimistic update boleh agar terasa cepat, asal ada rollback dan diakhiri invalidasi di `onSettled`.

## Minggu 21 Kamis: React Hook Form, Zod, dan error server ke kolom

### Keputusan desain

- **Aturan di satu tempat:** `src/schema/jurnal.ts` dan `review.ts`; tipe form diturunkan dengan `z.infer`. `validasiJurnal.ts` (tulisan tangan) dihapus.
- **`FormJurnal`**: RHF + `zodResolver`, `defaultValues` lengkap, fokus ke kolom salah oleh `handleSubmit`, `reset()` hanya setelah server sukses.
- **`terapkanErrorServer`**: 422 ke kolom lewat `setError`; kolom tak dikenal dan error lain ke `errors.root.server`.
- **`PanelReview`**: RHF dengan `select` status dan `superRefine`; props lama tetap, jadi `useReviewJurnal` dan `keBodyReview` tidak berubah.

### Eksperimen

| Soal | Yang kulihat                                                                                                                                                                                    |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Tambah `tag: z.string()` ke skema: kompiler langsung memprotes `contohNilai` (TS2741).                                                                                                          |
| 2    | Form kosong: pesan per kolom dan fokus ke kolom pertama; sukses: form kosong, daftar terbarui.                                                                                                  |
| 3    | Skema dilonggarkan: 422 kegiatan dan link tampil di bawah kolomnya; `lampiran.0.url` jadi pesan umum; backend mati (proxy 502): pesan umum dan isian tetap; 429 dan 500 (simulasi): pesan umum. |
| 4    | Ketik 20 huruf: form lama 20 render, form RHF 1 render.                                                                                                                                         |
| 5    | Sudah tanpa catatan atau 4 huruf ditolak (tanpa request); belum tanpa catatan diterima; label berganti "(wajib)" dan "(opsional)".                                                              |

### Soal 6

| Kolom      | DTO backend         | Skema Zod                                   | OpenAPI        |
| ---------- | ------------------- | ------------------------------------------- | -------------- |
| kegiatan   | 10-2000             | 10-2000                                     | 10-2000        |
| hambatan   | maks 2000           | maks 2000                                   | maks 2000      |
| linkCommit | URL, maks 2048      | URL http(s), maks 2048 (tadinya tanpa maks) | uri, maks 2048 |
| catatan    | 5-2000 bila "sudah" | sama (`superRefine`)                        | 5-2000         |

Ketidakcocokan: skema Zod tidak punya batas 2048 untuk `linkCommit`, jadi URL 2049 karakter lolos klien lalu ditolak server. Sumber yang salah adalah skema Zod, maka ditambah `.max(2048)`.

### Soal 7

Validasi di klien hanya kenyamanan: form bisa dilewati (curl, DevTools) dan aturannya bisa menyimpang dari server, seperti batas 2048 tadi. Server juga tahu hal yang tidak diketahui klien, misalnya batas permintaan (429). Karena itu server tetap penentu akhir. Di aplikasiku, 422 dipetakan ke kolomnya lewat `setError`, sedangkan 429, 500, dan server tak terjangkau tampil sebagai pesan umum di atas form tanpa menghapus isian.

## Minggu 21: arsitektur data

Semua kunci di `src/api/kunci.ts`, opsi dibagi lewat `queryOptions` di `src/hooks`.

| Data                 | Kunci                                  | staleTime | Alasan                                       |
| -------------------- | -------------------------------------- | --------- | -------------------------------------------- |
| Daftar jurnal saya   | `["jurnal","saya",{halaman}]`          | 30 dtk    | Sering berubah                               |
| Daftar jurnal mentor | `["jurnal","mentor",{halaman,status}]` | 30 dtk    | Status ikut kunci agar filter tidak tertukar |
| Detail jurnal        | `["jurnal","detail",id]`               | 30 dtk    | Id tidak valid: `skipToken`, tanpa request   |
| Profil               | `["profil","saya"]`                    | 5 mnt     | Jarang berubah                               |

Retry: 4xx tidak diulang, 5xx dan jaringan putus maksimal 2 kali; mutation tidak pernah diulang.

| Mutation                    | Diinvalidasi                                                            |
| --------------------------- | ----------------------------------------------------------------------- |
| `useBuatJurnal`             | `["jurnal","saya"]`                                                     |
| `useReviewJurnal`           | `["jurnal","mentor"]` dan detail jurnalnya                              |
| `useReviewDetailOptimistis` | detail (diubah langsung, rollback bila gagal) dan `["jurnal","mentor"]` |

Cache dibersihkan (`queryClient.clear()`) saat masuk, keluar, dan sesi berakhir, karena identitas pengguna tidak ada di kunci.

**Form:** aturan di `src/schema` (Zod), tipe dari `z.infer`, form React Hook Form. 422 server dipetakan ke kolom, error lain tampil di atas form, isian tidak hilang saat gagal. Form tulis jurnal ada di `/jurnal/baru`.

**Soal minggu ini**

- _Skenario paling mudah terlewat:_ kebocoran data antar akun lewat cache; dicegah dengan `clear()` pada tiap pergantian sesi.
- _Risiko `staleTime: Infinity`:_ data tidak pernah dianggap basi, jadi jurnal baru atau hasil review tidak muncul sampai reload.
- _Cache dan keamanan:_ cache ada di memori browser yang sama, jadi tanpa dibersihkan akun berikutnya bisa melihat data akun sebelumnya.

## Minggu 22 Senin: Tailwind v4, token, dan migrasi komponen

### Keputusan desain

- **Tailwind v4 lewat plugin Vite** (`@tailwindcss/vite`); token warna di `@theme` pada `src/index.css` (`bg-brand`, `bg-danger`, dst). Variabel `--warna-*` lama tetap hidup untuk CSS Modules yang belum dimigrasikan.
- **`cn()`** (`src/utils/cn.ts`, `clsx` + `tailwind-merge` v3) menggantikan `cx()`, sehingga `className` dari luar bisa menimpa bawaan komponen.
- **Varian memakai `Record<Varian, string>` dengan nama kelas lengkap**; TypeScript memaksa varian baru diberi gaya.
- **`Button`, `Badge`, `Alert` bebas dari CSS Modules**; nama dan props dipertahankan agar pemanggilnya tidak berubah.
- Reset bawaan Tailwind menghapus gaya heading dan tautan; garis bawah tautan dikembalikan lewat `@layer base`.

### Eksperimen

| Percobaan                                         | Yang kulihat                                                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Kelas `text-brand`                                | Judul biru dan besar: Tailwind aktif.                                                                                                 |
| Perang CSS (CSS Module + Tailwind di satu elemen) | `padding` dan `background` dari CSS Module menang; `px-12` dan `bg-brand` diabaikan. `text-white` tetap berlaku karena tidak bentrok. |
| Kelas dinamis `bg-${warna}-600`                   | Latar merah tidak ada, baik di `npm run dev` maupun `build` + `preview`; versi `Record` merah.                                        |

**Penyebab perang CSS:** semua utilitas Tailwind ada di dalam cascade layer, sedangkan CSS Module tanpa layer selalu menang atas isi layer, apa pun spesifisitasnya. Karena itu komponen dimigrasikan tuntas, bukan dicampur di satu elemen.

**Penyebab kelas dinamis:** Tailwind memindai kode sebagai teks dan hanya membuat CSS untuk nama kelas yang tertulis utuh; `bg-${warna}-600` tidak pernah utuh, jadi CSS-nya tidak dibuat dan tidak ada error.

## Minggu 22 Selasa: layout responsif mobile-first dan AppShell

### Keputusan desain

- **`AppShell`** (`src/components/layout/AppShell.tsx`) membungkus semua halaman yang butuh login lewat `LayoutAplikasi` di dalam `RutePrivat`. Halaman login tidak memakainya.
- **Mobile-first:** kelas tanpa awalan untuk ponsel, `md:` menambah perubahan untuk layar 768 px ke atas. Menu terlipat di bawah 768 px dan terbentang di atasnya.
- **Aksesibilitas:** tautan lompat ke konten, tombol menu dengan teks `sr-only` dan `aria-expanded`, ikon `aria-hidden`, `nav` berlabel, menu menutup sendiri setelah tautan dipilih, `min-h-dvh`.
- **Menu berupa data** (`MENU_PESERTA`, `MENU_MENTOR`); menu mentor hanya tampil untuk mentor, server tetap menegakkan.

### Dua aturan layout

1. Konten selalu di kontainer `mx-auto w-full max-w-5xl px-4`, supaya lebarnya sama di semua halaman.
2. Tulis untuk ponsel dulu: kelas tanpa awalan adalah tampilan ponsel, dan `md:` hanya menambah perubahan untuk layar lebar.

### Pengujian

| Uji                     | Hasil                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lebar 360, 768, 1280 px | Menu terlipat di bawah 768 px (☰ membuka/menutup, menutup sendiri setelah tautan dipilih), terbentang sebaris mulai 768 px tanpa ☰.                               |
| Urutan Tab 360 px       | Tautan lompat, ☰, (menu terbuka: Jurnal, Profil, Keluar), konten. Enter pada tautan lompat: alamat jadi `/jurnal#konten`, Tab berikutnya ke "+ Tulis jurnal baru". |
| Urutan Tab 1280 px      | Jurnal, Profil, Keluar, konten. ☰ tidak ikut tertab.                                                                                                               |
| Huruf 200 persen        | `/jurnal`, `/jurnal/baru`, `/profil`: tidak ada teks terpotong atau tertumpuk, tidak ada scroll ke samping.                                                         |

Catatan: Tab dimulai dari titik yang terakhir diklik, bukan dari paling atas halaman. Untuk menguji tautan lompat, klik teks biasa di header lalu tekan Shift+Tab (atau muat ulang dan langsung Tab tanpa klik).

## Minggu 22 Rabu: filter dan urutan di URL

### Keputusan desain

- **URL adalah sumber kebenaran** untuk halaman, urutan, status, dan rentang tanggal di `/mentor/jurnal`. Refresh, tombol Back, dan tautan yang dibagikan menghasilkan tampilan yang sama.
- **Semua parameter divalidasi whitelist** di `src/lib/paramJurnal.ts` (fungsi murni). Nilai buruk jatuh ke bawaan, bukan error. Tanggal dicek dengan round-trip, jadi `2026-02-31` ditolak.
- **Nama parameter API hanya di `keFilterApi`.** Tipe `FilterMentor` diturunkan dari dokumen OpenAPI, jadi nama atau nilai yang salah ditolak kompiler. Dokumen memakai `ASC`/`DESC`, maka `arah=desc` di URL dipetakan ke `order=DESC`.
- **Status memakai `belum` dan `sudah`** (enum di backend), bukan contoh `pending/approved/revisi` di materi.
- **Ganti filter atau urutan menghapus `halaman`.** Kolom tanggal memakai `replace: true` agar riwayat Back tidak penuh; status dan urutan memakai push.
- **Tabel semantik:** `caption` (sr-only), `th scope="col"`, `aria-sort`, tombol di dalam `th`. Review dilakukan di halaman detail (klik kegiatan).

### Serangan URL (hasil uji)

| URL                                  | Hasil                                 |
| ------------------------------------ | ------------------------------------- |
| `?urut=password&arah=sideways`       | Bawaan (`createdAt`, `desc`)          |
| `?halaman=-5` / `abc` / `2.5`        | Halaman 1                             |
| `?dari=2026-02-31` / `bukan-tanggal` | Diabaikan, tanpa filter tanggal       |
| `?status=admin`                      | Diabaikan, semua status               |
| `?status=belum&status=sudah`         | Hanya nilai pertama (`belum`) terbaca |

### Uji perilaku

| Uji                             | Hasil                                                          |
| ------------------------------- | -------------------------------------------------------------- |
| Ganti status di halaman 3       | Kembali ke halaman 1, `halaman` hilang dari URL                |
| Klik kepala kolom               | Panah dan `urut`/`arah` di URL berubah, halaman reset          |
| Back                            | Kembali selangkah demi selangkah                               |
| Ubah tanggal berulang lalu Back | Langsung ke tampilan sebelum memilih tanggal (`replace: true`) |
| Dari 20 Des, sampai 1 Des       | Pesan "Tanggal awal setelah tanggal akhir", hasil kosong       |
| Salin URL ke tab baru           | Tampilan dan data sama persis                                  |

## Minggu 22 Kamis: Keadaan Memuat, Kosong, Gagal, dan Kartu di Ponsel

**Empat keadaan** (halaman mentor dan Jurnal Saya), semuanya sudah diuji:

| Keadaan              | Tampilan                                                                               | Pembaca layar                                                                |
| -------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Memuat               | Kerangka baris/kartu berdenyut (`motion-reduce` mematikan animasi)                     | Kerangka `aria-hidden`; teks `sr-only` "Memuat jurnal..." di `role="status"` |
| Gagal                | Alert merah + tombol "Coba lagi" (diuji dengan blokir request)                         | Alert                                                                        |
| Kosong karena filter | "Tidak ada jurnal yang cocok" + tombol "Hapus filter" (diuji dengan `dari=2030-01-01`) | Teks biasa                                                                   |
| Kosong total         | "Belum ada jurnal" + tautan "Tulis jurnal pertamamu" (diuji dengan akun baru)          | Terbaca benar di Narrator                                                    |

**Keputusan desain**

- Panel mentor: tabel di `md` ke atas, kartu di bawahnya (`hidden md:block` dan `md:hidden`), jadi hanya satu tampilan yang ada di pohon aksesibilitas. Jurnal Saya sudah berupa daftar kartu.
- Status memakai teks lewat `LencanaStatus` dan satu `Record` (`GAYA_STATUS`). Status backend `belum`/`sudah`, bukan `pending/approved/revisi` seperti di materi.
- Batasan: di ponsel tidak ada kontrol urutan (urutan tetap bisa lewat URL).

**Soal 5 (menambah status "revisi" ke `STATUS_REVIEW`)**: TypeScript menolak di dua tempat, keduanya di `paramJurnal.ts`: `satisfies` (baris daftar) dan `bacaParamJurnal` (tipe `ParamJurnal.status`). Status baru harus ada dulu di dokumen OpenAPI, baru frontend mengikuti.

**Pembaca layar:** Narrator dicoba di halaman akun kosong dan terbaca benar. Panel mentor belum didengarkan; hanya diperiksa lewat struktur kode (tabel dan kartu saling menyembunyikan).

## Minggu 23 Senin: Vitest dan tes fungsi murni

Menjalankan tes: `npm run test` (mode watch) atau `npm run test:run` (sekali jalan, dipakai CI nanti). Konfigurasi ada di `vite.config.ts` (blok `test`, lingkungan jsdom) dan `src/test/setup.ts` (membersihkan DOM dan localStorage antar tes, serta menyetub `matchMedia`).

`src/lib/paramJurnal.test.ts` menjaga perilaku `bacaParamJurnal`, `ubahParam`, dan `keFilterApi`: nilai bawaan, whitelist, tanggal tidak nyata, parameter ganda, batas halaman, dan pemetaan nama parameter API. Nilai tes mengikuti backend (status `belum`/`sudah`, order `ASC`/`DESC`), bukan contoh di materi.

Uji perusakan kode (tiap perusakan dikembalikan setelah dicoba):

| Perusakan                                                      | Tes yang merah                               |
| -------------------------------------------------------------- | -------------------------------------------- |
| Regex halaman di `parameterUrl.ts` dilonggarkan jadi `/^\d+$/` | `halaman=0` dan `halaman=007`                |
| `ASC` dan `DESC` ditukar di `keFilterApi`                      | dua tes `keFilterApi`                        |
| Cek tanggal nyata (round-trip) di `tanggalValid` dibuang       | `2026-02-31`, `2026-02-29`, dan tes `sampai` |

Temuan: dengan tes dari materi saja, perusakan "`sampai` membaca parameter `dari`" dan "batas atas halaman diubah" lolos tanpa ketahuan. Dua tes tambahan (tes `sampai` dan kasus batas `1000000`/`1000001`) menutup celah itu.

## Minggu 23 Selasa: tes komponen lewat perilaku pengguna

Tes komponen ada di samping komponennya (`*.test.tsx`): Button, KepalaUrut, LencanaStatus, PilihTema, dan AppShell. Elemen dicari lewat peran, label, atau teks (`getByRole`, `getByText`), bukan `getByTestId`, dan interaksi memakai `userEvent.setup()` dengan `await`. Di AppShell, `useAuth` diganti versi palsu lewat `vi.mock` dan `vi.hoisted`.

jsdom tidak memuat CSS Tailwind dan tidak mengenal media query, jadi `hidden` dan `md:hidden` tidak berpengaruh di tes. Karena itu tes AppShell memeriksa `aria-expanded` dan nama tombol, sedangkan tata letak responsif tetap dicek lewat DevTools dan audit aksesibilitas.

| Percobaan                                               | Hasil                                                                                                                |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Teks `sr-only` tombol hamburger dihapus                 | 2 tes AppShell merah (tombol tidak lagi bernama "Buka menu"), tanpa tes khusus aksesibilitas                         |
| Tombol ikon tanpa nama: `getByTestId` lawan `getByRole` | `getByTestId` lolos, `getByRole` merah sampai tombol diberi nama (`sr-only`); perbaikannya juga memperbaiki aplikasi |

## Minggu 23 Rabu: API palsu dengan MSW

Tes halaman tidak memanggil backend: MSW mencegat `fetch` di tingkat jaringan (`src/test/handlers.ts`, `server.ts`), jadi `client.ts`, TanStack Query, dan pemetaan `ApiError` ikut teruji. `setup.ts` memulai server dengan `onUnhandledRequest: "error"` dan mereset handler setelah tiap tes. Setiap tes memakai `QueryClient` baru dengan `retry: false` lewat `renderDenganProvider`. Halaman mentor dan Jurnal Saya diuji pada empat keadaan, plus tes pemetaan parameter URL ke parameter API dan tes parameter berbahaya. Tabel dan kartu sama-sama ada di DOM (jsdom tidak memuat CSS), jadi pencarian dipersempit dengan `within(tabel)` setelah data tampil.

| Latihan               | Hasil                                                                                                                                                                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Alamat dasar       | "Invalid URL" tidak muncul: `client.ts` memakai `window.location.origin`, dan `fetch("/api/v1/jurnal")` langsung pun selesai dengan status 200 karena dicegat MSW.                                                                                          |
| 3. Hapus handler      | 4 dari 9 tes halaman mentor merah; MSW mencatat `[MSW] Error: intercepted a request without a matching request handler: GET /api/v1/jurnal?page=1&...` dan permintaan ditolak, tidak diteruskan ke jaringan.                                                |
| 5. Judul 200 karakter | Tanpa spasi, teks melebarkan halaman (kartu `/jurnal` dan kartu mentor di 360 px), dan di tabel 1280 px kolom Status terjepit. Diperbaiki dengan `[overflow-wrap:anywhere]` pada judul kartu dan tautan kegiatan; setelah itu teks terlipat di dalam kotak. |

Satu temuan: tes pertama saya merah karena mengambil elemen tabel saat masih berupa kerangka (skeleton); begitu data tiba, halaman membuat tabel baru. Solusinya `tungguTabelBerisi`: tunggu teks data muncul dulu, baru ambil tabelnya.

Catatan versi: proyek ini memakai MSW v3, di mana opsi `onUnhandledRequest` bernama `onUnhandledFrame` (`server.listen({ onUnhandledFrame: "error" })`). Dengan nama lama opsinya diabaikan diam-diam (Vitest tidak memeriksa tipe) dan strategi bawaan `warn` meneruskan permintaan tanpa handler ke jaringan; `npm run build` (tsc) yang menangkap kesalahannya.

## Minggu 23 Kamis: Tes login, rute privat, dan refresh token

Alur autentikasi diuji lewat perilaku: form login (422 per kolom, 401, sukses, validasi klien tanpa permintaan), `RutePrivat` (belum masuk, sudah masuk, memeriksa, galat), `RuteRole` serta akses `/mentor/jurnal` lewat URL langsung, dan refresh token (berhasil, gagal, serentak hanya satu kali refresh). Semua memakai MSW, tanpa backend sungguhan. Jalankan dengan `npm run test:run`.

## Minggu 23 Jumat: Coverage, CI, dan uji merusak kode

`npm run coverage` membuat laporan di `coverage/index.html`. CI GitHub Actions (`.github/workflows/frontend-ci.yml`) menjalankan lint, tes, dan build pada setiap push ke `main` dan setiap pull request; sudah pernah merah di PR uji (tes sengaja dirusak) lalu hijau lagi setelah diperbaiki.

Tiga file dengan coverage terendah: `utils/tautan.ts` (perlu tes: pengaman tautan http/https), `components/jurnal/PanelReview.tsx` (perlu tes: inti aplikasi mentor), dan file tipe (`schema.d.ts`, `types/*`, tidak perlu tes: tanpa kode yang berjalan, sudah diperiksa TypeScript).

### Sesi "Rusakkan Kodeku" (dilakukan pada kode sendiri)

| Bug yang disisipkan                               | Terdeteksi? | Tes tambahan |
| ------------------------------------------------- | ----------- | ------------ |
| Hapus `resetHalaman` di `ubahParam`               | Ya (1 tes)  | -            |
| `statusReview` diganti `status` di `keFilterApi`  | Ya (2 tes)  | -            |
| `ASC`/`DESC` tertukar di `keFilterApi`            | Ya (4 tes)  | -            |
| `ascending`/`descending` tertukar di `KepalaUrut` | Ya (2 tes)  | -            |

Semua bug terdeteksi, jadi tidak ada tes baru yang diperlukan.

### Bagian yang sengaja tidak diuji

Tata letak responsif (tabel di layar lebar, kartu di ponsel) tidak diuji karena jsdom tidak memuat CSS Tailwind, sehingga tabel dan kartu sama-sama ada di DOM; bagian ini dicek manual di browser dan lewat Lighthouse.

## Docker (Minggu 24)

Image multi-stage: build Vite di `node:22-alpine`, disajikan oleh `nginx:stable-alpine` (102 MB).
`nginx.conf`: `/api/` diteruskan ke layanan `api`, `/assets/` di-cache 1 tahun, `try_files` mengembalikan `index.html` agar rute React bisa dibuka langsung.

docker build -t jurnal-web .
docker run --rm --add-host api:127.0.0.1 -p 8080:80 jurnal-web
