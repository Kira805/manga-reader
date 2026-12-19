import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center text-center">
      <p className="text-6xl font-black text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">الصفحة غير موجودة</h1>
      <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
        ربما تغيّر رابط العمل أو الفصل. جرّب البحث في المكتبة للوصول إلى ما تريد.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white">
          العودة للرئيسية
        </Link>
        <Link href="/library" className="rounded-xl border px-6 py-3 text-sm font-bold">
          جرّب البحث في المكتبة
        </Link>
      </div>
    </section>
  );
}
