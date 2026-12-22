# @repo/database

[Prisma 스키마](prisma/schema.prisma)와 PostgreSQL 저장소를 관리합니다. [공개 경로](package.json)는 저장 대상별로 구분합니다.

- [콘텐츠](src/content), [운영 현황](src/dashboard), [문의](src/inquiry), [사용자](src/user), [OAuth 계정](src/user-oauth-account), [세션](src/user-session)을 도메인 서비스에서 사용합니다.
- `@repo/database/transaction`은 트랜잭션 실행을 지원합니다. `@repo/database/errors`에서 Prisma 오류를 공통 오류로 매핑합니다.
- `@repo/database/script-client`는 스크립트·테스트 전용입니다. 종료 시 `disconnectScriptPrisma()`를 호출합니다.

[로컬 PostgreSQL·Prisma 명령](../../docs/07_데이터베이스.md) · [통합 테스트](../../docs/12_테스트_전략.md#통합-테스트)
