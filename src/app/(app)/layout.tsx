import { AuthUserProvider } from "@/components/auth/auth-user-provider";
import { CreditProvider } from "@/components/credits/credit-provider";
import { AppShell } from "@/components/layout/app-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthUserProvider>
      <CreditProvider>
        <AppShell>{children}</AppShell>
      </CreditProvider>
    </AuthUserProvider>
  );
}
