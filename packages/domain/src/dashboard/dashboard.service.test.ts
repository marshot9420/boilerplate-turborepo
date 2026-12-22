import { beforeEach, describe, expect, it, vi } from "vitest";

import { findDashboardRepository } from "@repo/database/dashboard";

import { getDashboardService } from "./dashboard.service";

vi.mock("@repo/database/dashboard", () => ({ findDashboardRepository: vi.fn() }));

const findDashboard = vi.mocked(findDashboardRepository);
const admin = { id: "admin", role: "ADMIN", status: "ACTIVE" } as const;

describe("getDashboardService", () => {
  beforeEach(() => {
    findDashboard.mockReset();
  });

  it.each([
    { ...admin, role: "USER" },
    { ...admin, status: "SUSPENDED" },
    { ...admin, status: "BANNED" },
    { ...admin, status: "DELETED" },
  ] as const)("활성 관리자가 아니면 조회하지 않는다 ($role, $status)", async (actor) => {
    expect(await getDashboardService(actor)).toMatchObject({
      ok: false,
      error: { code: "FORBIDDEN" },
    });
    expect(findDashboard).not.toHaveBeenCalled();
  });

  it("현황과 최근 수정 시각을 직렬화한다", async () => {
    const updatedAt = "2026-01-05T12:00:00.000Z";
    const counts = { activeUsers: 18, published: 8, hidden: 1, pendingInquiries: 3 };
    const item = { id: "note", title: "첫 글", status: "HIDDEN" } as const;
    findDashboard.mockResolvedValue({
      ...counts,
      recent: [{ ...item, updatedAt: new Date(updatedAt) }],
    });

    expect(await getDashboardService(admin)).toEqual({
      ok: true,
      data: { ...counts, recent: [{ ...item, updatedAt }] },
    });
  });

  it("조회 실패를 0건으로 표시하거나 원본 오류를 전달하지 않는다", async () => {
    findDashboard.mockRejectedValue(new Error("private"));
    const result = await getDashboardService(admin);
    expect(result).toMatchObject({ ok: false, error: { code: "INTERNAL_SERVER_ERROR" } });
    expect(JSON.stringify(result)).not.toContain("private");
  });
});
