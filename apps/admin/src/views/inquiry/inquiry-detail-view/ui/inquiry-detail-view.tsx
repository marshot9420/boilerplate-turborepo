import { Badge, Card, LinkButton } from "@repo/design-system/admin";
import type { InquiryDetailResponse, InquiryListQueryInput } from "@repo/domain/inquiry/client";

import { answerInquiryAction } from "@/actions/inquiry";
import { URLS } from "@/constants";
import { AnswerInquiryForm } from "@/features/inquiry";

import { inquiryQueryString } from "../../list-url";

const date = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Seoul",
});

interface InquiryDetailViewProps {
  data?: InquiryDetailResponse;
  error?: string;
  query?: InquiryListQueryInput;
}

export default function InquiryDetailView({ data, error, query }: InquiryDetailViewProps) {
  const backHref = URLS.CLIENT.INQUIRIES + (query ? inquiryQueryString(query) : "");
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <LinkButton href={backHref} size="sm" variant="outline">
        문의 목록으로
      </LinkButton>
      {data ? (
        <>
          <Card className="space-y-5 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={data.answeredAt ? "outline" : "default"}>
                {data.answeredAt ? "답변 완료" : "답변 대기"}
              </Badge>
              <time className="text-muted-foreground text-sm" dateTime={data.createdAt}>
                {date.format(new Date(data.createdAt))}
              </time>
            </div>
            <h1 className="text-2xl font-bold wrap-anywhere">{data.title}</h1>
            <p className="leading-7 wrap-anywhere whitespace-pre-wrap">{data.message}</p>
          </Card>
          {data.answer && data.answeredAt ? (
            <section className="bg-accent text-accent-foreground space-y-4 rounded-xl p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">운영자 답변</h2>
                <time className="text-muted-foreground text-sm" dateTime={data.answeredAt}>
                  {date.format(new Date(data.answeredAt))}
                </time>
              </div>
              <p className="leading-7 wrap-anywhere whitespace-pre-wrap">{data.answer}</p>
            </section>
          ) : (
            <AnswerInquiryForm inquiryId={data.id} action={answerInquiryAction} />
          )}
        </>
      ) : (
        <p role="alert">{error}</p>
      )}
    </section>
  );
}
