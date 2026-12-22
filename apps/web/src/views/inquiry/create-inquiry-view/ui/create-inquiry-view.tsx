import { Card } from "@repo/design-system/web";

import { createInquiryAction } from "@/actions/inquiry";
import { CreateInquiryForm } from "@/features/inquiry";

export default function CreateInquiryView({ requestId }: { requestId: string }) {
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">문의하기</h1>
        <p className="text-muted-foreground text-sm leading-6 break-keep">
          작성자와 관리자만 볼 수 있습니다. 비밀번호나 결제 정보 등 민감한 정보는 적지 마세요.
        </p>
      </header>
      <Card className="p-5 sm:p-7">
        <CreateInquiryForm action={createInquiryAction} requestId={requestId} />
      </Card>
    </section>
  );
}
