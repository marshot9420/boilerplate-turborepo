# @repo/auth

서버에서 `@repo/auth/server`를 사용합니다. [세션](src/session)은 로그인 상태를, [가드](src/guards)는 페이지와 액션의 진입 권한을, [OAuth](src/oauth)는 제공자 인가·콜백을 처리합니다. `@repo/auth/client`에는 현재 공개 기능이 없습니다.

| 목적 | API |
| --- | --- |
| 선택적 로그인 상태 | `getCurrentAuthSession()` |
| 로그인·관리자 필수 | `requireUser()`, `requireAdmin()` |
| 사용 가능한 로그인 방식 | `getConfiguredOAuthProviderIds()` |
| 인가 시작·콜백 | `createOAuthAuthorizeUrl()`, `handleOAuthCallback()` |

## OAuth callback URL

[환경 설정](../../docs/06_환경변수.md)에 사용할 제공자의 Client ID와 Secret을 함께 입력하고 서버를 다시 시작합니다. 두 값이 모두 비어 있으면 버튼을 숨기며 해당 로그인과 콜백 경로도 거절합니다.

각 제공자 콘솔에 사용하는 앱의 URL을 등록합니다. 배포 시 프로토콜·호스트·포트·경로·끝 슬래시까지 실제 `redirect_uri`에 맞춥니다.

| 제공자 | Web | Admin |
| --- | --- | --- |
| Google | `http://localhost:3000/api/auth/google/callback` | `http://localhost:3001/api/auth/google/callback` |
| Naver | `http://localhost:3000/api/auth/naver/callback` | `http://localhost:3001/api/auth/naver/callback` |
| Kakao | `http://localhost:3000/api/auth/kakao/callback` | `http://localhost:3001/api/auth/kakao/callback` |

[인가 URL 구현](src/oauth/oauth-url.ts)은 Google에 `openid email profile`을 요청합니다. Naver는 별도 scope를 붙이지 않습니다. Kakao는 REST API 키와 해당 시크릿을 사용하고 `profile_nickname`, `profile_image`, `account_email`을 요청합니다. 이메일 동의와 검증이 필요하며 응답에 없는 닉네임·이미지는 `null`로 처리합니다. [카카오 로그인 사전 설정](https://developers.kakao.com/docs/ko/kakaologin/prerequisite) · [동의항목 설정](https://developers.kakao.com/docs/ko/kakaologin/utilize) · [플랫폼 키와 리다이렉트 URI](https://developers.kakao.com/docs/ko/app-setting/app)

## 첫 관리자 준비

1. Web에서 설정한 제공자로 실제 가입합니다. 신규 사용자의 기본 역할은 `USER`입니다.
2. 본인이 관리하는 **개발 DB**에서 `pnpm db:studio`를 열고 사용자 ID와 제공자 연결을 대조합니다. 정확한 계정의 `User.role`만 `ADMIN`으로 변경합니다.
3. Admin에서 로그인해 확인합니다. 운영 권한은 별도의 승인 절차로 관리합니다.

Seed의 `admin@example.com`은 가상 제공자 ID를 사용합니다. 같은 이메일로 가입해도 자동 연결되지 않습니다. [계정 충돌·세션 정책](../../docs/17_보안_및_운영_기본정책.md#oauth-식별과-세션) · [E2E의 검증 범위](../../docs/12_테스트_전략.md#e2e)
