# Claude Code

[CLAUDE.md](../CLAUDE.md)는 작업 진입점입니다. 프로젝트별 구조와 검증은 [문서 가이드](00_문서_가이드.md)에서 찾습니다.

## 저장소에 포함된 설정

- [.claude/settings.json](../.claude/settings.json)은 읽기·수정·셸 명령의 허용, 확인, 차단 범위를 정의합니다. 로컬 환경 파일을 읽거나 잠금 파일과 기존 마이그레이션을 수동 편집하지 않습니다.
- 개인 지침은 [CLAUDE.local.example.md](../CLAUDE.local.example.md)를 참고해 `CLAUDE.local.md`에, 개인 설정은 [로컬 설정 예제](../.claude/settings.local.example.json)를 참고해 `.claude/settings.local.json`에 둡니다. 둘 다 Git에서 제외됩니다. 여기에 비밀값을 넣지 않습니다.
- [스킬](../.claude/skills)은 `/implement-feature`, `/review-code`, `/write-tests`, `/update-docs`입니다. [에이전트](../.claude/agents)는 각각 구조 검토, 코드 리뷰, 테스트 작성, 문서 정리를 지원합니다.

## 요청 예시

```txt
/review-code Web 콘텐츠 수정 액션에서 로그인하지 않은 사용자와
다른 작성자의 요청을 어떻게 처리하는지 검토해 줘.
코드를 바꾸지 말고 관련 파일, 누락된 검증과 재현 조건을 알려 줘.
```

작업 전에 적용되는 설정을 확인하고, 환경별 예외는 개인 설정에서 관리합니다. 공통 구조나 명령을 바꾸면 해당 기준 문서와 스킬의 참조를 확인합니다.
