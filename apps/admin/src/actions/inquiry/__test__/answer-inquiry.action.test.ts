import { randomUUID } from "node:crypto";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { answerInquiryAction } from "../answer-inquiry.action";

const mock = vi.hoisted(() => ({ guard: vi.fn(), service: vi.fn(), revalidate: vi.fn() }));
vi.mock("@repo/auth/server", () => ({ requireAdmin: mock.guard }));
vi.mock("@repo/domain/inquiry/server", () => ({ answerInquiryService: mock.service }));
vi.mock("next/cache", () => ({ revalidatePath: mock.revalidate }));

describe("answerInquiryAction", () => {
  beforeEach(() => vi.resetAllMocks());

  it("세션 없이는 저장이나 캐시 변경을 하지 않는다", async () => {
    mock.guard.mockRejectedValue(new Error("private"));
    expect(await answerInquiryAction(null, new FormData())).toMatchObject({
      ok: false,
      code: "AUTH_REQUIRED",
    });
    expect(mock.service).not.toHaveBeenCalled();
    expect(mock.revalidate).not.toHaveBeenCalled();
  });

  it("잘못된 입력은 거절하고 작성 주체를 세션에서만 가져온다", async () => {
    const user = { id: randomUUID(), role: "ADMIN", status: "ACTIVE" };
    mock.guard.mockResolvedValue({ user });
    const form = new FormData();
    form.set("authorId", randomUUID());
    form.set("responderId", randomUUID());
    expect(await answerInquiryAction(null, form)).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
    });
    expect(mock.service).not.toHaveBeenCalled();
    expect(mock.revalidate).not.toHaveBeenCalled();

    const id = randomUUID();
    const input = { id, answer: "운영자 답변" };
    for (const [name, value] of Object.entries(input)) form.set(name, value);
    mock.service.mockResolvedValue({ ok: true, data: { id } });
    expect(await answerInquiryAction(null, form)).toMatchObject({ ok: true, data: { id } });
    expect(mock.service).toHaveBeenCalledWith(user, input);
    expect(mock.revalidate).toHaveBeenCalledWith("/inquiries");
    expect(mock.revalidate).toHaveBeenCalledWith("/inquiries/" + id);
    expect(mock.revalidate).toHaveBeenCalledWith("/");
  });
});
