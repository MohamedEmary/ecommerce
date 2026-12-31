import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Footer from '../../components/Footer/Footer';
import Navbar from '../../components/Navbar/Navbar';
import Spinner from '../../components/Spinner/Spinner';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export default function MainLayout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="flex flex-col min-h-screen">
      {!isOnline && (
        <p className="w-fit font-bold bg-red-500 rounded-lg text-white text-center p-2 fixed bottom-5 right-5 z-10">
          You are offline
        </p>
      )}
      <Navbar />
      <main className="grow flex mt-[87px]">
        <div className="w-full">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
