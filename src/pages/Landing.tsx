import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, ArrowRight, BadgeCheck, Banknote, CheckCircle2, ChevronDown, Code2, Fingerprint, Gauge, KeyRound,
  Landmark, Layers, Lock, Menu, Moon, ReceiptText, ShieldCheck, Sun, X, Zap,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useTheme } from '../lib/theme';
import { useReveal } from '../hooks/useReveal';
import { useCountUp } from '../hooks/useCountUp';
import { cn } from '../lib/utils';

/* ---------- small building blocks ---------- */

function Reveal({ children, delay = 0, className, scale }: { children: ReactNode; delay?: number; className?: string; scale?: boolean }) {
  const ref = useReveal<HTMLDivElement>();
  return <div ref={ref} className={cn(scale ? 'reveal-scale' : 'reveal', className)} style={{ '--d': `${delay}ms` } as CSSProperties}>{children}</div>;
}

const btnPrimary = 'group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-fg shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:px-9 hover:shadow-xl hover:shadow-primary/30 active:scale-[.97]';
const btnGhost = 'inline-flex h-12 items-center justify-center rounded-full border border-line bg-card/70 px-7 text-sm font-semibold backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-card active:scale-[.97]';

function ScrollBar() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  // The bar "stretches" across the top as the page is scrolled.
  return <div className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"><div ref={bar} className="h-full origin-left bg-gradient-to-r from-primary via-accent to-primary" style={{ transform: 'scaleX(0)' }} /></div>;
}

/* ---------- navigation ---------- */

const links = [['Features', '#features'], ['How it works', '#how'], ['Security', '#security'], ['Developers', '#developers'], ['FAQ', '#faq']] as const;

