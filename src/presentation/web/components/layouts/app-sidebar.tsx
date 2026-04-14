'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Route } from 'next';
import { useTheme } from '@/hooks/useTheme';

const navItems: { href: Route; label: string }[] = [
  { href: '/', label: 'Home' },
  { href: '/items', label: 'Items' },
  { href: '/settings', label: 'Settings' },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <aside className="bg-muted/40 flex w-60 flex-col border-r p-4">
      <div className="mb-8 text-lg font-semibold">MyApp</div>
      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`hover:bg-accent rounded-md px-3 py-2 text-sm transition-colors ${
              pathname === item.href ? 'bg-accent font-medium' : ''
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="hover:bg-accent mt-auto rounded-md px-3 py-2 text-sm"
      >
        Toggle Theme
      </button>
    </aside>
  );
}
