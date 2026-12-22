import { getContentsService } from "@repo/domain/content/server";

import { HomeView } from "@/views/home";

export const runtime = "nodejs";

export default async function HomePage() {
  const result = await getContentsService({ status: "PUBLISHED", limit: 5 });

  return <HomeView data={result.ok ? result.data : undefined} />;
}
