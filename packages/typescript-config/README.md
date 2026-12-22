# @repo/typescript-config

워크스페이스의 `tsconfig.json`에서 `extends`로 가져옵니다. 예를 들어 [Web](../../apps/web/tsconfig.json)은 `@repo/typescript-config/nextjs.json`을 사용합니다.

- `base.json`에 공통 strict 옵션을 둡니다.
- Next.js는 `nextjs.json`, React 라이브러리는 `react-library.json`, Node 코드는 `node-library.json`을 사용합니다.
- 테스트용 설정은 [test.json](test.json)을 확인합니다. 별칭·입력 경로 등 로컬 파일 구조에 의존하는 값은 소비하는 쪽에서 정합니다.

공통 설정을 변경하면 `pnpm check-types`로 영향을 확인합니다.
