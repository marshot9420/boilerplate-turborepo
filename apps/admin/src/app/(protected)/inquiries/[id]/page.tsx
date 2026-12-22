import { notFound } from "next/navigation";

import { InquiryIdParam, InquiryListQuery } from "@repo/domain/inquiry/client";
import { getInquiryByIdService, INQUIRY_ERRORS } from "@repo/domain/inquiry/server";

import { requirePageAdmin } from "@/shared/auth";
import { InquiryDetailView } from "@/views/inquiry";

export const metadata = { title: "문의 상세", robots: { index: false, follow: false } };

export default async function InquiryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requirePageAdmin();
  const parsed = InquiryIdParam.safeParse(await params);
  if (!parsed.success) notFound();
  const query = InquiryListQuery.safeParse(await searchParams);
  const result = await getInquiryByIdService(session.user, "admin", parsed.data.id);
  if (!result.ok) {
    if (result.error.code !== INQUIRY_ERRORS.unavailable.code) notFound();
    return <InquiryDetailView error={result.error.message} />;
  }
  return <InquiryDetailView data={result.data} query={query.success ? query.data : undefined} />;
}
