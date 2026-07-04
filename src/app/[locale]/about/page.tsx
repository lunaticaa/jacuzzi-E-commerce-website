export default function AboutPage({params:{locale}}:{params:{locale:string}}){
  return (
    <div className="container-iran py-16 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">{locale==='fa' ? 'درباره ایران' : 'About Iran'}</h1>
      <div className="prose prose-zinc dark:prose-invert">
        <p>برند «ایران» تولیدکننده تخصصی جکوزی و وان حمام لوکس از سال ۱۳۹۵. کیفیت جهانی، قیمت منصفانه، گارانتی واقعی.</p>
        <p>آدرس: تهران، ولیعصر • تلفن: ۰۲۱-۸۸۸۸۸۸۸۸ • ایمیل: info@iran-jacuzzi.ir</p>
      </div>
    </div>
  )
}
