import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { z } from 'zod';

const productSchema = z.object({
  nameFa: z.string().min(2),
  nameEn: z.string().min(2),
  descriptionFa: z.string().min(5),
  descriptionEn: z.string().min(5),
  price: z.number().int().positive(),
  costPrice: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative().default(0),
  categoryId: z.string().min(1),
  isFeatured: z.boolean().optional().default(false),
  images: z.array(z.object({
    url: z.string().url(),
    altFa: z.string().optional().default(''),
    altEn: z.string().optional().default(''),
  })).min(1),
  specs: z.record(z.any()).optional().default({}),
});

export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true, images: true },
    });
    return NextResponse.json({ products });
  } catch (e: any) {
    const status = e.message === 'UNAUTHORIZED' ? 401 : e.message === 'FORBIDDEN' ? 403 : 500;
    return NextResponse.json({ error: 'خطا در دریافت محصولات' }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const data = parsed.data;

    const baseSlug = slugify(data.nameEn || data.nameFa);
    let slug = baseSlug;
    let i = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${i++}`;
    }

    const created = await prisma.product.create({
      data: {
        slug,
        nameFa: data.nameFa,
        nameEn: data.nameEn,
        descriptionFa: data.descriptionFa,
        descriptionEn: data.descriptionEn,
        price: data.price,
        costPrice: data.costPrice,
        stock: data.stock,
        isFeatured: data.isFeatured,
        categoryId: data.categoryId,
        specs: JSON.stringify(data.specs || {}),
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            altFa: img.altFa || data.nameFa,
            altEn: img.altEn || data.nameEn,
            sortOrder: idx,
          })),
        },
      },
      include: { images: true, category: true },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (e: any) {
    const status = e.message === 'UNAUTHORIZED' ? 401 : e.message === 'FORBIDDEN' ? 403 : 500;
    return NextResponse.json({ error: 'خطا در ایجاد محصول' }, { status });
  }
}
