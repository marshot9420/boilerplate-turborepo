# Admin

관리자용 Next.js 앱입니다. [초기 설정](../../docs/15_프로젝트_초기화.md) 후 루트에서 `pnpm --filter admin dev`로 [localhost:3001/login](http://localhost:3001/login)을 엽니다.

- [보호된 화면](src/app/%28protected%29)은 레이아웃과 각 데이터 조회 페이지에서 [requirePageAdmin](src/shared/auth/require-page-admin.ts)으로 세션을 확인합니다. 서버 액션에서도 별도로 관리자 권한을 검사합니다. [첫 관리자 준비](../../packages/auth/README.md#첫-관리자-준비)
- [대시보드](src/views/dashboard)에서 `/users`의 활성 회원과 `/contents`의 공개·숨김 글을 확인합니다. [문의 관리](src/views/inquiry)에서 답변 대기 목록을 선택하고 한 번만 답변합니다.

`pnpm --filter admin test`로 기본 테스트를, `pnpm --filter admin storybook`으로 UI를 확인합니다. [관리자 E2E](e2e/content-moderation.spec.ts)는 Web에서 상태 변경 결과도 확인합니다.
