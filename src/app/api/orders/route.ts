import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAccessToken } from '@/lib/jwt';
import { cookies } from 'next/headers';
import { z } from 'zod';

const orderSchema = z.object({
  shippingAddr: z.object({
    title: z.string().optional(),
    fullAddr: z.string(),
    city: z.string(),
    province: z.string(),
    postalCode: z.string(),
    phone: z.string(),
  }),
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().positive(),
    unitPrice: z.number().int().positive(),
  })).min(1),
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const token = cookies().get('access_token')?.value;
    if (!token) return NextResponse.json({ error: 'وارد شوید' }, { status: 401 });
    const user = await verifyAccessToken(token);
    if (!user) return NextResponse.json({ error: 'توکن نامعتبر' }, { status: 401 });

    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    const { shippingAddr, items, couponCode, notes } = parsed.data;

    // verify product prices & stock
    let totalAmount = 0;
    const orderItemsData: Array<{
      productId: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }> = [];
    for (const it of items) {
      const product = await prisma.product.findUnique({ where: { id: it.productId }});
      if (!product || !product.isActive) return NextResponse.json({ error: `محصول نامعتبر: ${it.productId}` }, { status: 400 });
      if (product.stock < it.quantity) return NextResponse.json({ error: `موجودی ناکافی: ${product.nameFa}` }, { status: 400 });
      const unitPrice = product.price; // trust DB, ignore client
      const totalPrice = unitPrice * it.quantity;
      totalAmount += totalPrice;
      orderItemsData.push({
        productId: it.productId,
        quantity: it.quantity,
        unitPrice,
        totalPrice
      });
    }

    let discountAmount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode }});
      if (coupon && coupon.isActive) {
        if (coupon.discountType === 'PERCENT') {
          discountAmount = Math.floor(totalAmount * coupon.discountValue / 100);
          if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        } else {
          discountAmount = coupon.discountValue;
        }
      }
    }

    const finalTotal = Math.max(0, totalAmount - discountAmount);

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId: user.sub,
          totalAmount: finalTotal,
          discountAmount,
          shippingAddr: JSON.stringify(shippingAddr),
          couponCode,
          notes,
          status: 'PENDING',
        }
      });
      await tx.orderItem.createMany({
        data: orderItemsData.map(oi => ({ ...oi, orderId: created.id }))
      });
      // decrement stock, increment sold
      for (const oi of orderItemsData) {
        await tx.product.update({
          where: { id: oi.productId },
          data: { stock: { decrement: oi.quantity }, soldCount: { increment: oi.quantity } }
        });
      }
      return created;
    });

    return NextResponse.json({ ok: true, id: order.id, orderNumber: order.orderNumber });
  } catch (e:any) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const token = cookies().get('access_token')?.value;
  if (!token) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const user = await verifyAccessToken(token);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { userId: user.sub },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: true } } }
  });
  return NextResponse.json(orders);
}
