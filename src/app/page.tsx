import Link from 'next/link';
import { repo } from '@/lib/data';
import { MangaGrid } from '@/components/manga/MangaGrid';
export const revalidate = 60;
export default async function HomePage() {
  const { items: latest } = await repo.listManga({ sort: 'latest', limit: 12 });
  const { items: popular } = await repo.listManga({ sort: 'popular', limit: 12 });
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
        <h1 className="text-2xl font-bold">اقرأ أفضل المانهوا والمانجا</h1>
        <p className="mt-2 text-sm text-brand-100">منصة عربية سريعة ومريحة.</p>
        <Link href="/library" className="mt-4 inline-block rounded-lg bg-white px-5 py-2 text-sm font-bold text-brand-700">استكشف المكتبة</Link>
      </section>
      <section><h2 className="mb-4 text-lg font-bold">آخر التحديثات</h2><MangaGrid items={latest} /></section>
      <section><h2 className="mb-4 text-lg font-bold">الأكثر تقييماً</h2><MangaGrid items={popular} /></section>
    </div>
  );
}
