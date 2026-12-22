# Web

사용자용 Next.js 앱입니다. [초기 설정](../../docs/15_프로젝트_초기화.md) 후 루트에서 `pnpm --filter web dev`로 [localhost:3000](http://localhost:3000)을 엽니다.

- [공개 목록과 상세](src/app/contents)에서 콘텐츠를 읽고, 로그인 후 작성·수정할 수 있습니다.
- [내 정보](src/app/me)와 [내 문의](src/app/inquiries)는 로그인해야 합니다. 문의에는 관리자만 답변합니다. [로그인 설정](../../packages/auth/README.md)
- [라우트](src/app) → [화면](src/views) → [사용자 동작](src/features) · [표시](src/entities) 순으로 탐색합니다. 폼 제출은 [액션](src/actions)에서 처리합니다.

`pnpm --filter web test`로 기본 테스트를, `pnpm --filter web storybook`으로 UI를 확인합니다. [브라우저 테스트](../../docs/12_테스트_전략.md#e2e)는 전용 DB가 필요합니다.
