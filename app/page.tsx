import Image from 'next/image';
import { ArrowUpRight, Download, Github, Linkedin, Terminal, Twitter } from 'lucide-react';
import { CareerTimeline } from '@/components/career-timeline';
import { ContactForm } from '@/components/contact-form';
import { EscrowLedger } from '@/components/escrow-ledger';
import { GlyphName } from '@/components/glyph-name';
import { MotionToggle } from '@/components/motion-toggle';
import { QuickFacts } from '@/components/quick-facts';
import { RequestLab } from '@/components/request-lab';
import { Bus, Row, Section } from '@/components/section';
import { StackExplorer } from '@/components/stack-explorer';
import { TechIcon } from '@/components/tech-icon';
import { TestRun } from '@/components/test-run';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  boundlessPay,
  edoState,
  education,
  liveSites,
  projects,
  site,
  teaching,
  veiraPay,
} from '@/lib/site';
import { techIcons, type TechIconName } from '@/lib/tech-icons';
import { cn } from '@/lib/utils';
import { veiraPayQr } from '@/lib/veirapay-qr';

const contactLinks = [
  { label: 'LinkedIn', href: site.linkedin, icon: Linkedin },
  { label: 'GitHub', href: site.github, icon: Github },
  { label: 'Twitter', href: site.twitter, icon: Twitter },
];

