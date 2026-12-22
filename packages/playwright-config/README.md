# @repo/playwright-config

[Web](../../apps/web/playwright.config.ts)과 [Admin](../../apps/admin/playwright.config.ts)의 E2E 공통 설정입니다.

1. `loadPlaywrightEnv()`를 호출한 뒤 포트와 기본 URL을 읽습니다.
2. `defineNextAppE2EConfig`에 `baseURL`, `devCommand`, `ciCommand`를 전달합니다. 옵션 타입은 `NextAppE2EConfigOptions`입니다.
3. 테스트용 세션 준비와 추가 서버 등 각 앱의 요구사항을 앱 설정에 합칩니다.

`loadLocalDemoEnv()`는 [구매자 데모](../../docs/24_구매자_안내.md#소셜-키-없이-둘러보기) 전용입니다. 로컬 DB 대상만 허용하고 일반 E2E 설정을 다시 덮어쓰지 않도록 Next 실행 환경을 고정합니다.

실행 전 [전용 환경](../../docs/06_환경변수.md)과 [DB 변경 범위](../../docs/12_테스트_전략.md#e2e)를 확인하세요.
