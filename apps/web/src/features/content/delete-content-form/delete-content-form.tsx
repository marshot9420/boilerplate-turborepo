"use client";

import { useRouter } from "next/navigation";

import { useActionState, useEffect, useRef } from "react";

import type { ActionResult } from "@repo/core/action";
import { getFormError } from "@repo/design-system/form";
import { toastActionResult } from "@repo/design-system/toast";
import {
  Alert,
  AlertDescription,
  Button,
  ConfirmDialog,
  ConfirmDialogTrigger,
  ConfirmDialogContent,
  ConfirmDialogHeader,
  ConfirmDialogTitle,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogCancel,
  ConfirmDialogAction,
} from "@repo/design-system/web";
import type { ContentDetailResponse } from "@repo/domain/content/client";

import { DeleteContentSubmitButton } from "../delete-content-submit-button";

export type DeleteContentFormState = ActionResult<ContentDetailResponse> | null;

export type DeleteContentFormAction = (
  prevState: DeleteContentFormState,
  formData: FormData,
) => Promise<ActionResult<ContentDetailResponse>>;

export interface DeleteContentFormProps {
  contentId: string;
  action: DeleteContentFormAction;
  initialState?: DeleteContentFormState;
  successHref?: string;
  confirmMessage?: string;
  className?: string;
  buttonClassName?: string;
}

export default function DeleteContentForm({
  contentId,
  action,
  initialState = null,
  successHref,
  confirmMessage = "정말 이 콘텐츠를 삭제하시겠습니까?",
  className,
  buttonClassName,
}: DeleteContentFormProps) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(action, initialState);

  const formError = getFormError(state);

  useEffect(() => {
    if (!state) {
      return;
    }

    toastActionResult(state);

    if (!state.ok) {
      form.current?.querySelector<HTMLElement>('[role="alert"]')?.focus();
    }
    if (state.ok && successHref) {
      router.replace(successHref);
    }
  }, [router, state, successHref]);

  return (
    <form ref={form} noValidate aria-busy={pending} action={formAction} className={className}>
      <input type="hidden" name="id" value={contentId} />

      {formError ? (
        <Alert tone="danger" role="alert" tabIndex={-1} className="mb-3">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      {confirmMessage ? (
        <ConfirmDialog>
          <ConfirmDialogTrigger asChild>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className={buttonClassName}
              disabled={pending || Boolean(state?.ok)}
            >
              {pending ? "삭제 중…" : "콘텐츠 삭제"}
            </Button>
          </ConfirmDialogTrigger>
          <ConfirmDialogContent>
            <ConfirmDialogHeader>
              <ConfirmDialogTitle>콘텐츠 삭제</ConfirmDialogTitle>
              <ConfirmDialogDescription>
                {confirmMessage} 삭제 후에는 목록과 상세 화면에서 볼 수 없습니다.
              </ConfirmDialogDescription>
            </ConfirmDialogHeader>
            <ConfirmDialogFooter>
              <ConfirmDialogCancel type="button">취소</ConfirmDialogCancel>
              <ConfirmDialogAction
                type="button"
                tone="danger"
                disabled={pending}
                onClick={() => form.current?.requestSubmit()}
              >
                삭제
              </ConfirmDialogAction>
            </ConfirmDialogFooter>
          </ConfirmDialogContent>
        </ConfirmDialog>
      ) : (
        <DeleteContentSubmitButton
          size="sm"
          className={buttonClassName}
          disabled={Boolean(state?.ok)}
        />
      )}
    </form>
  );
}
