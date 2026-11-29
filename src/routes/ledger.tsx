import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { LedgerBottomNav } from "@/components/ledger/LedgerBottomNav";

export const Route = createFileRoute("/ledger")({
  ssr: false,
  // Park the entire Ledger branch without removing its saved code or data.
  beforeLoad: () => {
    throw redirect({ to: "/admin", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Ledger — Jobs" },
      { name: "description", content: "Every renovation job in one calm place." },
      { property: "og:title", content: "Ledger — Jobs" },
      { property: "og:description", content: "Every renovation job in one calm place." },
    ],
  }),
  component: LedgerLayout,
});

function LedgerLayout() {
  return (
    <div className="ledger-scope min-h-screen flex flex-col">
      <Outlet />
      <LedgerBottomNav />
    </div>
  );
}
