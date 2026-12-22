import { describe, expect, it } from "vitest";

import { toInquiryDetailResponse, toInquiryResponse } from "../inquiry.mapper";

describe("문의 응답 데이터", () => {
  it("목록은 본문과 답변을, 상세는 내부 식별자를 노출하지 않는다", () => {
    const createdAt = new Date();
    const item = {
      id: "id",
      title: "제목",
      createdAt,
      answeredAt: null,
      authorId: "private",
      requestId: "key",
      responderId: null,
      message: "개인 문의",
      answer: null,
    };
    const summary = {
      id: "id",
      title: "제목",
      createdAt: createdAt.toISOString(),
      answeredAt: null,
    };
    expect(toInquiryResponse(item)).toEqual(summary);
    expect(toInquiryDetailResponse(item)).toEqual({
      ...summary,
      message: item.message,
      answer: null,
    });
  });
});
