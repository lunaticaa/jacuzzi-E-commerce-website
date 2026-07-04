'use client';
import { useCart } from '@/lib/cart-store';
import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslations, useLocale } from 'next-intl';

export default function AddToCartButton({ product, disabled }:{
  product: { productId:string; slug:string; nameFa:string; nameEn:string; price:number; image:string },
  disabled?: boolean
}) {
  const addItem = useCart(s=>s.addItem);
  const [qty, setQty] = useState(1);
  const t = useTranslations('Product');
  const locale = useLocale();

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center border rounded-xl">
        <button type="button" onClick={()=>setQty(q=>Math.max(1,q-1))} className="px-3 py-3">−</button>
        <span className="w-10 text-center">{qty}</span>
        <button type="button" onClick={()=>setQty(q=>q+1)} className="px-3 py-3">+</button>
      </div>
      <button
        disabled={disabled}
        onClick={()=>{
          addItem({ ...product, quantity: qty });
          toast.success(locale==='fa' ? 'به سبد اضافه شد' : 'Added to cart');
        }}
        className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {disabled ? t('outOfStock') : t('addToCart')}
      </button>
    </div>
  );
}
