'use client';
import { useEffect, useState } from 'react';
import { useRouter, Link } from '@/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

export default function SignupPage() {
  const t = useTranslations('Auth');
  const router = useRouter();
  const [captcha, setCaptcha] = useState<{question:string, token:string}|null>(null);
  const [loading, setLoading] = useState(false);

  const loadCaptcha = async () => {
    const res = await fetch('/api/auth/signup');
    const data = await res.json();
    setCaptcha(data);
  };
  useEffect(()=>{ loadCaptcha(); }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      fullName: fd.get('fullName'),
      phone: fd.get('phone'),
      password: fd.get('password'),
      confirmPassword: fd.get('confirmPassword'),
      captchaToken: captcha?.token,
      captchaAnswer: fd.get('captchaAnswer'),
    };
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.error==='string'?data.error:'خطا در ثبت‌نام');
      toast.success('ثبت‌نام موفق');
      router.push('/dashboard');
    } catch(err:any){
      toast.error(err.message);
      loadCaptcha();
    } finally { setLoading(false); }
  };

  return (
    <div className="container-iran py-16 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6">{t('signup')}</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div><label className="text-sm block mb-1">{t('fullName')}</label><input name="fullName" required className="input" /></div>
          <div><label className="text-sm block mb-1">{t('phone')}</label><input name="phone" required className="input" dir="ltr" placeholder="09123456789" /></div>
          <div><label className="text-sm block mb-1">{t('password')}</label><input name="password" type="password" required minLength={8} className="input" /></div>
          <div><label className="text-sm block mb-1">{t('confirmPassword')}</label><input name="confirmPassword" type="password" required className="input" /></div>
          {captcha && <div className="bg-zinc-50 dark:bg-zinc-800 p-3 rounded-xl"><div className="text-sm mb-1">{t('captcha')}: <b>{captcha.question}</b></div><input name="captchaAnswer" required className="input" /></div>}
          <button disabled={loading} className="btn-primary w-full">{loading ? '...' : t('signupBtn')}</button>
        </form>
        <p className="text-sm text-center mt-4 text-zinc-600">{t('hasAccount')} <Link href="/login" className="text-brand-600">ورود</Link></p>
      </div>
    </div>
  );
}
