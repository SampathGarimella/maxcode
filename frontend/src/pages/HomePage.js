import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Player } from "@remotion/player";
import { toast } from "sonner";
import {
  ArrowRight,
  Sparkles,
  Users,
  Cloud,
  BarChart3,
  Bot,
  Compass,
  Handshake,
  Rocket,
  Phone,
  Mail,
  Linkedin,
  MapPin,
  Clock,
  Check,
  ClipboardCheck,
  ShieldCheck,
} from "lucide-react";
import Logo from "../components/Logo";
import LoginMenu from "../components/LoginMenu";
import { fetchJobs } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import {
  HERO_EXPLAINER_DURATION,
  HeroExplainerVideo,
  VIDEO_FPS,
} from "../remotion/compositions";

function HeroVideoFallback() {
  return (
    <div className="hero-video-fallback">
      <div className="hero-video-fallback__kicker">Delivery model</div>
      <div className="hero-video-fallback__title">
        Pressure to pilot to team scale
      </div>
      <div className="hero-video-fallback__grid">
        {["Scope", "Pilot", "Team", "Rhythm", "Scale"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}

const renderHeroVideoLoading = () => <HeroVideoFallback />;

const SERVICE_ICONS = {
  "Consultants on contract": Handshake,
  "Dedicated dev squads": Users,
  "AI & agent automation": Bot,
  "Fractional CTO": Compass,
  "Cloud cost optimization": Cloud,
  "Data engineering": BarChart3,
};

const SERVICES = [
  {
    title: "Consultants on contract",
    blurb:
      "Place vetted senior engineers on your team on 3-12 month contracts. Scale up or down on demand.",
    tag: { label: "Flagship offer", color: "bg-[#DDEFE2] text-[#176440]" },
  },
  {
    title: "Dedicated dev squads",
    blurb:
      "2-5 person teams embedded in your product org on long-term contracts.",
    tag: { label: "Steady demand", color: "bg-emerald-50 text-emerald-700" },
  },
  {
    title: "AI & agent automation",
    blurb: "LLM integrations, AI agents, RAG pipelines for your workflows.",
    tag: { label: "Hottest now", color: "bg-amber-50 text-amber-700" },
  },
  {
    title: "Fractional CTO",
    blurb:
      "Senior tech leadership for US startups on a flexible retainer model.",
    tag: { label: "High margin", color: "bg-violet-50 text-violet-700" },
  },
  {
    title: "Cloud cost optimization",
    blurb:
      "AWS/GCP/Azure FinOps audits. Cut your cloud bill by 30-50%.",
    tag: { label: "Quick ROI", color: "bg-sky-50 text-sky-700" },
  },
  {
    title: "Data engineering",
    blurb: "Modern data stack - dbt, Snowflake, Databricks pipelines.",
    tag: { label: "Emerging", color: "bg-rose-50 text-rose-700" },
  },
];

const STEPS = [
  {
    n: "01",
    title: "Discovery call",
    blurb: "Free 30-min call with our US advisor.",
    Icon: Phone,
  },
  {
    n: "02",
    title: "Paid pilot",
    blurb: "Scoped 2-week pilot engagement.",
    Icon: Rocket,
  },
  {
    n: "03",
    title: "Team match",
    blurb: "We assign your dedicated engineers.",
    Icon: Handshake,
  },
  {
    n: "04",
    title: "Ongoing delivery",
    blurb: "Weekly demos, Slack async, US-aligned.",
    Icon: Clock,
  },
];

const CASE_STUDIES = [
  {
    client: "US SaaS platform",
    result: "Launched an AI support workflow in 21 days",
    detail:
      "A two-person SaturnMax Technologies squad connected product docs, CRM data, and ticket history into a RAG assistant for customer workflows.",
  },
  {
    client: "Fintech data team",
    result: "Reduced cloud data spend by 34%",
    detail:
      "We audited warehouse usage, rebuilt dbt models, and added cost guardrails without slowing analyst delivery.",
  },
  {
    client: "Healthcare services group",
    result: "Staffed a React + Python team in 48 hours",
    detail:
      "Senior engineers joined an existing US roadmap with weekly demos, overlap hours, and delivery reporting.",
  },
];

const DELIVERY_PROMISES = [
  "US morning overlap with offshore delivery",
  "Senior technical screening before every placement",
  "Weekly demos, written status updates, and clear ownership",
  "Start with a scoped pilot before committing to a team",
];

const APPLICATION_STEPS = [
  "Candidate login / profile",
  "Resume and CTC details",
  "HR screening",
  "Technical interview",
  "Client discussion",
  "Offer and onboarding",
];

const DELIVERY_SIGNAL = [
  { label: "Scope", detail: "Pilot plan" },
  { label: "Staff", detail: "Vetted engineers" },
  { label: "Ship", detail: "Weekly demos" },
  { label: "Scale", detail: "Flexible teams" },
];

const TAG_STYLES = {
  "Full-time": "bg-slate-100 text-slate-700",
  Remote: "bg-emerald-50 text-emerald-700",
  "Remote USA": "bg-emerald-50 text-emerald-700",
  Hybrid: "bg-sky-50 text-sky-700",
  Contract: "bg-violet-50 text-violet-700",
  Freelance: "bg-violet-50 text-violet-700",
  "Hot role": "bg-amber-50 text-amber-700",
  Urgent: "bg-rose-50 text-rose-700",
  "15% commission": "bg-amber-50 text-amber-700",
  "US project": "bg-[#DDEFE2] text-[#176440]",
};

const EXPERIENCE_TAG_RE = /yrs?\s*exp|Any exp/i;
const LINKEDIN_URL = "https://www.linkedin.com/company/saturnmax/";
const VIDEO_DETAIL_POINTS = [
  "Pressure to plan",
  "48 HR pilot brief",
  "Vetted team match",
  "Weekly delivery rhythm",
  "Scale after proof",
];

function tagClass(tag) {
  if (TAG_STYLES[tag]) return TAG_STYLES[tag];
  if (EXPERIENCE_TAG_RE.test(tag)) return "bg-slate-50 text-slate-600";
  return "bg-slate-100 text-slate-700";
}

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [navScrolled, setNavScrolled] = useState(false);
  const heroPlayerRef = useRef(null);
  const heroVideoShellRef = useRef(null);
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);

  useEffect(() => {
    const syncNav = () => setNavScrolled(window.scrollY > 16);
    syncNav();
    window.addEventListener("scroll", syncNav, { passive: true });
    return () => window.removeEventListener("scroll", syncNav);
  }, []);

  useEffect(() => {
    fetchJobs()
      .then((data) => {
        setJobs(data);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Couldn't load open positions. Please refresh.");
      })
      .finally(() => setJobsLoading(false));
  }, []);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll("[data-motion]"));
    if (elements.length === 0) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [jobs.length, jobsLoading]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let playTimer;
    let observer;

    const playVideo = () => {
      const player = heroPlayerRef.current;
      if (!player) return;
      player.mute?.();
      if (!player.isPlaying?.()) {
        Promise.resolve(player.play?.()).catch(() => {
          // Mobile browsers may defer autoplay until the player is ready.
        });
      }
    };

    const pauseVideo = () => {
      const player = heroPlayerRef.current;
      if (player?.isPlaying?.()) {
        player.pause?.();
      }
    };

    const schedulePlay = (delay = 160) => {
      window.clearTimeout(playTimer);
      playTimer = window.setTimeout(playVideo, delay);
    };

    if (reducedMotion) {
      pauseVideo();
      return () => window.clearTimeout(playTimer);
    }

    const shell = heroVideoShellRef.current;
    if ("IntersectionObserver" in window && shell) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            schedulePlay();
          } else {
            pauseVideo();
          }
        },
        { rootMargin: "160px 0px", threshold: 0.12 }
      );
      observer.observe(shell);
    } else {
      schedulePlay(250);
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseVideo();
      } else {
        schedulePlay(220);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearTimeout(playTimer);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const handleApplyToJob = (job) => {
    const target = `/dashboard/jobs?applyJob=${encodeURIComponent(job.id)}`;
    window.sessionStorage.setItem("saturnmax.pendingApplyJob", job.id);
    if (!user?.uid) {
      navigate(`/login?mode=signin&applyJob=${encodeURIComponent(job.id)}`);
      return;
    }
    if (user.role && user.role !== "candidate") {
      toast.error("Please use a candidate account to apply for jobs.");
      return;
    }
    navigate(target);
  };

  const handleCreateTechProfile = () => {
    if (user?.role === "candidate") {
      navigate("/dashboard/profile");
      return;
    }
    if (user?.role && user.role !== "candidate") {
      toast.error("Log out first to create or open a candidate tech profile.");
      return;
    }
    navigate("/login?mode=signup");
  };

  return (
    <div className="app-shell bg-white">
      {/* ---- Header --------------------------------------------------- */}
      <header
        data-testid="public-navigation"
        data-scrolled={navScrolled}
        className={`sticky top-2 z-40 mx-auto mb-2 mt-2 w-[calc(100%_-_1rem)] max-w-[92rem] rounded-2xl border border-[#D1E2D6] sm:w-[calc(100%_-_2rem)] motion-safe:transition-[background-color,box-shadow] motion-safe:duration-200 ${
          navScrolled
            ? "bg-white shadow-[0_8px_24px_rgba(9,46,34,0.18)] supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur-lg"
            : "bg-white"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 min-h-16 py-2 flex items-center justify-between gap-3">
          <Logo className="min-w-0 [&_.font-heading]:!text-[#151A17]" />
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm text-[#151A17]">
            <a href="#services" className="transition-colors hover:text-[#176440] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]" data-testid="nav-services">
              Services
            </a>
            <a href="#proof" className="transition-colors hover:text-[#176440] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]" data-testid="nav-proof">
              Proof
            </a>
            <a href="#careers" className="transition-colors hover:text-[#176440] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]" data-testid="nav-careers">
              Careers
            </a>
            <a href="#how" className="transition-colors hover:text-[#176440] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]" data-testid="nav-how">
              How it works
            </a>
            <a href="#contact" className="transition-colors hover:text-[#176440] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]" data-testid="nav-contact">
              Contact
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <LoginMenu />
            <a
              href="#contact"
              className="hidden h-10 items-center gap-2 rounded-xl bg-[#8EE5A7] px-4 text-sm font-semibold text-[#103A2B] transition-colors hover:bg-[#ACE4BE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440] sm:inline-flex"
              data-testid="nav-book-call"
            >
              <span className="hidden md:inline">Request a discovery call</span>
              <span className="md:hidden">Contact</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      {/* ---- Hero ----------------------------------------------------- */}
      <section aria-labelledby="saturnmax-hero-title" className="overflow-hidden bg-[#EDF6EF] text-[#151A17]">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.19em] text-[#176440]">
                IT consulting and contract staffing
              </p>
              <h1 id="saturnmax-hero-title" className="mt-6 font-heading text-[clamp(2.75rem,6vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[#151A17]">
                Senior engineering teams for US businesses.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#35453E] sm:text-lg">
                Dedicated dev squads, AI automation, and vetted consultants on
                contract, with US working-hours overlap and weekly demos.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a
                  href="#contact"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#8EE5A7] px-6 py-3 text-sm font-semibold text-[#103A2B] transition-colors hover:bg-[#ACE4BE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440] sm:w-auto"
                  data-testid="hero-discovery-cta"
                >
                  Request a discovery call
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
                <a
                  href="#services"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-[#176440] underline decoration-[#75C59A]/50 underline-offset-4 hover:text-[#151A17] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]"
                >
                  Explore our services
                </a>
                <a
                  href="#careers"
                  className="inline-flex min-h-11 items-center text-sm text-[#35453E] underline decoration-[#D1E9D8]/40 underline-offset-4 hover:text-[#151A17] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]"
                  data-testid="hero-view-positions"
                >
                  View open positions
                </a>
              </div>
            </div>

            <div aria-hidden="true" className="pointer-events-none hidden lg:block">
              <svg className="mx-auto h-auto w-full max-w-[28rem]" viewBox="0 0 440 360" fill="none">
                <circle cx="220" cy="180" r="135" stroke="#176440" strokeOpacity=".13" />
                <circle cx="220" cy="180" r="99" stroke="#176440" strokeOpacity=".21" />
                <circle cx="220" cy="180" r="63" fill="#DDEFE2" stroke="#3A9465" strokeOpacity=".58" />
                <path d="M58 180H382M220 34V326" stroke="#176440" strokeOpacity=".14" strokeDasharray="3 8" />
                <ellipse cx="220" cy="180" rx="184" ry="60" transform="rotate(-27 220 180)" stroke="#75C59A" />
                <ellipse cx="220" cy="180" rx="147" ry="44" transform="rotate(31 220 180)" stroke="#176440" strokeOpacity=".29" />
                <circle cx="357" cy="89" r="5" fill="#3A9465" />
                <circle cx="111" cy="250" r="3" fill="#3A9465" fillOpacity=".78" />
              </svg>
            </div>
          </div>

          <div className="border-t border-[#B9D8C4] pb-11 pt-6 md:pb-12" aria-label="SaturnMax delivery pipeline">
            <ol className="grid grid-cols-2 gap-x-5 gap-y-5 md:grid-cols-4">
              {DELIVERY_SIGNAL.map((item, index) => (
                <li key={item.label} className="border-l border-[#B9D8C4] pl-3 sm:pl-5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#176440]">
                    <span aria-hidden="true" className="mr-2 opacity-70">0{index + 1}</span>
                    {item.label}
                  </div>
                  <div className="mt-2 text-sm text-[#151A17]">{item.detail}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---- Featured case study ------------------------------------- */}
      <section aria-labelledby="featured-work-title" className="border-b border-[#D1E2D6] bg-[#F4F9F5]">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:px-10 md:py-16 lg:grid-cols-[1.45fr_0.55fr] lg:gap-12">
          <article className="max-w-2xl rounded-2xl border border-[#D1E2D6] bg-white p-5 sm:p-7" data-testid="case-study-us-saas-platform">
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#176440]">Selected work · {CASE_STUDIES[0].client}</p>
            <h2 id="featured-work-title" className="mt-3 font-serif text-3xl font-normal leading-tight text-[#103A2B] sm:text-4xl">
              {CASE_STUDIES[0].result}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#35453E] sm:text-base">{CASE_STUDIES[0].detail}</p>
            <a href="#proof" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#103A2B] underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]">
              See more client work <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </article>
          <dl data-testid="hero-metrics" className="grid grid-cols-2 gap-4 border-t border-[#D1E2D6] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-2">
            {[
              { v: "48 HR", l: "Pilot kickoff" },
              { v: "3X", l: "Cost leverage" },
            ].map(({ v, l }) => (
              <div key={l} className="flex flex-col">
                <dt className="order-2 mt-2 text-sm text-[#35453E]">{l}</dt>
                <dd className="order-1 font-serif text-3xl leading-none text-[#103A2B]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---- Remotion explainer -------------------------------------- */}
      <section className="bg-[#FFFFFF] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#176440]">
                Delivery model
              </div>
              <h2 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight text-[#151A17] md:text-5xl">
                What happens after you contact SaturnMax
              </h2>
            </div>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed">
              Watch how we scope a pilot, match your team, and deliver with weekly demos before you scale.
            </p>
          </div>
          <div className="mb-5 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
            {VIDEO_DETAIL_POINTS.map((point) => (
              <span key={point} className="rounded-full border border-[#D1E2D6] px-3 py-1.5 text-[#35453E]">
                {point}
              </span>
            ))}
          </div>
          <div
            ref={heroVideoShellRef}
            className="hero-video-shell overflow-hidden rounded-2xl border border-[#3A9465] bg-[#103A2B] shadow-[0_16px_48px_rgba(10,25,47,0.12)]"
            data-motion
          >
            <Player
              ref={heroPlayerRef}
              component={HeroExplainerVideo}
              durationInFrames={HERO_EXPLAINER_DURATION}
              compositionWidth={1920}
              compositionHeight={1080}
              fps={VIDEO_FPS}
              loop
              autoPlay
              initiallyMuted
              controls={false}
              clickToPlay={false}
              doubleClickToFullscreen={false}
              spaceKeyToPlayOrPause={false}
              allowFullscreen={false}
              showPosterWhenUnplayed
              showPosterWhenBuffering
              showPosterWhenBufferingAndPaused
              renderLoading={renderHeroVideoLoading}
              renderPoster={renderHeroVideoLoading}
              numberOfSharedAudioTags={0}
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                display: "block",
                backgroundColor: "#0E2D23",
              }}
            />
          </div>
        </div>
      </section>

      {/* ---- Services ------------------------------------------------- */}
      <section id="services" className="scroll-mt-16 border-y border-[#D1E2D6] bg-[#EDF6EF] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="mb-12">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#176440]">
              What we do
            </div>
            <h2 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight text-[#151A17] md:text-5xl">
              Engineering expertise, when you need it
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
            {SERVICES.map((s, index) => {
              const Icon = SERVICE_ICONS[s.title] || Sparkles;
              return (
                <div
                  key={s.title}
                  className="group relative rounded-2xl border border-[#D1E2D6] bg-white p-6 transition-colors hover:bg-[#F4F9F5] md:p-8"
                  data-testid={`service-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  data-motion
                >
                  <div className="mb-7 flex items-center justify-between text-[#176440]">
                    <span className="text-xs tracking-[0.17em]">0{index + 1}</span>
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-2xl font-normal text-[#103A2B]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {s.blurb}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---- Proof / Credibility ------------------------------------- */}
      <section id="proof" className="scroll-mt-16 bg-[#FFFFFF] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-14 items-start">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#176440]">
                Why SaturnMax Technologies
              </div>
              <h2 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight text-[#151A17] md:text-5xl">
                Global engineering. US-aligned delivery.
              </h2>
              <p className="mt-5 text-base text-slate-600 leading-relaxed">
                We combine vetted senior talent, practical delivery governance,
                and clear commercial pilots so US teams can scale without adding
                hiring drag or permanent overhead.
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DELIVERY_PROMISES.map((promise) => (
                  <div
                    key={promise}
                    className="flex items-start gap-3 border-t border-[#D1E2D6] py-3"
                    data-motion
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#176440]" />
                    <span className="text-sm text-slate-700 leading-snug">{promise}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {CASE_STUDIES.slice(1).map((item) => (
                <article
                  key={item.client}
                  className="rounded-2xl border border-[#D1E2D6] bg-[#EDF6EF] p-6 md:p-8"
                  data-testid={`case-study-${item.client.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  data-motion
                >
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#176440]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {item.client}
                  </div>
                  <h3 className="mt-3 font-serif text-2xl font-normal text-[#103A2B]">
                    {item.result}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---- Careers / Open positions -------------------------------- */}
      <section id="careers" className="scroll-mt-16 border-t border-[#D1E2D6] bg-[#EDF6EF] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="mb-10">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#176440]">
              Careers
            </div>
            <h2 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight text-[#151A17] md:text-5xl">
              Open roles at SaturnMax
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#D1E2D6] bg-white divide-y divide-[#D1E2D6]">
            {jobsLoading && (
              <div className="p-8 text-center text-slate-500 text-sm">
                Loading roles...
              </div>
            )}
            {!jobsLoading && jobs.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-sm">
                No open roles are published right now. Please check back soon or contact info@saturnmax.com.
              </div>
            )}
            {jobs.map((job) => (
              <div
                key={job.id}
                className="p-6 md:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5 hover:bg-white transition-colors"
                data-testid={`job-row-${job.id}`}
                data-motion
              >
                <div>
                  <h3 className="font-serif text-2xl font-normal text-[#103A2B]">
                    {job.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tagClass(
                          tag
                        )}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => handleApplyToJob(job)}
                  className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 transition-colors hover:border-[#103A2B] hover:bg-[#103A2B] hover:text-white md:w-auto"
                  data-testid={`job-apply-${job.id}`}
                >
                  Apply now
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Application process ------------------------------------- */}
      <section id="apply-section" className="scroll-mt-16 border-y border-[#D1E2D6] bg-[#FFFFFF] py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="mb-10 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 items-end">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#176440]">
                Application process
              </div>
              <h2 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight text-[#151A17] md:text-5xl">
                Build your candidate profile
              </h2>
              <p className="mt-4 text-sm md:text-base text-slate-600 leading-relaxed">
                Create a candidate profile once, keep your resume and skills current, then apply to any open job from the Candidate Portal.
                Recruiters can review your profile, application history, messages, and interview status in one workflow.
              </p>
              <Link
                to="/login?mode=signup"
                onClick={(event) => {
                  event.preventDefault();
                  handleCreateTechProfile();
                }}
                className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#103A2B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1A503D]"
              >
                Create tech profile
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="rounded-2xl border border-[#D1E2D6] bg-[#EDF6EF] p-5 md:p-7">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ClipboardCheck className="h-4 w-4 text-[#176440]" />
                Hiring flow
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {APPLICATION_STEPS.map((step, index) => (
                  <div
                    key={step}
                    className="motion-process-step flex items-center gap-3 border-t border-[#D1E2D6] px-2 py-2.5 text-sm text-slate-700"
                    data-motion
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#103A2B] text-[11px] font-bold text-[#F4F9F5]">
                      {index + 1}
                    </span>
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                title: "Create tech profile",
                body: "Save your contact details, resume, experience, skills, CTC, notice period, and preferred work mode.",
              },
              {
                title: "Apply from Candidate Portal",
                body: "Select a published job and submit an authenticated application that appears in the employee hiring queue.",
              },
              {
                title: "Track and respond",
                body: "Follow stage updates, messages, document requests, offer steps, and onboarding from your dashboard.",
              },
            ].map((item) => (
              <article key={item.title} className="rounded-xl border border-[#D1E2D6] bg-[#F4F9F5] p-6" data-motion>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#DDEFE2] text-[#176440]">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#D1E2D6] bg-[#EDF6EF] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-semibold text-[#103A2B]">Ready to apply?</div>
              <p className="mt-1 text-xs leading-relaxed text-[#35453E]">
                Open a role above or create your profile first. The full application form is inside the Candidate Portal.
              </p>
            </div>
            <Link
              to="/login?mode=signup"
              onClick={(event) => {
                event.preventDefault();
                handleCreateTechProfile();
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#103A2B] px-5 text-sm font-semibold text-white hover:bg-[#17523D]"
            >
              Create tech profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---- How it works -------------------------------------------- */}
      <section id="how" className="scroll-mt-16 bg-[#103A2B] py-16 text-[#F4F9F5] md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="mb-12">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ACE4BE]">
              How it works
            </div>
            <h2 className="mt-3 max-w-3xl font-serif text-4xl font-normal leading-tight tracking-tight text-[#F4F9F5] md:text-5xl">
              From discovery call to dedicated team
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.n}
                className="relative border-t border-[#75C59A]/50 pt-6"
                data-testid={`how-step-${step.n}`}
                data-motion
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ACE4BE]">
                    {step.n}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#75C59A]/40 text-[#ACE4BE]">
                    <step.Icon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-2xl text-[#F4F9F5]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D1E9D8]">
                  {step.blurb}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Contact -------------------------------------------------- */}
      <section id="contact" className="scroll-mt-24 border-t border-[#D1E2D6] bg-[#EDF6EF] py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 md:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#176440]">Get in touch</p>
            <h2 className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight text-[#151A17] md:text-5xl">
              Let’s talk about your roadmap
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#35453E]">
              Tell us what you’re building and where you need help. We can start with a discovery call.
            </p>
            <a
              href="mailto:info@saturnmax.com?subject=Discovery%20call%20request"
              className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#8EE5A7] px-5 text-sm font-semibold text-[#151A17] hover:bg-[#ACE4BE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176440]"
              data-testid="discovery-email"
            >
              Email us to request a call
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
          <div className="rounded-2xl border border-[#D1E2D6] bg-white p-6 md:p-8" data-motion>
            <h3 className="text-base font-semibold text-[#151A17]">Headquarters</h3>
            <div className="mt-5 space-y-4">
              <InfoRow Icon={MapPin} label="Address" value="SaturnMax Technologies, Andhra Pradesh, India" />
              <InfoRow Icon={Mail} label="Email" value="info@saturnmax.com" href="mailto:info@saturnmax.com" />
              <InfoRow Icon={Linkedin} label="LinkedIn" value="SaturnMax on LinkedIn" href={LINKEDIN_URL} />
            </div>
          </div>
        </div>
      </section>

      {/* ---- Footer CTA ---------------------------------------------- */}
      <section className="bg-[#103A2B] text-white">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h3 className="font-serif text-3xl font-normal tracking-tight text-[#F4F9F5] md:text-4xl">
              Ready to build your US tech team?
            </h3>
            <p className="mt-2 text-sm text-white/70">
              No commitment. Just a 30-min discovery call.
            </p>
          </div>
          <a
            href="#contact"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#8EE5A7] px-6 text-sm font-semibold text-[#103A2B] transition-colors hover:bg-[#ACE4BE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ACE4BE] md:w-auto"
            data-testid="footer-cta-book-call"
          >
            Request a discovery call
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <footer className="border-t border-[#F4F9F5]/15 bg-[#103A2B] py-9">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row gap-4 text-xs text-[#D1E9D8] md:items-center md:justify-between">
          <div>
            © 2027 SaturnMax Technologies Private Limited, India
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#contact" className="hover:text-[#ACE4BE]">Privacy</a>
            <a href="#contact" className="hover:text-[#ACE4BE]">Terms</a>
            <a href="#careers" className="hover:text-[#ACE4BE]">Careers</a>
            <a href="#contact" className="hover:text-[#ACE4BE]">Contact</a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#ACE4BE]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ---- Small local components ------------------------------------------- */
function InfoRow({ Icon, label, value, href }) {
  const valueNode = href ? (
    <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="hover:text-[#176440]">
      {value}
    </a>
  ) : (
    value
  );

  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#DDEFE2] text-[#176440]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-sm text-slate-900 break-words">{valueNode}</div>
      </div>
    </div>
  );
}

// Unused but exported to allow optional check icon rendering on checklist-style cards
export { Check };
