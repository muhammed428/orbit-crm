"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KanbanSquare,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Form";
import { errorMessage } from "@/lib/http";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { login } from "@/store/slices/sessionSlice";
import { addToast } from "@/store/slices/uiSlice";

const DEMO_ACCOUNTS = [
  {
    key: "admin" as const,
    name: "Ananya Rao",
    role: "Admin",
    title: "Founder & Growth Lead",
    email: "admin@orbitcrm.app",
    password: "orbit123",
    blurb: "Full workspace access",
  },
  {
    key: "sales" as const,
    name: "Rohan Kapoor",
    role: "Sales Rep",
    title: "Senior Account Executive",
    email: "sales@orbitcrm.app",
    password: "sales123",
    blurb: "Owns the day-to-day pipeline",
  },
];

const HIGHLIGHTS = [
  "Drag-and-drop pipeline with live win probabilities",
  "Lead scoring, one-click conversion and follow-up reminders",
  "Revenue, source ROI and funnel reports in ₹",
];

export function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const sessionStatus = useAppSelector((state) => state.session.status);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [quickLoading, setQuickLoading] = useState<"admin" | "sales" | null>(null);

  const nextParam = searchParams.get("next");
  const destination = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

  const signIn = async (credentials: { email: string; password: string }, source: "form" | "admin" | "sales") => {
    if (source === "form") setSubmitting(true);
    else setQuickLoading(source);
    setError(null);
    try {
      const user = await dispatch(login(credentials)).unwrap();
      dispatch(
        addToast({
          message: `Welcome back, ${user.name.split(" ")[0]}`,
          description: `Signed in as ${user.role} · ${user.email}`,
          tone: "success",
        }),
      );
      router.replace(destination);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
      setQuickLoading(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password to sign in.");
      return;
    }
    void signIn({ email: email.trim(), password }, "form");
  };

  const busy = submitting || quickLoading !== null;

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.06fr_0.94fr]">
      {/* Brand panel */}
      <section className="relative flex flex-col overflow-hidden bg-ink px-6 pb-8 pt-6 text-white sm:px-10 lg:min-h-screen lg:justify-between lg:px-12 lg:pb-10 lg:pt-10 xl:px-16">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 -top-32 h-[420px] w-[420px] rounded-full bg-primary/45 blur-[110px]" />
          <div className="absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-coral/30 blur-[110px]" />
          <div className="absolute right-[12%] top-[16%] h-64 w-64 rounded-full border border-white/[0.07]" />
          <div className="absolute right-[6%] top-[9%] h-[380px] w-[380px] rounded-full border border-dashed border-white/[0.06]" />
          <div className="absolute inset-0 bg-dots-light opacity-30" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Logo markClassName="h-10 w-10 rounded-[14px]" />
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white/65 backdrop-blur lg:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
            Live demo workspace
          </span>
        </div>

        <div className="relative z-10 mt-10 max-w-[560px] lg:mt-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9C2FF] backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Sales CRM for modern agencies
          </span>
          <h1 className="mt-5 font-display text-[34px] font-extrabold leading-[1.04] tracking-[-0.045em] sm:text-[46px] lg:text-[54px] xl:text-[62px]">
            Relationships
            <br className="hidden sm:block" /> in{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-[#B7ADFF] via-[#D7C9FF] to-[#FFB39F] bg-clip-text text-transparent">
                motion.
              </span>
              <svg className="absolute -bottom-2 left-0 h-3 w-full text-coral" viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" aria-hidden="true">
                <path d="M3 9C46 2 116 1 197 7" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 hidden max-w-[460px] text-[14.5px] leading-relaxed text-white/55 sm:block">
            Orbit brings leads, contacts, deals and follow-ups into one calm workspace — so your team can
            stop chasing spreadsheets and start closing.
          </p>

          <ul className="mt-7 hidden space-y-3 lg:block">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-white/70">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint/15 text-[#5EEAD4]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Floating product preview (desktop) */}
        <div className="relative z-10 mt-10 hidden lg:block">
          <div className="relative max-w-[560px] rounded-[28px] border border-white/10 bg-white/[0.055] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl xl:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">This month’s pulse</p>
                <p className="mt-1.5 font-display text-[28px] font-extrabold leading-none tracking-[-0.04em] text-white">
                  ₹4,25,000
                </p>
                <p className="mt-1.5 text-[12px] text-white/45">Revenue won · up 51.8% vs last month</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/15 px-2.5 py-1 text-[11.5px] font-bold text-[#5EEAD4]">
                <TrendingUp className="h-3.5 w-3.5" />
                +51.8%
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {[
                { stage: "New", count: 3, tint: "bg-[#38BDF8]" },
                { stage: "Proposal", count: 2, tint: "bg-[#FBBF24]" },
                { stage: "Negotiation", count: 1, tint: "bg-[#FF8A6B]" },
              ].map((col) => (
                <div key={col.stage} className="rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-white/55">{col.stage}</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${col.tint}`} />
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="h-2 rounded-full bg-white/[0.09]" style={{ width: "88%" }} />
                    <div className="h-2 rounded-full bg-white/[0.07]" style={{ width: "68%" }} />
                    {col.count > 2 ? <div className="h-2 rounded-full bg-white/[0.05]" style={{ width: "52%" }} /> : null}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink/40 p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-[#8B7BFF] text-white shadow-glow">
                <KanbanSquare className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-white">Finlytics — Product Launch Campaign</p>
                <p className="text-[11px] text-white/45">₹6,40,000 · 75% probability · closes in 12 days</p>
              </div>
              <div className="hidden items-center -space-x-2 sm:flex">
                <Avatar name="Ananya Rao" size="xs" ring />
                <Avatar name="Rohan Kapoor" size="xs" ring />
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-8 hidden text-[11.5px] text-white/35 lg:block">
          Built by{" "}
          <a
            href="https://github.com/muhammed428"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white/60 underline-offset-2 hover:text-white hover:underline"
          >
            Muhammed TP
          </a>
        </p>
      </section>

      {/* Form panel */}
      <section className="relative flex items-center justify-center px-5 py-10 sm:px-10 lg:min-h-screen lg:px-12 xl:px-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[430px]"
        >
          <div className="mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Orbit CRM workspace</p>
            <h2 className="mt-2 font-display text-[30px] font-extrabold leading-tight tracking-[-0.04em] text-ink sm:text-[34px]">
              Welcome back.
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
              Sign in to pick up your pipeline, follow-ups and revenue at a glance.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <AnimatePresence initial={false}>
              {error ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className="flex items-start gap-2.5 rounded-xl border border-rose/20 bg-rose/5 px-3.5 py-3 text-[12.5px] font-medium text-rose"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                Work email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-muted" />
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@agency.com"
                  className="h-12 rounded-[14px] pl-10 text-sm"
                  autoComplete="email"
                  disabled={busy}
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-muted" />
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="h-12 rounded-[14px] pl-10 pr-11 text-sm"
                  autoComplete="current-password"
                  disabled={busy}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" loading={submitting} disabled={busy} className="mt-1 h-12 w-full rounded-[14px] text-sm">
              {submitting ? "Signing in…" : "Sign in to workspace"}
              {!submitting ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">or quick sign in</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="space-y-2.5">
            {DEMO_ACCOUNTS.map((account) => {
              const loading = quickLoading === account.key;
              return (
                <button
                  key={account.key}
                  type="button"
                  onClick={() => void signIn({ email: account.email, password: account.password }, account.key)}
                  disabled={busy}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left shadow-[0_1px_2px_rgba(20,19,26,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:bg-lilac/40 hover:shadow-soft disabled:pointer-events-none disabled:opacity-60"
                  aria-label={`Quick sign in as ${account.role} ${account.name}`}
                >
                  <Avatar name={account.name} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-[13.5px] font-semibold text-ink">{account.name}</span>
                      <span
                        className={
                          account.role === "Admin"
                            ? "inline-flex items-center gap-1 rounded-full bg-lilac px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-deep"
                            : "inline-flex items-center gap-1 rounded-full bg-[#FFF0EA] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#C2410C]"
                        }
                      >
                        {account.role === "Admin" ? <ShieldCheck className="h-3 w-3" /> : null}
                        {account.role}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                      {account.email} · {account.password}
                    </span>
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-muted transition-all group-hover:bg-primary group-hover:text-white">
                    {loading ? (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-muted">
            <Lock className="h-3 w-3" />
            Demo workspace · sessions use a signed httpOnly cookie
          </p>

          <p className="mt-4 text-center text-[11.5px] text-muted lg:hidden">
            Built by{" "}
            <a
              href="https://github.com/muhammed428"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink-soft underline-offset-2 hover:text-primary hover:underline"
            >
              Muhammed TP
            </a>
          </p>

          <p className="mt-6 hidden text-center text-[11.5px] text-muted sm:block">
            Demo workspace · changes persist until the server restarts.
          </p>
        </motion.div>
      </section>

      {sessionStatus === "loading" && quickLoading === null ? (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
          <div className="h-full w-1/2 animate-pulse bg-primary" />
        </div>
      ) : null}
    </div>
  );
}
