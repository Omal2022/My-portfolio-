import type { TechIconName } from './tech-icons';

export const site = {
  name: 'Chika Egulemu',
  role: 'Full stack software engineer',
  email: 'chikaegus024@gmail.com',
  whatsapp: '2349130117401',
  veiraPayBot: { number: '+1 (711) 902-4815', href: 'https://wa.me/17119024815?text=Hi' },
  github: 'https://github.com/Omal2022',
  linkedin: 'https://linkedin.com/in/chika-egulemu-078025317',
  twitter: 'https://twitter.com/egulemu1922',
  cv: '/Chika-Egulemu-CV.pdf',
};

export const navItems = [
  { name: 'Demo', href: '#lab' },
  { name: 'Projects', href: '#work' },
  { name: 'Stack', href: '#stack' },
  { name: 'Contact', href: '#contact' },
];

export const projects: {
  name: string;
  date: string;
  note?: string;
  body: string;
  icons: TechIconName[];
  href?: string;
}[] = [
  {
    name: 'CXUREPAY',
    date: 'Nov to Dec 2025',
    body: 'A full stack escrow platform with separate dashboards for buyers, sellers and admins, plus milestone tracking, messaging and Paystack payments.',
    icons: ['nextdotjs', 'nodedotjs', 'express', 'mongodb', 'typescript'],
    href: 'https://github.com/Omal2022/cxure-pay',
  },
  {
    name: 'ZeroFlow Lite',
    date: 'Nov 2025',
    note: 'Zenith Bank Hackathon',
    body: 'A digital bank onboarding flow covering registration, identity verification and instant account creation, with simulated BVN and NIN checks.',
    icons: ['react', 'typescript', 'nodedotjs', 'express'],
    href: 'https://github.com/Omal2022/ZeroFLow',
  },
  {
    name: 'AgriSOS',
    date: 'Aug 2025',
    note: "2nd place, Africa's Talking Hackathon",
    body: 'Emergency alerts for farmers, with or without a smartphone. It works over USSD and the web, and notifies by SMS and voice call through Twilio.',
    icons: ['nextdotjs', 'nodedotjs', 'express', 'mongodb'],
    href: 'https://github.com/Omal2022/AgriSOS-App',
  },
  {
    name: 'ScribeWise',
    date: 'Aug 2025',
    body: 'A notes app built on the OpenAI API, with autocomplete, grammar correction, summaries, reminders and voice-to-text.',
    icons: ['nextdotjs', 'typescript', 'tailwindcss'],
  },
];

export const liveSites = [
  {
    name: 'VelvetCore',
    body: 'Marketing site for a luxury event planning brand. I handled the build, domain, hosting and deployment.',
    image: '/work/velvet.webp',
    href: 'https://velvet-app-theta.vercel.app',
  },
  {
    name: 'AmalaSpots',
    body: 'A crowdsourced map of amala spots with reviews and vendor sign-up, built for the GDG Hackathon.',
    image: '/work/amala.webp',
    href: 'https://amala-spots-one.vercel.app/',
  },
  {
    name: 'SafeCo',
    body: 'A services site for a security company, built with Next.js and Redux Toolkit.',
    image: '/work/safeco.webp',
    href: 'https://securityapp-delta.vercel.app',
  },
];

export const veiraPay: { stack: TechIconName[]; built: { title: string; body: string }[] } = {
  stack: ['nestjs', 'typescript', 'postgresql', 'redis', 'whatsapp'],
  built: [
    {
      title: 'A double-entry ledger',
      body: 'Every transaction writes a debit and a matching credit, so the books balance and fraud is easier to catch.',
    },
    {
      title: 'An escrow state machine',
      body: 'Creation, funding, disputes and release. Money can only move along a path the deal allows.',
    },
    {
      title: 'Deals inside a chat',
      body: 'A conversational flow for payments, logistics and deal tracking, with no app to install.',
    },
    {
      title: 'Two payment providers',
      body: 'Paystack and Flutterwave, with webhooks that fund the escrow and reconcile it automatically.',
    },
  ],
};

