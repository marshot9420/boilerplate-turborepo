import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import DashboardView from "./dashboard-view";

describe("DashboardView", () => {
  it("집계 링크는 해당 목록의 필터와 일치한다", () => {
    render(
      <DashboardView
        data={{ activeUsers: 3, published: 0, hidden: 0, pendingInquiries: 2, recent: [] }}
      />,
    );

    expect(screen.getByRole("link", { name: /활성 회원 3/ })).toHaveAttribute(
      "href",
      "/users?status=ACTIVE",
    );
    expect(screen.getByRole("link", { name: /공개 글 0/ })).toHaveAttribute(
      "href",
      "/contents?status=PUBLISHED",
    );
    expect(screen.getByRole("link", { name: /숨김 글 0/ })).toHaveAttribute(
      "href",
      "/contents?status=HIDDEN",
    );
    expect(screen.getByRole("link", { name: /답변 대기 2/ })).toHaveAttribute(
      "href",
      "/inquiries?filter=pending",
    );
    expect(screen.getByText("공개하거나 숨긴 글이 없습니다.")).toBeVisible();
  });

  it("조회 오류가 발생하면 집계 대신 복구 경로를 제공한다", () => {
    render(<DashboardView />);
    expect(screen.getByRole("alert")).toHaveTextContent("불러오지 못했습니다");
    expect(screen.queryByText("활성 회원")).toBeNull();
    expect(screen.getByRole("link", { name: "다시 불러오기" })).toHaveAttribute("href", "/");
  });
});
