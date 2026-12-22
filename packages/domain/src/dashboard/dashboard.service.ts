import { type AppError, COMMON_ERROR_CODE } from "@repo/core/errors";
import { failure, type Result, success } from "@repo/core/result";
import { findDashboardRepository } from "@repo/database/dashboard";

import type { DashboardResponse } from "./client";
import { canManageUsers, type UserPermissionActor } from "../user/server";

export async function getDashboardService(
  actor: UserPermissionActor,
): Promise<Result<DashboardResponse, AppError>> {
  if (!canManageUsers(actor)) {
    return failure({ code: COMMON_ERROR_CODE.FORBIDDEN, message: "관리자 권한이 필요합니다." });
  }

  try {
    const { activeUsers, published, hidden, pendingInquiries, recent } =
      await findDashboardRepository();
    return success({
      activeUsers,
      published,
      hidden,
      pendingInquiries,
      recent: recent.map(({ id, title, status, updatedAt }) => ({
        id,
        title,
        status,
        updatedAt: updatedAt.toISOString(),
      })),
    });
  } catch {
    return failure({
      code: COMMON_ERROR_CODE.INTERNAL_SERVER_ERROR,
      message: "운영 현황을 불러오지 못했습니다.",
    });
  }
}
