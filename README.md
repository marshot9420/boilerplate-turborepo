# boilerplate-turborepo

사용자용 [Web](apps/web)과 관리자용 [Admin](apps/admin)을 함께 개발하는 Next.js 풀스택 보일러플레이트입니다. ‘작업 노트’ 예제에서 소셜 로그인, 글 작성·수정·삭제, 프로필, 운영 대시보드와 1:1 문의·답변을 확인할 수 있습니다. 두 앱은 PostgreSQL, 도메인 규칙과 디자인 시스템을 공유합니다.

[처음 설치하기](docs/15_프로젝트_초기화.md) · [작업별 문서](docs/00_문서_가이드.md) · [저장소 구조](docs/03_프로젝트_구조.md) · [명령어](docs/16_개발_워크플로우.md)

ZIP을 받았다면 [구매자 안내](docs/24_구매자_안내.md)와 [이용허락](LICENSE)부터 확인하세요.

## 먼저 실행해 보기

[Node.js 24와 pnpm 11](docs/02_기본설정.md)을 준비하고 저장소 루트에서 실행하세요. **프로젝트 이름과 패키지 스코프를 바꿀 계획이면 설치 전에 [새 프로젝트 초기화](docs/15_프로젝트_초기화.md#새-프로젝트로-시작하기)를 먼저 진행하세요.**

```bash
pnpm install --frozen-lockfile
pnpm setup:env
pnpm db:generate
pnpm check
pnpm test
```

여기까지는 실행 중인 DB나 외부 서비스 키가 필요 없습니다. `setup:env`는 누락된 로컬 환경 파일만 만들고 기존 값을 보존합니다. UI만 확인하려면 `pnpm --filter @repo/design-system storybook`으로 [Storybook](http://localhost:6006)을 여세요.

소셜 앱을 등록하기 전에 회원과 관리자 화면을 함께 보려면 [로컬 데모](docs/24_구매자_안내.md#소셜-키-없이-둘러보기)를 실행하세요. 전용 PostgreSQL DB와 Chromium을 준비하면 `pnpm demo`로 두 창이 열립니다.

### 두 앱 실행하기

[로컬 PostgreSQL 준비](docs/07_데이터베이스.md#로컬-postgresql-준비) 후 `DATABASE_URL`과 `DIRECT_URL`이 모두 **새 개발 DB**를 가리키는지 확인하세요. 다음 첫 두 명령은 DB를 변경합니다.

```bash
pnpm db:push
pnpm db:seed  # 예제 데이터가 필요한 경우만
pnpm dev
```

- [Web 콘텐츠 목록](http://localhost:3000/contents)에서 공개 글 또는 빈 화면을 확인하세요.
- [Admin 로그인](http://localhost:3001/login)에는 설정한 로그인 방식만 나타납니다. [OAuth 연결과 첫 관리자 준비](packages/auth/README.md)는 별도로 진행하세요.

실제 서비스로 배포할 때는 [두 앱 배포와 인수](docs/23_배포와_인수.md)를 따르세요.

## AI와 첫 변경하기

Codex는 [AGENTS.md](AGENTS.md), Claude Code는 [CLAUDE.md](CLAUDE.md)에서 시작합니다. 예를 들어 아래 요청은 DB 없이도 확인할 수 있습니다.

> Web의 /contents 목록이 비어 있을 때 설명을 “첫 번째 글을 기다리고 있어요.”로 바꿔 줘.
> 조회 오류 문구와 Admin 화면은 유지해. ContentEmpty의 기존 테스트와 Story를 확인하고
> 관련 테스트를 실행한 뒤 변경 파일과 검증 결과를 알려 줘.

결과는 [ContentEmpty](apps/web/src/entities/content/ui/content-empty)와 `pnpm --filter web test content-empty`로 확인할 수 있습니다. 새 기능을 요청할 때는 [작업 요청 양식](docs/00_문서_가이드.md#ai에-작업-요청하기)에 권한과 실패 조건을 적어 주세요.
