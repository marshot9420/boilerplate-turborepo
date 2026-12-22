import Link from "next/link";

import { LinkButton, StatCard, StatCardTitle, StatCardValue } from "@repo/design-system/admin";
import type { DashboardResponse } from "@repo/domain/dashboard/client";

import { URLS } from "@/constants";
import { ContentStatusBadge, formatContentDate } from "@/entities/content";

interface DashboardViewProps {
  data?: DashboardResponse;
}

export default function DashboardView({ data }: DashboardViewProps) {
  if (!data) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">대시보드</h1>
        <p role="alert">운영 현황을 불러오지 못했습니다.</p>
        <LinkButton href={URLS.CLIENT.HOME} variant="outline">
          다시 불러오기
        </LinkButton>
      </section>
    );
  }

  const stats = [
    {
      label: "활성 회원",
      value: data.activeUsers,
      unit: "명",
      href: `${URLS.CLIENT.USERS}?status=ACTIVE`,
    },
    {
      label: "공개 글",
      value: data.published,
      unit: "개",
      href: `${URLS.CLIENT.CONTENTS}?status=PUBLISHED`,
    },
    {
      label: "숨김 글",
      value: data.hidden,
      unit: "개",
      href: `${URLS.CLIENT.CONTENTS}?status=HIDDEN`,
    },
    {
      label: "답변 대기",
      value: data.pendingInquiries,
      unit: "건",
      href: URLS.CLIENT.INQUIRIES + "?filter=pending",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">대시보드</h1>
      <section aria-labelledby="stats">
        <h2 id="stats" className="sr-only">
          운영 현황
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {stats.map(({ label, value, unit, href }) => (
            <Link prefetch={false} key={label} href={href} className="group rounded-lg">
              <StatCard className="group-hover:border-primary motion-safe:transition-colors">
                <div className="flex items-center justify-between gap-1">
                  <StatCardTitle className="text-sm tracking-normal">{label}</StatCardTitle>
                  <span className="text-primary" aria-hidden="true">
                    ↗
                  </span>
                </div>
                <StatCardValue className="text-2xl font-bold wrap-anywhere tabular-nums sm:text-3xl">
                  {value.toLocaleString("ko-KR")}
                  <span className="ml-1 text-sm font-medium">{unit}</span>
                </StatCardValue>
              </StatCard>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent" className="border-border bg-surface rounded-lg border">
        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <h2 id="recent" className="text-lg font-semibold tracking-tight">
            최근 변경된 글
          </h2>
          <Link
            prefetch={false}
            href={URLS.CLIENT.CONTENTS}
            className="text-primary py-2 text-sm font-semibold hover:underline"
          >
            콘텐츠 관리 <span aria-hidden="true">→</span>
          </Link>
        </div>
        {data.recent.length ? (
          <ul className="divide-border divide-y">
            {data.recent.map(({ id, title, status, updatedAt }) => (
              <li key={id}>
                <Link
                  prefetch={false}
                  className="hover:bg-muted/60 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-5 py-4 text-sm sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-5"
                  href={`${URLS.CLIENT.CONTENTS}/${id}`}
                >
                  <ContentStatusBadge status={status} />
                  <span className="font-medium wrap-anywhere">{title}</span>
                  <time
                    dateTime={updatedAt}
                    className="text-muted-foreground col-start-2 text-xs tabular-nums sm:col-start-3"
                  >
                    {formatContentDate(updatedAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground px-5 py-10 text-center text-sm">
            공개하거나 숨긴 글이 없습니다.
          </p>
        )}
      </section>
    </div>
  );
}
