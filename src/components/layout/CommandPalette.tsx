"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  LayoutDashboard,
  ListTodo,
  Loader2,
  Search,
  SearchX,
  SquareKanban,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Portal } from "@/components/ui/Portal";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch, errorMessage } from "@/lib/http";
import { cx, formatCompactINR } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCommandOpen } from "@/store/slices/uiSlice";
import type { Contact, Deal, Lead } from "@/lib/types";

interface PaletteItem {
  key: string;
  kind: "page" | "contact" | "lead" | "deal";
  label: string;
  sub: string;
  href: string;
  icon?: LucideIcon;
  contact?: Contact;
  lead?: Lead;
  deal?: Deal;
}

const EMPTY_RESULTS = { contacts: [] as Contact[], leads: [] as Lead[], deals: [] as Deal[] };

const PAGE_ITEMS: Array<{ label: string; href: string; icon: LucideIcon; sub: string }> = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, sub: "KPIs, revenue & today's follow-ups" },
  { label: "Contacts", href: "/contacts", icon: UsersRound, sub: "People and companies you work with" },
  { label: "Leads", href: "/leads", icon: Target, sub: "Qualify, score and convert leads" },
  { label: "Pipeline", href: "/pipeline", icon: SquareKanban, sub: "Drag deals through your stages" },
  { label: "Tasks", href: "/tasks", icon: ListTodo, sub: "Calls, emails, meetings & WhatsApp" },
  { label: "Reports", href: "/reports", icon: ChartNoAxesCombined, sub: "Funnel, source ROI & exports" },
];

const GROUPS: Array<{ key: "contacts" | "leads" | "deals"; title: string }> = [
  { key: "contacts", title: "Contacts" },
  { key: "leads", title: "Leads" },
  { key: "deals", title: "Deals" },
];

