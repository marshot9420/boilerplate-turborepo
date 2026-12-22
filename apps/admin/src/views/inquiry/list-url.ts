import type { InquiryListQueryInput } from "@repo/domain/inquiry/client";

export function inquiryQueryString({ page, filter }: InquiryListQueryInput) {
  const search = new URLSearchParams();
  if (page > 1) search.set("page", String(page));
  if (filter === "pending") search.set("filter", filter);
  const query = search.toString();
  return query ? "?" + query : "";
}
