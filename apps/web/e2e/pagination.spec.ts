import { expect, test } from "./fixtures";

test("목록을 오가도 작성자와 제목 정렬을 유지하고 공개된 글만 표시한다", async ({
  page,
  database,
  actor,
  hiddenContent,
}) => {
  await database.content.createMany({
    data: ["B 글", "A 글"].map((title) => ({
      authorId: actor.id,
      status: "PUBLISHED" as const,
      title,
      content: "페이지 이동 검증",
    })),
  });
  const filter = new URLSearchParams({
    authorId: actor.id,
    sort: "TITLE",
    order: "asc",
    limit: "1",
    status: "HIDDEN",
  });
  const response = await page.goto(`/contents?${filter}`);
  expect(response?.status()).toBe(200);
  await expect(page.getByText("총 2개")).toBeVisible();
  await expect(page.getByRole("heading", { name: "A 글" })).toBeVisible();
  await expect(page.getByText(hiddenContent.title)).toHaveCount(0);

  await page.getByRole("link", { name: "다음 페이지로 이동" }).click();
  await expect(page.getByRole("heading", { name: "B 글" })).toBeVisible();
  const query = new URL(page.url()).searchParams;
  expect(query.get("page")).toBe("2");
  expect(query.get("authorId")).toBe(actor.id);
  expect(query.get("sort")).toBe("TITLE");
  expect(query.get("order")).toBe("asc");
  expect(query.has("status")).toBe(false);
  await expect(page.getByText(hiddenContent.title)).toHaveCount(0);

  await page.getByRole("link", { name: "이전 페이지로 이동" }).click();
  await expect(page.getByRole("heading", { name: "A 글" })).toBeVisible();
  await expect(page.getByText("총 2개")).toBeVisible();
});
