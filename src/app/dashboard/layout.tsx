import Header from '@/components/shared/header';
import { Suspense } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <Suspense>{children}</Suspense>
      </main>
    </div>
  );
}
