import { randomUUID } from "node:crypto";

import { requirePageUser } from "@/shared/auth";
import { CreateInquiryView } from "@/views/inquiry";

export const metadata = { title: "문의하기", robots: { index: false, follow: false } };

export default async function CreateInquiryPage() {
  await requirePageUser();
  return <CreateInquiryView requestId={randomUUID()} />;
}
