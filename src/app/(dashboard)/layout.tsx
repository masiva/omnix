import { getCurrentUser } from "@/lib/actions/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps): Promise<React.ReactElement> {
  const user = await getCurrentUser();

  return (
    <DashboardShell
      userName={user?.name ?? "Kullanıcı"}
      userEmail={user?.email ?? ""}
    >
      {children}
    </DashboardShell>
  );
}