function TechRow({ icons, className }: { icons: TechIconName[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-4', className)}>
      {icons.map((icon) => (
        <li key={icon} title={techIcons[icon].title}>
          <TechIcon name={icon} width={24} height={24} />
          <span className="sr-only">{techIcons[icon].title}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      <section>
        <div className="shell pb-8 pt-8 sm:pb-10 sm:pt-12">
          <GlyphName
            lines={['Chika', 'Egulemu']}
            className="font-display text-[clamp(3.1rem,min(16.5vw,18svh),10.5rem)] font-extrabold leading-[0.94] tracking-tight"
          />
          <p className="mt-7 max-w-[26ch] text-balance text-2xl font-bold leading-snug sm:max-w-none sm:text-3xl">
            I build backends that hold up when things go wrong.
          </p>
          <p className="mt-3 max-w-[58ch] text-lg text-muted-foreground">
            Full stack software engineer from Nigeria. I build APIs, databases and the apps on top
            of them.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
            <Button asChild size="lg" className="px-3 font-semibold sm:px-6">
              <a href="#lab">
                <Terminal className="mr-2 hidden h-4 w-4 shrink-0 min-[360px]:block" aria-hidden />
                Try to break it
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="px-3 font-semibold sm:px-6">
              <a href={site.cv} download>
                <Download className="mr-2 h-4 w-4" aria-hidden />
                Download CV
              </a>
            </Button>
            <ul className="col-span-2 flex gap-2 sm:ml-auto">
              {contactLinks.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-accent"
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <QuickFacts />
      </section>

      <Section id="timeline" title="What I have been building">
        <CareerTimeline />
      </Section>

      <Section
        id="lab"
        title="Fire a request, then break something"
        aside={<p className="text-muted-foreground">Two of my projects, simplified</p>}
      >
        <RequestLab />
      </Section>

      <Section id="work" title="Projects I have worked on">
        <article id="veirapay" className="scroll-mt-16">
          <Row>
            <div className="reveal grid gap-6 md:grid-cols-[1.35fr_1fr] md:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-2xl font-extrabold text-signal">VeiraPay</h3>
                  <Badge variant="outline" className="gap-2 border-ok px-3 py-1 text-sm text-ok">
                    <span aria-hidden className="live-dot" />
                    Try the bot
                  </Badge>
                </div>
                <p className="statement mt-3">It holds the money until both sides are happy</p>
              </div>
              <p className="text-lg text-muted-foreground">
                An escrow and commerce platform that lives inside WhatsApp. I built and ran its
                backend in NestJS, fully remote, from May 2024 to October 2026.
              </p>
            </div>
          </Row>

          <div className="shell border-b py-4">
            <h4 className="text-lg font-bold">Answer the chat and watch the books</h4>
          </div>
          <EscrowLedger />

          <div className="flex flex-wrap items-center justify-between gap-8 bg-primary px-5 py-8 text-primary-foreground sm:px-8">
            <div className="max-w-xl">
              <h4 className="font-display text-2xl font-extrabold">Now try the real one</h4>
              <p className="mt-2 text-lg">
                Say hi to the VeiraPay bot on WhatsApp and see how it answers.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-primary-foreground font-semibold tabular-nums text-primary hover:bg-primary-foreground/90"
                >
                  <a href={site.veiraPayBot.href} target="_blank" rel="noopener noreferrer">
                    <TechIcon name="whatsapp" width={20} height={20} className="mr-2" />
                    {site.veiraPayBot.number}
                  </a>
                </Button>
                <a
                  href="https://veirapay.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center gap-1.5 px-2 font-semibold underline underline-offset-4"
                >
                  veirapay.com
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
            <figure className="hidden items-center gap-4 md:flex">
              <figcaption className="max-w-[9ch] text-right font-semibold">
                Scan to open the chat
              </figcaption>
              <svg
                viewBox={`-2 -2 ${veiraPayQr.size + 4} ${veiraPayQr.size + 4}`}
                role="img"
                aria-label="QR code that opens the VeiraPay bot on WhatsApp"
                shapeRendering="crispEdges"
                className="h-36 w-36 rounded-lg bg-white"
              >
                <path d={veiraPayQr.path} fill="#000" />
              </svg>
            </figure>
          </div>

          <div className="shell flex flex-wrap items-center justify-between gap-4 border-b py-4">
            <h4 className="text-lg font-bold">What I built</h4>
            <TechRow icons={veiraPay.stack} />
          </div>
          <dl className="grid sm:grid-cols-2 [&>div:nth-child(-n+4)]:sm:border-b [&>div:nth-child(odd)]:sm:border-r">
            {veiraPay.built.map((item) => (
              <div
                key={item.title}
                className="border-b px-5 py-6 last:border-b-0 sm:border-b-0 sm:px-8"
              >
                <dt className="text-lg font-bold">{item.title}</dt>
                <dd className="mt-1 max-w-[48ch] text-muted-foreground">{item.body}</dd>
              </div>
            ))}
          </dl>
        </article>
      </Section>

      <section id="experience">
        <Bus />
        <article>
          <Row>
            <div className="reveal grid gap-6 md:grid-cols-[1.35fr_1fr] md:items-end">
              <div>
                <h3 className="font-display text-2xl font-extrabold text-signal">BoundlessPay</h3>
                <p className="statement mt-3">500+ tests stood behind every weekly release</p>
              </div>
              <p className="text-lg text-muted-foreground">
                A fintech platform for wallets, transactions, cards and savings. I worked there as a
                software engineer from October 2025 to August 2026.
              </p>
            </div>
          </Row>
          <TestRun />
          <div className="shell flex flex-wrap items-center justify-between gap-4 border-b py-4">
            <h4 className="text-lg font-bold">What I built there</h4>
            <TechRow icons={boundlessPay.stack} />
          </div>
          <div className="grid lg:grid-cols-3 lg:divide-x">
            {boundlessPay.built.map((group) => (
              <div
                key={group.title}
                className="border-b px-5 py-6 last:border-b-0 sm:px-8 lg:border-b-0"
              >
                <h5 className="text-lg font-bold text-signal">{group.title}</h5>
                <ul className="mt-2 divide-y">
                  {group.items.map((item) => (
                    <li key={item} className="py-3">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section id="edo">
        <Bus />
        <Row>
          <div className="grid gap-6 md:grid-cols-[1.35fr_1fr] md:items-end">
            <h3 className="font-display text-2xl font-extrabold text-signal">
              Edo State Government
            </h3>
            <p className="text-lg text-muted-foreground">
              Frontend developer in the Office of the Special Assistant to the Governor, from March
              2023 to February 2025.
            </p>
          </div>
        </Row>
        <dl className="grid divide-y lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {edoState.map((item) => (
            <div key={item.title} className="px-5 py-6 sm:px-8">
              <dt className="text-lg font-bold">{item.title}</dt>
              <dd className="mt-1 max-w-[52ch] text-muted-foreground">{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section id="more" title="More things I have shipped">
        <ul>
          {projects.map((project) => (
            <li
              key={project.name}
              className="shell grid gap-x-10 gap-y-3 border-b py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_6rem]"
            >
              <div>
                <h3 className="font-display text-xl font-extrabold">{project.name}</h3>
                <p className="mt-1 text-muted-foreground">{project.date}</p>
              </div>
              <div className="max-w-[58ch]">
                {project.note && <p className="mb-1 font-semibold text-signal">{project.note}</p>}
                <p>{project.body}</p>
                <TechRow icons={project.icons} className="mt-3" />
              </div>
              {project.href && (
                <Button
                  asChild
                  variant="outline"
                  className="h-11 justify-self-start md:justify-self-end"
                >
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.name} code on GitHub`}
                  >
                    <Github className="mr-2 h-4 w-4" aria-hidden />
                    Code
                  </a>
                </Button>
              )}
            </li>
          ))}
        </ul>
        <ul className="grid divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
          {liveSites.map((item) => (
            <li key={item.name}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block h-full px-5 py-6 transition-colors duration-150 hover:bg-accent sm:px-8"
              >
                <span className="block overflow-hidden rounded-lg border">
                  <Image
                    src={item.image}
                    alt={`${item.name} homepage`}
                    width={1280}
                    height={800}
                    className="transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-4 flex items-center gap-1.5 text-lg font-bold group-hover:text-signal">
                  {item.name}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
                <span className="mt-1 block text-muted-foreground">{item.body}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="stack" title="The stack, and where I used it">
        <StackExplorer />
      </Section>

      <section id="teaching">
        <Bus />
        <div className="grid md:grid-cols-2 md:divide-x">
          {[
            { title: 'I teach it too', items: teaching },
            { title: 'Where I learned', items: education },
          ].map((column) => (
            <div
              key={column.title}
              className="border-b px-5 py-8 last:border-b-0 sm:px-8 md:border-b-0"
            >
              <h2 className="section-title">{column.title}</h2>
              <dl className="mt-5 space-y-5">
                {column.items.map((item) => (
                  <div key={item.title}>
                    <dt className="text-lg font-bold">{item.title}</dt>
                    <dd className="mt-1 max-w-[52ch] text-muted-foreground">{item.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <Section id="contact" title="Send me a request">
        <div className="shell grid gap-10 py-8 sm:py-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <p className="max-w-[44ch] text-lg">
              Hiring for a backend or full stack role, or looking for a mentor? Tell me about it.
            </p>
            <a
              href={`mailto:${site.email}`}
              className="link mt-5 inline-flex min-h-[2.75rem] items-center break-all"
            >
              {site.email}
            </a>
            <div className="mt-4">
              <Button asChild size="lg" variant="outline" className="font-semibold">
                <a href={site.cv} download>
                  <Download className="mr-2 h-4 w-4" aria-hidden />
                  Download CV
                </a>
              </Button>
            </div>
          </div>
          <ContactForm />
        </div>
      </Section>

      <Bus />
      <footer className="shell flex flex-wrap items-center justify-between gap-2 py-4 text-muted-foreground">
        <p>© 2026 {site.name}</p>
        <MotionToggle />
        <p>Nigeria</p>
      </footer>
    </>
  );
}
