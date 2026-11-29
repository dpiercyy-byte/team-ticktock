import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";

type Side = "worker" | "admin";

const TABS: { id: Side; label: string; to: "/" | "/admin" }[] = [
  { id: "worker", label: "Worker", to: "/" },
  { id: "admin", label: "Admin", to: "/admin" },
];

export function SignInSwitch({ active }: { active: Side }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState<Side | null>(null);
  const [picked, setPicked] = useState<Side | null>(null);
  const shown = picked ?? hovered ?? active;
  const index = shown === "worker" ? 0 : 1;

  return (
    <nav aria-label="Choose sign-in" className="c-subnav relative mb-8 grid grid-cols-2 p-1.5">
      {TABS.map((t) => {
        const isActive = t.id === active;
        return (
          <Link
            key={t.id}
            to={t.to}
            aria-current={isActive ? "page" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(t.id)}
            onPointerLeave={() => setHovered(null)}
            onClick={(e) => {
              if (isActive) {
                e.preventDefault();
                return;
              }
              e.preventDefault();
              setPicked(t.id);
              window.setTimeout(() => navigate({ to: t.to }), 180);
            }}
            className={`relative z-10 rounded-xl py-2.5 text-center text-[15px] font-medium transition-colors ${
              shown === t.id ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-[3px] rounded-full bg-primary transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{ width: "calc(50% - 0.375rem)", transform: `translateX(${index * 100}%)` }}
      />
    </nav>
  );
}
