import type { Metadata } from 'next';
import { QueryProvider } from '@/components/providers';
import { AppShell } from '@/components/layouts';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'MyApp',
  description: 'Clean Architecture TypeScript Boilerplate',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.theme==='dark'||(localStorage.theme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <QueryProvider>
          <AppShell>{children}</AppShell>
        </QueryProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
