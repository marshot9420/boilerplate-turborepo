# @repo/mailer

`@repo/mailer/server`에서 `createConsoleMailerProvider` 또는 `createResendMailerProvider`를 선택하고 `sendMail(input)`의 `ok`로 결과를 구분합니다. 계약은 [types](src/types.ts), 수신자와 본문 검증은 [validate-send-mail-input](src/validate-send-mail-input.ts)에 있습니다.

- 콘솔 구현은 수신자와 본문도 기록합니다. 테스트용 데이터만 사용하거나 민감한 필드를 제외하는 `log` 함수를 전달하세요.
- 실제 발송에는 [Resend 환경 설정](../../docs/06_환경변수.md)이 필요합니다. 발송 재시도 시 [중복 방지](../../docs/22_구현_안전성.md)를 검토합니다.
- 테스트에서는 `@repo/mailer/testing`의 `createFakeMailerProvider`를 사용합니다.
