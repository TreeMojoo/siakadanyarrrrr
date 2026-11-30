import { getMe, type Role } from "@/lib/auth";
import { Icon, type IconName } from "@/components/icon";
import { NavLink } from "@/components/client";
import { initials } from "@/components/ui";
import { logout } from "../actions";

const MENU: Record<Role, { group: string; items: [string, IconName, string][] }[]> = {
  admin: [
    { group: "UTAMA", items: [["/dashboard", "grid", "Dashboard"]] },
    { group: "AKADEMIK", items: [["/mahasiswa", "users", "Mahasiswa"], ["/nilai", "pencil", "Input Nilai"], ["/khs", "award", "KHS & IPK"]] },
  ],
  dosen: [
    { group: "UTAMA", items: [["/dashboard", "grid", "Dashboard"]] },
    { group: "PERWALIAN & NILAI", items: [["/persetujuan", "clipboard", "Persetujuan KRS"], ["/nilai", "pencil", "Input Nilai"]] },
  ],
  mhs: [{ group: "PERKULIAHAN", items: [["/krs", "clipboard", "KRS Saya"], ["/khs", "award", "KHS & IPK"]] }],
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe();
  return (
    <div className="flex min-h-screen flex-wrap">
      <aside className="no-print flex max-w-full flex-[1_1_256px] flex-col gap-6 bg-navy px-4 py-5 text-white">
        <div className="flex items-center gap-3 px-1.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-brand shadow-[0_6px_16px_rgba(30,79,216,.45)]"><Icon name="cap" className="size-[22px]" /></div>
          <div>
            <div className="text-[17px] font-extrabold">SIAKAD Mini</div>
            <div className="text-xs text-[#9fb0d6]">Sistem Informasi Akademik</div>
          </div>
        </div>
        <nav aria-label="Menu utama" className="flex flex-col gap-0.5">
          {MENU[me.role].map((g) => (
            <div key={g.group} className="flex flex-col gap-0.5">
              <div className="px-3.5 pb-1.5 pt-3.5 text-[11px] font-bold tracking-[.08em] text-[#8ea0c8]">{g.group}</div>
              {g.items.map(([href, icon, label]) => <NavLink key={href} href={href} icon={icon}>{label}</NavLink>)}
            </div>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[13px] font-extrabold text-navy">{initials(me.nama)}</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{me.nama}</div>
            <div className="truncate text-xs text-[#9fb0d6]">{me.info}</div>
          </div>
          <form action={logout}>
            <button aria-label="Keluar" title="Keluar" className="flex size-11 cursor-pointer items-center justify-center rounded-[10px] text-[#c7d2ea] hover:bg-white/[.07] hover:text-white"><Icon name="logout" /></button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        <div className="no-print flex flex-wrap items-center justify-end gap-3 border-b border-line bg-white px-8 py-3.5">
          <span className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-soft px-3.5 text-[13px] font-semibold text-brand-dark">
            <Icon name="calendar" className="size-4" />Semester Ganjil 2026/2027
          </span>
        </div>
        <main className="flex flex-col gap-6 px-5 pb-12 pt-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
