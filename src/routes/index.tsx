import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast, Toaster } from "sonner";
import {
  ShieldCheck,
  Handshake,
  ArrowLeft,
  ChevronDown,
  BadgeCheck,
  Menu,
  X,
  Workflow,
  Building2,
  Landmark,
  ClipboardList,
  CircleHelp,
  Phone,
  FileText,
  SearchCheck,
  ListChecks,
  Home,
  Scale,
  Zap,
  WalletCards,
  CalendarCheck2,
  Gauge,
  CircleX,
} from "lucide-react";
import {
  DEMO_FINANCING_CONFIG,
  calculateFinancingOffer,
  validateFinancialInputs,
  type CalculatedFinancingOffer,
  type CustomerFinancialValues,
  type FinancialInputs,
} from "@/lib/finance";
import {
  DEMO_IDENTITIES,
  findMockProfileByIdentity,
  type MockCreditProfile,
} from "@/lib/mock-credit-profiles";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "جسر — التمويل الشخصي الذكي" },
      {
        name: "description",
        content:
          "بوابة التمويل الشخصي الذكي من جسر — تقييم فوري وتوجيه ذكي للشركاء وفق أنظمة ساما.",
      },
    ],
  }),
  component: Index,
});

type ScreenKey = "landing" | "partners" | "faq" | "form" | "approved" | "rejected" | "confirmation";

type FormData = {
  name: string;
  nationalId: string;
  age: string;
  employer: string;
  salary: string;
  city: string;
  obligations: string;
};

const EMPTY_FORM: FormData = {
  name: "",
  nationalId: "",
  age: "",
  employer: "",
  salary: "",
  city: "",
  obligations: "",
};

const profileToFormData = (profile: MockCreditProfile): FormData => ({
  name: profile.customerName,
  nationalId: profile.identityNumber,
  age: String(profile.age),
  employer: profile.employer,
  salary: String(profile.monthlySalary),
  city: profile.city,
  obligations: String(profile.currentMonthlyObligations),
});

const INPUT_CLASS =
  "w-full rounded-xl border border-[#E4EAF2] bg-white px-4 py-[18px] text-base text-navy outline-none transition placeholder:text-navy/50 focus:border-[#E4EAF2] focus:shadow-[0_0_15px_0_rgba(74, 168, 245,0.45)]";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n));

type DemoLenderType = "bank" | "company";

type DemoLenderConfig = {
  id: string;
  name: string;
  type: DemoLenderType;
  estimatedAnnualProfitRate: number;
  fees: number;
  maxDbr: number;
  recommended?: boolean;
  priority?: number;
};

type EligibleDemoOffer = DemoLenderConfig & {
  offer: CalculatedFinancingOffer;
};

type SubmittedFinancialResult = {
  eligibleOffers: EligibleDemoOffer[];
};

const SIDEBAR_ITEMS = [
  { label: "القائمة الرئيسية", icon: Workflow, key: "how-it-works" },
  { label: "الجهات التمويلية", icon: Building2, key: "financing-partners" },
  { label: "تابع طلبك", icon: ClipboardList, key: "track-application" },
  { label: "الأسئلة الشائعة", icon: CircleHelp, key: "faq" },
  { label: "تواصل معنا", icon: Phone, key: "contact" },
] as const;

const UNAVAILABLE_MSG = "عذراً، هذه الميزة غير متاحة في النسخة التجريبية الحالية للمنصة.";

