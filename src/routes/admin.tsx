import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/components/admin/AdminApp";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Clockwise" },
      { name: "description", content: "Manage team timesheets, payouts, receipts and schedules in Clockwise." },
      { property: "og:title", content: "Admin — Clockwise" },
      { property: "og:description", content: "Manage team timesheets, payouts, receipts and schedules in Clockwise." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <div className="cw-scope">
      <AdminApp />
    </div>
  ),
});
