import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { formatPrice } from '@/lib/utils';

export default async function OrderPage({ params:{id, locale}}:{params:{id:string, locale:string}}){
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, user: true }
  });
  if (!order) return notFound();

  return (
    <div className="container-iran py-10 max-w-3xl">
      <div className="card p-8">
        <h1 className="text-2xl font-bold">سفارش با موفقیت ثبت شد ✅</h1>
        <p className="text-zinc-500 mt-2 text-sm">شماره سفارش: {order.orderNumber}</p>
        <div className="mt-6 space-y-2 text-sm">
          {order.items.map(it=>(
            <div key={it.id} className="flex justify-between">
              <span>{it.product.nameFa} × {it.quantity}</span>
              <span>{formatPrice(it.totalPrice, locale)} ت</span>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-4 flex justify-between font-bold">
          <span>مبلغ نهایی</span>
          <span>{formatPrice(order.totalAmount, locale)} تومان</span>
        </div>
        <p className="text-xs text-zinc-500 mt-6">وضعیت: {order.status} • پرداخت: {order.paymentStatus}</p>
        <p className="text-xs text-zinc-500 mt-2">همکاران ما به زودی برای هماهنگی ارسال تماس می‌گیرند.</p>
      </div>
    </div>
  );
}
