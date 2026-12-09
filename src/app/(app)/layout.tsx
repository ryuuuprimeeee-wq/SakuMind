import { AuthUserProvider } from "@/components/auth/auth-user-provider";
import { AppShell } from "@/components/layout/app-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthUserProvider>
      <AppShell>{children}</AppShell>
    </AuthUserProvider>
  );
}
