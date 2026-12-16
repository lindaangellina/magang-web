import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { API, DAFTAR_KOSONG, responsError } from "../test/handlers";
import { renderDenganProvider, tungguTabelBerisi } from "../test/render";
import { server } from "../test/server";
import HalamanMentorJurnal from "./HalamanMentorJurnal";

const RUTE = "/mentor/jurnal";

// Menimpa handler GET /jurnal dengan yang mencatat URL setiap permintaan yang diterima API palsu
function tangkapPermintaan() {
  const url: URL[] = [];
  server.use(
    http.get(`${API}/jurnal`, ({ request }) => {
      url.push(new URL(request.url));
      return HttpResponse.json(DAFTAR_KOSONG);
    }),
  );
  return url;
}

describe("HalamanMentorJurnal", () => {
  it("menampilkan data dari API", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    // Tabel dan kartu sama-sama ada di DOM (jsdom tidak memuat CSS Tailwind), jadi cari di dalam tabel
    const tabel = await tungguTabelBerisi("Belajar Vitest");
    expect(tabel.getByText("Belajar Vitest")).toBeInTheDocument();
    expect(tabel.getByText("Latihan MSW")).toBeInTheDocument();
    expect(tabel.getByText("Belum direview")).toBeInTheDocument();
    expect(tabel.getByText("Sudah direview")).toBeInTheDocument();
  });

  it("kegiatan muncul dua kali di DOM (tabel dan kartu), jadi pencarian tanpa within menemukan dua elemen", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    await tungguTabelBerisi("Belajar Vitest");
    expect(screen.getAllByText("Belajar Vitest")).toHaveLength(2);
  });

  it("menampilkan keadaan memuat lebih dulu", async () => {
    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    // Tanpa await: yang diperiksa adalah keadaan SEBELUM respons datang
    expect(screen.getByText("Memuat jurnal peserta...")).toHaveAttribute("role", "status");

    // Tunggu sampai selesai supaya permintaan tidak menggantung setelah tes berakhir
    await tungguTabelBerisi("Belajar Vitest");
  });

  it("menampilkan pesan error dan kode laporan, lalu pulih lewat tombol Coba lagi", async () => {
    // once: hanya permintaan PERTAMA yang gagal; setelah itu handler bawaan (data) berlaku lagi
    server.use(http.get(`${API}/jurnal`, () => responsError(500, "INTERNAL_ERROR", "Gagal"), { once: true }));

    const { user } = renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    expect(await screen.findByText(/terjadi kesalahan di server/i)).toBeInTheDocument();
    expect(screen.getByText("Kode laporan: req-tes-1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Coba lagi" }));

    const tabel = await tungguTabelBerisi("Belajar Vitest");
    expect(tabel.getByText("Belajar Vitest")).toBeInTheDocument();
  });

  it("FORBIDDEN: pesan akses ditampilkan dan tidak ada tombol Coba lagi", async () => {
    server.use(http.get(`${API}/jurnal`, () => responsError(403, "FORBIDDEN", "Dilarang")));

    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    expect(await screen.findByText("Kamu tidak memiliki akses untuk aksi ini.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Coba lagi" })).not.toBeInTheDocument();
  });

  it("membedakan kosong karena filter dari kosong total: ada filter", async () => {
    server.use(http.get(`${API}/jurnal`, () => HttpResponse.json(DAFTAR_KOSONG)));

    renderDenganProvider(<HalamanMentorJurnal />, { rute: `${RUTE}?status=belum` });

    expect(await screen.findByText("Tidak ada jurnal yang cocok")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hapus filter" })).toBeInTheDocument();
  });

  it("membedakan kosong karena filter dari kosong total: memang belum ada data", async () => {
    server.use(http.get(`${API}/jurnal`, () => HttpResponse.json(DAFTAR_KOSONG)));

    renderDenganProvider(<HalamanMentorJurnal />, { rute: RUTE });

    expect(await screen.findByText("Belum ada jurnal")).toBeInTheDocument();
    expect(screen.queryByText("Tidak ada jurnal yang cocok")).not.toBeInTheDocument();
  });

  it("mengirim filter URL ke API dengan nama parameter milik API", async () => {
    const diterima = tangkapPermintaan();

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: `${RUTE}?status=belum&urut=statusReview&arah=asc&halaman=2&dari=2026-03-01&sampai=2026-03-31`,
    });
    await screen.findByText("Tidak ada jurnal yang cocok");

    expect(diterima).toHaveLength(1);
    const params = diterima[0]?.searchParams;
    expect(params?.get("statusReview")).toBe("belum");
    expect(params?.get("sortBy")).toBe("statusReview");
    expect(params?.get("order")).toBe("ASC"); // dokumen OpenAPI menulis ASC/DESC dengan huruf besar
    expect(params?.get("page")).toBe("2");
    expect(params?.get("from")).toBe("2026-03-01");
    expect(params?.get("to")).toBe("2026-03-31");
    expect(params?.get("limit")).toBe("5");
  });

  it("parameter URL berbahaya tidak sampai ke API", async () => {
    const diterima = tangkapPermintaan();

    renderDenganProvider(<HalamanMentorJurnal />, {
      rute: `${RUTE}?urut=password&arah=sideways&status=admin&halaman=-5&dari=2026-02-31`,
    });
    await screen.findByText("Belum ada jurnal");

    expect(diterima).toHaveLength(1);
    const params = diterima[0]?.searchParams;
    expect(params?.get("sortBy")).toBe("createdAt");
    expect(params?.get("order")).toBe("DESC");
    expect(params?.get("statusReview")).toBeNull();
    expect(params?.get("from")).toBeNull();
    expect(params?.get("page")).toBe("1");
  });
});
