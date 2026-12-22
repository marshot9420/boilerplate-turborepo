import { LinkButton } from "@repo/design-system/web";
import type { ContentListQueryInput, ContentListResponse } from "@repo/domain/content/client";

import { URLS } from "@/constants";
import { ContentList, ContentPagination } from "@/entities/content";

interface ContentListViewProps {
  data?: ContentListResponse;
  query?: ContentListQueryInput;
  errorMessage?: string;
}

export default function ContentListView({ data, query, errorMessage }: ContentListViewProps) {
  return (
    <section className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">콘텐츠</h1>
          <p className="text-muted-foreground text-sm">공개된 콘텐츠 목록을 확인할 수 있습니다.</p>
        </div>
        <LinkButton href={URLS.CLIENT.CREATE_CONTENT}>콘텐츠 작성</LinkButton>
      </header>

      {data ? (
        <>
          <p className="text-muted-foreground text-sm tabular-nums">
            총 {data.meta.totalCount.toLocaleString("ko-KR")}개
          </p>
          <ContentList contents={data.items} />
          <ContentPagination meta={data.meta} query={query} />
        </>
      ) : (
        <div className="border-border bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4">
          <p role="alert" className="text-sm font-medium">
            {errorMessage ?? "콘텐츠 목록을 불러오는 중 오류가 발생했습니다."}
          </p>
          <LinkButton href={URLS.CLIENT.CONTENTS} size="sm" variant="outline">
            다시 불러오기
          </LinkButton>
        </div>
      )}
    </section>
  );
}
