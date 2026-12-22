# @repo/domain

[콘텐츠](src/content), [사용자](src/user), [대시보드](src/dashboard), [문의](src/inquiry)의 입력·응답 형식과 권한, 서비스를 제공합니다.

```ts
import { ContentListQuery } from "@repo/domain/content/client";
import { getContentsService } from "@repo/domain/content/server";
```

`/client`에는 브라우저에서 사용 가능한 계약을, `/server`에는 서버 전용 판단과 처리 로직을 공개합니다. [Web 목록](../../apps/web/src/app/contents/page.tsx)에서 쿼리 검증과 결과 처리를 확인하세요.

예를 들어 `/contents?sort=TITLE&order=asc&limit=10`은 공개 글을 제목 오름차순으로 10개씩 보여 줍니다. 정렬값이 같으면 ID 내림차순으로 순서를 정합니다. Web의 공개 상태 제한은 URL에서 변경할 수 없습니다.

[서비스 작성 기준](../../docs/08_도메인_레이어.md) · [도메인 생성](../../docs/14_코드_생성기.md)
