'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';

export default function FilterBar() {
  const t = useTranslations('Common');
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const [minPrice, setMinPrice] = useState(sp.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(sp.get('maxPrice') || '');
  const [seats, setSeats] = useState(sp.get('seats') || '');
  const [sort, setSort] = useState(sp.get('sort') || 'newest');

  const apply = () => {
    const params = new URLSearchParams();
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (seats) params.set('seats', seats);
    if (sort && sort !== 'newest') params.set('sort', sort);
    const cat = sp.get('category');
    if (cat) params.set('category', cat);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="font-semibold text-sm mb-2">{t('filter')}</div>
        <div className="space-y-3 text-sm">
          <div>
            <label className="block mb-1">حداقل قیمت (تومان)</label>
            <input className="input" type="number" value={minPrice} onChange={e=>setMinPrice(e.target.value)} placeholder="0" />
          </div>
          <div>
            <label className="block mb-1">حداکثر قیمت</label>
            <input className="input" type="number" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder="300000000" />
          </div>
          <div>
            <label className="block mb-1">تعداد نفرات</label>
            <select className="input" value={seats} onChange={e=>setSeats(e.target.value)}>
              <option value="">همه</option>
              <option value="1">۱ نفره</option>
              <option value="2">۲ نفره</option>
              <option value="4">۴ نفره</option>
              <option value="6">۶ نفره</option>
              <option value="8">۸ نفره</option>
            </select>
          </div>
        </div>
      </div>
      <div>
        <div className="font-semibold text-sm mb-2">{t('sort')}</div>
        <select className="input" value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="newest">جدیدترین</option>
          <option value="price_asc">ارزان‌ترین</option>
          <option value="price_desc">گران‌ترین</option>
          <option value="bestselling">پرفروش‌ترین</option>
        </select>
      </div>
      <button onClick={apply} className="btn-primary w-full">اعمال فیلتر</button>
      <button
        onClick={()=>router.push(pathname)}
        className="w-full text-xs text-zinc-500 hover:underline"
      >حذف فیلترها</button>
      <p className="text-[11px] text-zinc-500 leading-relaxed">
        نکته سئو: URLهای فیلتر شده canonical به /products دارند و noindex می‌شوند.
      </p>
    </div>
  );
}
