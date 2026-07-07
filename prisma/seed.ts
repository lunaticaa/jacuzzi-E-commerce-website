import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Iran Jacuzzi Store...');

  // Clear existing
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.coupon.deleteMany();

  // Users
  const adminPassword = await bcrypt.hash('Admin123456', 12);
  const customerPassword = await bcrypt.hash('Test123456', 12);

  const admin = await prisma.user.create({
    data: {
      fullName: 'مدیر سیستم ایران',
      phone: '09120000000',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.create({
    data: {
      fullName: 'علی رضایی',
      phone: '09123456789',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
    },
  });

  console.log('✓ Users created');

  // Categories
  const jacuzziCat = await prisma.category.create({
    data: {
      slug: 'jacuzzi',
      nameFa: 'جکوزی',
      nameEn: 'Jacuzzi',
      descriptionFa: 'جکوزی‌های لوکس خانگی و حرفه‌ای',
      descriptionEn: 'Luxury home & professional jacuzzis',
      metaTitleFa: 'خرید جکوزی لوکس - ایران',
      metaTitleEn: 'Buy Luxury Jacuzzi - Iran',
      metaDescFa: 'بهترین جکوزی‌های ایرانی با ضمانت اصالت',
      metaDescEn: 'Best Iranian jacuzzis with authenticity guarantee',
    },
  });

  const bathtubCat = await prisma.category.create({
    data: {
      slug: 'bathtub',
      nameFa: 'وان حمام',
      nameEn: 'Bathtub',
      descriptionFa: 'وان‌های مدرن و کلاسیک',
      descriptionEn: 'Modern & classic bathtubs',
      metaTitleFa: 'خرید وان حمام شیک - ایران',
      metaTitleEn: 'Buy Stylish Bathtub - Iran',
    },
  });

  console.log('✓ Categories created');

  // Products
  const products = [
    {
      slug: 'luxury-6-person-jacuzzi-iran-pro',
      nameFa: 'جکوزی ۶ نفره لوکس ایران پرو',
      nameEn: 'Iran Pro Luxury 6-Person Jacuzzi',
      descriptionFa: 'جکوزی ۶ نفره حرفه‌ای با ۴۸ جت ماساژ، سیستم گرمایش سریع، نورپردازی LED و کنترل دیجیتال. ساخته شده از اکریلیک آمریکایی.',
      descriptionEn: 'Professional 6-person jacuzzi with 48 massage jets, rapid heating, LED lighting, digital control. American acrylic.',
      price: 185000000,
      costPrice: 132000000,
      stock: 12,
      isFeatured: true,
      categoryId: jacuzziCat.id,
      specs: {
        seats: 6,
        material: 'اکریلیک Lucite آمریکایی',
        materialEn: 'American Lucite Acrylic',
        dimensions: '220×220×95 cm',
        colorOptions: ['سفید', 'مرمر'],
        colorOptionsEn: ['White', 'Marble'],
        jets: 48,
        brand: 'Iran',
        weight: '320 kg',
        warranty: '۵ سال',
        warrantyEn: '5 years',
        power: '3 kW',
        volume: '1250 L'
      },
      metaTitleFa: 'جکوزی ۶ نفره لوکس ایران پرو - خرید مستقیم',
      metaTitleEn: 'Iran Pro 6-Person Luxury Jacuzzi - Direct Buy',
      metaDescFa: 'جکوزی ۶ نفره ایران پرو با ۴۸ جت و گارانتی ۵ ساله. ارسال رایگان.',
      metaDescEn: 'Iran Pro 6-person jacuzzi 48 jets 5yr warranty free shipping.',
      images: [
        { url: 'https://images.unsplash.com/photo-1634253539564-8887939e239f?w=800', altFa: 'جکوزی لوکس ۶ نفره', altEn: '6-person luxury jacuzzi' },
        { url: 'https://images.unsplash.com/photo-1708630283392-678476d547f8?w=800', altFa: 'نمای بیرونی جکوزی لوکس', altEn: 'luxury jacuzzi exterior view' },
      ]
    },
    {
      slug: 'freestanding-oval-bathtub-modern',
      nameFa: 'وان ایسلند بیضی مدرن',
      nameEn: 'Modern Oval Freestanding Bathtub',
      descriptionFa: 'وان ایستاده بیضی شکل با طراحی مینیمال، اکریلیک ضد خش، عایق حرارتی.',
      descriptionEn: 'Oval freestanding bathtub minimalist design scratch-resistant acrylic thermal insulation.',
      price: 28500000,
      costPrice: 19000000,
      stock: 34,
      isFeatured: true,
      categoryId: bathtubCat.id,
      specs: {
        seats: 1,
        material: 'اکریلیک ضد خش',
        materialEn: 'Scratch-resistant Acrylic',
        dimensions: '170×80×58 cm',
        colorOptions: ['سفید براق'],
        colorOptionsEn: ['Glossy White'],
        brand: 'Iran',
        weight: '45 kg',
        warranty: '۳ سال',
        warrantyEn: '3 years',
        volume: '280 L'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1636004482498-7b96b604a2ce?w=800', altFa: 'وان مدرن ایستاده', altEn: 'modern freestanding bathtub' },
      ]
    },
    {
      slug: 'jacuzzi-4-person-compact-eco',
      nameFa: 'جکوزی ۴ نفره کامپکت اکو',
      nameEn: 'Eco Compact 4-Person Jacuzzi',
      descriptionFa: 'جکوزی ۴ نفره کم‌مصرف مناسب بالکن و روف‌گاردن. ۲۸ جت.',
      descriptionEn: 'Energy-efficient 4-person jacuzzi perfect for balcony & rooftop. 28 jets.',
      price: 128000000,
      costPrice: 91000000,
      stock: 8,
      isFeatured: true,
      categoryId: jacuzziCat.id,
      specs: {
        seats: 4,
        material: 'اکریلیک ABS',
        materialEn: 'ABS Acrylic',
        dimensions: '190×190×85 cm',
        colorOptions: ['سفید', 'طوسی'],
        colorOptionsEn: ['White', 'Gray'],
        jets: 28,
        brand: 'Iran',
        weight: '210 kg',
        warranty: '۳ سال',
        warrantyEn: '3 years',
        power: '2.2 kW'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1709035132887-20ccf1a426d8?w=800', altFa: 'جکوزی ۴ نفره کامپکت', altEn: '4 person compact jacuzzi' },
      ]
    },
    {
      slug: 'corner-bathtub-hydro-massage',
      nameFa: 'وان گوشه‌ای هیدروماساژ',
      nameEn: 'Corner Hydro-Massage Bathtub',
      descriptionFa: 'وان گوشه‌ای با ۱۲ جت هیدروماساژ، سیستم ازن.',
      descriptionEn: 'Corner bathtub with 12 hydro-massage jets, ozone system.',
      price: 42000000,
      costPrice: 29500000,
      stock: 15,
      isFeatured: false,
      categoryId: bathtubCat.id,
      specs: {
        seats: 2,
        material: 'اکریلیک تقویت‌شده',
        materialEn: 'Reinforced Acrylic',
        dimensions: '150×150×60 cm',
        colorOptions: ['سفید'],
        colorOptionsEn: ['White'],
        jets: 12,
        brand: 'Iran',
        weight: '68 kg',
        warranty: '۴ سال',
        warrantyEn: '4 years',
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1706300896410-dc8ef9f5ed83?w=800', altFa: 'وان گوشه هیدروماساژ', altEn: 'corner hydro massage bathtub' }
      ]
    },
    {
      slug: 'jacuzzi-8-person-vip-spa',
      nameFa: 'جکوزی ۸ نفره VIP اسپا ایران',
      nameEn: 'Iran VIP Spa 8-Person Jacuzzi',
      descriptionFa: 'پرچمدار ایران - ۸ نفره، ۶۴ جت، آبشار، بلوتوث.',
      descriptionEn: 'Iran flagship - 8 person, 64 jets, waterfall, bluetooth.',
      price: 275000000,
      costPrice: 198000000,
      stock: 3,
      isFeatured: true,
      categoryId: jacuzziCat.id,
      specs: {
        seats: 8,
        material: 'Lucite XTR',
        materialEn: 'Lucite XTR',
        dimensions: '280×230×98 cm',
        colorOptions: ['سفید صدفی', 'مشکی'],
        colorOptionsEn: ['Pearl White', 'Black'],
        jets: 64,
        brand: 'Iran',
        weight: '480 kg',
        warranty: '۷ سال',
        warrantyEn: '7 years',
        power: '5.5 kW',
        volume: '1800 L'
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1713270232684-b63930585172?w=800', altFa: 'جکوزی VIP ۸ نفره', altEn: 'VIP 8 person jacuzzi' },
        { url: 'https://images.unsplash.com/photo-1551816646-4fd06940db4e?w=800', altFa: 'نمای جانبی جکوزی VIP', altEn: 'VIP jacuzzi side view' }
      ]
    },
    {
      slug: 'minimalist-rectangle-bathtub-iran',
      nameFa: 'وان مستطیلی مینیمال ایران',
      nameEn: 'Iran Minimalist Rectangle Bathtub',
      descriptionFa: 'طراحی اسکاندیناوی، لبه نازک.',
      descriptionEn: 'Scandinavian design, thin rim.',
      price: 19500000,
      costPrice: 13200000,
      stock: 50,
      isFeatured: false,
      categoryId: bathtubCat.id,
      specs: {
        seats: 1,
        material: 'کوارتز اکریلیک',
        materialEn: 'Quartz Acrylic',
        dimensions: '160×70×55 cm',
        colorOptions: ['سفید مات', 'سفید براق'],
        colorOptionsEn: ['Matte White', 'Gloss White'],
        brand: 'Iran',
        weight: '38 kg',
        warranty: '۲ سال',
        warrantyEn: '2 years',
      },
      images: [
        { url: 'https://images.unsplash.com/photo-1723040211147-c843091a9142?w=800', altFa: 'وان مینیمال', altEn: 'minimalist bathtub' }
      ]
    }
  ];

  for (const p of products) {
    const { images, ...productData } = p;
    const created = await prisma.product.create({
      data: {
        ...productData,
        specs: JSON.stringify(productData.specs),
      } as any,
    });
    for (let i = 0; i < images.length; i++) {
      await prisma.productImage.create({
        data: { ...images[i], productId: created.id, sortOrder: i }
      });
    }
  }

  console.log(`✓ ${products.length} products created`);

  // Coupon
  await prisma.coupon.create({
    data: {
      code: 'IRAN1403',
      descriptionFa: '۱۰٪ تخفیف افتتاحیه',
      descriptionEn: '10% opening discount',
      discountType: 'PERCENT',
      discountValue: 10,
      minOrderAmount: 5000000,
      maxDiscount: 15000000,
      usageLimit: 500,
      isActive: true,
      expiresAt: new Date(Date.now() + 1000*60*60*24*90)
    }
  });

  // Review sample
  const firstProduct = await prisma.product.findFirst();
  if (firstProduct) {
    await prisma.review.create({
      data: {
        productId: firstProduct.id,
        userId: customer.id,
        rating: 5,
        comment: 'کیفیت فوق‌العاده، نصب حرفه‌ای، واقعا راضی هستیم.',
        approved: true,
      }
    });
  }

  console.log('✅ Seed completed!');
  console.log('Admin: 09120000000 / Admin123456');
  console.log('Customer: 09123456789 / Test123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
