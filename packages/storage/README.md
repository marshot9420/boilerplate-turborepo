# @repo/storage

`@repo/storage`는 타입과 오류를, `@repo/storage/server`는 [서비스](src/storage-service.ts)와 [제공자](src/providers)를 공개합니다.

```ts
import { createStorageServiceFromConfig } from "@repo/storage/server";

const storage = createStorageServiceFromConfig({ provider: "in-memory" });
```

기본 구현은 인스턴스 메모리에만 저장합니다. 재시작하면 사라지고 다른 인스턴스와 공유되지 않습니다. 운영에 쓰려면 실제 저장소용 `StorageProvider`를 구현해 `createStorageService({ provider })`에 주입하고 접근 정책과 서명 URL 동작을 검증하세요.

[파일 업로드 검토](../../docs/17_보안_및_운영_기본정책.md#서비스에-맞춰-추가할-운영-대책)