function Nav() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const home = user?.role === 'ADMIN' ? '/admin' : '/dashboard';
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled ? 'border-b border-line bg-bg/80 shadow-sm backdrop-blur-xl' : 'bg-transparent')}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight" aria-label="ShreePay home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-fg shadow-md shadow-primary/30"><Landmark className="h-5 w-5" /></span>ShreePay
        </Link>
        <nav className="ml-8 hidden items-center gap-1 md:flex" aria-label="Sections">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="relative rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-fg after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100">{label}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={toggle} className="rounded-full p-2.5 text-muted transition hover:bg-subtle hover:text-fg" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          {user ? (
            <Link to={home} className="hidden h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-fg transition hover:-translate-y-0.5 sm:inline-flex">Open dashboard <ArrowRight className="h-4 w-4" /></Link>
          ) : (
            <>
              <Link to="/login" className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-muted transition hover:text-fg sm:inline-flex">Log in</Link>
              <Link to="/register" className="hidden h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-fg shadow-md shadow-primary/25 transition-all hover:-translate-y-0.5 hover:px-6 sm:inline-flex">Get started</Link>
            </>
          )}
          <button className="rounded-full p-2.5 text-muted hover:bg-subtle md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="animate-page-in border-b border-line bg-bg/95 px-4 pb-5 pt-2 backdrop-blur-xl md:hidden">
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-medium hover:bg-subtle">{label}</a>)}
          <div className="mt-3 flex gap-2">
            {user ? <Link to={home} className="flex h-11 flex-1 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-fg">Open dashboard</Link> : (
              <>
                <Link to="/login" className="flex h-11 flex-1 items-center justify-center rounded-full border border-line text-sm font-semibold">Log in</Link>
                <Link to="/register" className="flex h-11 flex-1 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-fg">Get started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------- hero ---------- */

function MockDashboard() {
  const balance = useCountUp('₹48,250.00', true, 1400);
  const rows = [
    { id: 'ORDER-1042', amt: '₹1,499.00', st: 'Verified', tone: 'text-success bg-success/10' },
    { id: 'ORDER-1041', amt: '₹799.00', st: 'Verified', tone: 'text-success bg-success/10' },
    { id: 'ORDER-1040', amt: '₹2,250.00', st: 'Pending', tone: 'text-warning bg-warning/10' },
  ];
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 animate-blob rounded-[2.5rem] bg-gradient-to-br from-primary/25 via-accent/15 to-transparent blur-2xl" />
      <div className="animate-float-slow rounded-3xl border border-line bg-card/90 p-5 shadow-2xl shadow-primary/10 backdrop-blur">
        <div className="flex items-center justify-between text-xs text-muted"><span className="font-medium uppercase tracking-wide">Available balance</span><span className="rounded-full bg-subtle px-2 py-0.5">Sample data</span></div>
        <p className="num mt-2 text-3xl font-semibold tracking-tight">{balance}</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-subtle"><div className="h-full w-2/3 animate-stretch-in origin-left rounded-full bg-gradient-to-r from-primary to-accent [animation-delay:600ms]" /></div>
        <ul className="mt-5 space-y-2.5">
          {rows.map((r, i) => (
            <li key={r.id} className="flex animate-page-in items-center justify-between rounded-xl border border-line bg-bg/60 px-3.5 py-3 text-sm" style={{ animationDelay: `${700 + i * 180}ms` }}>
              <span className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary"><ReceiptText className="h-4 w-4" /></span><span className="font-mono text-xs">{r.id}</span></span>
              <span className="flex items-center gap-2.5"><span className="num font-medium">{r.amt}</span><span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium', r.tone)}>{r.st}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -left-4 top-16 hidden animate-float rounded-2xl border border-line bg-card px-3.5 py-2.5 shadow-xl sm:flex sm:items-center sm:gap-2.5 sm:[animation-delay:-2s]">
        <span className="grid h-8 w-8 animate-pulse-ring place-items-center rounded-full bg-success/15 text-success"><CheckCircle2 className="h-4 w-4" /></span>
        <div><p className="text-xs font-semibold">Payment verified</p><p className="text-[11px] text-muted">Credited automatically</p></div>
      </div>
      <div className="absolute -right-3 bottom-10 hidden animate-float rounded-2xl border border-line bg-card px-3.5 py-2.5 shadow-xl sm:flex sm:items-center sm:gap-2.5 sm:[animation-delay:-4s]">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 text-primary"><Lock className="h-4 w-4" /></span>
        <div><p className="text-xs font-semibold">2-min access tokens</p><p className="text-[11px] text-muted">Session-bound</p></div>
      </div>
    </div>
  );
}

function Hero() {
  const { user } = useAuth();
  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-32 sm:px-6 sm:pb-28 sm:pt-40">
      <div className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] animate-blob rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-[360px] w-[360px] animate-blob rounded-full bg-accent/10 blur-3xl [animation-delay:-9s]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(var(--line)) 1px, transparent 0)', backgroundSize: '28px 28px' }} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="inline-flex animate-pop-in items-center gap-2 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-xs font-medium text-muted backdrop-blur"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />Server-side verified payments for merchants</span>
          <h1 className="mt-6 animate-page-in text-[2.5rem] font-semibold leading-[1.08] tracking-tight [animation-delay:100ms] sm:text-6xl">
            Accept payments.<br />
            <span className="relative inline-block"><span className="text-gradient">Verify instantly.</span>
              <span className="absolute -bottom-1.5 left-0 h-[5px] w-full animate-stretch-in origin-left rounded-full bg-gradient-to-r from-primary to-accent [animation-delay:700ms]" aria-hidden /></span><br />
            Settle with confidence.
          </h1>
          <p className="mt-6 max-w-xl animate-page-in text-base leading-relaxed text-muted [animation-delay:250ms] sm:text-lg">
            Create payment links from the dashboard or the API. ShreePay confirms every payment on its own servers, credits your ledger exactly once, and keeps a full audit trail. Withdrawals are reviewed and paid manually.
          </p>
          <div className="mt-9 flex animate-page-in flex-wrap items-center gap-3 [animation-delay:400ms]">
            {user ? (
              <Link to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className={btnPrimary}>Open dashboard <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            ) : (
              <>
                <Link to="/register" className={btnPrimary}>Create free account <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
                <Link to="/login" className={btnGhost}>Log in</Link>
              </>
            )}
          </div>
          <ul className="mt-9 flex animate-page-in flex-wrap gap-x-6 gap-y-2 text-sm text-muted [animation-delay:550ms]">
            {['Sign in with Google or email', 'Exactly-once crediting', 'Complete audit trail'].map((t) => <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary" />{t}</li>)}
          </ul>
        </div>
        <MockDashboard />
      </div>
    </section>
  );
}

/* ---------- marquee ---------- */

const chips = ['Instant verification', 'Exactly-once ledger', 'Idempotent API', 'Hosted payment pages', 'Scoped API keys', 'Google sign-in', 'Email OTP', 'Audit logs', 'Manual payouts', 'Usage analytics'];
function Marquee() {
  const row = [...chips, ...chips];
  return (
    <div className="border-y border-line bg-subtle/40 py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]" aria-hidden>
      <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
        {row.map((c, i) => <span key={i} className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-card px-4 py-2 text-sm text-muted"><Zap className="h-3.5 w-3.5 text-primary" />{c}</span>)}
      </div>
    </div>
  );
}

/* ---------- features ---------- */

function GlowCard({ children, className }: { children: ReactNode; className?: string }) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return <div onMouseMove={onMove} className={cn('glow-card h-full rounded-2xl border border-line bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl', className)}>{children}</div>;
}

const features = [
  { icon: Zap, title: 'Instant verification', body: 'Your balance only moves after ShreePay has confirmed the payment, status, order and amount, on the server.' },
  { icon: Layers, title: 'A ledger you can trust', body: 'Available, reserved and withdrawn balances are tracked per entry and reconcile every time. No double credits.' },
  { icon: Code2, title: 'Developer-first API', body: 'Create and check payments with scoped API keys. Idempotency keys make retries safe by design.' },
  { icon: Banknote, title: 'Reviewed withdrawals', body: 'Request a payout from the dashboard. An administrator reviews, pays and marks it, and every step is logged.' },
  { icon: Activity, title: 'Live analytics', body: 'Revenue, success rate and API usage in one place, with order and transaction search.' },
  { icon: ShieldCheck, title: 'Secure by default', body: 'Hardened sessions, short-lived access tokens, rate limits and lockouts protect every account.' },
];

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Features</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Everything you need to get paid</h2>
        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-gradient-to-r from-primary to-accent stretch-x" />
      </Reveal>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={i * 80}>
            <GlowCard>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110"><f.icon className="h-5 w-5" /></span>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
            </GlowCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- how it works ---------- */

const steps = [
  { t: 'Create a payment', d: 'Generate a link in the dashboard or with one API call. Each order gets its own hosted payment page.' },
  { t: 'Customer pays', d: 'They complete the payment on the secure page, served from our domain.' },
  { t: 'We verify it', d: 'ShreePay checks the payment on its servers. No button to press, no polling code to write.' },
  { t: 'Ledger credited', d: 'Your balance updates exactly once. Request a withdrawal whenever you like.' },
];

function HowItWorks() {
  const ref = useReveal<HTMLDivElement>(0.2);
  return (
    <section id="how" className="border-y border-line bg-subtle/40 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">From link to ledger in four steps</h2>
        </Reveal>
        <div ref={ref} className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
          <div className="absolute left-[calc(12.5%)] right-[calc(12.5%)] top-6 hidden h-0.5 bg-line md:block"><div className="stretch-x h-full bg-gradient-to-r from-primary to-accent" style={{ '--d': '300ms' } as CSSProperties} /></div>
          <div className="absolute bottom-4 left-6 top-6 w-0.5 bg-line md:hidden"><div className="stretch-y h-full bg-gradient-to-b from-primary to-accent" /></div>
          {steps.map((s, i) => (
            <div key={s.t} className="reveal relative pl-16 md:pl-0 md:text-center" style={{ '--d': `${i * 140}ms` } as CSSProperties}>
              <span className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-full border-2 border-primary bg-card text-base font-semibold text-primary shadow-lg shadow-primary/15 md:relative md:mx-auto">{i + 1}</span>
              <h3 className="mt-0 text-lg font-semibold md:mt-5">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- security ---------- */

const security = [
  { icon: Lock, t: 'Short-lived access tokens', d: 'Every dashboard request carries a signed token that expires after 2 minutes and only works with its own session.' },
  { icon: Fingerprint, t: 'Hardened sessions', d: 'HttpOnly, signed, SameSite cookies, strict origin checks and server-side session records you can revoke.' },
  { icon: KeyRound, t: 'Argon2id passwords', d: 'Passwords are hashed with Argon2id. Weak and common passwords are rejected, accounts lock after repeated failures.' },
  { icon: BadgeCheck, t: 'Google sign-in, verified server-side', d: 'Google ID tokens are validated by our servers with single-use nonces. Admin accounts never use it.' },
  { icon: Gauge, t: 'Rate limits and idempotency', d: 'Per-IP and per-key limits, replay-safe API calls and exactly-once crediting at the database level.' },
  { icon: ReceiptText, t: 'Full audit trail', d: 'Security events and every administrator action are recorded with time and actor.' },
];

function Security() {
  return (
    <section id="security" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Security</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Security is layered, not bolted on</h2>
          <p className="mt-5 leading-relaxed text-muted">Nothing the browser says is trusted. Permissions, amounts and ownership are enforced on the server for every request, so what you see on screen never decides what you are allowed to do.</p>
          <div className="mt-6 h-1 w-28 rounded-full bg-gradient-to-r from-primary to-accent stretch-x" />
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2">
          {security.map((s, i) => (
            <Reveal key={s.t} delay={i * 70} scale>
              <div className="group h-full rounded-2xl border border-line bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"><s.icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-semibold">{s.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- developers ---------- */

const SAMPLE = `curl -X POST https://<your-api>/api/v1/payments/create \\
  -H "Authorization: Bearer sk_live_xxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{"orderId":"ORDER123","amount":500}'

# → { "success": true, "data": { "status": "PENDING",
#     "paymentUrl": "https://<pay-host>/pay/SP…" } }`;

function Developers() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(SAMPLE); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard may be blocked */ }
  };
  return (
    <section id="developers" className="border-y border-line bg-subtle/40 px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Developers</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">One call to create a payment</h2>
          <ul className="mt-6 space-y-3 text-muted">
            {['Scoped API keys, shown once and stored hashed', 'Idempotency-Key support for safe retries', 'Payments verify themselves, just read the status', 'Clear error codes and per-key rate limits'].map((t) => (
              <li key={t} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{t}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal scale delay={120}>
          <div className="overflow-hidden rounded-2xl border border-line bg-[#0d1110] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-red-400/80" /><i className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" /><i className="h-2.5 w-2.5 rounded-full bg-green-400/80" /></span>
              <button onClick={copy} className="rounded-md px-2.5 py-1 text-xs text-white/70 transition hover:bg-white/10 hover:text-white">{copied ? 'Copied ✓' : 'Copy'}</button>
            </div>
            <pre className="overflow-x-auto p-5 text-[12.5px] leading-relaxed text-teal-100"><code>{SAMPLE}</code></pre>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const faqs = [
  ['How are payments verified?', 'After the customer pays, ShreePay checks the payment on its own servers (status, order reference and amount) and only then credits your ledger. Your browser or your customer\'s browser is never trusted for this.'],
  ['Does ShreePay move money automatically?', 'No. You request a withdrawal, an administrator reviews it, pays you manually and marks it as paid. Each step is recorded in the audit log.'],
  ['Do I need to press a verify button?', 'No. Payments are detected and credited automatically. Your dashboard updates on its own while an order is pending.'],
  ['How do I sign in?', 'With your email and password (a 6-digit code confirms your email), or with your Google account.'],
  ['Is there an API?', 'Yes. Create an API key in the dashboard and call the REST endpoints to create payments and read their status. The docs are inside the dashboard.'],
] as const;

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <Reveal className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">FAQ</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Good questions</h2>
      </Reveal>
      <div className="mt-12 space-y-3">
        {faqs.map(([q, a], i) => (
          <Reveal key={q} delay={i * 60}>
            <details className="group rounded-2xl border border-line bg-card px-5 py-4 transition-colors open:border-primary/40 open:shadow-card">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">{q}<ChevronDown className="faq-chevron h-5 w-5 shrink-0 text-muted transition-transform duration-300" /></summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- CTA + footer ---------- */

function Cta() {
  const { user } = useAuth();
  return (
    <section className="px-4 pb-24 sm:px-6">
      <Reveal scale>
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] px-6 py-16 text-center text-white sm:px-12" style={{ background: 'linear-gradient(135deg,#0b3b37 0%,#0f766e 55%,#14b8a6 120%)' }}>
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 animate-blob rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 animate-blob rounded-full bg-teal-200/10 blur-3xl [animation-delay:-7s]" />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">Ready to start accepting verified payments?</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80">Create your account in a minute with Google or email.</p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <Link to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-teal-900 transition-all hover:-translate-y-0.5 hover:px-10 active:scale-[.97]">Open dashboard <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            ) : (
              <>
                <Link to="/register" className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-teal-900 transition-all hover:-translate-y-0.5 hover:px-10 active:scale-[.97]">Create free account <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
                <Link to="/login" className="inline-flex h-12 items-center rounded-full border border-white/40 px-8 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-white/10 active:scale-[.97]">Log in</Link>
              </>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
        <span className="flex items-center gap-2 font-medium text-fg"><Landmark className="h-4 w-4 text-primary" />ShreePay</span>
        <p>Withdrawals are reviewed and paid manually, with a full audit trail.</p>
        <nav className="flex gap-5" aria-label="Footer"><Link to="/login" className="hover:text-fg">Log in</Link><Link to="/register" className="hover:text-fg">Register</Link></nav>
      </div>
    </footer>
  );
}

export default function Landing() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'ShreePay: verified payments for merchants';
    return () => { document.title = prev; };
  }, []);
  return (
    <div className="overflow-x-clip">
      <ScrollBar />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Features />
        <HowItWorks />
        <Security />
        <Developers />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
