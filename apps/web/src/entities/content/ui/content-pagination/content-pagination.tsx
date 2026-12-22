"use client";

import { Pagination } from "@repo/design-system/web";
import type { ContentListQueryInput, ContentListResponse } from "@repo/domain/content/client";

import { URLS } from "@/constants";

interface ContentPaginationProps {
  meta: ContentListResponse["meta"];
  query?: ContentListQueryInput;
}

const DEFAULT_CONTENT_LIMIT = 20;

function createContentPageHref(page: number, limit: number, query?: ContentListQueryInput) {
  const searchParams = new URLSearchParams();

  if (page > 1) {
    searchParams.set("page", String(page));
  }

  if (limit !== DEFAULT_CONTENT_LIMIT) {
    searchParams.set("limit", String(limit));
  }

  if (query?.authorId) searchParams.set("authorId", query.authorId);
  if (query?.sort) searchParams.set("sort", query.sort);
  if (query?.order) searchParams.set("order", query.order);

  const queryString = searchParams.toString();

  return queryString ? `${URLS.CLIENT.CONTENTS}?${queryString}` : URLS.CLIENT.CONTENTS;
}

export default function ContentPagination({ meta, query }: ContentPaginationProps) {
  if (meta.totalPages <= 1) {
    return null;
  }

  return (
    <Pagination
      meta={meta}
      getHref={(page) => createContentPageHref(page, meta.limit, query)}
      previousLabel="이전"
      nextLabel="다음"
      aria-label="콘텐츠 페이지네이션"
    />
  );
}
