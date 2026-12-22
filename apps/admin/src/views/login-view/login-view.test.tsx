import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import LoginView from "./login-view";

describe("LoginView", () => {
  it("설정된 로그인 방법만 표시하고 모두 비활성이면 안내한다", () => {
    const { rerender } = render(<LoginView providers={["google"]} />);
    expect(screen.getByRole("link", { name: /Google/ })).toHaveAttribute(
      "href",
      "/api/auth/google",
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);

    rerender(<LoginView providers={[]} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("사용할 수 있는 로그인 방법이 없습니다.")).toBeInTheDocument();
    expect(screen.queryByText(/권한이 있는 계정으로 로그인/)).not.toBeInTheDocument();
  });

  it("관리자 로그인 화면을 렌더링한다", () => {
    render(<LoginView />);

    expect(screen.getByRole("heading", { name: "관리자 로그인" })).toBeInTheDocument();
    expect(screen.getByText("관리자 권한이 있는 계정으로 로그인해 주세요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Google로 로그인" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "네이버로 로그인" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "카카오로 로그인" })).toBeInTheDocument();
  });

  it("로그인 에러가 있으면 에러 알림을 렌더링한다", () => {
    render(<LoginView error="forbidden" />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("관리자 권한이 필요합니다.")).toBeInTheDocument();
  });
});
