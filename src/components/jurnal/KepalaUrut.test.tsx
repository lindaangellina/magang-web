// src/components/jurnal/KepalaUrut.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Arah } from "../../lib/paramJurnal";
import KepalaUrut from "./KepalaUrut";

// <th> harus berada di dalam tabel, kalau tidak React memberi peringatan struktur DOM
function renderKepala(props: { aktif: boolean; arah: Arah; onUrut?: () => void }) {
  return render(
    <table>
      <thead>
        <tr>
          <KepalaUrut label="Tanggal" onUrut={props.onUrut ?? (() => {})} aktif={props.aktif} arah={props.arah} />
        </tr>
      </thead>
    </table>,
  );
}

const KASUS: { aktif: boolean; arah: Arah; diharapkan: string }[] = [
  { aktif: true, arah: "asc", diharapkan: "ascending" },
  { aktif: true, arah: "desc", diharapkan: "descending" },
  { aktif: false, arah: "desc", diharapkan: "none" },
];

describe("KepalaUrut", () => {
  it.each(KASUS)("aktif=$aktif arah=$arah menghasilkan aria-sort=$diharapkan", ({ aktif, arah, diharapkan }) => {
    renderKepala({ aktif, arah });
    expect(screen.getByRole("columnheader", { name: /tanggal/i })).toHaveAttribute("aria-sort", diharapkan);
  });

  it("memanggil onUrut saat tombol di kepala kolom diklik", async () => {
    const user = userEvent.setup();
    const onUrut = vi.fn();
    renderKepala({ aktif: false, arah: "desc", onUrut });

    await user.click(screen.getByRole("button", { name: /tanggal/i }));

    expect(onUrut).toHaveBeenCalledTimes(1);
  });
});
