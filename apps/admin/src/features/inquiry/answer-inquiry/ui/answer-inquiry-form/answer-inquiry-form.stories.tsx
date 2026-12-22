import type { Meta, StoryObj } from "@repo/storybook-config/nextjs";

import AnswerInquiryForm from "./answer-inquiry-form";

const meta = {
  title: "Features/Inquiry/AnswerInquiryForm",
  component: AnswerInquiryForm,
  args: {
    inquiryId: "c4b247bb-ceb7-4400-b689-676810fe5970",
    action: async () => ({ ok: true, data: { id: "id" } }),
  },
} satisfies Meta<typeof AnswerInquiryForm>;
export default meta;

type Story = StoryObj<typeof AnswerInquiryForm>;
export const Default: Story = {};
export const Conflict: Story = {
  args: {
    action: async () => ({
      ok: false,
      code: "INQUIRY_CONFLICT",
      message: "이미 답변한 문의입니다.",
    }),
  },
};