export function CommandPalette() {
  const open = useAppSelector((state) => state.ui.commandOpen);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const trimmed = query.trim();

  // Global ⌘K / Ctrl+K shortcut.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dispatch(setCommandOpen(!open));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch, open]);

  // Focus the input shortly after opening (lets the entrance animation begin).
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Debounced global search across contacts, leads and deals.
  useEffect(() => {
    if (!open || !trimmed) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const params = `q=${encodeURIComponent(trimmed)}`;
        const [contacts, leads, deals] = await Promise.all([
          apiFetch<{ contacts: Contact[] }>(`/api/contacts?${params}`),
          apiFetch<{ leads: Lead[] }>(`/api/leads?${params}`),
          apiFetch<{ deals: Deal[] }>(`/api/deals?${params}`),
        ]);
        if (cancelled) return;
        setResults({
          contacts: contacts.contacts.slice(0, 4),
          leads: leads.leads.slice(0, 4),
          deals: deals.deals.slice(0, 4),
        });
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(errorMessage(err));
        setResults(EMPTY_RESULTS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, trimmed]);

  const items = useMemo<PaletteItem[]>(() => {
    if (!trimmed) {
      return PAGE_ITEMS.map((page) => ({
        key: `page-${page.href}`,
        kind: "page",
        label: page.label,
        sub: page.sub,
        href: page.href,
        icon: page.icon,
      }));
    }
    return [
      ...results.contacts.map<PaletteItem>((contact) => ({
        key: `contact-${contact.id}`,
        kind: "contact",
        label: contact.name,
        sub: [contact.role, contact.company].filter(Boolean).join(" · ") || contact.email,
        href: `/contacts?q=${encodeURIComponent(contact.name)}`,
        contact,
      })),
      ...results.leads.map<PaletteItem>((lead) => ({
        key: `lead-${lead.id}`,
        kind: "lead",
        label: lead.name,
        sub: `${lead.company || "Independent"} · ${lead.status} · ${formatCompactINR(lead.value)}`,
        href: `/leads?q=${encodeURIComponent(lead.name)}`,
        lead,
      })),
      ...results.deals.map<PaletteItem>((deal) => ({
        key: `deal-${deal.id}`,
        kind: "deal",
        label: deal.title,
        sub: `${deal.company} · ${deal.stage} · ${formatCompactINR(deal.value)}`,
        href: `/pipeline?q=${encodeURIComponent(deal.title)}&highlight=${deal.id}`,
        deal,
      })),
    ];
  }, [results, trimmed]);

  const safeActive = items.length === 0 ? 0 : Math.min(activeIndex, items.length - 1);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[safeActive]?.scrollIntoView({ block: "nearest" });
  }, [open, safeActive, items.length]);

  const close = () => {
    setQuery("");
    setResults(EMPTY_RESULTS);
    setLoading(false);
    setSearched(false);
    setError(null);
    setActiveIndex(0);
    dispatch(setCommandOpen(false));
  };

  const go = (item: PaletteItem) => {
    close();
    router.push(item.href);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
    setError(null);
    if (!value.trim()) {
      setResults(EMPTY_RESULTS);
      setLoading(false);
      setSearched(false);
    } else {
      setLoading(true);
      setSearched(true);
    }
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (items.length) setActiveIndex((safeActive + 1) % items.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length) setActiveIndex((safeActive - 1 + items.length) % items.length);
      return;
    }
    if (event.key === "Enter" && items.length) {
      event.preventDefault();
      go(items[safeActive]);
    }
  };

  const totalResults = results.contacts.length + results.leads.length + results.deals.length;
  const showEmpty = Boolean(trimmed) && searched && !loading && !error && totalResults === 0;
  const showInitialLoading = Boolean(trimmed) && loading && totalResults === 0 && !error;

  let flatIndex = -1;

  return (
    <>
      <Portal>
        <AnimatePresence>
          {open ? (
            <div
              className="fixed inset-0 z-[110] flex items-start justify-center px-3 pt-[7vh] sm:px-4 sm:pt-[11vh]"
              role="dialog"
              aria-modal="true"
              aria-label="Global search"
            >
              <motion.div
                className="absolute inset-0 bg-ink/50 backdrop-blur-[4px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={close}
              />
              <motion.div
                initial={{ opacity: 0, y: -14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 460, damping: 36 }}
                className="relative w-full max-w-[640px] overflow-hidden rounded-3xl border border-white/60 bg-white shadow-lift"
              >
                {/* Search input */}
                <div className="flex h-[62px] items-center gap-3 border-b border-line px-4 sm:px-5">
                  <Search className="h-[19px] w-[19px] shrink-0 text-primary" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(event) => handleQueryChange(event.target.value)}
                    onKeyDown={onInputKeyDown}
                    placeholder="Search contacts, leads, deals…"
                    className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-[#9a95a6]"
                    aria-label="Search contacts, leads and deals"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {loading ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" /> : null}
                  <button
                    type="button"
                    onClick={close}
                    className="hidden shrink-0 rounded-md border border-line bg-paper px-1.5 py-0.5 text-[10px] font-semibold text-muted transition-colors hover:text-ink sm:block"
                    aria-label="Close search"
                  >
                    ESC
                  </button>
                </div>

                {/* Results */}
                <div className="scrollbar-thin max-h-[min(60vh,500px)] overflow-y-auto p-2">
                  {!trimmed ? (
                    <>
                      <p className="px-3 pb-1.5 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                        Quick navigation
                      </p>
                      <div className="grid gap-0.5 sm:grid-cols-2">
                        {items.map((item, index) => {
                          const Icon = item.icon ?? Search;
                          const active = index === safeActive;
                          return (
                            <button
                              key={item.key}
                              ref={(node) => {
                                itemRefs.current[index] = node;
                              }}
                              type="button"
                              onMouseEnter={() => setActiveIndex(index)}
                              onClick={() => go(item)}
                              className={cx(
                                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                                active ? "bg-lilac" : "hover:bg-paper",
                              )}
                            >
                              <span
                                className={cx(
                                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                                  active ? "bg-white text-primary shadow-sm" : "bg-paper text-ink-soft",
                                )}
                              >
                                <Icon className="h-[17px] w-[17px]" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-semibold text-ink">{item.label}</span>
                                <span className="block truncate text-[11.5px] text-muted">{item.sub}</span>
                              </span>
                              <ArrowUpRight className={cx("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted/50")} />
                            </button>
                          );
                        })}
                      </div>
                      <p className="px-3 pb-1 pt-3 text-[11.5px] leading-relaxed text-muted">
                        Tip: start typing to search people, companies, lead emails and deal titles.
                      </p>
                    </>
                  ) : error ? (
                    <div className="flex flex-col items-center px-6 py-10 text-center">
                      <span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-rose/10 text-rose">
                        <SearchX className="h-5 w-5" />
                      </span>
                      <p className="text-[13px] font-semibold text-ink">Search failed</p>
                      <p className="mt-1 text-[12px] text-muted">{error}</p>
                    </div>
                  ) : showInitialLoading ? (
                    <div className="space-y-1.5 p-1">
                      {[0, 1, 2].map((row) => (
                        <div key={row} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                          <Skeleton className="h-9 w-9 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-3 w-2/5" />
                            <Skeleton className="h-2.5 w-1/4" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : showEmpty ? (
                    <div className="flex flex-col items-center px-6 py-10 text-center">
                      <span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-lilac text-primary">
                        <SearchX className="h-5 w-5" />
                      </span>
                      <p className="text-[13.5px] font-semibold text-ink">No matches for “{trimmed}”</p>
                      <p className="mt-1 max-w-[300px] text-[12px] leading-relaxed text-muted">
                        Try a person’s name, a company like “Finlytics”, or a deal title.
                      </p>
                    </div>
                  ) : (
                    GROUPS.map((group) => {
                      const groupItems = items.filter((item) => item.kind === group.key.slice(0, -1));
                      if (groupItems.length === 0) return null;
                      return (
                        <div key={group.key} className="mb-1 last:mb-0">
                          <p className="px-3 pb-1.5 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                            {group.title}
                            <span className="ml-1.5 font-sans text-[10px] font-medium normal-case tracking-normal text-muted/70">
                              {groupItems.length}
                            </span>
                          </p>
                          {groupItems.map((item) => {
                            flatIndex += 1;
                            const index = flatIndex;
                            const active = index === safeActive;
                            return (
                              <button
                                key={item.key}
                                ref={(node) => {
                                  itemRefs.current[index] = node;
                                }}
                                type="button"
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => go(item)}
                                className={cx(
                                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                                  active ? "bg-lilac" : "hover:bg-paper",
                                )}
                              >
                                {item.contact ? <Avatar name={item.contact.name} size="sm" /> : null}
                                {item.lead ? <Avatar name={item.lead.name} size="sm" /> : null}
                                {item.deal ? (
                                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-ink text-[10px] font-bold text-white">
                                    ₹
                                  </span>
                                ) : null}
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[13px] font-semibold text-ink">{item.label}</span>
                                  <span className="block truncate text-[11.5px] text-muted">{item.sub}</span>
                                </span>
                                <ArrowRight
                                  className={cx(
                                    "h-4 w-4 shrink-0 transition-opacity",
                                    active ? "text-primary opacity-100" : "opacity-0",
                                  )}
                                />
                              </button>
                            );
                          })}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer hints */}
                <div className="hidden items-center gap-4 border-t border-line bg-paper/70 px-5 py-2.5 text-[11px] text-muted sm:flex">
                  <span className="flex items-center gap-1.5">
                    <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">↑</kbd>
                    <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">↓</kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1.5">
                    <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold">↵</kbd>
                    Open
                  </span>
                  <span className="ml-auto">Searches contacts, leads &amp; deals via Orbit API</span>
                </div>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>
      </Portal>
    </>
  );
}
