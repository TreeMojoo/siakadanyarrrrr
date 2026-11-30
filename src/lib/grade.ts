// Pratinjau di browser; nilai resmi dihitung kolom generated di tabel `nilai` (rumus sama).
export function hitungNilai(t: number, u: number, a: number) {
  const akhir = Math.round((0.3 * t + 0.3 * u + 0.4 * a) * 100) / 100;
  const huruf = akhir >= 80 ? "A" : akhir >= 70 ? "B" : akhir >= 60 ? "C" : akhir >= 50 ? "D" : "E";
  return { akhir, huruf };
}
