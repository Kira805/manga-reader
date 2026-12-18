import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { Header } from '@/components/layout/Header';
export const metadata: Metadata = { title: 'مانجا ريدر', description: 'منصتك العربية لقراءة المانهوا والمانجا' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider><Header /><main className="mx-auto max-w-7xl px-4 py-6">{children}</main></ThemeProvider>
      </body>
    </html>
  );
}
