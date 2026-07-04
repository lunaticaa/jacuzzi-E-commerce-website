'use client';
import { useCart } from '@/lib/cart-store';
import { formatPrice } from '@/lib/utils';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const locale = useLocale();
  const [loading, setLoading] = useState(false);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const form = e.target as HTMLFormElement;
    const fd = new FormData(form);
    const payload = {
      shippingAddr: {
        title: 'خانه',
        fullAddr: fd.get('fullAddr'),
        city: fd.get('city'),
        province: fd.get('province'),
        postalCode: fd.get('postalCode'),
        phone: fd.get('phone'),
      },
      items: items.map(i=>({ productId: i.productId, quantity: i.quantity, unitPrice: i.price })),
    };
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'خطا');
      toast.success('سفارش ثبت شد! شماره: ' + data.orderNumber);
      clear();
      window.location.href = `/${locale}/order/${data.id}`;
    } catch (err:any) {
      toast.error(err.message || 'خطا در ثبت سفارش');
    } finally {
      setLoading(false);
    }
  };

  if (items.length===0) {
    return <div className="container-iran py-16">سبد خرید خالی است.</div>
  }

  return (
    <div className="container-iran py-10 grid lg:grid-cols-[1fr_380px] gap-8">
      <form onSubmit={placeOrder} className="card p-6 space-y-4">
        <h1 className="text-2xl font-bold mb-2">تسویه حساب</h1>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="text-sm">استان</label><input name="province" required className="input" placeholder="تهران" /></div>
          <div><label className="text-sm">شهر</label><input name="city" required className="input" placeholder="تهران" /></div>
          <div className="sm:col-span-2"><label className="text-sm">آدرس کامل</label><textarea name="fullAddr" required className="input" rows={3} /></div>
          <div><label className="text-sm">کد پستی</label><input name="postalCode" required pattern="\d{10}" className="input" placeholder="1234567890" /></div>
          <div><label className="text-sm">موبایل تحویل‌گیرنده</label><input name="phone" required className="input" placeholder="09123456789" /></div>
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? '...' : 'ثبت سفارش (پرداخت در مرحله بعد)'}</button>
        <p className="text-xs text-zinc-500">درگاه پرداخت زرین‌پال / نکست‌پی به‌زودی متصل می‌شود.</p>
      </form>
      <aside className="card p-6 h-fit">
        <h3 className="font-semibold mb-4">خلاصه سفارش</h3>
        <div className="space-y-2 text-sm max-h-60 overflow-auto">
          {items.map(i=>(
            <div key={i.productId} className="flex justify-between">
              <span>{i.nameFa} × {i.quantity}</span>
              <span>{formatPrice(i.price*i.quantity, locale)}</span>
            </div>
          ))}
        </div>
        <div className="border-t mt-4 pt-4 flex justify-between font-bold text-lg">
          <span>جمع کل</span>
          <span>{formatPrice(total(), locale)} ت</span>
        </div>
      </aside>
    </div>
  );
}