function Index() {
  const [screen, setScreen] = useState<ScreenKey>("landing");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [application, setApplication] = useState<FormData | null>(null);
  const [financialResult, setFinancialResult] = useState<SubmittedFinancialResult | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<EligibleDemoOffer | null>(null);

  const handleContinue = (data: FormData) => {
    if (
      !data.name.trim() ||
      !data.age.trim() ||
      !data.employer.trim() ||
      !data.salary.trim() ||
      !data.city.trim() ||
      !data.obligations.trim()
    ) {
      toast.error("يرجى تعبئة جميع الحقول المطلوبة.");
      return;
    }
    const values = {
      monthlySalary: Number(data.salary),
      currentMonthlyObligations: Number(data.obligations),
    };
    const validationInput: FinancialInputs = {
      ...values,
      financingAmount: DEMO_FINANCING_CONFIG.financingAmount,
      tenorMonths: DEMO_FINANCING_CONFIG.tenorMonths,
      estimatedAnnualProfitRate: DEMO_FINANCING_CONFIG.alinma.estimatedAnnualProfitRate,
      fees: DEMO_FINANCING_CONFIG.fees,
    };

    if (validateFinancialInputs(validationInput).length > 0) {
      toast.error("يرجى إدخال راتب شهري أكبر من صفر والتزامات شهرية صحيحة قبل المتابعة.");
      return;
    }

    const eligibleOffers = buildEligibleDemoOffers(values);
    const next: ScreenKey = eligibleOffers.length > 0 ? "approved" : "rejected";

    setApplication(data);
    setFinancialResult({
      eligibleOffers,
    });
    setSelectedOffer(null);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    setApplication(null);
    setFinancialResult(null);
    setSelectedOffer(null);
    setScreen("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startApplication = () => {
    setSelectedOffer(null);
    setScreen("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSidebarClick = (key: string, label: string) => {
    setSidebarOpen(false);
    if (key === "how-it-works") {
      goHome();
      return;
    }
    if (key === "financing-partners") {
      setScreen("partners");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (key === "faq") {
      setScreen("faq");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    toast(label, {
      description: UNAVAILABLE_MSG,
      duration: 3200,
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-foreground">
      <Toaster
        position="top-center"
        dir="rtl"
        toastOptions={{
          style: {
            fontFamily: '"IBM Plex Sans Arabic", Tajawal, system-ui, sans-serif',
            borderRadius: "12px",
            background: "var(--card)",
            color: "var(--navy)",
            border: "1px solid var(--border)",
          },
        }}
      />

      <TopBar onMenu={() => setSidebarOpen(true)} />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeKey={
          screen === "landing"
            ? "how-it-works"
            : screen === "partners"
              ? "financing-partners"
              : screen === "faq"
                ? "faq"
                : ""
        }
        onSelect={handleSidebarClick}
      />

      <main
        className={`mx-auto w-full flex-1 px-4 pb-24 sm:px-6 lg:px-8 ${
          screen === "landing" || screen === "partners" || screen === "faq"
            ? "max-w-6xl pt-14 sm:pt-20"
            : "max-w-5xl pt-10"
        }`}
      >
        {screen === "landing" && <LandingScreen onStart={startApplication} />}
        {screen === "partners" && <PartnersScreen />}
        {screen === "faq" && <FaqScreen onHome={goHome} />}
        {screen === "form" && <FormScreen onContinue={handleContinue} />}
        {screen === "approved" && (
          <ApprovedScreen
            onHome={goHome}
            offers={financialResult?.eligibleOffers ?? []}
            application={application}
            onSelectOffer={(offer) => {
              setSelectedOffer(offer);
              setScreen("confirmation");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
        {screen === "confirmation" && selectedOffer && (
          <OfferConfirmationScreen
            offer={selectedOffer}
            application={application}
            onHome={goHome}
          />
        )}
        {screen === "confirmation" && !selectedOffer && <FormScreen onContinue={handleContinue} />}
        {screen === "rejected" && <RejectedScreen onHome={goHome} application={application} />}
      </main>

      <Footer />
    </div>
  );
}

/* ---------- Scroll reveal (replays every time) ---------- */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setVisible(entry.isIntersecting));
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}

/* ---------- Logo / Top bar / Sidebar ---------- */

function JisrLogo({ className = "h-10 w-auto" }: { className?: string }) {
  return <img src="/jisr-logo.svg" alt="جسر" className={className} width={180} height={82} />;
}

function JisrMark({ size = 36 }: { size?: number }) {
  return (
    <div
      className="flex items-center justify-center overflow-hidden rounded-xl bg-white/5 text-lavender"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 40 40" width={size * 0.78} height={size * 0.78} fill="none">
        <defs>
          <linearGradient id="jisrMarkGold" x1="3" y1="5" x2="36" y2="28">
            <stop stopColor="#4AA8F5" />
            <stop offset="0.48" stopColor="#4AA8F5" />
            <stop offset="1" stopColor="#4AA8F5" />
          </linearGradient>
        </defs>
        <path d="M18.4 5H21.6L22.4 27H17.6L18.4 5Z" fill="url(#jisrMarkGold)" />
        <path d="M18 12C14.5 20 9 24 3 27" stroke="url(#jisrMarkGold)" strokeWidth="1.3" />
        <path d="M22 12C25.5 20 31 24 37 27" stroke="url(#jisrMarkGold)" strokeWidth="1.3" />
      </svg>
    </div>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  return (
    <header
      className="sticky top-0 z-30 text-primary-foreground"
      style={{
        background: "linear-gradient(110deg, #0F2747 0%, #1F4F8A 100%)",
      }}
    >
      <div className="relative mx-auto flex h-20 max-w-[1230px] items-center justify-between gap-4 px-4 sm:h-[88px] sm:px-6 lg:px-8">
        {/* RTL start: menu */}
        <button
          onClick={onMenu}
          className="bg-gold-shine flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-navy transition hover:shadow-[0_0_20px_0_#4AA8F5] active:scale-95"
          aria-label="القائمة"
        >
          <Menu className="h-5 w-5" strokeWidth={2.5} />
        </button>

        {/* Center: official logo */}
        <a href="/" className="absolute left-1/2 -translate-x-1/2" aria-label="جسر">
          <JisrLogo className="h-12 w-auto sm:h-14" />
        </a>

        {/* RTL end: login */}
        <button
          type="button"
          onClick={() =>
            toast("تسجيل الدخول", {
              description: UNAVAILABLE_MSG,
              duration: 2800,
            })
          }
          className="bg-gold-shine flex h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-medium text-navy transition hover:shadow-[0_0_20px_0_#4AA8F5] sm:px-5 sm:text-base"
        >
          تسجيل الدخول
          <svg width="18" height="18" viewBox="0 0 23 22" fill="none" aria-hidden>
            <path
              d="M11.14 13.73c-.12 0-.24-.02-.34-.06-.11-.04-.21-.1-.3-.2L6.28 9.26c-.17-.17-.25-.38-.25-.64s.08-.48.25-.64c.17-.17.38-.25.64-.25s.48.08.64.25l3.57 3.57 3.57-3.57c.17-.17.38-.25.64-.25s.48.08.64.25c.17.17.25.38.25.64s-.08.48-.25.64l-4.21 4.21c-.09.09-.19.16-.3.2-.1.04-.22.06-.34.06Z"
              fill="#0F2747"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}

function Sidebar({
  open,
  onClose,
  activeKey,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  activeKey: string;
  onSelect: (key: string, label: string) => void;
}) {
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-navy/50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-navy text-primary-foreground shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <JisrMark size={40} />
            <div className="leading-tight">
              <div className="text-sm font-semibold">جسر</div>
              <div className="text-[11px] text-primary-foreground/60">القائمة الرئيسية</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 transition hover:bg-gold-shine hover:text-navy"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.key === activeKey;
              return (
                <li key={item.key}>
                  <button
                    onClick={() => onSelect(item.key, item.label)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-right text-sm font-medium transition-all ${
                      active
                        ? "bg-gold-shine text-navy"
                        : "text-primary-foreground/85 hover:bg-white/5 hover:text-primary-foreground"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        active ? "bg-navy/10 text-navy" : "bg-white/5 text-primary-foreground/80"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1">{item.label}</span>
                    <ArrowLeft
                      className={`h-4 w-4 transition ${
                        active
                          ? "text-navy"
                          : "text-primary-foreground/40 group-hover:-translate-x-1"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 px-5 py-4 text-[11px] text-primary-foreground/55">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-lavender" />
            خاضع لرقابة وإشراف البنك المركزي السعودي
          </div>
        </div>
      </aside>
    </>
  );
}

/* ---------- Landing screen ---------- */

function LandingScreen({ onStart }: { onStart: () => void }) {
  const steps = [
    {
      number: "01",
      icon: FileText,
      title: "قدّم طلبًا واحدًا",
      description: "أدخل بياناتك الأساسية مرة واحدة.",
    },
    {
      number: "02",
      icon: SearchCheck,
      title: "نبحث عن العرض الأنسب",
      description: "نحلل أهليتك ونطابقك مع الجهات التمويلية.",
    },
    {
      number: "03",
      icon: ListChecks,
      title: "قارن واختر",
      description: "استعرض العروض وأكمل طلبك مع الجهة المناسبة.",
    },
  ];

  return (
    <div className="pb-6">
      <Reveal>
        <section className="mx-auto flex min-h-[390px] max-w-4xl flex-col items-center justify-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-lavender/30 bg-white/70 px-4 py-2 text-sm text-navy shadow-sm backdrop-blur-sm">
            <JisrMark size={25} />
            جسر وسيطك التمويلي
          </span>
          <h1 className="mt-7 text-4xl font-normal leading-[1.35] text-navy sm:text-5xl lg:text-[4rem]">
            طلب واحد
            <span className="block text-[#4AA8F5]">وفرص تمويل متعددة</span>
          </h1>
          <button
            type="button"
            onClick={onStart}
            className="bg-gold-shine mt-8 inline-flex h-14 min-w-[210px] items-center justify-center gap-3 rounded-2xl px-7 text-base font-medium text-navy transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(74, 168, 245,0.28)] active:translate-y-0"
          >
            ابدأ طلبك الآن
            <ArrowLeft className="h-5 w-5" />
          </button>
        </section>
      </Reveal>

      <Reveal delay={100}>
        <section className="rounded-[36px] border border-white/70 bg-white/70 px-5 py-10 shadow-[0_24px_70px_rgba(15, 39, 71,0.10)] backdrop-blur-md sm:px-8 sm:py-12 lg:px-10">
          <div className="text-center">
            <p className="text-sm font-medium text-[#4AA8F5]">من الطلب إلى الاختيار</p>
            <h2 className="mt-2 text-3xl font-normal text-navy sm:text-4xl">كيف يعمل جسر؟</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-navy/65 sm:text-base">
              ثلاث خطوات مترابطة توصلك من تقديم الطلب إلى اختيار العرض المناسب.
            </p>
          </div>

          <div className="relative mt-10">
            <div
              aria-hidden="true"
              className="absolute bottom-8 right-[27px] top-8 w-px bg-gradient-to-b from-[#4AA8F5] via-[#4AA8F5] to-[#0F2747]/20 md:hidden"
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 1000 130"
              preserveAspectRatio="none"
              className="absolute inset-x-[5%] top-0 hidden h-28 w-[90%] overflow-visible md:block"
            >
              <defs>
                <linearGradient id="landingBridgeGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#6CC7FF" stopOpacity="0.45" />
                  <stop offset="0.5" stopColor="#4AA8F5" />
                  <stop offset="1" stopColor="#1F4F8A" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <path
                d="M70 105 C245 92 342 26 500 24 C658 26 755 92 930 105"
                fill="none"
                stroke="url(#landingBridgeGold)"
                strokeWidth="3"
              />
              <path d="M500 10 V105" stroke="#4AA8F5" strokeWidth="5" strokeLinecap="round" />
              <path d="M70 105 H930" stroke="#0F2747" strokeOpacity="0.18" strokeWidth="2" />
              {[70, 500, 930].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="105" r="10" fill="#F7F9FC" stroke="#4AA8F5" strokeWidth="3" />
                  <circle cx={x} cy="105" r="3.5" fill="#0F2747" />
                </g>
              ))}
            </svg>

            <div className="grid gap-5 md:grid-cols-3 md:pt-24">
              {steps.map(({ number, icon: Icon, title, description }) => (
                <article
                  key={number}
                  className="relative z-10 flex min-h-[155px] items-start gap-4 rounded-3xl border border-[#E4EAF2] bg-white/90 p-5 shadow-[0_12px_35px_rgba(15, 39, 71,0.07)] sm:p-6 md:block md:text-center"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#4AA8F5] bg-white text-navy md:mx-auto">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-medium tracking-[0.18em] text-[#4AA8F5]">
                      {number}
                    </span>
                    <h3 className="mt-1 text-xl font-medium text-navy md:mt-3">{title}</h3>
                    <p className="mt-2 text-sm leading-7 text-navy/65">{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}

/* ---------- Financing partners ---------- */

const SAUDI_BANKS = [
  "البنك الأهلي السعودي",
  "مصرف الراجحي",
  "بنك الرياض",
  "البنك السعودي الأول",
  "البنك السعودي الفرنسي",
  "البنك العربي الوطني",
  "مصرف الإنماء",
  "بنك البلاد",
  "بنك الجزيرة",
  "البنك السعودي للاستثمار",
  "بنك الخليج الدولي - السعودية",
] as const;

const FINANCING_COMPANIES = [
  "شركة مال للتمويل",
  "شركة النايفات للتمويل",
  "شركة إمكان للتمويل",
  "شركة اليسر للإجارة والتمويل",
  "شركة المرابحة المرنة للتمويل",
  "الشركة السعودية للتمويل",
  "شركة عبد اللطيف جميل المتحدة للتمويل",
  "الشركة المتحدة للخدمات المالية",
  "شركة كوارا للتمويل",
  "شركة تمام للتمويل",
] as const;

function FinancingEntityCard({ name, type }: { name: string; type: "bank" | "company" }) {
  const Icon = type === "bank" ? Landmark : Building2;

  return (
    <article className="flex min-h-[128px] items-center gap-4 rounded-3xl border border-[#E4EAF2] bg-white/85 p-5 shadow-[0_12px_35px_rgba(15, 39, 71,0.06)] backdrop-blur-sm">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy/[0.07] text-navy">
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-medium leading-7 text-navy">{name}</p>
        <span className="mt-2 inline-flex rounded-full border border-lavender/35 bg-lavender/10 px-3 py-1 text-xs font-medium text-[#4AA8F5]">
          قريبًا
        </span>
      </div>
    </article>
  );
}

function PartnersScreen() {
  return (
    <div className="space-y-12 pb-4">
      <Reveal>
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-lavender/30 bg-white/70 px-4 py-2 text-sm text-navy shadow-sm backdrop-blur-sm">
            <Handshake className="h-4 w-4 text-[#4AA8F5]" />
            شبكة جسر التمويلية
          </span>
          <h1 className="mt-6 text-4xl font-normal leading-tight text-navy sm:text-5xl">
            الجهات التمويلية
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-navy/70 sm:text-lg">
            بنوك وشركات تمويل نعمل على إتاحتها عبر جسر لتوسيع خياراتك التمويلية في مكان واحد.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy/[0.06] px-4 py-2 text-sm text-navy/70">
            <BadgeCheck className="h-4 w-4 text-[#4AA8F5]" />
            جميع الجهات المعروضة ستكون متاحة قريبًا
          </span>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <section>
          <div className="mb-5 flex items-center gap-3">
            <span className="bg-gold-shine flex h-11 w-11 items-center justify-center rounded-2xl text-navy">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-2xl font-medium text-navy">البنوك السعودية</h2>
              <p className="mt-1 text-sm text-navy/60">خيارات مصرفية متنوعة في مكان واحد.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SAUDI_BANKS.map((name) => (
              <FinancingEntityCard key={name} name={name} type="bank" />
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal delay={140}>
        <section>
          <div className="mb-5 flex items-center gap-3">
            <span className="bg-gold-shine flex h-11 w-11 items-center justify-center rounded-2xl text-navy">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-2xl font-medium text-navy">شركات التمويل</h2>
              <p className="mt-1 text-sm text-navy/60">
                جهات تمويلية إضافية لتلبية احتياجات مختلفة.
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FINANCING_COMPANIES.map((name) => (
              <FinancingEntityCard key={name} name={name} type="company" />
            ))}
          </div>
        </section>
      </Reveal>
    </div>
  );
}

/* ---------- FAQ screen ---------- */

function FaqScreen({ onHome }: { onHome: () => void }) {
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);
  const questions = [
    {
      question: "ما هي منصة جسر؟",
      answer:
        "جسر منصة وساطة تمويلية تجمع رحلة تقديم الطلب ومقارنة الخيارات في مكان واحد، لتساعدك على الوصول إلى العرض الأنسب وفق بياناتك ومعايير الجهات التمويلية المشاركة.",
    },
    {
      question: "هل جسر جهة تمويلية؟",
      answer:
        "لا، جسر ليست جهة مانحة للتمويل. دور المنصة هو تسهيل تقديم الطلب ومطابقته مع الخيارات المتاحة، بينما تصدر الموافقة والشروط النهائية من الجهة التمويلية المختارة.",
    },
    {
      question: "كيف تتم مقارنة العروض التمويلية؟",
      answer:
        "تُحلل البيانات المالية الأساسية للطلب ثم تُقارن بمعايير الأهلية التجريبية للجهات المشاركة، وبعدها تظهر الخيارات المتاحة مع القسط والمدة ومعدل الربح التقديري لتسهيل المقارنة.",
    },
    {
      question: "هل ظهور عرض يعني الحصول على موافقة نهائية؟",
      answer:
        "لا. العروض الظاهرة مبدئية وتقديرية، وتخضع للمراجعة والتحقق من المستندات والسياسات الائتمانية قبل إصدار القرار النهائي من الجهة التمويلية.",
    },
    {
      question: "هل تتم مشاركة بياناتي دون موافقتي؟",
      answer:
        "لا تبدأ عملية المطابقة ومشاركة بيانات الطلب مع الجهات التمويلية المشاركة إلا بعد موافقتك الصريحة على ذلك داخل نموذج الطلب.",
    },
    {
      question: "هل توجد رسوم مخفية عند مقارنة العروض؟",
      answer:
        "يعرض جسر تفاصيل العرض التقديرية والرسوم الإدارية بشكل واضح داخل بطاقة كل عرض حتى تتمكن من المقارنة قبل اختيار الجهة التمويلية.",
    },
  ];

  return (
    <div className="space-y-10 pb-4">
      <Reveal>
        <header className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-lavender/30 bg-white/70 px-4 py-2 text-sm text-navy shadow-sm backdrop-blur-sm">
            <CircleHelp className="h-4 w-4 text-[#4AA8F5]" />
            مركز المساعدة
          </span>
          <h1 className="mt-6 text-4xl font-normal leading-tight text-navy sm:text-5xl">
            الأسئلة الشائعة
          </h1>
        </header>
      </Reveal>

      <Reveal delay={90}>
        <section className="mx-auto max-w-4xl" aria-label="الأسئلة الشائعة">
          <div className="grid gap-3">
            {questions.map(({ question, answer }, index) => {
              const isOpen = openQuestion === index;
              const answerId = `faq-answer-${index}`;

              return (
                <article
                  key={question}
                  className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
                    isOpen
                      ? "border-lavender/45 shadow-[0_12px_32px_rgba(15, 39, 71,0.08)]"
                      : "border-[#E4EAF2]"
                  }`}
                >
                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => setOpenQuestion(isOpen ? null : index)}
                      className="flex min-h-[68px] w-full items-center gap-4 px-5 py-4 text-right text-base font-medium text-navy transition hover:bg-[#F7F9FC]/70 sm:px-6 sm:text-lg"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4AA8F5] bg-white text-sm text-navy">
                        {index + 1}
                      </span>
                      <span className="flex-1 leading-7">{question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#4AA8F5] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h2>
                  {isOpen && (
                    <div id={answerId} className="border-t border-[#E4EAF2] px-5 py-5 sm:px-6">
                      <p className="max-w-3xl pe-13 text-sm leading-8 text-navy/70 sm:text-base">
                        {answer}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </Reveal>

      <Reveal delay={160}>
        <div className="mx-auto max-w-4xl">
          <section className="rounded-[28px] border border-lavender/30 bg-lavender/10 p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#4AA8F5] shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-medium text-navy">تجربة واضحة وآمنة</h2>
            </div>
          </section>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onHome}
              className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-navy bg-white px-5 text-base font-normal text-navy transition hover:shadow-[0_0_15px_rgba(74, 168, 245,0.35)] sm:w-auto sm:min-w-[190px]"
            >
              <Home className="h-4 w-4" />
              العودة للرئيسية
            </button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/* ---------- Form screen ---------- */

function FormField({
  id,
  label,
  required,
  children,
  hint,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-base font-normal text-navy">
        {label}
        {required && <span className="ms-1 align-text-top text-sm text-[#F93E01]">*</span>}
      </label>
      {children}
      {hint}
    </div>
  );
}

function FormScreen({ onContinue }: { onContinue: (data: FormData) => void }) {
  const [demoOpen, setDemoOpen] = useState(true);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [loadedProfileIdentity, setLoadedProfileIdentity] = useState<string | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const update = (key: keyof FormData) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const clearActiveProfile = (nationalId = "") => {
    setLoadedProfileIdentity(null);
    setConsentAccepted(false);
    setForm({ ...EMPTY_FORM, nationalId });
  };

  const resolveMockProfile = (identityNumber: string) => {
    toast.dismiss();

    if (!/^[12]\d{9}$/.test(identityNumber)) {
      clearActiveProfile(identityNumber);
      toast.error("يرجى إدخال رقم هوية صحيح مكوّن من 10 أرقام ويبدأ بالرقم 1 أو 2.");
      return null;
    }

    const profile = findMockProfileByIdentity(identityNumber);
    if (!profile) {
      clearActiveProfile(identityNumber);
      toast.error(
        "لم يتم العثور على ملف تجريبي مرتبط برقم الهوية. يرجى استخدام إحدى الهويات المخصصة للتجربة.",
      );
      return null;
    }

    return profile;
  };

  const activateMockProfile = (profile: MockCreditProfile) => {
    setForm(profileToFormData(profile));
    setLoadedProfileIdentity(profile.identityNumber);
    setConsentAccepted(false);
    toast.success("تم تعبئة بيانات النموذج تلقائياً", {
      description: profile.customerName,
      duration: 2200,
    });
  };

  const loadMockProfile = (identityNumber: string) => {
    const profile = resolveMockProfile(identityNumber);
    if (!profile) return;
    activateMockProfile(profile);
  };

  const updateIdentity = (value: string) => {
    const nationalId = value.replace(/\D/g, "");
    toast.dismiss();
    if (loadedProfileIdentity && loadedProfileIdentity !== nationalId) {
      clearActiveProfile(nationalId);
      return;
    }
    update("nationalId")(nationalId);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentAccepted) {
      toast.error(
        "يرجى الموافقة على تحليل البيانات ومشاركتها مع الجهات التمويلية قبل مقارنة العروض.",
      );
      return;
    }

    const profile = resolveMockProfile(form.nationalId);
    if (!profile) return;

    if (loadedProfileIdentity !== form.nationalId) {
      activateMockProfile(profile);
      return;
    }

    const submission: FormData = {
      ...form,
      nationalId: profile.identityNumber,
      obligations: String(profile.currentMonthlyObligations),
    };
    onContinue(submission);
  };

  const features = [
    {
      icon: Zap,
      t: "موافقة مبدئية فورية",
      d: "تحليل آلي سريع لطلبك دون الحاجة للانتظار.",
      meta: "تقييم فوري",
    },
    {
      icon: Handshake,
      t: "توجيه ذكي",
      d: "بدائل مناسبة عبر شركائنا المعتمدين عند الحاجة.",
      meta: "شركاء معتمدون",
    },
    {
      icon: ShieldCheck,
      t: "تمويل مسؤول وآمن",
      d: "التزام تام بضوابط حماية العملاء الصادرة من البنك المركزي السعودي.",
      meta: "متوافق مع ساما",
    },
  ];

  return (
    <div className="space-y-8">
      <Reveal>
        <div className="mb-2 text-center sm:mb-4 sm:text-start">
          <p className="mb-3 text-sm text-[#0F2747] sm:text-base">التمويل الشخصي الذكي</p>
          <h1 className="text-3xl font-normal leading-tight text-navy sm:text-4xl lg:text-5xl">
            طلب تمويل شخصي بخطوات معدودة
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-navy/80 sm:text-lg">
            عبّئ بياناتك الأساسية لتقييم استحقاقك الائتماني بشكل فوري.
          </p>
        </div>
      </Reveal>

      <Reveal delay={120}>
        <div className="rounded-[32px] bg-white p-6 sm:p-8 lg:p-10">
          <div className="mb-8 flex flex-col gap-2 border-b border-[#E4EAF2] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-normal text-navy sm:text-3xl">نموذج طلب التمويل</h2>
              <p className="mt-2 text-base text-[#0F2747]">خطوات بسيطة وميسّرة لإتمام طلبك.</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#0F2747]">
              <ShieldCheck className="h-4 w-4 text-lavender" />
              آمن ومتوافق مع ساما
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <p className="text-sm text-navy/60">الحقول المعلّمة بعلامة (*) إلزامية.</p>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="full-name" label="الاسم" required>
                <input
                  id="full-name"
                  value={form.name}
                  onChange={(e) => update("name")(e.target.value)}
                  placeholder="الاسم الكامل"
                  className={INPUT_CLASS}
                  autoComplete="name"
                />
              </FormField>

              <FormField
                id="national-id"
                label="رقم هويتك / الإقامة"
                required
                hint={<p className="mt-2 text-sm text-[#0F2747]">{form.nationalId.length} / 10</p>}
              >
                <input
                  id="national-id"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.nationalId}
                  onChange={(e) => updateIdentity(e.target.value)}
                  placeholder="أدخل 10 أرقام"
                  className={INPUT_CLASS}
                  dir="ltr"
                  style={{
                    letterSpacing: form.nationalId ? "0.35em" : undefined,
                  }}
                />
              </FormField>

              <FormField id="age" label="العمر" required>
                <input
                  id="age"
                  inputMode="numeric"
                  maxLength={3}
                  value={form.age}
                  onChange={(e) => update("age")(e.target.value.replace(/\D/g, ""))}
                  placeholder="مثال: 32"
                  className={INPUT_CLASS}
                />
              </FormField>

              <FormField id="employer" label="جهة العمل" required>
                <input
                  id="employer"
                  value={form.employer}
                  onChange={(e) => update("employer")(e.target.value)}
                  placeholder="اسم جهة العمل"
                  className={INPUT_CLASS}
                />
              </FormField>

              <FormField id="salary" label="الراتب الشهري" required>
                <input
                  id="salary"
                  inputMode="numeric"
                  value={form.salary}
                  onChange={(e) => update("salary")(e.target.value.replace(/\D/g, ""))}
                  placeholder="بالريال السعودي"
                  className={INPUT_CLASS}
                  dir="ltr"
                />
              </FormField>

              <FormField id="city" label="المدينة" required>
                <input
                  id="city"
                  value={form.city}
                  onChange={(e) => update("city")(e.target.value)}
                  placeholder="الرياض"
                  className={INPUT_CLASS}
                  list="saudi-cities"
                />
                <datalist id="saudi-cities">
                  <option value="الرياض" />
                  <option value="جدة" />
                  <option value="الدمام" />
                  <option value="الخبر" />
                  <option value="مكة المكرمة" />
                  <option value="المدينة المنورة" />
                </datalist>
              </FormField>
            </div>

            <label
              htmlFor="financing-consent"
              className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E4EAF2] bg-[#F7F9FC]/70 p-4 text-sm leading-7 text-navy/80"
            >
              <input
                id="financing-consent"
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 rounded border-[#4AA8F5] accent-[#4AA8F5]"
              />
              <span>
                أوافق على تحليل بياناتي ومشاركتها مع الجهات التمويلية المشاركة لغرض مطابقة طلبي وعرض
                النتائج المناسبة.
              </span>
            </label>

            <button
              type="submit"
              disabled={!consentAccepted}
              className={`bg-gold-shine inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border-2 border-lavender px-6 text-lg font-normal text-navy transition active:scale-[0.99] sm:w-auto sm:min-w-[220px] ${
                consentAccepted
                  ? "hover:shadow-[0_0_20px_0_#4AA8F5]"
                  : "cursor-not-allowed opacity-55"
              }`}
            >
              قارن العروض
              <span className="-scale-x-100">
                <ArrowLeft className="h-5 w-5" />
              </span>
            </button>
          </form>

          <div className="mt-8 border-t border-[#E4EAF2] pt-6">
            <button
              type="button"
              onClick={() => setDemoOpen((v) => !v)}
              aria-expanded={demoOpen}
              className="inline-flex h-[50px] w-full items-center justify-between gap-2 rounded-xl border-2 border-navy bg-transparent px-5 text-base font-normal text-navy transition hover:shadow-[0_0_15px_0_rgba(74, 168, 245,0.45)] sm:w-auto"
            >
              <span>التجربة السريعة</span>
              <span
                className="text-sm transition-transform duration-300"
                style={{
                  transform: demoOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              >
                ▼
              </span>
            </button>

            <div
              className="grid transition-all duration-500 ease-out"
              style={{
                gridTemplateRows: demoOpen ? "1fr" : "0fr",
                opacity: demoOpen ? 1 : 0,
                marginTop: demoOpen ? 16 : 0,
              }}
            >
              <div className="overflow-hidden">
                <div className="rounded-[24px] bg-[#F7F9FC] p-5 sm:p-6">
                  <p className="text-sm leading-7 text-navy/80">
                    خاص بالنسخة التجريبية. اختر أحد السيناريوهات الجاهزة لتعبئة النموذج تلقائيًا
                    واستعراض مسار التمويل.
                  </p>

                  <div className="mt-5 grid gap-[18px] sm:grid-cols-2">
                    {[
                      {
                        id: DEMO_IDENTITIES.highIncome,
                        label: "مسار القبول",
                      },
                      {
                        id: DEMO_IDENTITIES.highObligations,
                        label: "مسار الرفض",
                      },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => loadMockProfile(s.id)}
                        className="group relative flex min-h-[140px] flex-col justify-between rounded-[24px] bg-white p-5 text-right transition hover:shadow-[8px_8px_20px_0_rgba(31, 79, 138,0.3)]"
                      >
                        <div>
                          <div className="text-base font-normal text-navy">{s.label}</div>
                        </div>
                        <div
                          className="mt-4 font-mono text-sm tracking-widest text-lavender"
                          dir="ltr"
                        >
                          {s.id}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={220}>
        <div className="mt-2 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-[20px] lg:gap-[30px]">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.t} delay={280 + i * 90} className="h-full min-w-0">
                <div className="relative flex h-full min-h-[280px] w-full flex-col justify-between rounded-[32px] bg-white p-6 pb-20 md:min-h-[320px] lg:min-h-[355px]">
                  <div>
                    <h3 className="mb-4 line-clamp-2 text-lg font-normal leading-snug text-navy sm:text-xl lg:text-2xl">
                      {f.t}
                    </h3>
                    <p className="line-clamp-4 text-sm font-normal leading-7 text-navy/80 sm:text-base">
                      {f.d}
                    </p>
                  </div>

                  <div className="absolute bottom-6 start-6 flex items-center gap-2 text-[#0F2747] sm:gap-3">
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                    <span className="text-sm sm:text-base">{f.meta}</span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Reveal>
    </div>
  );
}

/* ---------- Approved ---------- */

const DEMO_LENDER_OPTIONS: readonly DemoLenderConfig[] = [
  {
    id: "alinma",
    name: "مصرف الإنماء",
    type: "bank",
    estimatedAnnualProfitRate: 5.1,
    fees: 0,
    maxDbr: 0.34,
    recommended: true,
    priority: 1,
  },
  {
    id: "riyad",
    name: "بنك الرياض",
    type: "bank",
    estimatedAnnualProfitRate: 5.4,
    fees: 750,
    maxDbr: 0.345,
    priority: 2,
  },
  {
    id: "alrajhi",
    name: "مصرف الراجحي",
    type: "bank",
    estimatedAnnualProfitRate: 5.65,
    fees: 0,
    maxDbr: 0.35,
    priority: 3,
  },
  {
    id: "emkan",
    name: "شركة إمكان للتمويل",
    type: "company",
    estimatedAnnualProfitRate: 7.2,
    fees: 1000,
    maxDbr: 0.38,
    priority: 4,
  },
] as const;

function buildEligibleDemoOffers(values: CustomerFinancialValues): EligibleDemoOffer[] {
  return DEMO_LENDER_OPTIONS.map((lender) => {
    const offer = calculateFinancingOffer({
      monthlySalary: values.monthlySalary,
      currentMonthlyObligations: values.currentMonthlyObligations,
      financingAmount: DEMO_FINANCING_CONFIG.financingAmount,
      tenorMonths: DEMO_FINANCING_CONFIG.tenorMonths,
      estimatedAnnualProfitRate: lender.estimatedAnnualProfitRate,
      fees: lender.fees,
    });

    return {
      ...lender,
      offer,
    };
  })
    .filter(({ offer, maxDbr }) => offer.postFinanceDbr <= maxDbr)
    .sort((a, b) => {
      if (a.recommended !== b.recommended) {
        return a.recommended ? -1 : 1;
      }

      const priorityDifference = (a.priority ?? 999) - (b.priority ?? 999);
      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return a.offer.estimatedAnnualProfitRate - b.offer.estimatedAnnualProfitRate;
    });
}

function OfferConfirmationScreen({
  offer,
  application,
  onHome,
}: {
  offer: EligibleDemoOffer;
  application: FormData | null;
  onHome: () => void;
}) {
  const refId = application?.nationalId ? `JSR-${application.nationalId.slice(-5)}` : "JSR-99824";
  const showDemoMessage = () => {
    toast("تسجيل الدخول", {
      description: UNAVAILABLE_MSG,
      duration: 2800,
    });
  };

  return (
    <div className="space-y-8">
      <Reveal>
        <section className="rounded-[32px] bg-white p-6 shadow-[0_20px_60px_rgba(15, 39, 71,0.08)] sm:p-8 lg:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-lavender">متابعة الطلب</p>
              <h1 className="mt-2 text-3xl font-normal leading-tight text-navy sm:text-4xl lg:text-[2.75rem]">
                تم تسجيل اختيارك بنجاح
              </h1>
              <p className="mt-4 text-base leading-8 text-navy/75 sm:text-lg">
                اخترت متابعة طلب التمويل مع {offer.name}.
              </p>
              <p className="mt-3 text-base leading-8 text-navy/70">
                سيتم إرسال بيانات طلبك إلى الجهة المختارة، وسيتم التواصل معك قريبًا لاستكمال التحقق
                والإجراءات المطلوبة.
              </p>
            </div>
            <div
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F7F9FC] px-4 py-3 text-sm font-medium text-[#0F2747]"
              dir="ltr"
            >
              Ref: #{refId}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal delay={100}>
        <section className="rounded-[32px] bg-white p-6 shadow-[0_16px_45px_rgba(15, 39, 71,0.07)] sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="bg-gold-shine flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-navy">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-2xl font-medium text-navy">ملخص العرض المختار</h2>
              <p className="mt-1 text-sm text-navy/60">هذه تفاصيل العرض الذي اخترته قبل الإرسال.</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <OfferMetric label="الجهة التمويلية" value={offer.name} />
            <OfferMetric label="مبلغ التمويل" value={`${fmt(offer.offer.financingAmount)} ر.س`} />
            <OfferMetric
              label="القسط الشهري"
              value={`${fmt(offer.offer.monthlyInstallment)} ر.س`}
            />
            <OfferMetric label="مدة التمويل" value={`${offer.offer.tenorMonths} شهرًا`} />
            <OfferMetric
              label="معدل الربح السنوي التقديري"
              value={`${offer.offer.estimatedAnnualProfitRate.toFixed(2)}٪`}
            />
            <OfferMetric
              label="إجمالي مبلغ السداد"
              value={`${fmt(offer.offer.estimatedTotalRepayment)} ر.س`}
            />
          </div>
        </section>
      </Reveal>

      <Reveal delay={150}>
        <section className="rounded-[32px] bg-white p-6 shadow-[0_16px_45px_rgba(15, 39, 71,0.07)] sm:p-8">
          <div className="flex items-start gap-3">
            <span className="bg-gold-shine flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-navy">
              <ListChecks className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-2xl font-medium text-navy">الخطوة التالية</h2>
              <p className="mt-1 text-sm leading-7 text-navy/60">
                يمر طلبك بأربع مراحل قبل صدور القرار النهائي من الجهة التمويلية.
              </p>
            </div>
          </div>

          <div className="relative mt-8">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-[10%] right-[10%] top-1/2 z-0 hidden h-14 w-[80%] -translate-y-1/2 overflow-visible lg:block"
              viewBox="0 0 1000 100"
              preserveAspectRatio="none"
            >
              <path
                d="M0 50 C80 4 170 96 250 50 S420 4 500 50 S670 96 750 50 S920 4 1000 50"
                fill="none"
                stroke="#4AA8F5"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[8%] right-1/2 top-[8%] z-0 h-[84%] w-14 translate-x-1/2 overflow-visible lg:hidden"
              viewBox="0 0 100 1000"
              preserveAspectRatio="none"
            >
              <path
                d="M50 0 C4 80 96 170 50 250 S4 420 50 500 S96 670 50 750 S4 920 50 1000"
                fill="none"
                stroke="#4AA8F5"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            <ol className="relative z-10 grid gap-6 lg:grid-cols-4 lg:gap-7">
              {[
                {
                  title: "مراجعة بيانات الطلب",
                  description: "التحقق من البيانات المالية والشخصية.",
                },
                {
                  title: "التواصل معك",
                  description: "تتواصل الجهة التمويلية لتأكيد الطلب.",
                },
                {
                  title: "استكمال الإجراءات",
                  description: "تقديم المستندات والمعلومات المطلوبة.",
                },
                {
                  title: "إصدار القرار النهائي",
                  description: "إبلاغك بالموافقة والشروط النهائية.",
                },
              ].map((step, index) => (
                <li
                  key={step.title}
                  className="mx-auto flex aspect-square w-full max-w-[280px] flex-col items-center justify-center rounded-lg border border-[#E5DDCE] bg-[#FCFBF8] p-5 text-center shadow-[0_12px_30px_rgba(15, 39, 71,0.09)] lg:max-w-none"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#4AA8F5] bg-white text-base font-semibold text-navy shadow-[0_6px_18px_rgba(15, 39, 71,0.10)]">
                    {index + 1}
                  </span>
                  <div className="mt-4">
                    <p className="font-medium leading-6 text-navy">{step.title}</p>
                    <p className="mt-1 text-sm leading-6 text-navy/60">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Reveal>

      <Reveal delay={200}>
        <div className="rounded-[28px] border border-lavender/30 bg-lavender/10 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#4AA8F5]" />
            <div>
              <p className="font-medium text-navy">تنبيه مهم</p>
              <p className="mt-1 text-sm leading-7 text-navy/70">
                لا يمثل هذا الاختيار موافقة تمويلية نهائية، وتصدر الموافقة والشروط النهائية من الجهة
                التمويلية بعد مراجعة الطلب.
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={250}>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={showDemoMessage}
            className="bg-gold-shine inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-6 text-base font-medium text-navy transition hover:shadow-[0_0_20px_rgba(74, 168, 245,0.45)] sm:w-auto sm:min-w-[220px]"
          >
            <SearchCheck className="h-5 w-5" />
            تتبع حالة الطلب
          </button>
          <button
            type="button"
            onClick={showDemoMessage}
            className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-navy bg-transparent px-6 text-base font-normal text-navy transition hover:shadow-[0_0_15px_rgba(74, 168, 245,0.45)] sm:w-auto sm:min-w-[220px]"
          >
            <FileText className="h-5 w-5" />
            تحميل ملخص العرض
          </button>
          <button
            type="button"
            onClick={onHome}
            className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border-2 border-navy bg-transparent px-6 text-base font-normal text-navy transition hover:shadow-[0_0_15px_rgba(74, 168, 245,0.45)] sm:w-auto sm:min-w-[220px]"
          >
            <Home className="h-5 w-5" />
            العودة إلى الرئيسية
          </button>
        </div>
      </Reveal>
    </div>
  );
}

function ApprovedScreen({
  onHome,
  offers,
  application,
  onSelectOffer,
}: {
  onHome: () => void;
  offers: EligibleDemoOffer[];
  application: FormData | null;
  onSelectOffer: (offer: EligibleDemoOffer) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>("alinma");
  const firstName = application?.name?.trim().split(/\s+/)[0] ?? "";
  const acceptedOffers = offers;

  return (
    <div className="space-y-8">
      <Reveal>
        <div className="text-center sm:text-right">
          <p className="text-sm font-medium text-lavender">نتائج المقارنة التمويلية</p>
          <h1 className="mt-2 text-3xl font-normal leading-tight text-navy sm:text-4xl lg:text-[2.75rem]">
            وجدنا لك عروضًا مناسبة
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-navy/80 sm:text-lg">
            {firstName
              ? `عزيزي ${firstName}، هذه الجهات منحتك أهلية مبدئية بناءً على بياناتك التجريبية.`
              : "هذه الجهات منحتك أهلية مبدئية بناءً على بياناتك التجريبية."}
          </p>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <div className="rounded-[28px] border border-lavender/25 bg-white/75 p-5 shadow-[0_16px_45px_rgba(15, 39, 71,0.07)] backdrop-blur-sm sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#4AA8F5]" />
            <div>
              <p className="font-medium text-navy">تنبيه: هذه نسخة تجريبية</p>
              <p className="mt-1 text-sm leading-7 text-navy/65">
                النتائج والنسب المعروضة تقديرية لأغراض المحاكاة، ولا تمثل موافقة تمويلية نهائية أو
                عروضًا فعلية صادرة من الجهات.
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={150}>
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-medium text-navy sm:text-3xl">العروض المتاحة لك</h2>
              <p className="mt-2 text-sm text-navy/60">
                اضغط على الجهة لعرض تفاصيل التمويل ومقارنة التكلفة.
              </p>
            </div>
            <span className="rounded-full bg-navy/[0.07] px-4 py-2 text-sm text-navy">
              {acceptedOffers.length} عروض مبدئية
            </span>
          </div>

          <div className="space-y-4">
            {acceptedOffers.map((lender) => {
              const { id, name, type, offer: lenderOffer } = lender;
              const expanded = expandedId === id;
              const recommended = lender.recommended === true;
              const Icon = type === "bank" ? Landmark : Building2;

              return (
                <article
                  key={id}
                  className="overflow-hidden rounded-[28px] border border-[#E4EAF2] bg-white/90 shadow-[0_12px_38px_rgba(15, 39, 71,0.07)] transition"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : id)}
                    aria-expanded={expanded}
                    className="flex w-full items-center gap-4 p-5 text-right sm:p-6"
                  >
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy/[0.07] text-navy">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-medium text-navy sm:text-xl">{name}</span>
                        <span className="rounded-full bg-[#EAF4EE] px-3 py-1 text-xs font-medium text-[#2D6A45]">
                          مؤهل مبدئيًا
                        </span>
                        {recommended && (
                          <span className="rounded-full bg-lavender/15 px-3 py-1 text-xs font-medium text-[#8B682F]">
                            أفضل عرض
                          </span>
                        )}
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-navy/65">
                        <span>
                          معدل ربح تقديري: {lenderOffer.estimatedAnnualProfitRate.toFixed(2)}٪
                        </span>
                        <span>القسط: {fmt(lenderOffer.monthlyInstallment)} ر.س</span>
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-navy/55 transition-transform duration-300 ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className="grid transition-[grid-template-rows] duration-300"
                    style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-[#E4EAF2] bg-[#F7F9FC]/70 p-5 sm:p-6">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          <OfferMetric
                            label="مبلغ التمويل"
                            value={`${fmt(lenderOffer.financingAmount)} ر.س`}
                          />
                          <OfferMetric
                            label="معدل الربح السنوي التقديري"
                            value={`${lenderOffer.estimatedAnnualProfitRate.toFixed(2)}٪`}
                          />
                          <OfferMetric
                            label="القسط الشهري"
                            value={`${fmt(lenderOffer.monthlyInstallment)} ر.س`}
                          />
                          <OfferMetric
                            label="مدة التمويل"
                            value={`${lenderOffer.tenorMonths} شهرًا`}
                          />
                          <OfferMetric
                            label="إجمالي مبلغ السداد"
                            value={`${fmt(lenderOffer.estimatedTotalRepayment)} ر.س`}
                          />
                          <OfferMetric
                            label="الرسوم الإدارية"
                            value={`${fmt(lenderOffer.fees)} ر.س`}
                          />
                        </div>

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm text-navy/60">
                            إجمالي الربح التقديري: {fmt(lenderOffer.estimatedTotalProfit)} ر.س
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectOffer(lender)}
                            className="bg-gold-shine inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-xl px-6 text-base font-medium text-navy transition hover:shadow-[0_0_20px_rgba(74, 168, 245,0.45)] sm:w-auto sm:min-w-[210px]"
                          >
                            اختيار هذا العرض
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </Reveal>

      <button
        type="button"
        onClick={onHome}
        className="inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border-2 border-navy bg-transparent px-5 text-base font-normal text-navy transition hover:shadow-[0_0_15px_rgba(74, 168, 245,0.45)] sm:w-auto sm:min-w-[220px]"
      >
        <Home className="h-4 w-4" />
        العودة للرئيسية
      </button>
    </div>
  );
}

function OfferMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-[#E4EAF2] bg-white p-5 text-center sm:text-right">
      <div className="text-sm text-[#0F2747]">{label}</div>
      <div className="mt-2 text-xl font-normal text-navy">{value}</div>
    </div>
  );
}

function OfferRow({
  label,
  value,
  emphasize,
  last,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 px-5 py-4 ${
        last ? "" : "border-b border-[#E4EAF2]"
      } ${emphasize ? "bg-lavender/10" : "bg-white"}`}
    >
      <span className={`text-sm ${emphasize ? "font-medium text-navy" : "text-[#0F2747]"}`}>
        {label}
      </span>
      <span className={`shrink-0 text-base ${emphasize ? "font-medium text-navy" : "text-navy"}`}>
        {value}
      </span>
    </div>
  );
}

/* ---------- Static alert (dismissible) ---------- */

/* ---------- Rejected ---------- */

function RejectedScreen({
  onHome,
  application,
}: {
  onHome: () => void;
  application: FormData | null;
}) {
  const refId = application?.nationalId ? `JSR-${application.nationalId.slice(-5)}` : "JSR-99824";
  const guidanceItems = [
    {
      icon: WalletCards,
      title: "مراجعة الالتزامات المالية",
      description: "تقليل الالتزامات الحالية قد يدعم فرص التوافق مع معايير الأهلية مستقبلًا.",
    },
    {
      icon: CalendarCheck2,
      title: "استقرار الدخل الشهري",
      description: "استمرار واستقرار الدخل قد يساعد عند إعادة تقييم طلب جديد.",
    },
    {
      icon: Gauge,
      title: "المحافظة على سجل ائتماني جيد",
      description: "الانتظام في سداد الالتزامات في مواعيدها يدعم جودة السجل الائتماني.",
    },
  ];

  return (
    <div className="space-y-8">
      <Reveal>
        <header className="mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-[#4AA8F5]">
            <span className="h-2 w-2 rounded-full bg-lavender" />
            التمويل الشخصي
          </p>
          <h1 className="mt-3 text-3xl font-normal leading-tight text-navy sm:text-4xl lg:text-[2.75rem]">
            لا يتوفر خيار تمويلي مناسب حاليًا
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-8 text-navy/75 sm:text-lg">
            بناءً على المعلومات المتاحة، لم يتوافق طلب التمويل في وضعه الحالي مع معايير الأهلية لدى
            الجهات التمويلية المتاحة عبر جسر، ولا يتوفر خيار تمويلي بديل ضمن المسار الحالي.
          </p>
          <p className="mt-2 text-sm leading-7 text-[#1F4F8A] sm:text-base">
            يمكنك مراجعة المقترحات أدناه وإعادة تقديم طلب جديد مستقبلًا.
          </p>
        </header>
      </Reveal>

      <Reveal delay={120}>
        <article className="mx-auto max-w-[1120px] overflow-hidden rounded-[28px] border border-lavender/20 bg-white shadow-[0_24px_70px_rgba(15, 39, 71,0.10)]">
          <div className="flex flex-col lg:flex-row">
            <section
              className="p-6 sm:p-8 lg:w-[62%] lg:p-10"
              aria-labelledby="rejection-guidance-title"
            >
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#4AA8F5]">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-lavender/40 bg-lavender/10">
                  <CircleX className="h-4 w-4 text-navy" />
                </span>
                نتيجة التقييم
              </div>
              <h2
                id="rejection-guidance-title"
                className="text-2xl font-medium leading-10 text-navy sm:text-3xl"
              >
                لم يتم استيفاء معايير الأهلية المطلوبة
              </h2>
              <p className="mt-2 text-sm leading-7 text-navy/65">
                لتحسين فرص الحصول على خيار تمويلي مناسب مستقبلًا، يمكنك مراجعة العوامل التالية:
              </p>

              <div className="mt-5 grid gap-3">
                {guidanceItems.map(({ icon: Icon, title, description }) => (
                  <div
                    key={title}
                    className="grid min-h-[78px] grid-cols-[50px_minmax(0,1fr)] items-center rounded-xl border border-[#E4EAF2] bg-[#FCFBF8] p-3.5"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#1F4F8A]/20 bg-[#1F4F8A]/10 text-[#1F4F8A]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-medium leading-7 text-navy">{title}</h3>
                      <p className="mt-0.5 text-sm leading-6 text-navy/60">{description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-5 flex items-start gap-2 text-sm leading-7 text-[#1F4F8A]">
                <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-lavender" />
                نحن هنا لمساعدتك. يمكنك إعادة تقديم الطلب مستقبلًا عند تغير وضعك المالي.
              </p>
            </section>

            <div className="flex min-h-[340px] items-center justify-center overflow-hidden border-t border-[#E4EAF2] bg-[#F8F7F3] p-5 lg:min-h-[500px] lg:w-[38%] lg:border-r lg:border-t-0">
              <RejectedIllustration />
            </div>
          </div>

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#E4EAF2] bg-[#F7F9FC]/70 px-6 py-5 sm:flex-row sm:px-10">
            <div className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4EAF2] bg-white px-4 py-2.5 text-sm text-[#0F2747] sm:w-auto">
              <span>رقم المرجع:</span>
              <span dir="ltr">{refId}</span>
            </div>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border-2 border-navy bg-transparent px-5 text-base font-normal text-navy transition hover:shadow-[0_0_15px_0_rgba(74, 168, 245,0.45)] active:scale-[0.99] sm:w-auto sm:min-w-[200px]"
            >
              <Home className="h-4 w-4" />
              العودة للصفحة الرئيسية
            </button>
          </footer>
        </article>
      </Reveal>
    </div>
  );
}

function RejectedIllustration() {
  return (
    <svg
      viewBox="0 0 430 430"
      className="h-auto w-full max-w-[430px]"
      role="img"
      aria-labelledby="rejected-illustration-title rejected-illustration-description"
    >
      <title id="rejected-illustration-title">نتيجة تقييم الطلب</title>
      <desc id="rejected-illustration-description">
        مستند تقييم مع علامة هادئة تشير إلى عدم توفر خيار تمويلي حاليًا.
      </desc>

      <path
        d="M38 111C62 45 150 27 223 59c58 25 104 6 147 44 51 46 28 128-8 175-44 58-98 111-175 103-78-8-149-58-162-132-8-46-2-96 13-138Z"
        fill="#EEF1F4"
      />
      <path
        d="M62 126c31-57 88-73 139-54 46 18 86 8 127 34 47 30 49 96 22 144-29 51-92 91-153 85-65-6-132-42-148-101-10-36-5-76 13-108Z"
        fill="#F8F2E8"
      />

      <g transform="translate(93 52) rotate(-4 103 140)">
        <rect width="206" height="284" rx="19" fill="white" stroke="#DCE2E8" strokeWidth="2" />
        <rect x="68" y="-8" width="70" height="24" rx="10" fill="#0F2747" />
        <circle cx="103" cy="4" r="4" fill="#4AA8F5" />
        <rect x="24" y="41" width="108" height="11" rx="5.5" fill="#0F2747" />
        <rect x="24" y="64" width="156" height="7" rx="3.5" fill="#DDE3E9" />
        <rect x="24" y="81" width="128" height="7" rx="3.5" fill="#E4EAF2" />

        {[
          { y: 113, color: "#1F4F8A", background: "#EAF0F5", width: 88 },
          { y: 162, color: "#4AA8F5", background: "#FFF6E6", width: 96 },
          { y: 211, color: "#D6A092", background: "#F5ECE9", width: 78 },
        ].map((row, index) => (
          <g key={row.y} transform={`translate(22 ${row.y})`}>
            <rect width="162" height="38" rx="9" fill="#F7F9FC" stroke="#E4EAF2" />
            <circle cx="141" cy="19" r="9" fill={row.background} />
            {index === 0 ? (
              <path
                d="m137 19 3 3 5-6"
                fill="none"
                stroke={row.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : index === 1 ? (
              <path
                d="M141 14v6l4 2"
                fill="none"
                stroke={row.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="m137.5 15.5 7 7m0-7-7 7"
                fill="none"
                stroke={row.color}
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
            <rect x="14" y="13" width={row.width} height="6" rx="3" fill="#9FAFBE" />
            <rect x="14" y="24" width="62" height="4" rx="2" fill="#D6DDE4" />
          </g>
        ))}
      </g>

      <g transform="translate(273 226)">
        <circle cx="54" cy="54" r="54" fill="#0F2747" fillOpacity="0.09" />
        <circle cx="54" cy="54" r="43" fill="white" stroke="#4AA8F5" strokeWidth="3" />
        <circle cx="54" cy="54" r="31" fill="#F8F2E8" />
        <path
          d="m42 42 24 24m0-24L42 66"
          fill="none"
          stroke="#0F2747"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(37 289)">
        <path
          d="M35 58c-2-25 5-44 22-58"
          fill="none"
          stroke="#1F4F8A"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M39 29C19 28 8 16 5 2c18-1 31 8 34 27Z" fill="#4AA8F5" fillOpacity="0.72" />
        <path d="M45 42c18-4 29-17 29-33-18 2-29 14-29 33Z" fill="#1F4F8A" fillOpacity="0.72" />
        <path d="M20 58h49l-6 31H27l-7-31Z" fill="#0F2747" />
        <path d="M24 65h41" stroke="#4AA8F5" strokeWidth="3" strokeLinecap="round" />
      </g>

      <circle cx="67" cy="86" r="5" fill="#4AA8F5" />
      <circle cx="354" cy="107" r="4" fill="#1F4F8A" fillOpacity="0.55" />
      <path
        d="M351 138h28M365 124v28"
        stroke="#4AA8F5"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  const trustPoints = [
    { icon: ShieldCheck, text: "بياناتك مشفرة وآمنة" },
    { icon: BadgeCheck, text: "لا تتم مشاركة الطلب دون موافقتك" },
    { icon: Scale, text: "مقارنة واضحة دون رسوم مخفية" },
    { icon: Handshake, text: "جهات تمويل معتمدة" },
  ];

  return (
    <footer className="mt-auto bg-navy-deep text-white">
      <div className="mx-auto max-w-[1230px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-9">
          <p className="text-center text-sm font-medium text-lavender">ثقتك أساس الجسر</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {trustPoints.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-4 text-sm text-white/85"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lavender/15 text-lavender">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="leading-6">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="border-t border-white/10 pt-7 text-center text-sm leading-7 text-white/50 sm:text-base">
          © جميع الحقوق محفوظة لـ جسر 2026
          <br />
          جسر وسيطك التمويلي | خاضعة لرقابة وإشراف البنك المركزي السعودي | نموذج تجريبي لأغراض العرض
          والتقييم
        </p>
      </div>
    </footer>
  );
}
