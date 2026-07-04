import Image from 'next/image';
import { Link } from '@/navigation';
import { formatPrice, getProductName } from '@/lib/utils';

type ProductLite = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  price: number;
  stock: number;
  images: { url: string; altFa: string; altEn: string }[];
};

export default function ProductCard({ product, locale }: { product: ProductLite; locale: string }) {
  const name = getProductName(product, locale);
  const img = product.images?.[0];
  const alt = locale === 'fa' ? img?.altFa || name : img?.altEn || name;

  return (
    <div className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900 hover:shadow-xl transition">
      <Link href={{ pathname: '/products/[slug]', params: { slug: product.slug } }}>
        <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-zinc-800">
          {img ? (
            <Image
              src={img.url}
              alt={alt}
              fill
              sizes="(max-width:768px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-400">Iran</div>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="absolute top-3 right-3 text-[11px] bg-amber-500 text-white px-2 py-1 rounded-full">کم موجود</span>
          )}
          {product.stock === 0 && (
            <span className="absolute top-3 right-3 text-[11px] bg-zinc-600 text-white px-2 py-1 rounded-full">ناموجود</span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100 line-clamp-2 min-h-[48px]">{name}</h3>
          <div className="mt-3 flex items-center justify-between">
            <div className="text-brand-700 dark:text-brand-400 font-bold">
              {formatPrice(product.price, locale)} <span className="text-xs font-normal">تومان</span>
            </div>
            <span className={`text-xs ${product.stock>0?'text-green-600':'text-red-500'}`}>{product.stock>0 ? 'موجود':'ناموجود'}</span>
          </div>
        </div>
      </Link>
    </div>
  );
}
