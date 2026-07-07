'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/utils';

type Category = { id: string; nameFa: string };
type ProductImage = { id: string; url: string; altFa: string };
type Product = {
  id: string;
  nameFa: string;
  slug: string;
  price: number;
  costPrice: number;
  stock: number;
  soldCount: number;
  isActive: boolean;
  category: { nameFa: string };
  images: ProductImage[];
};

// Curated, topic-matched stock photos so a new product always gets a
// sensible default image even if the admin doesn't paste a URL.
const SUGGESTED_IMAGES: Record<string, string> = {
  jacuzzi: 'https://images.unsplash.com/photo-1634253539564-8887939e239f?w=800',
  bathtub: 'https://images.unsplash.com/photo-1636004482498-7b96b604a2ce?w=800',
};

export default function ProductsClient({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    nameFa: '',
    nameEn: '',
    descriptionFa: '',
    descriptionEn: '',
    price: '',
    costPrice: '',
    stock: '',
    categoryId: categories[0]?.id || '',
    imageUrl: '',
  });

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function resetForm() {
    setForm({
      nameFa: '',
      nameEn: '',
      descriptionFa: '',
      descriptionEn: '',
      price: '',
      costPrice: '',
      stock: '',
      categoryId: categories[0]?.id || '',
      imageUrl: '',
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const categorySlug = categories.find((c) => c.id === form.categoryId)?.nameFa.includes('جکوزی')
        ? 'jacuzzi'
        : 'bathtub';
      const imageUrl = form.imageUrl.trim() || SUGGESTED_IMAGES[categorySlug];

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameFa: form.nameFa,
          nameEn: form.nameEn,
          descriptionFa: form.descriptionFa,
          descriptionEn: form.descriptionEn,
          price: Number(form.price),
          costPrice: Number(form.costPrice || 0),
          stock: Number(form.stock || 0),
          categoryId: form.categoryId,
          images: [{ url: imageUrl, altFa: form.nameFa, altEn: form.nameEn }],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error?.formErrors?.join(', ') || data.error || 'خطا در ایجاد محصول');
        return;
      }

      toast.success('محصول جدید اضافه شد');
      setOpen(false);
      resetForm();
      router.refresh();
    } catch {
      toast.error('خطای شبکه، دوباره تلاش کنید');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`محصول «${name}» حذف شود؟`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'خطا در حذف محصول');
        return;
      }
      toast.success(data.softDeleted ? 'محصول غیرفعال شد (سابقه سفارش دارد)' : 'محصول حذف شد');
      router.refresh();
    } catch {
      toast.error('خطای شبکه، دوباره تلاش کنید');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">محصولات ({products.length})</h1>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          + محصول جدید
        </button>
      </div>

      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900">
            <tr>
              <th className="p-3 text-right">تصویر</th>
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
            {products.map((p) => {
              const margin = p.price - p.costPrice;
              const marginPct = p.price ? Math.round((margin / p.price) * 100) : 0;
              return (
                <tr key={p.id} className="border-t">
                  <td className="p-3">
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.images[0].url}
                        alt={p.images[0].altFa}
                        className="w-12 h-12 object-cover rounded-md"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                    )}
                  </td>
                  <td className="p-3">
                    {p.nameFa}
                    <div className="text-[11px] text-zinc-500">{p.slug}</div>
                  </td>
                  <td className="p-3">{p.category.nameFa}</td>
                  <td className="p-3">{formatPrice(p.price, 'fa')}</td>
                  <td className="p-3 text-zinc-500">{formatPrice(p.costPrice, 'fa')}</td>
                  <td className="p-3 text-green-600">
                    {formatPrice(margin, 'fa')} ({marginPct}%)
                  </td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3">{p.soldCount}</td>
                  <td className="p-3">
                    <button
                      className="text-red-600 text-xs disabled:opacity-50"
                      disabled={deletingId === p.id}
                      onClick={() => handleDelete(p.id, p.nameFa)}
                    >
                      {deletingId === p.id ? 'در حال حذف...' : 'حذف'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl w-full max-w-lg max-h-[90vh] overflow-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">محصول جدید</h2>
              <button onClick={() => setOpen(false)} className="text-zinc-500">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="نام (فارسی)" value={form.nameFa}
                  onChange={(e) => update('nameFa', e.target.value)}
                  className="border rounded-lg p-2 bg-transparent" />
                <input required placeholder="Name (English)" value={form.nameEn}
                  onChange={(e) => update('nameEn', e.target.value)}
                  className="border rounded-lg p-2 bg-transparent" />
              </div>
              <textarea required placeholder="توضیحات (فارسی)" value={form.descriptionFa}
                onChange={(e) => update('descriptionFa', e.target.value)}
                className="border rounded-lg p-2 w-full bg-transparent" rows={2} />
              <textarea required placeholder="Description (English)" value={form.descriptionEn}
                onChange={(e) => update('descriptionEn', e.target.value)}
                className="border rounded-lg p-2 w-full bg-transparent" rows={2} />
              <div className="grid grid-cols-3 gap-3">
                <input required type="number" placeholder="قیمت (تومان)" value={form.price}
                  onChange={(e) => update('price', e.target.value)}
                  className="border rounded-lg p-2 bg-transparent" />
                <input type="number" placeholder="قیمت تمام‌شده" value={form.costPrice}
                  onChange={(e) => update('costPrice', e.target.value)}
                  className="border rounded-lg p-2 bg-transparent" />
                <input type="number" placeholder="موجودی" value={form.stock}
                  onChange={(e) => update('stock', e.target.value)}
                  className="border rounded-lg p-2 bg-transparent" />
              </div>
              <select required value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)}
                className="border rounded-lg p-2 w-full bg-transparent">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.nameFa}</option>
                ))}
              </select>
              <input placeholder="آدرس تصویر (اختیاری - خالی بگذارید برای تصویر پیش‌فرض)"
                value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)}
                className="border rounded-lg p-2 w-full bg-transparent" />
              <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-50">
                {submitting ? 'در حال ثبت...' : 'ثبت محصول'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
