import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { category: true },
    take: 100
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">محصولات ({products.length})</h1>
        <button className="btn-primary">+ محصول جدید</button>
      </div>
      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            <tr>
              <th className="p-3 text-right">نام</th>
              <th className="p-3">دسته</th>
              <th className="p-3">قیمت</th>
              <th className="p-3">قیمت تمام‌شده</th>
              <th className="p-3">سود</th>
              <th className="p-3">موجودی</th>
              <th className="p-3">فروش</th>
              <th className="p-3">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p=>{
              const margin = p.price - p.costPrice;
              const marginPct = Math.round(margin / p.price * 100);
              return (
                <tr key={p.id} className="border-t">
                  <td className="p-3">{p.nameFa}<div className="text-[11px] text-zinc-500">{p.slug}</div></td>
                  <td className="p-3">{p.category.nameFa}</td>
                  <td className="p-3">{formatPrice(p.price,'fa')}</td>
                  <td className="p-3 text-zinc-500">{formatPrice(p.costPrice,'fa')}</td>
                  <td className="p-3 text-green-600">{formatPrice(margin,'fa')} ({marginPct}%)</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3">{p.soldCount}</td>
                  <td className="p-3"><button className="text-blue-600 text-xs">ویرایش</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-zinc-500 mt-3">CRUD کامل + آپلود تصویر چندگانه + SEO fields در API آماده است.</p>
    </div>
  );
}
