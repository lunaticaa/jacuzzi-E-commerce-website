import { z } from 'zod';

const iranPhoneRegex = /^(09\d{9}|\+989\d{9}|989\d{9})$/;

export const signupSchema = z.object({
  fullName: z.string().min(3, 'نام باید حداقل ۳ کاراکتر باشد').max(80),
  phone: z.string().regex(iranPhoneRegex, 'شماره موبایل معتبر نیست - مثال: 09123456789'),
  password: z.string().min(8, 'رمز عبور حداقل ۸ کاراکتر').max(128),
  confirmPassword: z.string(),
  captchaToken: z.string(),
  captchaAnswer: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'رمز عبور و تکرار آن مطابقت ندارند',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  phone: z.string().regex(iranPhoneRegex, 'شماره موبایل معتبر نیست'),
  password: z.string().min(1, 'رمز عبور الزامی است'),
  captchaToken: z.string(),
  captchaAnswer: z.string(),
});

export const productSchema = z.object({
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  nameFa: z.string().min(2),
  nameEn: z.string().min(2),
  descriptionFa: z.string().min(10),
  descriptionEn: z.string().min(10),
  price: z.number().int().positive(),
  costPrice: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  categoryId: z.string().cuid(),
  specs: z.any(),
  metaTitleFa: z.string().optional(),
  metaTitleEn: z.string().optional(),
  metaDescFa: z.string().optional(),
  metaDescEn: z.string().optional(),
});

export const addressSchema = z.object({
  title: z.string().min(1),
  fullAddr: z.string().min(10),
  city: z.string().min(2),
  province: z.string().min(2),
  postalCode: z.string().regex(/^\d{10}$/, 'کد پستی ۱۰ رقمی'),
  phone: z.string().regex(iranPhoneRegex),
});

export const checkoutSchema = z.object({
  shippingAddr: addressSchema,
  couponCode: z.string().optional(),
  notes: z.string().optional(),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
