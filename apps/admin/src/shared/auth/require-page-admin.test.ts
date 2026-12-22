import { beforeEach, describe, expect, it, vi } from "vitest";

import { requirePageAdmin } from "./require-page-admin";

const { requireAdmin, redirect } = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@repo/auth/server", () => ({
  AUTH_ERROR_CODE: { UNAUTHORIZED: "AUTH_UNAUTHORIZED", FORBIDDEN: "AUTH_FORBIDDEN" },
  requireAdmin,
}));
vi.mock("next/navigation", () => ({ redirect }));

describe("requirePageAdmin", () => {
  const navigation = new Error("NEXT_REDIRECT");

  beforeEach(() => {
    vi.resetAllMocks();
    redirect.mockImplementation(() => {
      throw navigation;
    });
  });

  it("인증된 관리자 세션을 페이지에 전달한다", async () => {
    const session = { user: { id: "admin", role: "ADMIN" } };
    requireAdmin.mockResolvedValue(session);
    await expect(requirePageAdmin()).resolves.toBe(session);
    expect(redirect).not.toHaveBeenCalled();
  });

  it.each([
    ["AUTH_UNAUTHORIZED", "unauthorized"],
    ["AUTH_FORBIDDEN", "forbidden"],
  ])("%s이면 로그인 화면으로 이동한다", async (code, reason) => {
    requireAdmin.mockRejectedValue({ code, message: "접근 불가" });
    await expect(requirePageAdmin()).rejects.toBe(navigation);
    expect(redirect).toHaveBeenCalledWith(`/login?error=${reason}`);
  });

  it("인증 이외의 오류는 그대로 전파한다", async () => {
    const error = new Error("Session lookup failed");
    requireAdmin.mockRejectedValue(error);
    await expect(requirePageAdmin()).rejects.toBe(error);
    expect(redirect).not.toHaveBeenCalled();
  });
});
