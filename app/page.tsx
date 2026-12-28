import Image from 'next/image';
import { ArrowUpRight, Download, Github, Linkedin, Mail, Terminal, Twitter } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';
import { EscrowLedger } from '@/components/escrow-ledger';
import { GlyphName } from '@/components/glyph-name';
import { MotionToggle } from '@/components/motion-toggle';
import { RequestLab } from '@/components/request-lab';
import { StackExplorer } from '@/components/stack-explorer';
import { TechIcon } from '@/components/tech-icon';
import { TestRun } from '@/components/test-run';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { boundlessPay, education, liveSites, projects, site, teaching, veiraPay } from '@/lib/site';
import { techIcons, type TechIconName } from '@/lib/tech-icons';
import { cn } from '@/lib/utils';
import { veiraPayQr } from '@/lib/veirapay-qr';

const contactLinks = [
  { label: site.email, href: `mailto:${site.email}`, icon: Mail },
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
      <section className="shell flex min-h-[calc(100svh-4rem)] flex-col justify-center py-8 [@media(max-height:700px)]:py-2">
        <GlyphName
          lines={['Chika', 'Egulemu']}
          className="font-display text-[clamp(3.1rem,min(17vw,21svh),12.5rem)] font-extrabold leading-[0.94] tracking-tight"
        />
        <p className="mt-10 max-w-[24ch] text-balance text-2xl font-bold leading-snug sm:mt-10 sm:text-4xl">
          I build backends that hold up when things go wrong.
        </p>
        <p className="mt-4 max-w-[54ch] text-lg text-muted-foreground">
          Full stack software engineer from Nigeria. I build APIs, databases and the apps on top of
          them.
        </p>
        <p className="mt-2 text-lg font-semibold text-ok">
          Open to backend and full stack roles, remote or on-site.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
          <Button asChild size="lg" className="px-3 font-semibold sm:px-6">
            <a href="#lab">
              <Terminal className="mr-2 hidden h-4 w-4 shrink-0 min-[360px]:block" aria-hidden />
              Fire a request
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="px-3 font-semibold sm:px-6">
            <a href="#work">See my projects</a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="col-span-2 border font-semibold sm:border-0"
          >
            <a href={site.cv} download>
              <Download className="mr-2 h-4 w-4" aria-hidden />
              Download CV
            </a>
          </Button>
        </div>
      </section>

      <section id="lab" className="shell pb-20 pt-10 lg:pb-28">
        <h2 className="section-title reveal">Fire a request. Watch what happens.</h2>
        <div className="mt-8">
          <RequestLab />
        </div>
      </section>

      <section id="work" className="border-t">
        <div className="shell section">
          <h2 className="font-display text-[clamp(2.5rem,8vw,6rem)] font-extrabold leading-none tracking-tight">
            Projects I have worked on
          </h2>

          <article id="veirapay" className="mt-16">
            <div className="reveal grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-3xl font-extrabold text-signal">VeiraPay</h3>
                  <Badge variant="outline" className="border-ok px-3 py-1 text-sm text-ok">
                    Live, try it now
                  </Badge>
                </div>
                <p className="section-title mt-4">It holds the money until both sides are happy</p>
              </div>
              <p className="text-lg text-muted-foreground">
                An escrow platform that lives inside WhatsApp, since April 2026. I lead the backend
                and built it from scratch in NestJS.
              </p>
            </div>

            <div className="reveal mt-10 flex flex-wrap items-center justify-between gap-8 rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
              <div className="max-w-xl">
                <h4 className="font-display text-2xl font-extrabold">Test it on your own phone</h4>
                <p className="mt-2 text-lg">
                  Say hi to the VeiraPay bot on WhatsApp and it will take you through a deal.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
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

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
              <h4 className="text-xl font-bold">What I built</h4>
              <TechRow icons={veiraPay.stack} />
            </div>
            <dl className="mt-6 grid gap-x-12 border-t sm:grid-cols-2">
              {veiraPay.built.map((item) => (
                <div key={item.title} className="reveal border-b py-6">
                  <dt className="text-lg font-bold">{item.title}</dt>
                  <dd className="mt-1 max-w-[48ch] text-muted-foreground">{item.body}</dd>
                </div>
              ))}
            </dl>

            <h4 className="mt-14 text-xl font-bold">
              How a deal moves, and what the ledger records
            </h4>
            <div className="mt-5">
              <EscrowLedger />
            </div>
          </article>
        </div>
      </section>

      <section id="experience" className="border-t">
        <div className="shell section">
          <article>
            <div className="reveal grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-end">
              <div>
                <h3 className="font-display text-3xl font-extrabold text-signal">BoundlessPay</h3>
                <p className="section-title mt-4">500+ tests stood behind every weekly release</p>
              </div>
              <p className="text-lg text-muted-foreground">
                A fintech platform for wallets, transactions, cards and savings. I worked there as a
                software engineer from October 2025 to August 2026.
              </p>
            </div>
            <div className="mt-10">
              <TestRun />
            </div>
            <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
              <h4 className="text-xl font-bold">What I built there</h4>
              <TechRow icons={boundlessPay.stack} />
            </div>
            <div className="mt-6 grid gap-10 lg:grid-cols-3">
              {boundlessPay.built.map((group) => (
                <div key={group.title} className="reveal">
                  <h5 className="text-lg font-bold text-signal">{group.title}</h5>
                  <ul className="mt-3 divide-y border-y">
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
        </div>
      </section>

      <section className="border-t">
        <div className="shell section">
          <h2 className="section-title reveal">More things I have shipped</h2>
          <ul className="mt-10 border-t">
            {projects.map((project) => (
              <li
                key={project.name}
                className="reveal grid gap-x-10 gap-y-4 border-b py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_6rem]"
              >
                <div>
                  <h3 className="font-display text-2xl font-extrabold">{project.name}</h3>
                  <p className="mt-1 text-muted-foreground">{project.date}</p>
                </div>
                <div className="max-w-[58ch]">
                  {project.note && <p className="mb-1 font-semibold text-signal">{project.note}</p>}
                  <p className="text-lg">{project.body}</p>
                  <TechRow icons={project.icons} className="mt-4" />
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

          <ul className="mt-14 grid gap-8 md:grid-cols-3">
            {liveSites.map((item) => (
              <li key={item.name} className="reveal">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <span className="block overflow-hidden rounded-xl border">
                    <Image
                      src={item.image}
                      alt={`${item.name} homepage`}
                      width={1280}
                      height={800}
                      className="transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="mt-4 flex items-center gap-1.5 text-xl font-bold group-hover:text-signal">
                    {item.name}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </a>
                <p className="mt-1 text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="stack" className="border-t">
        <div className="shell section">
          <h2 className="section-title reveal">The stack, and where I used it</h2>
          <div className="mt-10">
            <StackExplorer />
          </div>
        </div>
      </section>

      <section className="border-t">
        <div className="shell section grid gap-12 md:grid-cols-2">
          {[
            { title: 'I teach it too', items: teaching },
            { title: 'Where I learned', items: education },
          ].map((column) => (
            <div key={column.title} className="reveal">
              <h2 className="font-display text-3xl font-extrabold">{column.title}</h2>
              <dl className="mt-6 space-y-6">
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

      <section id="contact" className="border-t bg-panel">
        <div className="shell section grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="section-title">Send me a request</h2>
            <p className="mt-5 max-w-[44ch] text-lg text-muted-foreground">
              Hiring for a backend or full stack role, or looking for a mentor? Tell me about it.
            </p>
            <Button asChild size="lg" variant="outline" className="mt-6 font-semibold">
              <a href={site.cv} download>
                <Download className="mr-2 h-4 w-4" aria-hidden />
                Download CV
              </a>
            </Button>
            <ul className="mt-6">
              {contactLinks.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a href={href} className="inline-flex min-h-[2.75rem] items-center gap-3">
                    <Icon className="h-5 w-5" aria-hidden />
                    <span className="link">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>

      <footer className="shell flex flex-wrap items-center justify-between gap-2 py-6 text-muted-foreground">
        <p>© 2026 {site.name}</p>
        <MotionToggle />
        <p>Nigeria</p>
      </footer>
    </>
  );
}
