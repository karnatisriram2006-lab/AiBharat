import { NeuralRail } from '@/components/layout/neural-rail';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-transparent font-body">
      <NeuralRail />
      <main className="pl-14">
        <div className="p-8 lg:p-14">
            {children}
        </div>
      </main>
    </div>
  );
}
