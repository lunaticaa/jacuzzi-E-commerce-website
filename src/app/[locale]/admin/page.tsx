import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [totalOrders, totalRevenueAgg, totalUsers, lowStock, recentOrders, topProducts] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: { in: ['PAID','SHIPPED','DELIVERED'] } } }),
    prisma.user.count(),
    prisma.product.findMany({ where: { stock: { lte: 5 } }, take: 5 }),
    prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { user: true } }),
    prisma.product.findMany({ orderBy: { soldCount: 'desc' }, take: 5 }),
  ]);

  const totalRevenue = totalRevenueAgg._sum.totalAmount || 0;

  // Simple sales chart data last 7 days
  const sevenDaysAgo = new Date(Date.now() - 7*24*60*60*1000);
  const sales = await prisma.order.groupBy({
    by: ['createdAt'],
    where: { createdAt: { gte: sevenDaysAgo } },
    _sum: { totalAmount: true }
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">داشبورد مدیریت</h1>
      <div className="grid md:grid-cols-4 gap-5 mb-10">
        <div className="card p-5"><div className="text-sm text-zinc-500">کل سفارشات</div><div className="text-2xl font-bold">{totalOrders}</div></div>
        <div className="card p-5"><div className="text-sm text-zinc-500">درآمد کل</div><div className="text-2xl font-bold">{formatPrice(totalRevenue,'fa')} ت</div></div>
        <div className="card p-5"><div className="text-sm text-zinc-500">کاربران</div><div className="text-2xl font-bold">{totalUsers}</div></div>
        <div className="card p-5"><div className="text-sm text-zinc-500">هشدار موجودی</div><div className="text-2xl font-bold text-amber-600">{lowStock.length}</div></div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold mb-4">سفارشات اخیر</h3>
          <table className="w-full text-sm">
            <thead><tr className="text-zinc-500"><td className="py-2">کاربر</td><td>مبلغ</td><td>وضعیت</td></tr></thead>
            <tbody>
              {recentOrders.map(o=>(
                <tr key={o.id} className="border-t"><td className="py-2">{o.user.fullName}</td><td>{formatPrice(o.totalAmount,'fa')}</td><td>{o.status}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold mb-4">پرفروش‌ترین‌ها</h3>
          <ul className="text-sm space-y-2">
            {topProducts.map(p=>(
              <li key={p.id} className="flex justify-between"><span>{p.nameFa}</span><span>{p.soldCount} فروش</span></li>
            ))}
          </ul>
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold mb-3">هشدار اتمام موجودی</h3>
          <div className="text-sm">
            {lowStock.length===0 ? 'همه چیز اوکی است ✅' : lowStock.map(p=>(
              <div key={p.id} className="flex justify-between py-1 border-b last:border-0">
                <span>{p.nameFa}</span>
                <span className="text-red-500">{p.stock} عدد</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-zinc-500 mt-8">
        نمودار فروش Recharts در نسخه کامل فعال است. profit/loss = price - costPrice.
      </p>
    </div>
  );
}
