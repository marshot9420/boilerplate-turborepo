# @repo/core

앱이나 도메인에 의존하지 않는 계약과 순수 함수를 [하위 경로](package.json)별로 가져옵니다.

| 경로 | 예시 |
| --- | --- |
| `@repo/core/result` · `/errors` | `Result`, `success`, `failure`, `AppError` |
| `@repo/core/action` | `ActionResult`, [executeFormAction](src/action/execute-form-action.ts) |
| `@repo/core/input` · `/parse` · `/validation` | 빈 값 정규화, JSON 폼 파싱, Zod 필드 오류 변환 |
| `@repo/core/query` · `/pagination` | `ListQuery`, `getSearchParam`, `buildPaginationMeta` |
| `@repo/core/format` · `/resolve` · `/logger` | 날짜·숫자 형식, 오류 메시지 선택, 서버 로그 |

[서버 액션](../../docs/09_서버_액션.md) · [도메인 결과 처리](../../docs/08_도메인_레이어.md)
