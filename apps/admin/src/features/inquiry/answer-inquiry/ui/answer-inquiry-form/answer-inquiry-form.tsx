"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";

import type { ActionResult } from "@repo/core/action";
import {
  Button,
  Card,
  ConfirmDialog,
  ConfirmDialogTrigger,
  ConfirmDialogContent,
  ConfirmDialogHeader,
  ConfirmDialogTitle,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogAction,
  ConfirmDialogCancel,
  Field,
  FieldLabel,
  FieldError,
  LinkButton,
  Textarea,
} from "@repo/design-system/admin";
import { getFieldError, getFormError } from "@repo/design-system/form";
import { INQUIRY, type InquiryReceipt } from "@repo/domain/inquiry/client";

import { URLS } from "@/constants";

interface AnswerInquiryFormProps {
  inquiryId: string;
  action: (
    previous: ActionResult<InquiryReceipt> | null,
    form: FormData,
  ) => Promise<ActionResult<InquiryReceipt>>;
}

export default function AnswerInquiryForm({ inquiryId, action }: AnswerInquiryFormProps) {
  const [answer, setAnswer] = useState("");
  const [state, submit, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();
  const answerError = getFieldError(state, "answer");
  const error = getFieldError(state, "id") ?? getFormError(state);
  const conflict = state && !state.ok && state.code === "INQUIRY_CONFLICT";

  useEffect(() => {
    if (state && !state.ok)
      form.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"][tabindex]')
        ?.focus();
  }, [state]);

  return (
    <Card className="p-5 sm:p-7">
      {state?.ok ? (
        <p role="status">답변을 등록했습니다.</p>
      ) : (
        <form
          noValidate
          ref={form}
          action={submit}
          aria-busy={pending}
          className="space-y-4"
          autoComplete="off"
        >
          <input type="hidden" name="id" value={inquiryId} />
          <Field>
            <FieldLabel htmlFor={id}>운영자 답변</FieldLabel>
            <Textarea
              id={id}
              name="answer"
              value={answer}
              onChange={(e) => setAnswer(e.currentTarget.value)}
              readOnly={pending}
              required
              resize="none"
              maxLength={INQUIRY.ANSWER_MAX}
              className="min-h-44 resize-none"
              aria-invalid={Boolean(answerError)}
              aria-describedby={answerError ? id + "-error" : id + "-hint"}
            />
            <p className="text-muted-foreground text-sm" id={id + "-hint"}>
              등록 후 수정할 수 없습니다. 최대 {INQUIRY.ANSWER_MAX.toLocaleString("ko-KR")}자까지
              입력하세요.
            </p>
            {answerError && <FieldError id={id + "-error"}>{answerError}</FieldError>}
          </Field>
          {error && (
            <p role="alert" tabIndex={-1} className="text-destructive text-sm">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            {conflict ? (
              <LinkButton href={URLS.CLIENT.INQUIRY_DETAIL(inquiryId)} variant="outline">
                최신 내용 확인
              </LinkButton>
            ) : (
              <ConfirmDialog>
                <ConfirmDialogTrigger asChild>
                  <Button type="button" disabled={!answer.trim() || pending}>
                    {pending ? "등록 중…" : "답변 등록"}
                  </Button>
                </ConfirmDialogTrigger>
                <ConfirmDialogContent>
                  <ConfirmDialogHeader>
                    <ConfirmDialogTitle>답변을 등록할까요?</ConfirmDialogTitle>
                    <ConfirmDialogDescription>
                      작성자가 즉시 확인할 수 있으며 추가 답변이나 수정은 할 수 없습니다.
                    </ConfirmDialogDescription>
                  </ConfirmDialogHeader>
                  <p className="bg-muted max-h-48 overflow-auto rounded-md p-3 text-sm wrap-anywhere whitespace-pre-wrap">
                    {answer}
                  </p>
                  <ConfirmDialogFooter>
                    <ConfirmDialogCancel type="button">취소</ConfirmDialogCancel>
                    <ConfirmDialogAction
                      type="button"
                      onClick={() => form.current?.requestSubmit()}
                    >
                      등록하기
                    </ConfirmDialogAction>
                  </ConfirmDialogFooter>
                </ConfirmDialogContent>
              </ConfirmDialog>
            )}
          </div>
        </form>
      )}
    </Card>
  );
}
