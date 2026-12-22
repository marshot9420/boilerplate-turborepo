import { URLS } from "@/constants";
import { SocialLoginButtons, type SocialLoginProviderId } from "@/features/auth";
import { AuthCard, AuthLayout, LoginErrorAlert } from "@/shared";

export interface LoginViewProps {
  error?: string;
  providers?: readonly SocialLoginProviderId[];
}

export default function LoginView({ error, providers }: LoginViewProps) {
  const hasProviders = providers?.length !== 0;

  return (
    <AuthLayout>
      <AuthCard
        title="관리자 로그인"
        description={
          hasProviders
            ? "관리자 권한이 있는 계정으로 로그인해 주세요."
            : "사용할 수 있는 로그인 방법이 없습니다."
        }
        footer={
          hasProviders && (
            <p className="text-muted-foreground text-center text-xs leading-5">
              권한이 없는 계정으로 로그인하면 관리자 페이지에 접근할 수 없습니다.
            </p>
          )
        }
      >
        <div className="space-y-4">
          <LoginErrorAlert error={error} />

          {hasProviders && (
            <SocialLoginButtons
              providers={providers?.map((providerId) => ({
                providerId,
                href: URLS.API.AUTH.OAUTH(providerId),
              }))}
            />
          )}
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
