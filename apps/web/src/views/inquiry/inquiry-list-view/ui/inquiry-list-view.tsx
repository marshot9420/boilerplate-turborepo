import Link from "next/link";

import { Badge, LinkButton } from "@repo/design-system/web";
import type { InquiryListQueryInput, InquiryListResponse } from "@repo/domain/inquiry/client";

import { URLS } from "@/constants";

import { inquiryQueryString } from "../../list-url";

interface InquiryListViewProps {
  data?: InquiryListResponse;
  filter?: InquiryListQueryInput["filter"];
  error?: string;
}

const date = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });

export default function InquiryListView({ data, filter = "all", error }: InquiryListViewProps) {
  const pending = filter === "pending";
  const page = data?.meta.page ?? 1;
  const listHref = (page: number) => URLS.CLIENT.INQUIRIES + inquiryQueryString({ page, filter });
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">1:1 문의</h1>
          <p className="text-muted-foreground text-sm break-keep">
            내가 작성한 문의와 운영자의 답변을 확인하세요.
          </p>
        </div>
        <LinkButton href={URLS.CLIENT.CREATE_INQUIRY}>문의하기</LinkButton>
      </header>
      {data ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="문의 상태" className="flex gap-1 text-sm font-medium">
              <Link
                prefetch={false}
                className="hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-primary rounded-md px-4 py-3"
                aria-current={!pending ? "page" : undefined}
                href={URLS.CLIENT.INQUIRIES}
              >
                전체
              </Link>
              <Link
                prefetch={false}
                className="hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-primary rounded-md px-4 py-3"
                aria-current={pending ? "page" : undefined}
                href={URLS.CLIENT.INQUIRIES + "?filter=pending"}
              >
                답변 대기
              </Link>
            </nav>
            <span className="text-muted-foreground text-sm tabular-nums">
              총 {data.meta.totalCount.toLocaleString("ko-KR")}건
            </span>
          </div>
          {data.items.length ? (
            <ul className="divide-border border-border bg-surface divide-y rounded-xl border">
              {data.items.map((item) => (
                <li key={item.id}>
                  <Link
                    prefetch={false}
                    className="hover:bg-muted/60 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-5 sm:px-6"
                    href={
                      URLS.CLIENT.INQUIRY_DETAIL(item.id) + inquiryQueryString({ page, filter })
                    }
                  >
                    <Badge variant={item.answeredAt ? "outline" : "default"}>
                      {item.answeredAt ? "답변 완료" : "답변 대기"}
                    </Badge>
                    <span className="font-medium wrap-anywhere">{item.title}</span>
                    <time
                      className="text-muted-foreground col-start-2 text-sm tabular-nums sm:col-start-3"
                      dateTime={item.createdAt}
                    >
                      {date.format(new Date(item.createdAt))}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground border-border rounded-xl border px-5 py-12 text-center">
              {page > 1
                ? "해당 페이지에 문의가 없습니다."
                : pending
                  ? "답변을 기다리는 문의가 없습니다."
                  : "아직 접수된 문의가 없습니다."}
            </p>
          )}
          {(data.meta.totalPages > 1 || page > 1) && (
            <nav
              className="flex items-center justify-center gap-4 text-sm"
              aria-label="문의 목록 페이지"
            >
              {data.meta.hasPreviousPage && (
                <LinkButton
                  href={listHref(Math.min(page - 1, data.meta.totalPages))}
                  variant="outline"
                  size="sm"
                >
                  이전
                </LinkButton>
              )}
              <span>
                {page} / {data.meta.totalPages}
              </span>
              {data.meta.hasNextPage && (
                <LinkButton href={listHref(page + 1)} variant="outline" size="sm">
                  다음
                </LinkButton>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <p role="alert">{error}</p>
          <LinkButton variant="outline" href={URLS.CLIENT.INQUIRIES}>
            다시 불러오기
          </LinkButton>
        </div>
      )}
    </section>
  );
}
