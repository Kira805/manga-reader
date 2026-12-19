import { Suspense } from 'react';
import Link from 'next/link';
import { repo, STATUS_LABELS, TYPE_LABELS } from '@/lib/data';
import { MangaGrid } from '@/components/manga/MangaGrid';
import { LibrarySearch } from '@/components/library/LibrarySearch';

export const dynamic = 'force-dynamic';

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function hrefWith(searchParams: SearchParams, updates: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    const single = first(value);
    if (single) params.set(key, single);
  }
  for (const [key, value] of Object.entries(updates)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  params.delete('page');
  const query = params.toString();
  return query ? `/library?${query}` : '/library';
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'true' : undefined}
      className={`rounded-full border px-3 py-1.5 text-xs transition ${
        active ? 'border-brand-600 bg-brand-600 text-white' : 'hover:border-brand-600'
      }`}
    >
      {children}
    </Link>
  );
}

export default async function LibraryPage({ searchParams }: { searchParams: SearchParams }) {
  const search = first(searchParams.search);
  const type = first(searchParams.type);
  const status = first(searchParams.status);
  const genre = first(searchParams.genre);
  const sort = first(searchParams.sort) ?? 'latest';

  const [genres, result] = await Promise.all([
    repo.getAllGenres(),
    repo.listManga({ search, type, status, genre, sort }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">المكتبة ({result.total})</h1>
      <Suspense fallback={<div className="h-[46px] rounded-xl border bg-white dark:bg-gray-900" />}>
        <LibrarySearch />
      </Suspense>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" aria-label="تصنيفات">
          <FilterLink href={hrefWith(searchParams, { genre: undefined })} active={!genre}>كل التصنيفات</FilterLink>
          {genres.map((item) => (
            <FilterLink
              key={item.slug}
              href={hrefWith(searchParams, { genre: genre === item.slug ? undefined : item.slug })}
              active={genre === item.slug}
            >
              {item.name}
            </FilterLink>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="النوع والحالة والترتيب">
          <FilterLink href={hrefWith(searchParams, { type: undefined })} active={!type}>كل الأنواع</FilterLink>
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <FilterLink key={value} href={hrefWith(searchParams, { type: type === value ? undefined : value })} active={type === value}>
              {label}
            </FilterLink>
          ))}
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <FilterLink key={value} href={hrefWith(searchParams, { status: status === value ? undefined : value })} active={status === value}>
              {label}
            </FilterLink>
          ))}
          <FilterLink href={hrefWith(searchParams, { sort: 'latest' })} active={sort === 'latest'}>الأحدث</FilterLink>
          <FilterLink href={hrefWith(searchParams, { sort: 'popular' })} active={sort === 'popular'}>الأعلى تقييماً</FilterLink>
          <FilterLink href={hrefWith(searchParams, { sort: 'title' })} active={sort === 'title'}>العنوان</FilterLink>
        </div>
      </div>

      <MangaGrid items={result.items} />
    </div>
  );
}
