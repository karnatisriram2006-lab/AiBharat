import { AppSidebar } from '@/components/layout/app-sidebar';
import { MemoryOrb } from '@/components/dashboard/memory-orb';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
        <MemoryOrb />
      </div>
    </SidebarProvider>
  );
}
