import { requireAdminSession } from '@/lib/auth/admin-session';
import { getAdminDashboardStats } from '@/lib/cms/server';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminSession();
  const stats = await getAdminDashboardStats();

  return (
    <AdminShell admin={admin} unreadEnquiries={stats.unreadEnquiries}>
      {children}
    </AdminShell>
  );
}
