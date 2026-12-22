"use client";

import { useRouter } from "next/navigation";

import { useActionState, useEffect, useId, useRef, useState } from "react";

import type { ActionResult } from "@repo/core/action";
import { getFieldError, getFormError } from "@repo/design-system/form";
import { toastActionResult } from "@repo/design-system/toast";
import {
  Button,
  Field,
  FieldLabel,
  FieldError,
  Input,
  LinkButton,
  Textarea,
} from "@repo/design-system/web";
import { INQUIRY, type InquiryReceipt } from "@repo/domain/inquiry/client";

import { URLS } from "@/constants";

interface CreateInquiryFormProps {
  requestId: string;
  action: (
    previous: ActionResult<InquiryReceipt> | null,
    form: FormData,
  ) => Promise<ActionResult<InquiryReceipt>>;
}

export default function CreateInquiryForm({ requestId, action }: CreateInquiryFormProps) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [state, submit, pending] = useActionState(action, null);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const titleId = useId();
  const messageId = useId();
  const titleError = getFieldError(state, "title");
  const messageError = getFieldError(state, "message");
  const error = getFieldError(state, "requestId") ?? getFormError(state);
  const busy = pending || Boolean(state?.ok);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toastActionResult(state);
      router.replace(URLS.CLIENT.INQUIRY_DETAIL(state.data.id));
    } else {
      form.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"][tabindex]')
        ?.focus();
    }
  }, [router, state]);

  return (
    <form
      noValidate
      ref={form}
      aria-busy={pending}
      action={submit}
      className="space-y-6"
      autoComplete="off"
    >
      <input type="hidden" name="requestId" value={requestId} />
      <Field>
        <FieldLabel htmlFor={titleId}>제목</FieldLabel>
        <Input
          id={titleId}
          name="title"
          value={title}
          onChange={(e) => setTitle(e.currentTarget.value)}
          maxLength={INQUIRY.TITLE_MAX}
          required
          readOnly={busy}
          placeholder="어떤 도움이 필요하신가요?"
          aria-invalid={Boolean(titleError)}
          aria-describedby={titleError ? titleId + "-error" : undefined}
        />
        {titleError && <FieldError id={titleId + "-error"}>{titleError}</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor={messageId}>문의 내용</FieldLabel>
        <Textarea
          id={messageId}
          name="message"
          value={message}
          onChange={(e) => setMessage(e.currentTarget.value)}
          maxLength={INQUIRY.MESSAGE_MAX}
          required
          readOnly={busy}
          resize="none"
          className="min-h-48 resize-none"
          aria-invalid={Boolean(messageError)}
          aria-describedby={messageError ? messageId + "-error" : messageId + "-count"}
        />
        <span
          id={messageId + "-count"}
          className="text-muted-foreground text-right text-xs tabular-nums"
        >
          {message.length} / {INQUIRY.MESSAGE_MAX}자
        </span>
        {messageError && <FieldError id={messageId + "-error"}>{messageError}</FieldError>}
      </Field>
      {error && (
        <p role="alert" tabIndex={-1} className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <LinkButton variant="outline" href={URLS.CLIENT.INQUIRIES} disabled={busy}>
          목록으로
        </LinkButton>
        <Button type="submit" disabled={busy}>
          {busy ? "접수 중…" : "문의 등록"}
        </Button>
      </div>
    </form>
  );
}
