'use client';
import { useState, useEffect } from 'react';
import { useRouter } from '@/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Link } from '@/navigation';

export default function LoginPage() {
  const t = useTranslations('Auth');
  const router = useRouter();
  const locale = useLocale();
  const [captcha, setCaptcha] = useState<{question:string, token:string}|null>(null);
  const [loading, setLoading] = useState(false);

  const loadCaptcha = async () => {
    const res = await fetch('/api/auth/login');
    const data = await res.json();
    setCaptcha(data);
  };
  useEffect(()=>{ loadCaptcha(); }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      phone: fd.get('phone'),
      password: fd.get('password'),
      captchaToken: captcha?.token,
      captchaAnswer: fd.get('captchaAnswer'),
    };
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload),
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'خطا');
      toast.success('خوش آمدید');
      router.push('/dashboard');
      router.refresh();
    } catch (err:any) {
      toast.error(err.message);
      loadCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-iran py-16 max-w-md mx-auto">
      <div className="card p-8">
        <h1 className="text-2xl font-bold mb-6">{t('login')}</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm block mb-1">{t('phone')}</label>
            <input name="phone" required className="input" placeholder="09123456789" dir="ltr" />
          </div>
          <div>
            <label className="text-sm block mb-1">{t('password')}</label>
            <input name="password" type="password" required className="input" />
          </div>
          {captcha && (
            <div className="bg-zinc-50 dark:bg-zinc-800 p-3 rounded-xl">
              <div className="text-sm mb-1">{t('captcha')}: <b>{captcha.question}</b></div>
              <input name="captchaAnswer" required className="input" placeholder="?" />
            </div>
          )}
          <button disabled={loading} className="btn-primary w-full">{loading ? '...' : t('loginBtn')}</button>
        </form>
        <p className="text-sm text-center mt-4 text-zinc-600">
          {t('noAccount')} <Link href="/signup" className="text-brand-600">ثبت‌نام</Link>
        </p>
        <div className="mt-6 text-[11px] text-zinc-500 bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl">
          تست:<br/>
          ادمین: 09120000000 / Admin123456<br/>
          مشتری: 09123456789 / Test123456
        </div>
      </div>
    </div>
  );
}
