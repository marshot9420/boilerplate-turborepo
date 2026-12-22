import type { ContentResponse } from "../content/client";

export interface DashboardResponse {
  activeUsers: number;
  published: number;
  hidden: number;
  pendingInquiries: number;
  recent: Pick<ContentResponse, "id" | "title" | "status" | "updatedAt">[];
}
