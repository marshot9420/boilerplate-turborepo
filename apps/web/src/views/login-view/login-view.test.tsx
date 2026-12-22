import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { URLS } from "@/constants";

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
    expect(screen.queryByRole("link", { name: /Google|Naver|Kakao/ })).toBeNull();
    expect(screen.getByRole("link", { name: "공개 글 둘러보기" })).toHaveAttribute(
      "href",
      URLS.CLIENT.CONTENTS,
    );
    expect(screen.getByText("사용할 수 있는 로그인 방법이 없습니다.")).toBeInTheDocument();
  });

  it("로그인 화면을 렌더링한다", () => {
    render(<LoginView />);

    expect(screen.getByRole("heading", { name: "로그인" })).toBeInTheDocument();
    expect(screen.getByText("소셜 계정으로 간편하게 로그인하세요.")).toBeInTheDocument();
  });

  it("소셜 로그인 버튼을 렌더링한다", () => {
    render(<LoginView />);

    expect(screen.getByRole("link", { name: /Google/ })).toHaveAttribute(
      "href",
      URLS.API.AUTH.GOOGLE,
    );

    expect(screen.getByRole("link", { name: /Naver/ })).toHaveAttribute(
      "href",
      URLS.API.AUTH.NAVER,
    );

    expect(screen.getByRole("link", { name: /Kakao/ })).toHaveAttribute(
      "href",
      URLS.API.AUTH.KAKAO,
    );
  });

  it("error가 없으면 alert를 렌더링하지 않는다", () => {
    render(<LoginView />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("oauth_failed error 메시지를 렌더링한다", () => {
    render(<LoginView error="oauth_failed" />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("소셜 로그인에 실패했습니다. 다시 시도해 주세요.")).toBeInTheDocument();
  });

  it("이메일 충돌이면 기존 로그인 방법으로 로그인하도록 안내한다", () => {
    render(<LoginView error="oauth_email_conflict" />);

    expect(
      screen.getByText("이미 가입된 이메일입니다. 기존 로그인 방법으로 로그인해 주세요."),
    ).toBeInTheDocument();
  });

  it("알 수 없는 error면 기본 error 메시지를 렌더링한다", () => {
    render(<LoginView error="unknown_error" />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("로그인 처리 중 문제가 발생했습니다.")).toBeInTheDocument();
  });
});
