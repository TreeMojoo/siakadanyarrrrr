import { Icon } from "@/components/icon";
import { Flash, type SP } from "@/components/ui";
import { login } from "../actions";

export const metadata = { title: "Masuk — SIAKAD Mini" };

export default async function LoginPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <div className="flex min-h-screen flex-wrap">
      <section className="flex flex-[1_1_540px] flex-col gap-10 bg-navy bg-[radial-gradient(rgba(255,255,255,.08)_1px,transparent_1px)] bg-[size:22px_22px] px-8 py-11 text-white sm:px-14">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-brand shadow-[0_6px_16px_rgba(30,79,216,.5)]"><Icon name="cap" className="size-6" /></div>
          <span className="text-[19px] font-extrabold">SIAKAD Mini</span>
        </div>
        <div className="mt-auto max-w-[520px]">
          <span className="inline-flex rounded-full bg-amber-500/15 px-3 py-1.5 text-xs font-bold tracking-wide text-amber-300">SEMESTER GANJIL 2026/2027</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-[46px]">Semua urusan akademik, dalam satu tempat.</h1>
          <p className="mt-4 text-base leading-relaxed text-[#c7d2ea]">Isi KRS, lihat jadwal mingguan, input nilai, dan pantau IPK — untuk mahasiswa, dosen, dan admin.</p>
        </div>
      </section>

      <section className="flex flex-[1_1_480px] items-center justify-center bg-white px-6 py-12">
        <form action={login} className="flex w-full max-w-[420px] flex-col gap-5">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Selamat datang kembali</h2>
            <p className="mt-2 text-[15px] text-muted">Masuk dengan NIM, NIDN, atau username admin.</p>
          </div>
          <Flash sp={sp} />
          <label className="label">Username
            <input name="username" required autoComplete="username" placeholder="Contoh: 2023001" className="input h-12" />
          </label>
          <label className="label">Password
            <input name="password" type="password" required autoComplete="current-password" placeholder="Masukkan password" className="input h-12" />
          </label>
          <button className="btn h-12 text-[15px]">Masuk <Icon name="arrow" /></button>
          <div className="flex gap-2.5 rounded-xl bg-page px-3.5 py-3 text-[13px] leading-relaxed text-muted">
            <Icon name="info" className="mt-0.5 size-[18px] text-brand" />
            <span>Akun demo: password sama dengan username — <b className="text-ink">2023001</b> (mahasiswa), <b className="text-ink">0601018501</b> (dosen). Admin: <b className="text-ink">admin</b> / <b className="text-ink">admin123</b>.</span>
          </div>
        </form>
      </section>
    </div>
  );
}
