import { useEffect, useRef, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import {
  Award,
  Sparkles,
  HeartHandshake,
  MapPin,
  Phone,
  Clock,
  Instagram,
  Send,
  Leaf,
  ShieldCheck,
  Gem,
  CheckCircle2,
  Baby,
  PartyPopper,
  Rocket,
  Users,
  Bot,
  ArrowUpRight,
  GraduationCap,
  Layers,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { AIAvatarAssistant, openBookingAssistant } from "./AIAvatarAssistant";
import { MASTERS, PRICE_ITEMS, type PriceItem } from "./salonData";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const VIDEOS = [
  { label: "Окрашивание волос", src: "/works/work1.mp4" },
  { label: "Изменение цвета волос", src: "/works/first1.mp4" },
  { label: "Подбор прически", src: "/works/second2.mp4" },
  { label: "Уход за волосами", src: "/works/work3.mp4" },
  { label: "Восстановление волос", src: "/works/third3.mp4" },
  { label: "Вечерняя укладка", src: "/works/work4.mp4" },
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("reveal-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
}

function PageLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  // Waits only for fonts + a short minimum display time — NOT window "load",
  // which would block on heavy below-the-fold assets like the gallery videos
  // (served from a separate ~230MB media volume) and stall the loader for ages.
  useEffect(() => {
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const timeout = new Promise((resolve) => setTimeout(resolve, 1200));
    const minDisplay = new Promise((resolve) => setTimeout(resolve, 500));

    Promise.all([Promise.race([fontsReady, timeout]), minDisplay]).then(() => {
      setFading(true);
      setTimeout(() => setVisible(false), 500);
    });
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden={fading}
      className={cn(
        "fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-6 bg-background transition-opacity duration-500",
        fading ? "opacity-0 pointer-events-none" : "opacity-100",
      )}
    >
      <img src="/logo.jpg" alt="NGB.STUDIO" className="h-16 w-16 rounded-full object-cover" />
      <div className="font-serif text-2xl text-heading tracking-wide">NGB.STUDIO</div>
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-border">
        <div className="h-full w-1/3 rounded-full bg-primary animate-loader-bar" />
      </div>
    </div>
  );
}

export function SalonLanding() {
  useReveal();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageLoader />
      <Header />
      <Hero />
      <About />
      <Services />
      <Price />
      <Masters />
      <VideoGallery />
      <WhyUs />
      <MoreThanSalon />
      <FranchiseInvestors />
      <Contacts />
      <Footer />
      <AIAvatarAssistant />
    </div>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-2">
      <img src="/logo.jpg" alt="NGB.STUDIO" className="h-9 w-9 rounded-full object-cover" />
      <span className={`font-serif text-xl tracking-wide ${light ? "text-white" : "text-black"}`}>
        NGB.STUDIO
      </span>
    </a>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
      setMobileOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#about", label: "О салоне" },
    { href: "#services", label: "Услуги" },
    { href: "#price", label: "Прайс" },
    { href: "#masters", label: "Мастера" },
    { href: "#franchise", label: "Франшиза" },
    { href: "#contacts", label: "Контакты" },
  ];

  useEffect(() => {
    const sections = links
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-colors duration-300",
        (scrolled || mobileOpen) && "bg-card/90 backdrop-blur-sm border-b border-border shadow-sm",
      )}
    >
      <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
        <Logo light={!scrolled && !mobileOpen} />
        <nav className="hidden lg:flex items-center gap-8 text-sm">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={cn(
                "border-b-2 pb-1 transition-colors duration-300",
                activeHref === l.href ? "border-primary" : "border-transparent",
                scrolled ? "text-black/80 hover:text-black" : "text-white/80 hover:text-white",
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openBookingAssistant}
            className="hidden sm:inline-flex items-center rounded-full px-5 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300"
          >
            Записаться
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={mobileOpen}
            className={cn(
              "lg:hidden grid h-10 w-10 place-items-center rounded-full transition-colors duration-300",
              scrolled || mobileOpen ? "text-black" : "text-white",
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden bg-card border-t border-border px-6 py-4 flex flex-col gap-4 text-sm shadow-sm">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "w-fit border-b-2 pb-1 text-foreground/80 hover:text-foreground transition-colors duration-300",
                activeHref === l.href ? "border-primary" : "border-transparent",
              )}
            >
              {l.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openBookingAssistant();
            }}
            className="inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300"
          >
            Записаться
          </button>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative h-screen min-h-[640px] w-full overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/videos/first.mp4" type="video/mp4" />
      </video>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <div data-reveal className="mb-8 flex items-center gap-2 text-white">
          <Sparkles className="h-5 w-5" />
        </div>

        <h1
          data-reveal
          className="font-serif text-4xl md:text-6xl lg:text-7xl font-light text-white max-w-5xl leading-[1.05] animate-float-up"
          style={{ animationDelay: "0.1s" }}
        >
          NGB.STUDIO — ваша красота в надёжных руках
        </h1>

        <p
          data-reveal
          className="mt-8 max-w-xl text-base md:text-lg text-white/80 font-light animate-float-up"
          style={{ animationDelay: "0.2s" }}
        >
          Профессиональный уход, стиль и внимание к деталям для вас и всей семьи.
        </p>

        <div
          data-reveal
          className="mt-12 flex flex-col sm:flex-row gap-4 animate-float-up"
          style={{ animationDelay: "0.3s" }}
        >
          <button
            type="button"
            onClick={openBookingAssistant}
            className="inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300 shadow-sm"
          >
            Записаться на визит
          </button>
          <a
            href="#services"
            className="inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-medium border border-white/50 bg-transparent text-white hover:bg-white/10 hover:border-white transition-colors duration-300"
          >
            Посмотреть услуги
          </a>
        </div>
      </div>

      {/* <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 text-xs tracking-[0.3em] uppercase animate-bounce">
        ⬇ Scroll ⬇
      </div> */}
    </section>
  );
}

function SectionTitle({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div data-reveal className="mx-auto max-w-2xl text-center mb-14">
      {eyebrow && (
        <div className="text-xs tracking-[0.3em] uppercase mb-4 flex items-center justify-center gap-2 text-foreground/60">
          <div className="h-px w-8 bg-gradient-to-r from-transparent to-foreground/30" />
          {eyebrow}
          <div className="h-px w-8 bg-gradient-to-l from-transparent to-foreground/30" />
        </div>
      )}
      <h2 className="font-serif text-4xl md:text-5xl font-light text-heading">{title}</h2>
      {subtitle && <p className="mt-4 text-base text-foreground/60">{subtitle}</p>}
    </div>
  );
}

function About() {
  const advantages = [
    {
      icon: "/icon/icon-expertise.svg",
      title: "Опытные мастера",
      text: "Команда профессионалов с многолетним опытом и постоянным обучением.",
    },
    {
      icon: "/icon/icon-materials.svg",
      title: "Премиальные материалы",
      text: "Только проверенные бренды с современными технологиями ухода.",
    },
    {
      icon: "/icon/icon-care.svg",
      title: "Персональный подход",
      text: "AI-подбор услуг под вашу красоту и стиль жизни.",
    },
    {
      icon: "/icon/icon-location.svg",
      title: "Уютные пространства",
      text: "Салоны в центре города с продуманным дизайном интерьера.",
    },
  ];
  return (
    <section id="about" className="py-28 px-6 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-1/2 -left-1/2 w-full h-full bg-[radial-gradient(circle,oklch(0.8864_0.0428_234.02_/_0.25)_0%,transparent_70%)] blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl grid lg:grid-cols-2 gap-16 items-center relative z-10">
        <div data-reveal className="relative group">
          <img
            src="/public/photo.jpg"
            alt="Интерьер салона"
            loading="lazy"
            className="relative rounded-[2rem] w-full h-[400px] sm:h-[480px] lg:h-[560px] object-cover border border-border shadow-sm"
          />
          <div className="absolute -bottom-8 -right-8 hidden lg:block surface rounded-2xl px-6 py-4">
            <div className="font-serif text-3xl text-primary-hover">12+</div>
            <div className="text-xs uppercase tracking-widest text-foreground/50 mt-1">
              лет лидерства
            </div>
          </div>
        </div>

        <div data-reveal>
          <div className="text-xs tracking-[0.3em] uppercase text-foreground/60 mb-4">О салоне</div>
          <h2 className="font-serif text-4xl md:text-5xl font-light text-heading leading-tight">
            Пространство, созданное для <span className="text-primary-hover">красоты</span>
          </h2>
          <p className="mt-6 text-foreground/70 leading-relaxed">
            NGB.STUDIO — место, где забота о себе становится приятным ритуалом. С 2013 года мы
            объединяем минимализм, качество и искусство красоты. Каждая процедура — это продуманный
            опыт, разработанный командой современных стилистов и косметологов.
          </p>
          <div className="mt-10 grid sm:grid-cols-2 gap-5">
            {advantages.map((a) => (
              <div
                key={a.title}
                className="flex gap-4 surface p-4 rounded-xl hover:border-primary-hover/50 transition-all duration-300"
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-secondary/50 border border-border">
                  <img src={a.icon} alt="" className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-heading">{a.title}</div>
                  <div className="text-sm text-foreground/60 mt-1">{a.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const SERVICE_TABS = [
  {
    value: "salon",
    label: "Салон для взрослых",
    items: [
      {
        icon: Sparkles,
        title: "Взрослые услуги",
        text: "Стрижки, окрашивание, укладки и уход для взрослых гостей.",
      },
      { icon: Gem, title: "Премиум-уходы", text: "СПА-программы и косметология high-end уровня." },
    ],
  },
  {
    value: "academy",
    label: "Детская Академия & Шоу",
    items: [
      {
        icon: GraduationCap,
        title: "Детские курсы",
        text: "Обучающие beauty-программы для детей в игровом формате.",
      },
      {
        icon: Baby,
        title: "Детские стрижки",
        text: "Бережные стрижки для самых маленьких гостей.",
      },
      {
        icon: PartyPopper,
        title: "Выездные шоу",
        text: "Makeup и стайлинг-выезды на праздники и мероприятия.",
      },
    ],
  },
];

// Deterministic pseudo-random hash (NOT Math.random) — must stay stable between
// server and client renders, otherwise React hydration mismatches on every reload.
function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const BRANCH_LENGTH = 268;
const STEM_SEGMENTS = 7;
const LEAF_COUNT = 34;

function makeStemPath(seed: number) {
  let d = "M20 0";
  let px = 20;
  for (let i = 1; i <= STEM_SEGMENTS; i++) {
    const t = i / STEM_SEGMENTS;
    const y = t * BRANCH_LENGTH;
    const wobble = (seededRandom(seed * 13.7 + i * 4.3) - 0.5) * 30;
    const x = 24 + Math.sin(t * Math.PI * 2.3 + seed) * 12 + wobble;
    const c1x = px + (seededRandom(seed * 5.3 + i) - 0.5) * 14;
    const c1y = y - (BRANCH_LENGTH / STEM_SEGMENTS) * 0.6;
    const c2x = x + (seededRandom(seed * 8.1 + i) - 0.5) * 14;
    const c2y = y - (BRANCH_LENGTH / STEM_SEGMENTS) * 0.2;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    px = x;
  }
  return d;
}

function makeLeaves(seed: number) {
  return Array.from({ length: LEAF_COUNT }, (_, i) => {
    const t = i / (LEAF_COUNT - 1);
    const y = t * BRANCH_LENGTH + (seededRandom(seed * 9.7 + i * 2.3) - 0.5) * 6;
    const side = seededRandom(seed * 4.4 + i * 1.7) > 0.5 ? 1 : -1;
    const stemX = 24 + Math.sin(t * Math.PI * 2.3 + seed) * 12;
    const reach = 6 + seededRandom(seed * 5.19 + i * 3.1) * 10;
    const jitterX = (seededRandom(seed * 7.13 + i * 2.9) - 0.5) * 8;
    const x = stemX + side * reach + jitterX;
    const jitterR = (seededRandom(seed * 3.71 + i * 1.3) - 0.5) * 40;
    const r = (side > 0 ? 15 : 195) + jitterR;
    const s = Math.max(0.35, 1.1 - t * 0.55 + (seededRandom(seed * 2.17 + i * 4.7) - 0.5) * 0.2);
    return { x, y, r, s, m: side < 0 };
  });
}

function WillowBranch({
  className,
  flip = false,
  rotate = 0,
  seed = 0,
}: {
  className?: string;
  flip?: boolean;
  rotate?: number;
  seed?: number;
}) {
  const pivotX = flip ? 120 : 20;
  const stemPath = makeStemPath(seed);
  const leaves = makeLeaves(seed);
  return (
    <svg viewBox="0 0 140 268" className={className} fill="none" aria-hidden="true">
      <g transform={rotate ? `rotate(${rotate} ${pivotX} 0)` : undefined}>
        <g transform={flip ? "translate(140,0) scale(-1,1)" : undefined}>
          <path
            className="vine-stem"
            d={stemPath}
            stroke="#7C8F63"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1}
          />
          {leaves.map((leaf, i) => (
            <path
              key={i}
              className="vine-leaf"
              d="M0 0C5 -11 16 -15 22 -8C15 -3 8 7 0 0Z"
              fill="#93AC7C"
              opacity="0.85"
              transform={`translate(${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)}) rotate(${leaf.r.toFixed(1)}) scale(${(leaf.m ? -leaf.s : leaf.s).toFixed(3)} ${leaf.s.toFixed(3)})`}
              style={{ "--leaf-delay": `${((leaf.y / BRANCH_LENGTH) * 1.4).toFixed(2)}s` } as React.CSSProperties}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

type VineConfig = {
  side: "left" | "right";
  offset: number;
  top: number;
  w: number;
  h: number;
  rotate: number;
  delay: number;
  hidden?: "md" | "lg" | "xl" | "2xl";
};

const HIDDEN_CLASS: Record<NonNullable<VineConfig["hidden"]>, string> = {
  md: "hidden md:block",
  lg: "hidden lg:block",
  xl: "hidden xl:block",
  "2xl": "hidden 2xl:block",
};

const SERVICE_VINES: VineConfig[] = [
  { side: "left", offset: 4, top: 0, w: 140, h: 320, rotate: -9, delay: 0 },
  { side: "right", offset: 8, top: 24, w: 110, h: 280, rotate: 14, delay: 0.1 },
  { side: "left", offset: 100, top: 44, w: 90, h: 230, rotate: 24, delay: 0.2, hidden: "md" },
  { side: "right", offset: 140, top: 2, w: 150, h: 360, rotate: -13, delay: 0.3, hidden: "md" },
  { side: "left", offset: 210, top: 14, w: 96, h: 250, rotate: -20, delay: 0.4, hidden: "lg" },
  { side: "right", offset: 80, top: 50, w: 118, h: 300, rotate: 9, delay: 0.5, hidden: "lg" },
  { side: "left", offset: 310, top: 64, w: 78, h: 210, rotate: 27, delay: 0.6, hidden: "xl" },
  { side: "right", offset: 250, top: 0, w: 145, h: 350, rotate: -11, delay: 0.7, hidden: "xl" },
  { side: "left", offset: 20, top: 96, w: 70, h: 190, rotate: -30, delay: 0.8, hidden: "xl" },
  { side: "right", offset: 380, top: 34, w: 88, h: 240, rotate: 17, delay: 0.9, hidden: "2xl" },
  { side: "left", offset: 440, top: 6, w: 104, h: 270, rotate: -14, delay: 1.0, hidden: "2xl" },
  { side: "right", offset: 470, top: 56, w: 74, h: 200, rotate: 21, delay: 1.1, hidden: "2xl" },
  { side: "left", offset: 150, top: 110, w: 62, h: 165, rotate: 33, delay: 1.2, hidden: "2xl" },
  { side: "right", offset: 190, top: 80, w: 68, h: 175, rotate: -26, delay: 1.3, hidden: "2xl" },
];

function Services() {
  return (
    <section id="services" className="py-28 px-6 relative overflow-hidden bg-muted/40">
      {SERVICE_VINES.map((v, i) => (
        <div
          key={i}
          data-reveal
          className={cn("vine-illustration pointer-events-none absolute z-0", v.hidden && HIDDEN_CLASS[v.hidden])}
          style={{
            top: v.top,
            [v.side]: v.offset,
            width: v.w,
            height: v.h,
            animationDelay: `${v.delay}s`,
          }}
        >
          <WillowBranch className="h-full w-full" flip={v.side === "right"} rotate={v.rotate} seed={i} />
        </div>
      ))}
      <div className="mx-auto max-w-5xl relative z-10">
        <SectionTitle
          eyebrow="Услуги"
          title="Меню красоты"
          subtitle="Выберите путь — премиальный салон или детская академия."
        />
        <Tabs defaultValue="salon">
          <div data-reveal className="flex justify-center mb-10">
            <TabsList className="grid grid-cols-2 h-auto w-full max-w-sm gap-1 rounded-full surface p-1.5 sm:inline-flex sm:w-fit sm:max-w-none">
              {SERVICE_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-full px-3 py-2.5 text-xs whitespace-normal text-center leading-tight font-medium text-foreground/70 transition-all duration-300 sm:px-6 sm:text-sm sm:whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {SERVICE_TABS.map((tab) => (
            <TabsContent key={tab.value} value={tab.value} className="mt-0">
              <div
                data-reveal
                className={cn(
                  "grid gap-5 mb-10",
                  tab.items.length === 2
                    ? "sm:grid-cols-2 max-w-2xl mx-auto"
                    : "sm:grid-cols-2 lg:grid-cols-3",
                )}
              >
                {tab.items.map((item) => (
                  <div
                    key={item.title}
                    className="flex gap-4 surface p-6 rounded-2xl hover:border-primary-hover/50 hover:-translate-y-1 transition-all duration-300 group"
                  >
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary/50 border border-border group-hover:border-primary-hover/50 transition-all duration-300">
                      <item.icon className="h-5 w-5 text-primary-hover" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-heading">{item.title}</div>
                      <div className="text-sm text-foreground/60 mt-1">{item.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div data-reveal className="flex justify-center">
                <button
                  type="button"
                  onClick={openBookingAssistant}
                  className="inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300"
                >
                  Записаться
                </button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

function Price() {
  const [selected, setSelected] = useState<PriceItem | null>(null);

  return (
    <section id="price" className="py-28 px-6 relative overflow-hidden">
      <div className="mx-auto max-w-3xl relative z-10">
        <SectionTitle
          eyebrow="Прайс"
          title="Стоимость услуг"
          subtitle="Базовые направления и цены «от». Точную стоимость мастер уточнит на консультации."
        />
        <div data-reveal className="surface rounded-[2rem] divide-y divide-border overflow-hidden">
          {PRICE_ITEMS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setSelected(item)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-300 hover:bg-secondary/30 group"
            >
              <span className="font-medium text-heading">{item.title}</span>
              <span className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-medium text-primary-hover whitespace-nowrap">
                  {item.price}
                </span>
                <ChevronRight className="h-4 w-4 text-foreground/40 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </button>
          ))}
        </div>
        <div data-reveal className="mt-10 flex justify-center">
          {/* <button
            type="button"
            onClick={openBookingAssistant}
            className="inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300"
          >
            Записаться
          </button> */}
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md surface rounded-[2rem] border-border p-8">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl font-normal text-heading">
                  {selected.title}
                </DialogTitle>
                <DialogDescription className="pt-2 leading-relaxed text-foreground/70">
                  {selected.description}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-2">
                <div className="text-xs uppercase tracking-widest text-foreground/50">Стоимость</div>
                <div className="font-serif text-3xl text-primary-hover">{selected.price}</div>
              </div>
              <DialogFooter className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    openBookingAssistant();
                  }}
                  className="w-full inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300"
                >
                  Записаться
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Masters() {
  return (
    <section id="masters" className="py-28 px-6 relative overflow-hidden">
      <div className="mx-auto max-w-7xl relative z-10">
        <SectionTitle
          eyebrow="Команда"
          title="Наши мастера"
          subtitle="Мастера, которые создают вашу лучшую версию."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {MASTERS.map((m, idx) => (
            <article
              key={m.name}
              data-reveal
              className="group animate-float-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className="relative overflow-hidden rounded-[1.5rem] mb-5 bg-secondary/30 border border-border">
                <img
                  src={m.img}
                  alt={m.name}
                  className="h-[380px] w-full object-cover transition-all duration-700 group-hover:scale-105"
                />
              </div>
              <div className="text-xs tracking-[0.25em] uppercase mb-2 text-primary-hover">
                {m.role}
              </div>
              <h3 className="font-serif text-2xl text-heading mb-2">{m.name}</h3>
              <p className="text-sm text-foreground/60 leading-relaxed">{m.exp}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function VideoGallery() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const autoplay = useRef(Autoplay({ delay: 3000, stopOnInteraction: false, stopOnMouseEnter: true }));

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  return (
    <section className="py-28 px-6 relative overflow-hidden bg-muted/40">
      <div className="mx-auto max-w-7xl relative z-10">
        <SectionTitle
          eyebrow="Галерея"
          title="Видеопортфолио"
          subtitle="Реальные работы наших мастеров."
        />
        <div className="relative">
          <Carousel
            setApi={setApi}
            opts={{ loop: true, align: "start" }}
            plugins={[autoplay.current]}
          >
            <CarouselContent className="-ml-5">
              {VIDEOS.map((v) => (
                <CarouselItem key={v.src} className="pl-5 basis-full md:basis-1/3">
                  <div
                    data-reveal
                    className="relative aspect-[4/5] rounded-2xl overflow-hidden group cursor-grab active:cursor-grabbing border border-border hover:border-primary-hover/50 transition-all duration-300"
                  >
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="absolute inset-0 h-full w-full object-cover pointer-events-none transition-transform duration-700 group-hover:scale-105"
                    >
                      <source src={v.src} type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-white">
                      <div className="font-serif text-xl">{v.label}</div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <div className="flex justify-center items-center gap-6 mt-8">
            <button
              onClick={() => api?.scrollPrev()}
              className="p-3 rounded-full surface hover:border-primary-hover/50 transition-all duration-300"
              aria-label="Предыдущий слайд"
            >
              <ChevronLeft className="h-5 w-5 text-primary-hover" />
            </button>

            <div className="flex justify-center gap-2">
              {VIDEOS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => api?.scrollTo(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    idx === current ? "w-8 bg-primary-hover" : "w-2.5 bg-border"
                  }`}
                  aria-label={`Слайд ${idx + 1}`}
                />
              ))}
            </div>

            <button
              onClick={() => api?.scrollNext()}
              className="p-3 rounded-full surface hover:border-primary-hover/50 transition-all duration-300"
              aria-label="Следующий слайд"
            >
              <ChevronRight className="h-5 w-5 text-primary-hover" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  const items = [
    {
      icon: Gem,
      title: "Продуманный сервис",
      text: "Технологии красоты, проверенные лучшими брендами мира.",
    },
    {
      icon: ShieldCheck,
      title: "Безопасность",
      text: "Стандарты стерильности медицинского уровня и тщательный контроль качества.",
    },
    {
      icon: Leaf,
      title: "Забота о коже",
      text: "AI-диагностика подбирает уход под глубокий анализ кожи.",
    },
    {
      icon: Award,
      title: "Сертифицированные мастера",
      text: "Регулярные стажировки в России и за рубежом.",
    },
    {
      icon: HeartHandshake,
      title: "Комфорт и забота",
      text: "Атмосфера спокойствия и забота о госте с первой минуты.",
    },
    {
      icon: Sparkles,
      title: "Результат гарантирован",
      text: "Прозрачные ожидания и долгосрочный эффект красоты.",
    },
  ];
  return (
    <section className="py-28 px-6 relative overflow-hidden">
      <div className="mx-auto max-w-7xl relative z-10">
        <SectionTitle eyebrow="Почему мы" title="Что нас выделяет" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {items.map((it, idx) => (
            <div
              key={it.title}
              data-reveal
              className="flex gap-5 group animate-float-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-secondary/50 border border-border group-hover:border-primary-hover/50 transition-all duration-300">
                <it.icon className="h-6 w-6 text-primary-hover" strokeWidth={1.4} />
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-xl text-heading mb-2">{it.title}</h3>
                <p className="text-sm text-foreground/60 leading-relaxed">{it.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const ECOSYSTEM = [
  {
    icon: Sparkles,
    title: "Салон Красоты",
    text: "Премиальный уход, стрижки, окрашивание и спа-процедуры для взрослых гостей.",
  },
  {
    icon: Baby,
    title: "Детская Академия",
    text: "Стрижки и первые beauty-ритуалы в формате игры — бережно и с заботой о детях.",
  },
  {
    icon: PartyPopper,
    title: "Выездные шоу",
    text: "Makeup и стайлинг-выезды на свадьбы, фотосессии и корпоративные мероприятия.",
  },
  {
    icon: Rocket,
    title: "Будущая франшиза",
    text: "Масштабируем концепцию NGB.STUDIO в новых городах вместе с партнёрами.",
  },
];

function MoreThanSalon() {
  return (
    <section className="py-28 px-6 relative overflow-hidden bg-muted/40">
      <div className="mx-auto max-w-7xl relative z-10">
        <div data-reveal className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] surface">
            <Sparkles className="h-4 w-4 text-primary-hover" />
            <span className="text-primary-hover">Наша экосистема</span>
          </div>
        </div>
        <SectionTitle
          eyebrow="Экосистема"
          title="Больше чем салон"
          subtitle="NGB.STUDIO растёт и развивается — от beauty-сервиса до выездных шоу и франшизы."
        />

        <div
          data-reveal
          className="mb-12 flex flex-col sm:flex-row items-center gap-6 rounded-[2rem] p-8 md:p-10 surface text-center sm:text-left"
        >
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary/50 border border-border">
            <Users className="h-7 w-7 text-primary-hover" strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-xs tracking-[0.3em] uppercase font-medium text-primary-hover">
              Family Space
            </div>
            <h3 className="font-serif text-2xl md:text-3xl mt-1 text-heading">
              Пространство для всей семьи
            </h3>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ECOSYSTEM.map((item, idx) => (
            <article
              key={item.title}
              data-reveal
              className="group relative rounded-[1.5rem] p-7 surface hover:border-primary-hover/50 hover:-translate-y-2 transition-all duration-300 cursor-pointer animate-float-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className="flex items-start justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary/50 border border-border group-hover:border-primary-hover/50 transition-all duration-300">
                  <item.icon className="h-5 w-5 text-primary-hover" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-primary-hover opacity-0 -translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0" />
              </div>
              <h3 className="font-serif text-xl mt-5 mb-2 text-heading">{item.title}</h3>
              <p className="text-sm text-foreground/60 leading-relaxed">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const NAME_ALLOWED = /[^A-Za-zА-Яа-яЁё\s-]/g;
const PHONE_ALLOWED = /[^0-9+()\-\s]/g;
const NAME_VALID = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s-]*$/;

type FranchiseForm = {
  name: string;
  phone: string;
  city: string;
  investment: string;
};

type FranchiseErrors = Partial<Record<keyof FranchiseForm, boolean>>;

const INVESTMENT_RANGES = ["до 3 млн ₽", "3–7 млн ₽", "7–15 млн ₽", "более 15 млн ₽"];

const FRANCHISE_HIGHLIGHTS = [
  {
    icon: Bot,
    title: "IT-бизнес",
    text: "Цифровая платформа бронирования, аналитики и CRM во всех точках сети.",
  },
  {
    icon: Layers,
    title: "3 источника дохода",
    text: "Салон, детская академия и выездные шоу — в рамках одной франшизы.",
  },
  {
    icon: Sparkles,
    title: "ИИ-управление",
    text: "ИИ-аватар ведёт запись клиентов, обучение персонала и отчётность.",
  },
  {
    icon: TrendingUp,
    title: "Графики доходности",
    text: "Прозрачная финмодель с прогнозом окупаемости по месяцам.",
  },
];

const REVENUE_CHART = [28, 38, 52, 66, 80, 96];

function FranchiseInvestors() {
  const [form, setForm] = useState<FranchiseForm>({
    name: "",
    phone: "",
    city: "",
    investment: "",
  });
  const [errors, setErrors] = useState<FranchiseErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const setField = <K extends keyof FranchiseForm>(key: K, value: FranchiseForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: false }));
  };

  const validate = (): boolean => {
    const next: FranchiseErrors = {};
    if (!form.name.trim() || !NAME_VALID.test(form.name.trim())) next.name = true;
    const digits = form.phone.replace(/\D/g, "");
    if (!form.phone.trim() || digits.length < 10) next.phone = true;
    if (!form.city.trim() || !NAME_VALID.test(form.city.trim())) next.city = true;
    if (!form.investment) next.investment = true;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    setTimeout(() => {
      setForm({ name: "", phone: "", city: "", investment: "" });
      setErrors({});
      setSubmitted(false);
    }, 5000);
  };

  const fieldCls = (hasError?: boolean) =>
    cn(
      "w-full rounded-xl border bg-card px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:border-transparent transition",
      hasError
        ? "border-destructive ring-1 ring-destructive focus:ring-destructive"
        : "border-border focus:ring-primary-hover/50 focus:border-transparent",
    );

  const triggerCls = (hasError?: boolean) =>
    cn(
      "h-auto w-full rounded-xl border bg-card px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:border-transparent transition",
      hasError
        ? "border-destructive ring-1 ring-destructive focus:ring-destructive"
        : "border-border focus:ring-primary-hover/50 focus:border-transparent",
    );

  const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
    <label className="block text-xs uppercase tracking-widest text-foreground/70 mb-2">
      {children} <span className="text-destructive">*</span>
    </label>
  );

  return (
    <section id="franchise" className="py-28 px-6 relative overflow-hidden">
      <div className="mx-auto max-w-7xl grid lg:grid-cols-2 gap-16 items-start relative z-10">
        <div data-reveal>
          <div className="text-xs tracking-[0.3em] uppercase text-primary-hover mb-4 flex items-center gap-2">
            <Rocket className="h-4 w-4" />
            Франшиза и инвесторы
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-light text-heading leading-tight">
            Инвестируйте в <span className="text-primary-hover">растущую экосистему</span>
          </h2>
          <p className="mt-6 text-foreground/70 leading-relaxed">
            NGB.STUDIO — технологичный бизнес на пересечении beauty и ИИ, с несколькими источниками
            дохода и прозрачной моделью масштабирования в новые города.
          </p>

          <div className="mt-10 grid sm:grid-cols-2 gap-5">
            {FRANCHISE_HIGHLIGHTS.map((h) => (
              <div key={h.title} className="flex gap-4 surface p-4 rounded-lg">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-secondary/50 border border-border">
                  <h.icon className="h-5 w-5 text-primary-hover" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-heading">{h.title}</div>
                  <div className="text-sm text-foreground/60 mt-1">{h.text}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[1.5rem] surface p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="text-xs uppercase tracking-widest text-foreground/60">
                Прогноз доходности, месяцы 1–6
              </div>
              <TrendingUp className="h-4 w-4 text-primary-hover" />
            </div>
            <div className="flex gap-3 h-32">
              {REVENUE_CHART.map((v, i) => (
                <div key={i} className="flex-1 h-full flex flex-col items-center justify-end gap-2">
                  <div
                    className={cn(
                      "w-full rounded-t-md transition-all duration-700",
                      i === REVENUE_CHART.length - 1 ? "bg-primary-hover" : "bg-primary-hover/30",
                    )}
                    style={{ height: `${v}%` }}
                  />
                  <div className="text-[10px] text-foreground/40">М{i + 1}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div data-reveal className="grid rounded-[2rem] surface p-8 md:p-10">
          <div
            className={cn(
              "col-start-1 row-start-1 self-center py-16 text-center transition-opacity duration-300",
              submitted ? "opacity-100" : "opacity-0 invisible pointer-events-none",
            )}
            aria-hidden={!submitted}
          >
            <CheckCircle2 className="mx-auto h-16 w-16 mb-6 text-primary-hover" strokeWidth={1.2} />
            <h3 className="font-serif text-3xl mb-3 text-heading">Спасибо!</h3>
            <p className="text-foreground/70">Финмодель франшизы отправлена на вашу почту.</p>
          </div>
          <form
            onSubmit={onSubmit}
            noValidate
            aria-hidden={submitted}
            className={cn(
              "col-start-1 row-start-1 grid gap-5 transition-opacity duration-300",
              submitted ? "opacity-0 invisible pointer-events-none" : "opacity-100",
            )}
          >
            <div className="mb-2">
              <div className="text-xs tracking-[0.3em] uppercase text-foreground/60 mb-2">
                Для инвесторов
              </div>
              <h3 className="font-serif text-2xl text-heading">Получите инвестиционный пакет</h3>
            </div>
            <div>
              <RequiredLabel>Имя</RequiredLabel>
              <input
                type="text"
                name="name"
                placeholder="Иван Иванов"
                value={form.name}
                onChange={(e) => setField("name", e.target.value.replace(NAME_ALLOWED, ""))}
                className={fieldCls(errors.name)}
              />
            </div>
            <div>
              <RequiredLabel>Телефон</RequiredLabel>
              <input
                type="tel"
                name="phone"
                placeholder="+7 (___) ___-__-__"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value.replace(PHONE_ALLOWED, ""))}
                className={fieldCls(errors.phone)}
              />
            </div>
            <div>
              <RequiredLabel>Город</RequiredLabel>
              <input
                type="text"
                name="city"
                placeholder="Москва"
                value={form.city}
                onChange={(e) => setField("city", e.target.value.replace(NAME_ALLOWED, ""))}
                className={fieldCls(errors.city)}
              />
            </div>
            <div>
              <RequiredLabel>Объём инвестиций</RequiredLabel>
              <Select value={form.investment} onValueChange={(v) => setField("investment", v)}>
                <SelectTrigger className={triggerCls(errors.investment)}>
                  <SelectValue placeholder="Выберите диапазон" />
                </SelectTrigger>
                <SelectContent>
                  {INVESTMENT_RANGES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center rounded-full px-8 py-4 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary-hover neon-pink transition-colors duration-300"
              >
                Получить финмодель
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Contacts() {
  return (
    <section id="contacts" className="py-28 px-6 relative overflow-hidden bg-muted/40">
      <div className="mx-auto max-w-7xl relative z-10">
        <SectionTitle eyebrow="Контакты" title="Как нас найти" />
        <div className="grid lg:grid-cols-2 gap-10 items-stretch">
          <div data-reveal className="rounded-[2rem] surface p-10 space-y-6">
            <div className="flex gap-4">
              <MapPin className="h-5 w-5 mt-1 shrink-0 text-primary-hover" />
              <div>
                <div className="text-xs uppercase tracking-widest text-foreground/60 mb-1">
                  Адрес
                </div>
                <div className="text-heading font-medium">
                  Театральный проезд 5/1, Москва, Россия
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <Phone className="h-5 w-5 mt-1 shrink-0 text-primary-hover" />
              <div>
                <div className="text-xs uppercase tracking-widest text-foreground/60 mb-1">
                  Телефон
                </div>
                <a
                  href="tel:+79057872227"
                  className="text-heading font-medium hover:text-primary-hover transition-colors duration-300"
                >
                  +7(905)787-22-27
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <Send className="h-5 w-5 mt-1 shrink-0 text-primary-hover" />
              <div>
                <div className="text-xs uppercase tracking-widest text-foreground/60 mb-1">
                  WhatsApp
                </div>
                <a
                  href="https://wa.me/79057872227"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-heading font-medium hover:text-primary-hover transition-colors duration-300"
                >
                  Написать в WhatsApp
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="h-5 w-5 mt-1 shrink-0 text-primary-hover" />
              <div>
                <div className="text-xs uppercase tracking-widest text-foreground/60 mb-1">
                  Часы работы
                </div>
                <div className="text-heading font-medium">Ежедневно · 10:00 — 22:00</div>
              </div>
            </div>
            <div className="pt-4 flex gap-3">
              <a
                href="https://www.instagram.com/ngb.studio"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @ngb_studio"
                className="grid h-11 w-11 place-items-center rounded-full surface hover:text-primary-hover transition-all duration-300"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div
            data-reveal
            className="rounded-[2rem] overflow-hidden min-h-[420px] border border-border shadow-sm"
          >
            <iframe
              title="Карта"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2244.893463655947!2d37.6223623767463!3d55.76035287308699!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x46b54a5c8a8f2f57%3A0x1a2dd1a62ddb19e6!2sTeatral&#39;nyy%20Proyezd%2C%205%2F1%2C%20Moskva%2C%20Russia%2C%20109012!5e0!3m2!1sen!2skg!4v1782454997686!5m2!1sen!2skg"
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="px-6 pt-20 pb-10 relative overflow-hidden" style={{ backgroundColor: "#2F3E4E" }}>
      <div className="mx-auto max-w-7xl grid md:grid-cols-3 gap-10 pb-12 border-b border-white/10 relative z-10">
        <div>
          <Logo light />
          <p className="mt-5 text-sm text-white/60 max-w-xs leading-relaxed">
            NGB.STUDIO — место, где рождается ваша лучшая версия через заботу и искусство.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-white/70 mb-4">Контакты</div>
          <div className="space-y-2 text-sm text-white/80">
            <div>Театральный проезд 5/1, Москва, Россия</div>
            <div>+7(905)787-22-27</div>
            <div>NGB.STUDIO</div>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-white/70 mb-4">Социальные сети</div>
          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/ngb.studio"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @ngb_studio"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/80 hover:border-white/40 hover:text-white transition-all duration-300"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl pt-8 text-xs text-white/50 flex flex-wrap justify-between gap-3 relative z-10">
        <div>© {new Date().getFullYear()} NGB.STUDIO. Все права защищены.</div>
        <div>Стиль | Минимализм | Забота</div>
      </div>
    </footer>
  );
}
