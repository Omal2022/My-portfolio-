'use client';

import { useEffect, useState } from 'react';
import { navItems } from '@/lib/site';

/** The nav link for the section being read. Sections without a link belong to the one before them. */
export function useCurrentSection() {
  const [current, setCurrent] = useState('');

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

  return current;
}
