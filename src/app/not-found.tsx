import Link from "next/link";
import { ArrowLeft, LayoutDashboard, Orbit } from "lucide-react";
import { OrbitMark } from "@/components/Logo";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-paper">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-lilac blur-[10px]" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 h-[460px] w-[460px] rounded-full bg-coral/10 blur-[30px]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Orbit CRM home">
          <OrbitMark className="h-9 w-9" />
          <span className="font-display text-[19px] font-extrabold tracking-[-0.035em] text-ink">
            Orbit<span className="text-muted"> CRM</span>
          </span>
        </Link>
        <span className="hidden rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-semibold text-muted sm:inline-flex">
          Error 404
        </span>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 pb-20">
        <div className="grid w-full max-w-5xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-semibold text-primary shadow-sm">
              <Orbit className="h-3.5 w-3.5" />
              This orbit is empty
            </span>
            <h1 className="mt-5 font-display text-[76px] font-extrabold leading-[0.9] tracking-[-0.06em] text-ink sm:text-[112px]">
              4
              <span className="relative inline-block bg-gradient-to-br from-primary via-[#7C6BFF] to-coral bg-clip-text text-transparent">
                0
              </span>
              4
            </h1>
            <h2 className="mt-5 max-w-md font-display text-2xl font-extrabold tracking-[-0.035em] text-ink sm:text-[30px]">
              We couldn’t find that page.
            </h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
              The link may be outdated, or the page may have moved to a different orbit. Head back to your
              workspace and pick up where you left off.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-5 text-sm font-semibold text-white shadow-[0_14px_30px_-16px_rgba(20,19,26,0.8)] transition-all hover:bg-ink-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Back to dashboard
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] border border-line-strong bg-white px-5 text-sm font-semibold text-ink transition-all hover:border-ink/20 hover:bg-paper"
              >
                <ArrowLeft className="h-4 w-4" />
                Sign in
              </Link>
            </div>
          </div>

          <div className="relative mx-auto hidden aspect-square w-full max-w-[420px] lg:block">
            <div className="absolute inset-0 rounded-[44px] bg-ink shadow-lift">
              <div className="absolute inset-0 overflow-hidden rounded-[44px]">
                <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-primary/45 blur-[70px]" />
                <div className="absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-coral/30 blur-[70px]" />
                <div className="absolute inset-0 bg-dots-light opacity-40" />
              </div>
              <div className="relative flex h-full flex-col justify-between p-8">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white/65">
                    Lost in orbit
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white">
                    <Orbit className="h-5 w-5" />
                  </span>
                </div>

                <div className="relative mx-auto grid h-56 w-56 place-items-center">
                  <div className="absolute inset-0 rounded-full border border-white/10" />
                  <div className="absolute inset-6 rounded-full border border-dashed border-white/15" />
                  <div className="absolute inset-14 rounded-full border border-white/10" />
                  <div className="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-primary to-[#8B7BFF] shadow-glow">
                    <OrbitMark className="h-16 w-16 rounded-full bg-transparent shadow-none" />
                  </div>
                  <span className="absolute right-9 top-10 h-4 w-4 rounded-full bg-coral shadow-[0_0_24px_rgba(255,107,74,0.8)]" />
                  <span className="absolute bottom-11 left-8 h-2.5 w-2.5 rounded-full bg-[#5EEAD4]" />
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                  <p className="font-display text-[13.5px] font-bold text-white">Everything else is still in place.</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-white/50">
                    Your contacts, leads, deals and follow-ups are waiting back in the workspace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-6 text-center text-[11.5px] text-muted sm:px-10">
        Built by{" "}
        <a
          href="https://github.com/muhammed428"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ink-soft underline-offset-2 hover:text-primary hover:underline"
        >
          Muhammed TP
        </a>
      </footer>
    </div>
  );
}
