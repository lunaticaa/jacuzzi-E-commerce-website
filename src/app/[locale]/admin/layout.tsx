import { getCurrentUser } from '@/lib/auth';
import { redirect } from '@/navigation';
import Link from 'next/link';

export default async function AdminLayout({ children, params:{locale} }:{ children: React.ReactNode, params:{locale:string}}){
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') {
    redirect('/login');
  }
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="flex">
        <aside className="w-64 min-h-screen border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hidden md:block">
          <div className="font-black text-lg mb-6">Iran Admin</div>
          <nav className="space-y-1 text-sm">
            {[
              ['/admin','داشبورد'],
              ['/admin/products','محصولات'],
              ['/admin/orders','سفارشات'],
              ['/admin/users','کاربران'],
              ['/admin/categories','دسته‌ها'],
              ['/admin/reviews','نظرات'],
              ['/admin/coupons','کوپن‌ها'],
            ].map(([href,label])=>(
              <Link key={href} href={`/${locale}${href}`} className="block px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">{label}</Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 p-6 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
