import { createFileRoute } from "@tanstack/react-router";
import MigrateLogosPage from "@/pages/MigrateLogosPage";

export const Route = createFileRoute("/migrate-logos")({
  component: MigrateLogosPage,
});
