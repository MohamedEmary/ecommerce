import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import AnnouncementBar from '@/components/AnnouncementBar/AnnouncementBar';
import CartDrawer from '@/components/CartDrawer/CartDrawer';
import Footer from '@/components/Footer/Footer';
import Navbar from '@/components/Navbar/Navbar';
import Spinner from '@/components/Spinner/Spinner';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export default function MainLayout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {!isOnline && (
        <output className="fixed bottom-5 right-5 z-50 rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground shadow-md">
          You are offline
        </output>
      )}
      <AnnouncementBar />
      <Navbar />
      <CartDrawer />
      <main className="w-full flex-1">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
