import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import AnswerInquiryForm from "./answer-inquiry-form";

describe("관리자 답변", () => {
  it("확인 취소 시 입력을 유지하고 충돌하면 새로 확인할 수 있다", async () => {
    const action = vi.fn(async () => ({
      ok: false as const,
      code: "INQUIRY_CONFLICT",
      message: "이미 답변한 문의입니다.",
    }));
    render(<AnswerInquiryForm inquiryId="item" action={action} />);
    const submit = screen.getByRole("button", { name: "답변 등록" });
    expect(submit).toBeDisabled();
    const input = screen.getByLabelText("운영자 답변");
    fireEvent.change(input, { target: { value: "답변입니다." } });
    fireEvent.click(submit);
    fireEvent.click(await screen.findByRole("button", { name: "취소" }));
    expect(action).not.toHaveBeenCalled();
    expect(input).toHaveValue("답변입니다.");
    fireEvent.click(submit);
    fireEvent.click(await screen.findByRole("button", { name: "등록하기" }));
    expect(await screen.findByRole("link", { name: "최신 내용 확인" })).toHaveAttribute(
      "href",
      "/inquiries/item",
    );
    expect(action).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "답변 등록" })).toBeNull();
  });
});
