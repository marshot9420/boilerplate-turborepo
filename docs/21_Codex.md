# Codex

[AGENTS.md](../AGENTS.md)에서 시작해 [작업별 문서](00_문서_가이드.md)를 선택합니다. 전체 저장소를 설명하는 긴 프롬프트 대신 바꿀 동작과 유지할 조건을 전달하세요.

| 위치 | 역할 |
| --- | --- |
| [.codex/config.toml](../.codex/config.toml) | 작업 공간 쓰기, 네트워크 제한, 승인과 에이전트 설정 |
| [.codex/rules/default.rules](../.codex/rules/default.rules) | 설치·DB 변경·커밋 확인 및 푸시·파괴적 정리·배포 명령 차단 |
| [.agents/skills](../.agents/skills) | 반복 작업의 절차와 확인 항목 |
| [.codex/agents](../.codex/agents) | 별도 검토나 독립적인 테스트·문서 작업에 쓸 역할 |

개발 서버는 Web과 Admin에 Next.js 버전에 맞는 [프레임워크 안내](https://nextjs.org/docs/app/api-reference/config/next-config-js/agentRules)와 [업데이트 안내](https://nextjs.org/docs/app/api-reference/config/next-config-js/agentUpgrade)를 담은 `AGENTS.md`를 만듭니다. 두 자동 생성 파일은 Git에서 제외합니다. 공통 지침은 루트에서 관리하고, Next.js 동작은 해당 앱의 `node_modules/next/dist/docs/`에서 확인하세요.

## 스킬 선택

- `$implement-feature` — 메인 Codex가 유사 기능을 찾아 구현과 검증을 진행합니다.
- `$review-code` — 변경으로 생긴 결함, 경계 위반, 누락된 테스트를 검토합니다.
- `$write-tests` — 변경 동작에 맞는 테스트를 작성합니다.
- `$update-docs` — 실제 명령과 공개 API를 확인하고 해당 문서만 갱신합니다.

```txt
$implement-feature Web 콘텐츠 등록 폼에서 제출 중 다시 누르지 못하게 해 줘.
기존 서버 권한과 오류 응답은 유지해. 키보드 제출과 실패 후 재시도도
관련 컴포넌트 테스트로 확인하고 실행 결과를 알려 줘.
```

통상적인 구현은 메인에서 진행합니다. 독립 검토가 필요할 때만 읽기 전용 `architect`·`code-reviewer`, 테스트용 `test-writer`, 문서용 `docs-maintainer`를 선택합니다. 결과는 메인에서 재검토합니다. 개인 모델과 실행 환경은 저장소 공통 설정에 고정하지 않습니다.
