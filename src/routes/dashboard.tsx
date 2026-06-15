import { createFileRoute, Outlet } from "@tanstack/react-router";
import { TopNav } from "../components/brut/nav";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <div className="min-h-screen">
      <TopNav />
      <Outlet />
    </div>
  ),
});
