import { beforeEach, describe, expect, it, vi } from "vitest";

import * as store from "@repo/database/inquiry";

import {
  answerInquiryService,
  createInquiryService,
  getInquiriesService,
  getInquiryByIdService,
} from "../inquiry.service";

vi.mock("@repo/database/inquiry", () => ({
  answerInquiryRepository: vi.fn(),
  findInquiriesRepository: vi.fn(),
  findInquiryByIdRepository: vi.fn(),
  findOrCreateInquiryRepository: vi.fn(),
}));

const actor = { id: "writer", role: "USER", status: "ACTIVE" } as const;
const admin = { id: "admin", role: "ADMIN", status: "ACTIVE" } as const;
const request = { requestId: "key", title: "문의", message: "비공개 내용" };
const answer = { id: "item", answer: "답변" };

describe("문의 서비스", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("일반 회원은 전체 목록·관리자 상세와 답변을 사용할 수 없다", async () => {
    const forbidden = { ok: false, error: { code: "INQUIRY_FORBIDDEN" } };
    expect(await getInquiriesService(actor, "admin", { page: 1, filter: "all" })).toMatchObject(
      forbidden,
    );
    expect(await getInquiryByIdService(actor, "admin", "id")).toMatchObject(forbidden);
    expect(await answerInquiryService(actor, answer)).toMatchObject(forbidden);
    expect(store.findInquiriesRepository).not.toHaveBeenCalled();
    expect(store.findInquiryByIdRepository).not.toHaveBeenCalled();
    expect(store.answerInquiryRepository).not.toHaveBeenCalled();
  });

  it("목록에 반드시 본인 범위를 넘기며 접근할 수 없는 문의는 존재하지 않는 것처럼 처리한다", async () => {
    vi.mocked(store.findInquiriesRepository).mockResolvedValue({ items: [], totalCount: 0 });
    await getInquiriesService(actor, "mine", { page: 2, filter: "pending" });
    expect(store.findInquiriesRepository).toHaveBeenCalledWith(
      { kind: "mine", authorId: actor.id },
      { skip: 10, take: 10, pending: true },
    );
    vi.mocked(store.findInquiryByIdRepository).mockResolvedValue(null);
    expect(await getInquiryByIdService(actor, "mine", "other")).toMatchObject({
      ok: false,
      error: { code: "INQUIRY_NOT_FOUND" },
    });
    expect(store.findInquiryByIdRepository).toHaveBeenCalledWith("other", {
      kind: "mine",
      authorId: actor.id,
    });
  });

  it("동일 요청 키는 같은 입력에만 접수 결과를 재사용한다", async () => {
    vi.mocked(store.findOrCreateInquiryRepository).mockResolvedValue({
      id: "item",
      title: request.title,
      message: request.message,
    });
    expect(await createInquiryService(actor, request)).toEqual({ ok: true, data: { id: "item" } });
    expect(await createInquiryService(actor, { ...request, title: "변경" })).toMatchObject({
      ok: false,
      error: { code: "INQUIRY_DUPLICATE" },
    });
    expect(store.findOrCreateInquiryRepository).toHaveBeenCalledWith({
      ...request,
      authorId: "writer",
    });
  });

  it("기존 답변은 변경할 수 없고 DB 오류는 내용 없이 알린다", async () => {
    vi.mocked(store.answerInquiryRepository)
      .mockResolvedValueOnce(false)
      .mockRejectedValueOnce(new Error(request.message));
    expect(await answerInquiryService(admin, answer)).toMatchObject({
      ok: false,
      error: { code: "INQUIRY_CONFLICT" },
    });
    const result = await answerInquiryService(admin, answer);
    expect(result).toMatchObject({ ok: false, error: { code: "INQUIRY_UNAVAILABLE" } });
    expect(JSON.stringify(result)).not.toContain(request.message);
  });
});
