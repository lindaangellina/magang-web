// src/lib/paramJurnal.test.ts
// Menguji fungsi MURNI di paramJurnal.ts: tidak ada React, DOM, atau jaringan.
// Nama tes ditulis sebagai perilaku yang diharapkan, karena itulah yang terbaca saat tes gagal di CI.
import { describe, expect, it } from "vitest";
import { bacaParamJurnal, keFilterApi, ubahParam } from "./paramJurnal";

// Arrange yang dipakai berulang: ubah teks query menjadi URLSearchParams lalu baca
const baca = (query: string) => bacaParamJurnal(new URLSearchParams(query));

describe("bacaParamJurnal", () => {
  it("memakai nilai bawaan saat URL kosong", () => {
    expect(baca("")).toEqual({
      halaman: 1,
      urut: "createdAt",
      arah: "desc",
      status: undefined,
      dari: undefined,
      sampai: undefined,
    });
  });

  it("menerima halaman yang valid", () => {
    expect(baca("halaman=3").halaman).toBe(3);
  });

  it.each(["-5", "abc", "2.5", "0", ""])("halaman=%s jatuh ke 1", (nilai) => {
    expect(baca(`halaman=${nilai}`).halaman).toBe(1);
  });

  it("menerima kolom urut yang sah", () => {
    expect(baca("urut=statusReview").urut).toBe("statusReview");
  });

  it("menolak kolom urut di luar whitelist", () => {
    expect(baca("urut=password").urut).toBe("createdAt");
  });

  it("menerima arah yang sah", () => {
    expect(baca("arah=asc").arah).toBe("asc");
  });

  it("menolak arah di luar whitelist", () => {
    expect(baca("arah=sideways").arah).toBe("desc");
  });

  it("menolak status di luar whitelist", () => {
    expect(baca("status=admin").status).toBeUndefined();
  });

  // Status mengikuti dokumen OpenAPI backend ("belum" | "sudah"), bukan "revisi" seperti contoh di materi
  it("menerima status yang sah", () => {
    expect(baca("status=sudah").status).toBe("sudah");
  });

  it("menolak 'revisi' karena bukan status di backend", () => {
    expect(baca("status=revisi").status).toBeUndefined();
  });

  it("parameter ganda: yang pertama dipakai", () => {
    expect(baca("status=belum&status=sudah").status).toBe("belum");
  });

  it.each(["2026-02-31", "2026-02-29", "bukan-tanggal", "2026-13-01"])("dari=%s (tanggal tidak nyata) ditolak", (nilai) => {
    expect(baca(`dari=${nilai}`).dari).toBeUndefined();
  });

  it.each(["2026-03-01", "2028-02-29"])("dari=%s (tanggal nyata) diterima", (nilai) => {
    expect(baca(`dari=${nilai}`).dari).toBe(nilai);
  });

  it("memperlakukan 'sampai' dengan aturan yang sama dan terpisah dari 'dari'", () => {
    const hasil = baca("dari=2026-03-01&sampai=2026-02-31");
    expect(hasil.dari).toBe("2026-03-01");
    expect(hasil.sampai).toBeUndefined();
  });
});

// Kasus batas milikku sendiri. Perilaku ditentukan SEBELUM tes dijalankan:
// URL halaman hanya angka biasa, jadi bentuk lain ditolak (jatuh ke 1), dan batas atas sama dengan backend (1.000.000).
describe("bacaParamJurnal: kasus batas halaman", () => {
  it("halaman=1e3 (notasi ilmiah) jatuh ke 1, bukan 1000", () => {
    expect(baca("halaman=1e3").halaman).toBe(1);
  });

  it("halaman=007 (nol di depan) jatuh ke 1, bukan 7", () => {
    expect(baca("halaman=007").halaman).toBe(1);
  });

  it("halaman=1000000 (tepat di batas atas) diterima", () => {
    expect(baca("halaman=1000000").halaman).toBe(1000000);
  });

  it("halaman=1000001 (melewati batas atas) jatuh ke 1", () => {
    expect(baca("halaman=1000001").halaman).toBe(1);
  });
});

describe("ubahParam", () => {
  it("menghapus kunci saat nilainya kosong", () => {
    const hasil = ubahParam(new URLSearchParams("status=sudah&halaman=3"), { status: undefined });
    expect(hasil.toString()).toBe("halaman=3");
  });

  it("resetHalaman menghapus halaman", () => {
    const hasil = ubahParam(new URLSearchParams("halaman=3"), { status: "sudah" }, { resetHalaman: true });
    expect(hasil.toString()).toBe("status=sudah");
  });

  it("tanpa resetHalaman, halaman dipertahankan", () => {
    const hasil = ubahParam(new URLSearchParams("halaman=3"), { status: "sudah" });
    expect(hasil.get("halaman")).toBe("3");
  });

  it("tidak mengubah objek asal", () => {
    const lama = new URLSearchParams("halaman=3");
    ubahParam(lama, { halaman: "4" });
    expect(lama.get("halaman")).toBe("3");
  });
});

describe("keFilterApi", () => {
  it("menerjemahkan nama parameter URL ke nama parameter API", () => {
    expect(
      keFilterApi({
        halaman: 2,
        urut: "statusReview",
        arah: "asc",
        status: "sudah",
        dari: "2026-03-01",
        sampai: "2026-03-31",
      }),
    ).toEqual({
      page: 2,
      sortBy: "statusReview",
      order: "ASC",
      statusReview: "sudah",
      from: "2026-03-01",
      to: "2026-03-31",
    });
  });

  it("menulis arah desc sebagai DESC (huruf besar, sesuai dokumen OpenAPI)", () => {
    const hasil = keFilterApi({ halaman: 1, urut: "createdAt", arah: "desc" });
    expect(hasil.order).toBe("DESC");
  });
});
