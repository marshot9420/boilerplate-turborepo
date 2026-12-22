# @repo/generators

`pnpm generate --help`로 명령을 확인합니다. 옵션, 생성 위치, 기존 파일 처리와 DB 전제는 [코드 생성기](../../docs/14_코드_생성기.md)에 정리되어 있습니다.

- [CLI](src/cli.ts)에서 입력을 분기하고 [유형별 구현](src/generators)에서 파일을 생성합니다.
- [공개 API 갱신](src/utils/barrel.ts) 시 기존 내보내기와 주석을 보존합니다.
- 템플릿 변경 후 `pnpm --filter @repo/generators test`를 실행합니다. 새 복사본에서 생성 결과도 `pnpm format`, `pnpm check`와 대상 테스트로 검증합니다.
