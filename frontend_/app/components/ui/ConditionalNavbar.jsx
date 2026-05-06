// 'use client';
// import { usePathname } from 'next/navigation';
// import Navbar from './Navbar';

// export default function ConditionalNavbar() {
//   const pathname = usePathname();

//   // Don't show navbar on admin routes
//   const isAdminRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/dashboard/admin');

//   // Don't show navbar
//   if (isAdminRoute) {
//     return null;
//   }

  
//   return <Navbar />;
// }

'use client';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';

const Navbar = dynamic(() => import('./Navbar'), { ssr: false });

export default function ConditionalNavbar() {
  const pathname = usePathname();

  const isAdminRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/dashboard/admin');
  
  // Hide navbar on landing page - it has its own navigation built into page.tsx
  const isLandingPage = pathname === '/';

  if (isAdminRoute || isLandingPage) return null;

  return <Navbar />;
}