import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from '@/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { formatPrice } from '@/lib/utils';

export default async function DashboardPage({ params:{locale} }:{params:{locale:string}}){
  unstable_setRequestLocale(locale);
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const currentUser = user!;
  const orders = await prisma.order.findMany({
    where: { userId: currentUser.sub },
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: { items: true }
  });

  return (
    <div className="container-iran py-10">
      <h1 className="text-3xl font-bold mb-2">سلام {currentUser.name} 👋</h1>
      <p className="text-zinc-500 mb-8">{currentUser.phone} • {currentUser.role}</p>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <div className="card p-5"><div className="text-sm text-zinc-500">تعداد سفارشات</div><div className="text-2xl font-bold mt-1">{orders.length}</div></div>
        <div className="card p-5"><div className="text-sm text-zinc-500">جمع خرید</div><div className="text-2xl font-bold mt-1">{formatPrice(orders.reduce((s,o)=>s+o.totalAmount,0), locale)} ت</div></div>
        <div className="card p-5"><div className="text-sm text-zinc-500">سفارش آخر</div><div className="text-sm mt-1">{orders[0]?.createdAt.toLocaleDateString('fa-IR') || '—'}</div></div>
      </div>

      <h2 className="text-xl font-semibold mb-4">سفارش‌های من</h2>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            <tr className="text-right">
              <th className="p-3">شماره</th>
              <th className="p-3">مبلغ</th>
              <th className="p-3">وضعیت</th>
              <th className="p-3">تاریخ</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o=>(
              <tr key={o.id} className="border-t border-zinc-100 dark:border-zinc-800">
                <td className="p-3 font-mono text-xs">{o.orderNumber.slice(0,8)}...</td>
                <td className="p-3">{formatPrice(o.totalAmount, locale)} ت</td>
                <td className="p-3"><span className="text-xs px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800">{o.status}</span></td>
                <td className="p-3">{o.createdAt.toLocaleDateString('fa-IR')}</td>
              </tr>
            ))}
            {orders.length===0 && <tr><td colSpan={4} className="p-6 text-center text-zinc-500">سفارشی ندارید.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
