# @repo/eslint-config

워크스페이스의 `eslint.config.js`에서 필요한 flat config 배열을 조합합니다. [Web](../../apps/web/eslint.config.js)과 [Node 패키지](../playwright-config/eslint.config.js)가 사용 예입니다.

| 가져올 경로 | 대상 |
| --- | --- |
| `@repo/eslint-config/base` | 공통 규칙 `baseConfig` |
| `@repo/eslint-config/nextjs` | Next.js 앱 |
| `@repo/eslint-config/react-internal` | React 라이브러리 |
| `@repo/eslint-config/node` | Node 패키지와 도구 |
| `@repo/eslint-config/test` | 테스트 파일에 추가하는 규칙 |

변경 후 `pnpm lint`와 [의존성 경계 검사](../../docs/05_의존성_경계.md)를 함께 확인합니다.
