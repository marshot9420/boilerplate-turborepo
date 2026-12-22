import { getDashboardService } from "@repo/domain/dashboard/server";

import { requirePageAdmin } from "@/shared/auth";
import { DashboardView } from "@/views/dashboard";

export const runtime = "nodejs";

export default async function HomePage() {
  const session = await requirePageAdmin();
  const result = await getDashboardService(session.user);

  return <DashboardView data={result.ok ? result.data : undefined} />;
}