export const boundlessPay: { stack: TechIconName[]; built: { title: string; items: string[] }[] } =
  {
    stack: ['adonisjs', 'typescript', 'postgresql', 'mysql', 'react', 'docker', 'vitest'],
    built: [
      {
        title: 'Money products',
        items: [
          'Shipped the KYC system that closed a compliance gap in onboarding, across five verification states',
          'Built a savings platform with configurable plan types, wired into customer wallets',
          'Moved Business Suite customers from mock data to production APIs',
        ],
      },
      {
        title: 'Platform and cards',
        items: [
          'Designed and shipped secure admin endpoints for wallets, analytics, transactions and users',
          'Mapped the card domain so fees could be managed cleanly',
          'Documented how physical, virtual, linked and standalone cards work with wallets',
        ],
      },
      {
        title: 'Shipping safely',
        items: [
          'Put savings, investments and loans behind feature flags in every environment',
          'Standardised Docker, migrations and seed data so every developer starts from the same setup',
          'Helped design the modules behind cross-border and crypto-to-fiat flows',
        ],
      },
    ],
  };

export const teaching = [
  {
    title: 'Full stack development instructor, PluraCode',
    body: 'Since June 2026. I teach React, Next.js, Node.js and Express, taking students from a first build to a tested, deployed web application.',
  },
  {
    title: 'Backend development instructor, freelance',
    body: 'Since June 2026. I teach NestJS, REST API design and database integration through real server-side projects.',
  },
];

export const education = [
  {
    title: 'Diploma in Software Engineering',
    body: 'GoMyCode, Lagos, 2025. Capstone: a full stack escrow system.',
  },
  { title: 'B.Eng. Marine Engineering', body: 'University of Benin, 2025.' },
];

export type Tech = { name: string; icon: TechIconName; usedIn: string[] };

export const stackLayers: { name: string; items: Tech[] }[] = [
  {
    name: 'Interface',
    items: [
      {
        name: 'React',
        icon: 'react',
        usedIn: ['BoundlessPay', 'CXUREPAY', 'ZeroFlow Lite', 'AgriSOS'],
      },
      {
        name: 'Next.js',
        icon: 'nextdotjs',
        usedIn: ['CXUREPAY', 'AgriSOS', 'ScribeWise', 'VelvetCore', 'this site'],
      },
      { name: 'Redux', icon: 'redux', usedIn: ['SafeCo'] },
      {
        name: 'Tailwind CSS',
        icon: 'tailwindcss',
        usedIn: ['ScribeWise', 'VelvetCore', 'this site'],
      },
    ],
  },
  {
    name: 'Services',
    items: [
      { name: 'NestJS', icon: 'nestjs', usedIn: ['VeiraPay', 'my backend classes'] },
      {
        name: 'Node.js',
        icon: 'nodedotjs',
        usedIn: ['CXUREPAY', 'ZeroFlow Lite', 'AgriSOS', 'my PluraCode classes'],
      },
      {
        name: 'TypeScript',
        icon: 'typescript',
        usedIn: ['VeiraPay', 'CXUREPAY', 'ZeroFlow Lite', 'ScribeWise'],
      },
      { name: 'AdonisJS', icon: 'adonisjs', usedIn: ['BoundlessPay'] },
      { name: 'Express', icon: 'express', usedIn: ['CXUREPAY', 'ZeroFlow Lite', 'AgriSOS'] },
      { name: 'JWT', icon: 'jsonwebtokens', usedIn: ['CXUREPAY'] },
    ],
  },
  {
    name: 'Data',
    items: [
      { name: 'PostgreSQL', icon: 'postgresql', usedIn: ['VeiraPay', 'BoundlessPay'] },
      { name: 'Redis', icon: 'redis', usedIn: ['VeiraPay'] },
      { name: 'MySQL', icon: 'mysql', usedIn: ['BoundlessPay'] },
      { name: 'MongoDB', icon: 'mongodb', usedIn: ['CXUREPAY', 'AgriSOS'] },
      { name: 'TypeORM', icon: 'typeorm', usedIn: [] },
    ],
  },
  {
    name: 'Delivery',
    items: [
      { name: 'Docker', icon: 'docker', usedIn: ['BoundlessPay'] },
      { name: 'Vitest', icon: 'vitest', usedIn: ['BoundlessPay'] },
      { name: 'Testing Library', icon: 'testinglibrary', usedIn: ['BoundlessPay'] },
      { name: 'GitHub', icon: 'github', usedIn: ['CXUREPAY', 'ZeroFlow Lite', 'AgriSOS'] },
      { name: 'Vercel', icon: 'vercel', usedIn: ['VelvetCore', 'AmalaSpots', 'SafeCo'] },
      { name: 'Netlify', icon: 'netlify', usedIn: [] },
    ],
  },
];
