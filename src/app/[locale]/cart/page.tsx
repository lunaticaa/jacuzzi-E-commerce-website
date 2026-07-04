'use client';
import { useCart } from '@/lib/cart-store';
import { useLocale, useTranslations } from 'next-intl';
import { formatPrice, getProductName } from '@/lib/utils';
import { Link } from '@/navigation';
import Image from 'next/image';

export default function CartPage() {
  const t = useTranslations('Cart');
  const locale = useLocale();
  const { items, updateQty, removeItem, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="container-iran py-16 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <h1 className="text-2xl font-bold mb-2">{t('empty')}</h1>
        <Link href="/products" className="btn-primary mt-4 inline-block">{t('continueShopping')}</Link>
      </div>
    );
  }

  return (
    <div className="container-iran py-10">
      <h1 className="text-3xl font-bold mb-8">{t('title')}</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-4">
          {items.map(item => (
            <div key={item.productId} className="card p-4 flex gap-4 items-center">
              <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0">
                {item.image && <Image src={item.image} alt={getProductName(item, locale)} fill className="object-cover" />}
              </div>
              <div className="flex-1">
                <Link
                  href={{ pathname: '/products/[slug]', params: { slug: item.slug } }}
                  className="font-medium hover:text-brand-600"
                >
                  {getProductName(item, locale)}
                </Link>
                <div className="text-sm text-zinc-500 mt-1">{formatPrice(item.price, locale)} تومان</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={()=>updateQty(item.productId, item.quantity-1)} className="px-2 py-1 border rounded">−</button>
                <span className="w-8 text-center">{item.quantity}</span>
                <button onClick={()=>updateQty(item.productId, item.quantity+1)} className="px-2 py-1 border rounded">+</button>
              </div>
              <div className="w-28 text-left font-semibold">
                {formatPrice(item.price * item.quantity, locale)}
              </div>
              <button onClick={()=>removeItem(item.productId)} className="text-red-500 text-sm px-2">{t('remove')}</button>
            </div>
          ))}
        </div>
        <aside className="card p-6 h-fit sticky top-24">
          <div className="flex justify-between mb-2"><span>{t('subtotal')}</span><span className="font-semibold">{formatPrice(total(), locale)} ت</span></div>
          <div className="flex gap-2 my-4">
            <input placeholder={t('promoCode')} className="input flex-1" />
            <button className="btn-secondary">{t('apply')}</button>
          </div>
          <div className="border-t pt-4 flex justify-between text-lg font-bold">
            <span>{t('total')}</span>
            <span>{formatPrice(total(), locale)} ت</span>
          </div>
          <Link href="/checkout" className="btn-primary w-full mt-5 text-center block">{t('checkout')}</Link>
          <p className="text-[11px] text-zinc-500 mt-3">ارسال رایگان برای سفارش‌های بالای ۵۰ میلیون تومان.</p>
        </aside>
      </div>
    </div>
  );
}
