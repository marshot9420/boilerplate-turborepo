"use client";

import { useRouter } from "next/navigation";

import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import type { ActionResult } from "@repo/core/action";
import { getFieldError, getFormError } from "@repo/design-system/form";
import { toastActionResult } from "@repo/design-system/toast";
import {
  Alert,
  AlertDescription,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Separator,
  Textarea,
} from "@repo/design-system/web";
import { CONTENT, type ContentDetailResponse } from "@repo/domain/content/client";

import { UpdateContentSubmitButton } from "../update-content-submit-button";

const subscribeToHydration = () => () => undefined;
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export type UpdateContentFormState = ActionResult<ContentDetailResponse> | null;

export type UpdateContentFormAction = (
  prevState: UpdateContentFormState,
  formData: FormData,
) => Promise<ActionResult<ContentDetailResponse>>;

export interface UpdateContentFormProps {
  content: ContentDetailResponse;
  action: UpdateContentFormAction;
  initialState?: UpdateContentFormState;
  successHref?: string;
}

function createDescribedBy(...ids: Array<string | false | null | undefined>) {
  const describedBy = ids.filter(Boolean).join(" ");

  return describedBy || undefined;
}

export default function UpdateContentForm({
  content,
  action,
  initialState = null,
  successHref,
}: UpdateContentFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const hydrated = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);

  const titleId = useId();
  const titleCounterId = useId();
  const titleDescriptionId = useId();
  const titleErrorId = useId();

  const contentId = useId();
  const contentCounterId = useId();
  const contentDescriptionId = useId();
  const contentErrorId = useId();

  const [title, setTitle] = useState(content.title);
  const [body, setBody] = useState(content.content);

  const titleError = getFieldError(state, "title");
  const bodyError = getFieldError(state, "content");
  const formError = getFormError(state);

  useEffect(() => {
    if (!state) {
      return;
    }

    toastActionResult(state);
    if (!state.ok) {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (invalid ?? formRef.current?.querySelector<HTMLElement>('[role="alert"]'))?.focus();
      return;
    }

    if (successHref) {
      router.replace(successHref);
    }
  }, [router, state, successHref]);

  return (
    <form ref={formRef} noValidate aria-busy={pending} action={formAction} className="space-y-6">
      <input type="hidden" name="id" value={content.id} />

      {formError ? (
        <Alert tone="danger" role="alert" tabIndex={-1}>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <Field>
        <div className="flex items-end justify-between gap-3">
          <FieldLabel htmlFor={titleId}>제목</FieldLabel>

          <FieldDescription id={titleCounterId} size="sm" className="shrink-0 tabular-nums">
            {title.length}/{CONTENT.TITLE.MAX_LENGTH}
          </FieldDescription>
        </div>

        <Input
          id={titleId}
          name="title"
          value={title}
          readOnly={pending}
          type="text"
          required
          maxLength={CONTENT.TITLE.MAX_LENGTH}
          disabled={!hydrated}
          placeholder="콘텐츠 제목을 입력해 주세요."
          aria-invalid={titleError ? true : undefined}
          aria-describedby={createDescribedBy(
            titleCounterId,
            titleDescriptionId,
            titleError && titleErrorId,
          )}
          data-invalid={titleError ? "true" : undefined}
          onChange={(event) => {
            setTitle(event.currentTarget.value);
          }}
        />

        <FieldDescription id={titleDescriptionId}>
          제목은 {CONTENT.TITLE.MAX_LENGTH}자 이하로 입력해 주세요.
        </FieldDescription>

        {titleError ? <FieldError id={titleErrorId}>{titleError}</FieldError> : null}
      </Field>

      <Field>
        <div className="flex items-end justify-between gap-3">
          <FieldLabel htmlFor={contentId}>본문</FieldLabel>

          <FieldDescription id={contentCounterId} size="sm" className="shrink-0 tabular-nums">
            {body.length}자
          </FieldDescription>
        </div>

        <Textarea
          id={contentId}
          name="content"
          value={body}
          readOnly={pending}
          required
          disabled={!hydrated}
          placeholder="콘텐츠 본문을 입력해 주세요."
          resize="none"
          className="min-h-60 resize-none"
          aria-invalid={bodyError ? true : undefined}
          aria-describedby={createDescribedBy(
            contentCounterId,
            contentDescriptionId,
            bodyError && contentErrorId,
          )}
          data-invalid={bodyError ? "true" : undefined}
          onChange={(event) => {
            setBody(event.currentTarget.value);
          }}
        />

        <FieldDescription id={contentDescriptionId}>
          수정 후 저장하면 기존 콘텐츠에 바로 반영됩니다.
        </FieldDescription>

        {bodyError ? <FieldError id={contentErrorId}>{bodyError}</FieldError> : null}
      </Field>

      <Separator spacing="md" />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <UpdateContentSubmitButton disabled={!hydrated} className="w-full sm:w-auto" />
      </div>
    </form>
  );
}
