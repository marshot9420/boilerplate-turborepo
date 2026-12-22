import Link from "next/link";

import { Badge, Card } from "@repo/design-system/web";
import type { ContentResponse } from "@repo/domain/content/client";

import { URLS } from "@/constants";

import { formatContentDate, getContentStatusLabel } from "../../lib";

interface ContentCardProps {
  content: ContentResponse;
}

export default function ContentCard({ content }: ContentCardProps) {
  return (
    <Link
      href={URLS.CLIENT.CONTENTS_DETAIL(content.id)}
      className="group block h-full rounded-xl"
      aria-label={`${content.title} 상세 보기`}
    >
      <Card variant="default" interactive className="h-full p-5">
        <article className="flex h-full flex-col gap-4">
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <time
                dateTime={content.createdAt}
                className="text-muted-foreground text-xs font-medium"
              >
                {formatContentDate(content.createdAt)}
              </time>

              <Badge variant="outline" size="sm">
                {getContentStatusLabel(content.status)}
              </Badge>
            </div>

            <h2 className="group-hover:text-primary line-clamp-2 text-lg font-semibold tracking-tight wrap-anywhere break-keep">
              {content.title}
            </h2>
          </div>

          <p className="text-primary mt-3 text-sm font-medium">
            글 읽기 <span aria-hidden="true">→</span>
          </p>
        </article>
      </Card>
    </Link>
  );
}
