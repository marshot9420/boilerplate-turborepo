import Link from "next/link";

import { LinkButton } from "@repo/design-system/web";
import type { ContentListResponse } from "@repo/domain/content/client";

import { URLS } from "@/constants";
import { formatContentDate } from "@/entities/content";

import Notebook from "./notebook";

interface HomeViewProps {
  data?: ContentListResponse;
}

export default function HomeView({ data }: HomeViewProps) {
  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="bg-accent text-accent-foreground grid items-center overflow-hidden rounded-2xl md:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10 px-6 pt-8 sm:px-10 sm:pt-10 md:py-12 lg:px-14 lg:py-16">
          <h1 className="text-[clamp(1.75rem,4.2vw,3.5rem)] leading-[1.2] font-extrabold tracking-[-0.055em] break-keep">
            오늘 만든 것,
            <br />
            <span className="text-primary">어떻게 만들었나요?</span>
          </h1>
          <p className="text-muted-foreground mt-5 max-w-sm leading-7 break-keep">
            작은 시도부터 첫 출시까지, 만드는 사람들이 서로의 작업 과정을 나누는 곳입니다.
          </p>
          <div className="mt-7 flex flex-wrap gap-2 sm:gap-3">
            <LinkButton href={URLS.CLIENT.CONTENTS} className="px-4 font-semibold sm:px-5">
              콘텐츠 둘러보기 <span aria-hidden="true">→</span>
            </LinkButton>
            <LinkButton
              variant="outline"
              href={URLS.CLIENT.CREATE_CONTENT}
              className="px-4 font-semibold sm:px-5"
            >
              글 쓰기
            </LinkButton>
          </div>
        </div>
        <Notebook />
      </section>

      <section aria-labelledby="latest">
        <div className="border-foreground flex items-center justify-between gap-2 border-b-2 pb-3">
          <h2 id="latest" className="text-xl font-bold tracking-tight sm:text-2xl">
            새로 올라온 글
          </h2>
          <Link
            href={URLS.CLIENT.CONTENTS}
            className="text-primary py-3 text-sm font-semibold hover:underline"
          >
            전체 보기
            {data ? (
              <span className="ml-1 tabular-nums">
                {data.meta.totalCount.toLocaleString("ko-KR")}
              </span>
            ) : null}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        {!data ? (
          <div className="flex flex-wrap items-center justify-between gap-4 py-8">
            <p role="alert">새 글을 불러오지 못했습니다.</p>
            <LinkButton href={URLS.CLIENT.HOME} variant="outline">
              다시 불러오기
            </LinkButton>
          </div>
        ) : data.items.length ? (
          <ol className="divide-border border-border divide-y border-b">
            {data.items.map((item, index) => (
              <li key={item.id}>
                <Link
                  href={URLS.CLIENT.CONTENTS_DETAIL(item.id)}
                  className="group hover:bg-muted/50 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-7 sm:px-2"
                >
                  <span
                    aria-hidden="true"
                    className="text-primary row-span-2 font-mono text-sm font-medium sm:row-span-1"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="group-hover:text-primary font-semibold tracking-tight wrap-anywhere break-keep sm:text-lg">
                    {item.title}
                  </span>
                  <time
                    className="text-muted-foreground col-start-2 text-sm tabular-nums sm:col-start-3"
                    dateTime={item.createdAt}
                  >
                    {formatContentDate(item.createdAt)}
                  </time>
                  <span
                    className="text-primary col-start-3 row-span-2 row-start-1 text-lg sm:col-start-4 sm:row-span-1"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-muted-foreground py-10 text-center">
            아직 공개된 글이 없습니다. 첫 작업 노트를 남겨 보세요.
          </p>
        )}
      </section>
    </div>
  );
}
