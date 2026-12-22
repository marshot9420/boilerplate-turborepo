import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { buildPaginationMeta } from "@repo/core/pagination";

import HomeView from "./home-view";

describe("HomeView", () => {
  it("글이 없으면 첫 글을 작성할 수 있게 안내한다", () => {
    const meta = buildPaginationMeta({ page: 1, limit: 5, totalCount: 0 });
    render(<HomeView data={{ items: [], meta }} />);

    expect(screen.getByText(/아직 공개된 글이 없습니다/)).toBeVisible();
    expect(screen.getByRole("link", { name: "글 쓰기" })).toHaveAttribute(
      "href",
      "/contents/create",
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("조회 실패 시 빈 목록이나 0건 대신 재시도를 제공한다", () => {
    render(<HomeView />);

    expect(screen.getByRole("alert")).toHaveTextContent("불러오지 못했습니다");
    expect(screen.getByRole("link", { name: "다시 불러오기" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /전체 보기/ })).not.toHaveTextContent("0");
  });
});
