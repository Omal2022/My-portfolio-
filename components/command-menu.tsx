'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { Check, Copy, Download, Github, Hash, Linkedin, Search, SunMoon } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { navItems, site } from '@/lib/site';

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const pendingHref = useRef<string | null>(null);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const act = (fn: () => void) => () => {
    fn();
    setOpen(false);
  };

  // Navigate once the dialog has gone: closing it returns focus, which would cancel the scroll.
  useEffect(() => {
    if (open || !pendingHref.current) return;
    const href = pendingHref.current;
    pendingHref.current = null;
    const timer = setTimeout(() => {
      window.location.hash = href;
    }, 250);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        className="inline-flex h-11 items-center gap-2 rounded-lg px-3 text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground md:border"
      >
        <Search className="h-4 w-4" aria-hidden />
        <span className="hidden md:inline">Jump to</span>
        <kbd className="hidden font-mono text-xs lg:inline">Ctrl K</kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <DialogTitle className="sr-only">Command menu</DialogTitle>
        <DialogDescription className="sr-only">Jump to a section or run an action</DialogDescription>
        <CommandInput placeholder="Type a command" className="text-base" />
        <CommandList>
          <CommandEmpty>Nothing matches that.</CommandEmpty>
          <CommandGroup heading="Go to">
            {navItems.map((item) => (
              <CommandItem key={item.href} onSelect={act(() => (pendingHref.current = item.href))}>
                <Hash className="mr-2" aria-hidden />
                {item.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Do">
            <CommandItem
              onSelect={() => {
                navigator.clipboard.writeText(site.email).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                });
              }}
            >
              {copied ? <Check className="mr-2 text-ok" aria-hidden /> : <Copy className="mr-2" aria-hidden />}
              {copied ? 'Email copied' : 'Copy email address'}
            </CommandItem>
            <CommandItem
              onSelect={act(() => {
                const a = document.createElement('a');
                a.href = site.cv;
                a.download = '';
                a.click();
              })}
            >
              <Download className="mr-2" aria-hidden />
              Download CV
            </CommandItem>
            <CommandItem onSelect={act(() => window.open(site.github, '_blank', 'noopener'))}>
              <Github className="mr-2" aria-hidden />
              Open GitHub
            </CommandItem>
            <CommandItem onSelect={act(() => window.open(site.linkedin, '_blank', 'noopener'))}>
              <Linkedin className="mr-2" aria-hidden />
              Open LinkedIn
            </CommandItem>
            <CommandItem onSelect={act(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'))}>
              <SunMoon className="mr-2" aria-hidden />
              Switch theme
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
