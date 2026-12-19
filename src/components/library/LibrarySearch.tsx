'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function LibrarySearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSearch = searchParams.get('search') ?? '';
  const [value, setValue] = useState(currentSearch);
  const [isPending, startTransition] = useTransition();
  const firstRender = useRef(true);

  useEffect(() => {
    setValue(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (value === currentSearch) return;

    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set('search', value.trim());
      else params.delete('search');
      params.delete('page');
      const query = params.toString();
      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [value, currentSearch, pathname, router, searchParams]);

  return (
    <div className="relative">
      <label htmlFor="library-search" className="sr-only">ابحث في المكتبة</label>
      <input
        id="library-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="ابحث بالعنوان أو التصنيف..."
        autoComplete="off"
        className="w-full rounded-xl border bg-white px-4 py-3 pe-11 text-sm outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 dark:bg-gray-900 dark:focus:ring-brand-950"
      />
      {isPending && (
        <span
          aria-label="جارٍ البحث"
          className="absolute end-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-brand-100 border-t-brand-600"
        />
      )}
    </div>
  );
}
