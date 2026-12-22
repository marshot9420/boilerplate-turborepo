import { beforeEach, describe, expect, it, vi } from "vitest";

import { findInquiryByIdRepository, answerInquiryRepository } from "./inquiry.repository";

const db = vi.hoisted(() => ({ findUnique: vi.fn(), updateMany: vi.fn() }));

vi.mock("../client", () => ({ prisma: { inquiry: db } }));

describe("inquiry.repository", () => {
  beforeEach(() => vi.clearAllMocks());

  it("범위가 불완전할 때 전체 조회로 확장되지 않는다", async () => {
    await expect(
      findInquiryByIdRepository("id", { kind: "mine", authorId: "" }),
    ).rejects.toMatchObject({ code: "DATABASE_UNKNOWN_ERROR" });
    expect(db.findUnique).not.toHaveBeenCalled();
  });

  it("저장 실패는 저장소 오류로 변환한다", async () => {
    db.updateMany.mockRejectedValue(new Error("database unavailable"));
    await expect(answerInquiryRepository("id", "responder", "답변")).rejects.toMatchObject({
      code: "DATABASE_UNKNOWN_ERROR",
    });
  });
});
