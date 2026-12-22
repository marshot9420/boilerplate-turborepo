import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { buildPaginationMeta } from "@repo/core/pagination";

import HomePage from "./page";

const getContentsService = vi.hoisted(() => vi.fn());
vi.mock("@repo/domain/content/server", () => ({ getContentsService }));

it("홈에서 최근 공개 글만 요청하고 전체 공개 글 수를 따로 표시한다", async () => {
  const limit = 5;
  const date = "2026-01-01T00:00:00.000Z";
  const items = Array.from({ length: limit }, (_, i) => ({
    id: String(i),
    title: "작업 노트 " + i,
    status: "PUBLISHED",
    authorId: "author",
    createdAt: date,
    updatedAt: date,
  }));
  getContentsService.mockResolvedValue({
    ok: true,
    data: { items, meta: buildPaginationMeta({ page: 1, limit, totalCount: 12 }) },
  });
  render(await HomePage());

  expect(getContentsService).toHaveBeenCalledWith({ status: "PUBLISHED", limit });
  expect(screen.getAllByRole("listitem")).toHaveLength(limit);
  expect(screen.getByRole("link", { name: /전체 보기/ })).toHaveTextContent("12");
});
