'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { Download, Menu, Moon, Sun } from 'lucide-react';
import { CommandMenu } from '@/components/command-menu';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { navItems, site } from '@/lib/site';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pendingHref = useRef<string | null>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const iconButton = 'h-11 w-11';
  const [current, setCurrent] = useState('');

  // Mark the section being read. Sections without a link belong to the one before them.
  useEffect(() => {
    const owner = new Map<Element, string>();
    let href = '';
    document.querySelectorAll('main section').forEach((section) => {
      if (navItems.some((item) => item.href === `#${section.id}`)) href = `#${section.id}`;
      owner.set(section, href);
    });
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => entry.isIntersecting && setCurrent(owner.get(entry.target)!)),
      { rootMargin: '-40% 0px -59% 0px' },
    );
    owner.forEach((_, section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="shell flex h-16 items-center justify-between">
        <a href="#top" className="whitespace-nowrap font-display text-[0.875rem] font-extrabold min-[360px]:text-lg">
          {site.name}
        </a>
        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="mr-3 hidden md:block">
            <ul className="flex">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={current === item.href ? 'true' : undefined}
                    className="flex h-11 items-center px-3 font-medium decoration-primary decoration-2 underline-offset-8 hover:underline aria-[current]:underline"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <CommandMenu />
          <Button
            variant="ghost"
            size="icon"
            className={iconButton}
            aria-label="Switch between light and dark theme"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          >
            <Moon className="h-5 w-5 dark:hidden" />
            <Sun className="hidden h-5 w-5 dark:block" />
          </Button>
          <Button asChild className="ml-2 hidden h-11 font-semibold lg:inline-flex">
            <a href={site.cv} download>
              <Download className="mr-2 h-4 w-4" aria-hidden />
              Download CV
            </a>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={`${iconButton} md:hidden`}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              className="flex flex-col"
              onCloseAutoFocus={(e) => {
                // Returning focus to the menu button would cancel the scroll,
                // so wait for the sheet to close and then go to the section.
                if (!pendingHref.current) return;
                e.preventDefault();
                window.location.hash = pendingHref.current;
                pendingHref.current = null;
              }}
            >
              <SheetTitle className="font-display">Menu</SheetTitle>
              <SheetDescription className="sr-only">Sections of this page</SheetDescription>
              <nav aria-label="Mobile">
                <ul>
                  {navItems.map((item) => (
                    <li key={item.href} className="border-b">
                      <a
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          pendingHref.current = item.href;
                          setOpen(false);
                        }}
                        className="flex h-14 items-center text-xl font-semibold"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <Button asChild size="lg" className="mt-4">
                <a href={site.cv} download>
                  <Download className="mr-2 h-4 w-4" />
                  Download CV
                </a>
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
