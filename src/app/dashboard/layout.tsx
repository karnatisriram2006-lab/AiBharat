import { AppSidebar } from '@/components/layout/app-sidebar';
import { MemoryOrb } from '@/components/dashboard/memory-orb';
import { SidebarProvider } from '@/components/ui/sidebar';
import { getTopics } from '@/lib/actions';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const topics = await getTopics();
  const averageStrength =
    topics.length > 0
      ? topics.reduce((acc, topic) => acc + topic.memoryStrength, 0) /
        topics.length
      : 0;

  return (
    <SidebarProvider>
      <div className="relative min-h-screen bg-background font-body">
        <div className="flex">
          <AppSidebar />
          <main className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>
        <MemoryOrb averageStrength={averageStrength} />
      </div>
    </SidebarProvider>
  );
}
