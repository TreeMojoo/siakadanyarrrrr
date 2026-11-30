"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "./icon";
import { hitungNilai } from "@/lib/grade";
import { Grade } from "./ui";

export function NavLink({ href, icon, children }: { href: string; icon: IconName; children: React.ReactNode }) {
  const on = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3.5 text-sm ${on ? "bg-white font-bold text-navy shadow-[0_4px_14px_rgba(0,0,0,.18)] [&_svg]:text-brand" : "font-medium text-[#c7d2ea] hover:bg-white/[.07] hover:text-white"}`}
    >
      <Icon name={icon} />
      {children}
    </Link>
  );
}

export function ConfirmButton({ message, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { message: string }) {
  return <button {...props} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>;
}

export function AutoSubmitSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

export function PrintButton() {
  return <button type="button" className="btn" onClick={() => print()}><Icon name="printer" />Cetak KHS</button>;
}

type Nilai = { tugas: number; uts: number; uas: number; akhir: number; huruf: string } | null;

// Satu baris input nilai dengan pratinjau langsung
export function NilaiRow({ krsId, nim, nama, nilai, action }: { krsId: number; nim: string; nama: string; nilai: Nilai; action: (fd: FormData) => Promise<void> }) {
  const init = { tugas: nilai?.tugas?.toString() ?? "", uts: nilai?.uts?.toString() ?? "", uas: nilai?.uas?.toString() ?? "" };
  const [v, setV] = useState(init);
  const dirty = v.tugas !== init.tugas || v.uts !== init.uts || v.uas !== init.uas;
  const filled = v.tugas !== "" && v.uts !== "" && v.uas !== "";
  const pv = filled ? hitungNilai(+v.tugas, +v.uts, +v.uas) : null;
  const form = `n${krsId}`;
  const bg = dirty ? "bg-[#fffbf0]" : "";

  return (
    <tr>
      <td className={bg}>
        <form id={form} action={action}><input type="hidden" name="krs" value={krsId} /></form>
        <div className="font-semibold">{nama}</div>
        <div className="text-xs text-muted">{nim}</div>
      </td>
      {(["tugas", "uts", "uas"] as const).map((f) => (
        <td key={f} className={bg}>
          <input
            form={form} name={f} type="number" min={0} max={100} step="0.01" required
            aria-label={`${f.toUpperCase()} ${nama}`} value={v[f]}
            onChange={(e) => setV({ ...v, [f]: e.target.value })}
            className="h-10 w-20 rounded-[10px] border border-slate-300 bg-white px-2 text-center text-sm font-semibold outline-none focus:border-brand focus:ring-4 focus:ring-[#dce6ff]"
          />
        </td>
      ))}
      <td className={`font-bold ${bg}`}>
        {pv ? pv.akhir.toLocaleString("id-ID") : "–"}
        {dirty && pv && <span className="ml-1.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-muted">pratinjau</span>}
      </td>
      <td className={bg}>{pv ? <Grade h={pv.huruf} /> : "–"}</td>
      <td className={`text-right ${bg}`}>
        {dirty || !nilai ? (
          <button form={form} className="btn h-9">Simpan</button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-800"><Icon name="check" className="size-3.5" />Tersimpan</span>
        )}
      </td>
    </tr>
  );
}
