# @repo/design-system

앱별 컴포넌트는 [web](src/web/index.ts) 또는 [admin](src/admin/index.ts)에서 가져옵니다. 공통 기능은 [form](src/form), [toast](src/toast), [hooks](src/hooks), [utils](src/utils)에서 확인합니다.

```tsx
import { Button } from "@repo/design-system/web";
```

루트에서 `pnpm --filter @repo/design-system storybook`으로 [컴포넌트 목록](http://localhost:6006)을 엽니다. `pnpm --filter @repo/design-system test`로 상호작용을 검증합니다.

[스타일과 경계](../../docs/11_디자인_시스템.md) · [Story 작성](../../docs/13_스토리북.md)
