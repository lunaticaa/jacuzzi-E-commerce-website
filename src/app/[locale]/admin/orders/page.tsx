import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
export const dynamic='force-dynamic';
export default async function AdminOrders(){
  const orders = await prisma.order.findMany({ orderBy:{createdAt:'desc'}, include:{user:true}, take:50 });
  return <div><h1 className="text-2xl font-bold mb-6">سفارشات</h1><div className="card overflow-auto"><table className="w-full text-sm"><thead><tr><th className="p-3 text-right">شماره</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr></thead><tbody>{orders.map(o=><tr key={o.id} className="border-t"><td className="p-3 font-mono text-xs">{o.orderNumber.slice(0,10)}</td><td className="p-3">{o.user.fullName}</td><td className="p-3">{formatPrice(o.totalAmount,'fa')}</td><td className="p-3">{o.status}</td><td className="p-3">{o.createdAt.toLocaleDateString('fa-IR')}</td></tr>)}</tbody></table></div></div>
}
