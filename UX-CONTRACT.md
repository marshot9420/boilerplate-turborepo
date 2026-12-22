# 화면 동작 기준

한국어 Web과 Admin에서 기존 동작을 찾을 때 이 표를 사용합니다. 권한과 상태 변경은 [도메인](docs/08_도메인_레이어.md)에서 확인합니다.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
| --- | --- | --- | --- | --- |
| Form | Feature | [폼 도구](packages/design-system/src/form) | 조회는 GET, 변경은 서버 액션 | 잘못된 입력·전송 중·재시도 |
| Select/Listbox | 브라우저 | [관리자 필터](apps/admin/src/features/user) | 기본 select와 키보드 조작 | 상태 필터 링크 |
| Scrollbar | 브라우저 | [공통 스타일](packages/design-system/src/styles/tokens.css) | 문서 세로 스크롤과 표 내부 가로 스크롤 | 320px·키보드 초점 |
| Toast | ToastProvider | [결과 안내](packages/design-system/src/toast) | 즉시 안내와 필드별 오류 | 실패 후 입력 유지 |
| CRUD | 콘텐츠 화면 | [콘텐츠 기능](apps/web/src/features/content) | 작성·수정 후 상세, 삭제 후 목록 | [사용자 흐름](apps/web/e2e/content-flow.spec.ts) |

모바일에서도 제목, 상태와 주요 동작에 접근할 수 있어야 합니다. 삭제는 확인 후 진행하며 취소 시 원래 버튼으로 돌아갑니다. [테스트 실행 방법](docs/12_테스트_전략.md)을 참고하세요.
