'use client';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { InstallButton } from '@/components/pwa/InstallButton';
export function Header() {
  const { setTheme, resolvedTheme } = useTheme(); const [m, setM] = useState(false); useEffect(() => setM(true), []);
  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur dark:bg-gray-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 h-14">
        <Link href="/" className="font-bold text-lg">📚 مانجا ريدر</Link>
        <div className="flex items-center gap-2">
          <Link href="/library" className="text-sm px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">المكتبة</Link>
          <InstallButton />
          <button onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} className="grid h-9 w-9 place-items-center rounded-lg border">{m && resolvedTheme === 'dark' ? '☀️' : '🌙'}</button>
        </div>
      </div>
    </header>
  );
}
