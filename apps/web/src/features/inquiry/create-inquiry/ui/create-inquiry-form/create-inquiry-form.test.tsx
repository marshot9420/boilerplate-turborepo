import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import CreateInquiryForm from "./create-inquiry-form";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@repo/design-system/toast", () => ({ toastActionResult: vi.fn() }));

describe("문의하기", () => {
  it("검증 실패 후 기존 본문과 접수 키를 유지하고 잘못된 필드로 이동한다", async () => {
    const action = vi.fn(async () => ({
      ok: false as const,
      code: "VALIDATION_ERROR",
      message: "입력값을 확인해 주세요.",
      fieldErrors: { title: ["제목을 입력해 주세요."] },
    }));
    render(<CreateInquiryForm requestId="request" action={action} />);
    const message = screen.getByLabelText("문의 내용");
    fireEvent.change(message, { target: { value: "남겨야 하는 내용" } });
    fireEvent.click(screen.getByRole("button", { name: "문의 등록" }));
    await waitFor(() => expect(screen.getByLabelText("제목")).toHaveFocus());
    expect(message).toHaveValue("남겨야 하는 내용");
    expect(action).toHaveBeenCalledWith(null, expect.any(FormData));
    expect(document.querySelector('[name="requestId"]')).toHaveValue("request");
    expect(router.replace).not.toHaveBeenCalled();
  });
});
