# @repo/scripts

## ZIP 검증

원본 체크아웃에서 Python 3.9 이상으로 `pnpm release:test`를 실행합니다. `pnpm release:package --preview --commit "$(git rev-parse HEAD)" --version 1.0.0`은 [분류 정책](config/release-files.json)의 Git Blob으로 설치 검증용 ZIP을 생성합니다. `--verify 파일명.zip`으로 외부 체크섬, 매니페스트, 고지 및 문서 링크를 검사합니다. 이 명령은 새 프로젝트 초기화 이전의 원본 판매자용입니다.

저장소 루트에서 실행하는 유지보수 도구입니다.

| 작업 | 구현 | 사용 기준 |
| --- | --- | --- |
| 프로젝트명·스코프 변경 | [init-project](src/init-project.ts) · [setup-scope](src/setup-scope.ts) | [초기화](../../docs/15_프로젝트_초기화.md) |
| 누락된 로컬 환경 파일 생성 | [setup-env](src/setup-env.ts) | [환경변수](../../docs/06_환경변수.md) |
| 의존 방향 검사 | [check-boundaries](src/check-boundaries.ts) | [의존성 경계](../../docs/05_의존성_경계.md) |
| 의존성 감사 | [audit-dependencies](src/audit-dependencies.ts) · [정책](src/audit-policy.ts) | [보안 및 운영](../../docs/17_보안_및_운영_기본정책.md#의존성-감사) |
| 개발 데이터·E2E 준비 | [seed](src/seed.ts) · [seed-e2e](src/seed-e2e.ts) · [run-e2e-ui](src/run-e2e-ui.ts) | [DB](../../docs/07_데이터베이스.md) · [테스트](../../docs/12_테스트_전략.md) |

`pnpm --filter @repo/scripts test`로 검증합니다. 설치 전 사용하는 초기화 코드는 Node 내장 모듈만 사용합니다.
