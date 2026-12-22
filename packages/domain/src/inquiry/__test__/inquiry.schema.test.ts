import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { AnswerInquiryRequest, CreateInquiryRequest, InquiryListQuery } from "../inquiry.schema";

const request = { requestId: randomUUID(), title: "문의", message: "내용" };

describe("문의 입력", () => {
  it("공백을 정리하고 작성자·관리자·답변 위조 값을 제거한다", () => {
    expect(
      CreateInquiryRequest.parse({
        ...request,
        title: " 문의 ",
        authorId: "other",
        role: "ADMIN",
        answer: "임의",
      }),
    ).toEqual(request);
  });
  it.each([
    { title: " " },
    { message: " " },
    { requestId: "bad" },
    { title: "A".repeat(101) },
    { message: "가".repeat(2001) },
  ])("잘못된 접수를 거부한다", (partial) => {
    expect(CreateInquiryRequest.safeParse({ ...request, ...partial }).success).toBe(false);
  });
  it("빈 답변과 길이 초과, 비정상 페이지 번호를 거부한다", () => {
    for (const answer of ["   ", "가".repeat(4001)]) {
      expect(AnswerInquiryRequest.safeParse({ id: request.requestId, answer }).success).toBe(false);
    }
    for (const page of ["-1", "0", "bad", "1.5", "1e18"])
      expect(InquiryListQuery.safeParse({ page }).success).toBe(false);
  });
});
