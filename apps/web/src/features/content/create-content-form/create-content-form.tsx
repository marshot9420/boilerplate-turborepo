"use client";

import { useRouter } from "next/navigation";

import { useActionState, useEffect, useId, useRef, useState } from "react";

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

import { CreateContentSubmitButton } from "../create-content-submit-button";

export type CreateContentFormState = ActionResult<ContentDetailResponse> | null;

export type CreateContentFormAction = (
  prevState: CreateContentFormState,
  formData: FormData,
) => Promise<ActionResult<ContentDetailResponse>>;

export interface CreateContentFormProps {
  action: CreateContentFormAction;
  initialState?: CreateContentFormState;

  /**
   * 성공 후 고정 경로로 이동할 때 사용합니다.
   * 예: "/contents"
   */
  successHref?: string;

  /**
   * 성공 후 생성된 콘텐츠 상세 페이지로 이동할 때 사용합니다.
   * 예: "/contents" -> "/contents/{createdContentId}"
   */
  createdContentHrefPrefix?: string;
}

function createDescribedBy(...ids: Array<string | false | null | undefined>) {
  const describedBy = ids.filter(Boolean).join(" ");

  return describedBy || undefined;
}

function joinPath(pathname: string, segment: string) {
  const normalizedPathname = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  return `${normalizedPathname}/${segment}`;
}

function resolveSuccessHref(params: {
  successHref: string | undefined;
  createdContentHrefPrefix: string | undefined;
  content: ContentDetailResponse;
}) {
  if (params.successHref) {
    return params.successHref;
  }

  if (params.createdContentHrefPrefix) {
    return joinPath(params.createdContentHrefPrefix, params.content.id);
  }

  return undefined;
}

export default function CreateContentForm({
  action,
  initialState = null,
  successHref,
  createdContentHrefPrefix,
}: CreateContentFormProps) {
  const router = useRouter();

  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);

  const titleId = useId();
  const titleCounterId = useId();
  const titleDescriptionId = useId();
  const titleErrorId = useId();

  const contentId = useId();
  const contentCounterId = useId();
  const contentDescriptionId = useId();
  const contentErrorId = useId();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [state, formAction, pending] = useActionState(
    async (previous: CreateContentFormState, data: FormData) => {
      const result = await action(previous, data);
      if (result.ok) {
        setTitle("");
        setBody("");
      }
      return result;
    },
    initialState,
  );

  const titleError = getFieldError(state, "title");
  const contentError = getFieldError(state, "content");
  const formError = getFormError(state);

  useEffect(() => {
    if (!state) {
      return;
    }

    submitting.current = false;
    toastActionResult(state);
    if (!state.ok) {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      (invalid ?? formRef.current?.querySelector<HTMLElement>('[role="alert"]'))?.focus();
      return;
    }

    const resolvedSuccessHref = resolveSuccessHref({
      successHref,
      createdContentHrefPrefix,
      content: state.data,
    });

    if (resolvedSuccessHref) {
      router.replace(resolvedSuccessHref);
    }
  }, [createdContentHrefPrefix, router, state, successHref]);

  return (
    <form
      noValidate
      aria-busy={pending}
      ref={formRef}
      action={formAction}
      onSubmit={() => {
        submitting.current = true;
      }}
      onReset={() => {
        // React는 실패 결과를 반환한 폼도 초기화한다. 수동 reset만 처리한다.
        if (submitting.current) return;
        setTitle("");
        setBody("");
      }}
      className="space-y-6"
    >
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
          placeholder="콘텐츠 본문을 입력해 주세요."
          resize="none"
          className="min-h-60 resize-none"
          aria-invalid={contentError ? true : undefined}
          aria-describedby={createDescribedBy(
            contentCounterId,
            contentDescriptionId,
            contentError && contentErrorId,
          )}
          data-invalid={contentError ? "true" : undefined}
          onChange={(event) => {
            setBody(event.currentTarget.value);
          }}
        />

        <FieldDescription id={contentDescriptionId}>
          등록하면 누구나 읽을 수 있습니다. 개인 정보는 빼고 작성해 주세요.
        </FieldDescription>

        {contentError ? <FieldError id={contentErrorId}>{contentError}</FieldError> : null}
      </Field>

      <Separator spacing="md" />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <CreateContentSubmitButton
          disabled={pending || Boolean(state?.ok && (createdContentHrefPrefix || successHref))}
          className="w-full sm:w-auto"
        />
      </div>
    </form>
  );
}
