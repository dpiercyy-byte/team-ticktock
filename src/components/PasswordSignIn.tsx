import { useState } from "react";
import { Clock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignInSwitch } from "@/components/SignInSwitch";

export function PasswordSignIn({
  side, subtitle, value, onChange, onSubmit, pending, numeric = false,
}: {
  side: "worker" | "admin";
  subtitle: string;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  pending: boolean;
  numeric?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="min-h-dvh bg-muted/40 flex flex-col px-6 pt-16 pb-10 font-sans">
      <div className="w-full max-w-sm mx-auto flex-1 flex flex-col">
        <SignInSwitch active={side} />
        <div className="text-center mb-12">
          <div
            className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full mb-5 shadow-sm"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Clock className="h-8 w-8 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground">Clockwise</h1>
          <p className="text-[15px] text-muted-foreground mt-1.5">{subtitle}</p>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
          className="space-y-8"
        >
          <div className="space-y-2">
            <Label htmlFor="pw" className="text-xs font-medium uppercase tracking-wider text-muted-foreground px-1">
              Password
            </Label>
            <div className="relative">
              <Input
                id="pw"
                type={show ? "text" : "password"}
                inputMode={numeric ? "numeric" : undefined}
                autoComplete="current-password"
                value={value}
                onChange={(e) => onChange(numeric ? e.target.value.replace(/\D/g, "") : e.target.value)}
                autoFocus
                placeholder="Enter password"
                className="h-[60px] rounded-2xl bg-background border border-border/60 pl-4 pr-14 font-sans text-base tracking-normal shadow-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary/40"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <Button
            type="submit"
            style={{ background: "var(--gradient-primary)", color: "var(--primary-foreground)" }}
            className="w-full h-[60px] rounded-2xl text-base font-semibold shadow-sm transition-transform duration-150 hover:scale-[1.03] active:scale-[1.03] motion-reduce:transform-none"
            disabled={pending || !value}
          >
            {pending ? "Signing in…" : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  );
}
