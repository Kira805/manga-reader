import Link from 'next/link';
import { repo } from '@/lib/data';
import { MangaGrid } from '@/components/manga/MangaGrid';
export const dynamic = 'force-dynamic';
export default async function LibraryPage({ searchParams }: { searchParams: any }) {
  const [genres, result] = await Promise.all([
    repo.getAllGenres(),
    repo.listManga({ search: searchParams.search, type: searchParams.type, status: searchParams.status, genre: searchParams.genre, sort: searchParams.sort ?? 'latest' }),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">المكتبة ({result.total})</h1>
      <form className="flex gap-2">
        <input name="search" defaultValue={searchParams.search} placeholder="ابحث..." className="flex-1 rounded-lg border bg-white px-4 py-2 text-sm dark:bg-gray-900" />
        <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">بحث</button>
      </form>
      <div className="flex gap-2 flex-wrap">
        {genres.map(g => <Link key={g.slug} href={`/library?genre=${g.slug}`} className={`rounded-full border px-3 py-1 text-xs ${searchParams.genre === g.slug ? 'bg-brand-600 text-white' : ''}`}>{g.name}</Link>)}
      </div>
      <MangaGrid items={result.items} />
    </div>
  );
}
