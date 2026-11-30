import { Icon } from "./icon";

export type SP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function Flash({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const ok = one(sp.ok), err = one(sp.err);
  if (!ok && !err) return null;
  return (
    <div role="status" className={`no-print flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${err ? "border-red-200 bg-red-50 text-red-800" : "border-green-200 bg-green-50 text-green-800"}`}>
      <Icon name={err ? "info" : "check"} />
      {err || ok}
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="mt-1.5 text-sm text-muted">{sub}</p>}
      </div>
      {children && <div className="no-print flex flex-wrap items-end gap-2.5">{children}</div>}
    </header>
  );
}

export function Status({ s }: { s: string }) {
  return <span className={`badge ${s === "Disetujui" ? "bg-[#e7f8ee] text-green-800" : "bg-[#fef5e1] text-amber-800"}`}>{s}</span>;
}

const GRADE: Record<string, string> = {
  A: "bg-[#e7f8ee] text-green-800", B: "bg-brand-soft text-brand-dark", C: "bg-[#fef5e1] text-amber-800",
  D: "bg-red-50 text-red-800", E: "bg-slate-100 text-slate-700",
};
export function Grade({ h }: { h: string }) {
  return <span className={`inline-flex size-[34px] items-center justify-center rounded-[10px] text-[15px] font-extrabold ${GRADE[h] ?? GRADE.E}`}>{h}</span>;
}

export function Bar({ pct, color = "bg-brand" }: { pct: number; color?: string }) {
  return <div className="bar"><i className={`block h-full rounded-full ${color}`} style={{ width: `${Math.min(100, pct)}%` }} /></div>;
}

export function Empty({ cols, text }: { cols: number; text: string }) {
  return <tr><td colSpan={cols} className="py-8 text-center text-muted">{text}</td></tr>;
}

export const jam = (t: string) => t?.slice(0, 5);
export const initials = (n: string) => n.replace(/^(Dr\.|Prof\.)\s*/, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
