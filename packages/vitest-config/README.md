# @repo/vitest-config

Vitest의 `mergeConfig`로 공통 설정과 로컬 별칭·경로를 합칩니다.

| 실행 환경 | 기본 테스트 | 통합 테스트 |
| --- | --- | --- |
| Node | [node](node.ts) | [node-integration](node-integration.ts) |
| React · jsdom | [react](react.ts) | [react-integration](react-integration.ts) |

[Web 기본 설정](../../apps/web/vitest.config.ts)은 `@repo/vitest-config/react`, [통합 설정](../../apps/web/vitest.integration.config.ts)은 `@repo/vitest-config/react-integration`을 사용합니다. 공통 설정에서 [테스트 환경 로더](setup/load-test-env.ts)와 [서버 전용 모듈 대역](setup/server-only.ts)을 확인하세요.

테스트 분류와 전용 DB 준비는 [테스트 전략](../../docs/12_테스트_전략.md)을 따릅니다.
