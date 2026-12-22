import { describe, expect, it } from "vitest";

import { canAnswerInquiry, canCreateInquiry, inquiryReadScope } from "../inquiry.permission";

const user = { id: "member", status: "ACTIVE", role: "USER" } as const;
const admin = { ...user, id: "operator", role: "ADMIN" } as const;

describe("문의 권한", () => {
  it("관리자도 Web에서는 작성자 범위로 읽는다", () => {
    expect(inquiryReadScope(admin, "mine")).toEqual({ kind: "mine", authorId: admin.id });
    expect(inquiryReadScope(admin, "admin")).toEqual({ kind: "all" });
    expect(inquiryReadScope(user, "admin")).toBeNull();
    expect(canAnswerInquiry(user)).toBe(false);
    expect(canAnswerInquiry(admin)).toBe(true);
  });

  it.each(["SUSPENDED", "BANNED", "DELETED"] as const)(
    "상태가 %s인 계정은 역할과 관계없이 거절한다",
    (status) => {
      for (const base of [admin, user]) {
        const actor = { ...base, status };
        expect(inquiryReadScope(actor, "mine")).toBeNull();
        expect(inquiryReadScope(actor, "admin")).toBeNull();
        expect(canAnswerInquiry(actor)).toBe(false);
        expect(canCreateInquiry(actor)).toBe(false);
      }
    },
  );
});
