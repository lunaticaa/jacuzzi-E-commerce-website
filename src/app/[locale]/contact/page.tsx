'use client';
import { useState } from 'react';
import { toast } from 'sonner';

export default function ContactPage(){
  return (
    <div className="container-iran py-16 grid md:grid-cols-2 gap-10">
      <div>
        <h1 className="text-3xl font-bold mb-4">تماس با ما</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mb-6">پشتیبانی ۹ تا ۱۸ شنبه تا چهارشنبه</p>
        <ul className="space-y-2 text-sm">
          <li>📞 ۰۲۱-۸۸۸۸۸۸۸۸</li>
          <li>📱 ۰۹۱۲-۰۰۰۰۰۰۰</li>
          <li>✉️ info@iran-jacuzzi.ir</li>
          <li>📍 تهران، ولیعصر، پلاک ۱۲۳۴</li>
        </ul>
        <div className="mt-6 text-xs text-zinc-500">نقشه: (در نسخه نهایی Map.ir / Neshan embed)</div>
      </div>
      <form onSubmit={e=>{e.preventDefault(); toast.success('پیام ارسال شد')}} className="card p-6 space-y-4">
        <input className="input" placeholder="نام شما" required />
        <input className="input" placeholder="موبایل" required />
        <textarea className="input" rows={5} placeholder="پیام..." required />
        <button className="btn-primary w-full">ارسال پیام</button>
      </form>
    </div>
  )
}
