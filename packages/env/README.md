# @repo/env

[shared](src/shared.ts)는 실행 모드, [server](src/server.ts)는 DB·인증·메일 설정, [client](src/client.ts)는 공개 가능한 값만 검증합니다. 각 진입점에서 파싱한 값과 타입을 제공합니다.

앱에서는 [Web 설정](../../apps/web/src/config) 또는 [Admin 설정](../../apps/admin/src/config)을 통해 읽습니다. 단독 스크립트는 필요한 환경을 먼저 로드한 다음 서버 모듈을 가져옵니다.

[환경 파일과 로딩 순서](../../docs/06_환경변수.md)
