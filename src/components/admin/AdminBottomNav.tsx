import { useEffect, useRef, useState } from "react";
import {
  Clock,
  DollarSign,
  Receipt,
  Users,
  MapPin,
  MoreHorizontal,
  Settings as SettingsIcon,
  ShieldCheck,
  LogOut,
  CalendarDays,
} from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

type Item = { value: string; label: string; icon: typeof Clock };
type GlowPosition = { x: number; y: number; width: number; height: number; ready: boolean };

const MAIN: Item[] = [
  { value: "entries", label: "Entries", icon: Clock },
  { value: "payouts", label: "Payout", icon: DollarSign },
  { value: "receipts", label: "Receipts", icon: Receipt },
];

const MORE: Item[] = [
  { value: "schedule", label: "Schedule", icon: CalendarDays },
  { value: "sites", label: "Job Sites", icon: MapPin },
  { value: "workers", label: "Workers", icon: Users },
  { value: "audit", label: "Audit Log", icon: ShieldCheck },
  { value: "settings", label: "Settings", icon: SettingsIcon },
];

const INITIAL_GLOW: GlowPosition = { x: 0, y: 0, width: 54, height: 36, ready: false };

export function AdminBottomNav({
  value,
  onValueChange,
  onLogout,
}: {
  value: string;
  onValueChange: (v: string) => void;
  onLogout?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [glow, setGlow] = useState<GlowPosition>(INITIAL_GLOW);
  const listRef = useRef<HTMLUListElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const previousGlow = useRef<GlowPosition | null>(null);
  const moreActive = MORE.some((m) => m.value === value);
  const activeKey = moreActive ? "more" : value;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const updateGlow = () => {
      const tab = tabRefs.current[activeKey];
      const icon = tab?.querySelector<HTMLElement>(".c-nav-icon");
      if (!tab || !icon) return;
      const listBox = list.getBoundingClientRect();
      const iconBox = icon.getBoundingClientRect();
      const width = iconBox.width + 20;
      setGlow({
        x: iconBox.left - listBox.left - 10,
        y: iconBox.top - listBox.top,
        width,
        height: iconBox.height,
        ready: true,
      });
    };

    updateGlow();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateGlow);
    observer?.observe(list);
    window.addEventListener("resize", updateGlow);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateGlow);
    };
  }, [activeKey]);

  useEffect(() => {
    const node = glowRef.current;
    const previous = previousGlow.current;
    previousGlow.current = glow;
    if (!node || !previous || !glow.ready || !previous.ready) return;

    node.getAnimations().forEach((animation) => animation.cancel());
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || previous.x === glow.x) return;

    const distance = glow.x - previous.x;
    const direction = Math.sign(distance);
    const stretch = Math.min(Math.abs(distance) * 0.18, 28);
    const animation = node.animate(
      [
        { transform: `translate3d(${previous.x}px, ${previous.y}px, 0) scaleX(1)`, offset: 0 },
        {
          transform: `translate3d(${previous.x + distance * 0.62 - direction * stretch * 0.5}px, ${glow.y}px, 0) scaleX(${1 + stretch / glow.width})`,
          offset: 0.62,
        },
        { transform: `translate3d(${glow.x}px, ${glow.y}px, 0) scaleX(1)`, offset: 1 },
      ],
      { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => animation.cancel();
  }, [glow]);

  const itemClass = (active: boolean) =>
    "c-nav-tab flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-3 py-1 text-[10px] font-semibold " +
    (active ? "c-nav-item--active" : "text-muted-foreground");

  return (
    <nav aria-label="Admin" className="c-nav fixed inset-x-0 bottom-0 z-40 px-2 pt-1.5 backdrop-blur-xl">
      <ul ref={listRef} className="relative mx-auto flex max-w-3xl items-center justify-between gap-0.5 pb-1.5">
        <div
          ref={glowRef}
          aria-hidden="true"
          className="c-nav-glow"
          style={{
            width: glow.width,
            height: glow.height,
            opacity: glow.ready ? 1 : 0,
            transform: `translate3d(${glow.x}px, ${glow.y}px, 0)`,
          }}
        />
        {MAIN.map((item) => {
          const Icon = item.icon;
          const active = value === item.value;
          return (
            <li key={item.value}>
              <button
                ref={(node) => {
                  tabRefs.current[item.value] = node;
                }}
                type="button"
                onClick={() => onValueChange(item.value)}
                aria-current={active ? "page" : undefined}
                className={itemClass(active)}
              >
                <span className="c-nav-icon grid h-9 w-9 place-items-center rounded-full">
                  <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.35 : 2.1} />
                </span>
                <span className="tracking-tight">{item.label}</span>
              </button>
            </li>
          );
        })}
        <li>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                ref={(node) => {
                  tabRefs.current.more = node;
                }}
                type="button"
                className={itemClass(moreActive)}
                aria-label="More tabs"
                aria-current={moreActive ? "page" : undefined}
              >
                <span className="c-nav-icon grid h-9 w-9 place-items-center rounded-full">
                  <MoreHorizontal className="h-[19px] w-[19px]" strokeWidth={moreActive ? 2.35 : 2.1} />
                </span>
                <span className="tracking-tight">More</span>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-48 p-1.5">
              {MORE.map((item) => {
                const Icon = item.icon;
                const active = value === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      onValueChange(item.value);
                      setOpen(false);
                    }}
                    className={
                      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-secondary " +
                      (active ? "text-primary" : "text-foreground")
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
              {onLogout ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onLogout();
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-border px-3 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              ) : null}
            </PopoverContent>
          </Popover>
        </li>
      </ul>
    </nav>
  );
}
