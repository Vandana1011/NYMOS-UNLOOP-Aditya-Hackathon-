import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, LayoutGrid, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { DemoBanner } from "@/components/common/DemoBanner";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { cn } from "@/lib/utils";

const DEMO_NAV = [
  { to: "/demo/r3", label: "R3 Overview", icon: LayoutGrid },
  { to: "/demo/r3/evidence", label: "Evidence Lookup", icon: ShieldCheck },
  { to: "/demo/r3/diary", label: "Diary & Weekly Summary", icon: BookOpen },
];

export function R3DemoLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const hasInAppHistory = (window.history.state?.idx ?? 0) > 0;

  const handleBack = () => {
    if (hasInAppHistory) {
      navigate(-1);
    } else {
      navigate("/demo/r3");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EE] text-[#251C21]">
      <header className="sticky top-0 z-30 border-b border-[#E5D9DD] bg-[#F8F4EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" aria-label="UNLOOP Home" className="shrink-0">
              <BrandMark size="sm" />
            </Link>
            <span className="hidden rounded-full bg-[#F5E8ED] px-2.5 py-0.5 text-xs font-bold text-[#681332] sm:inline-block">
              R3 Sample Pages
            </span>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSelector />
            <button
              type="button"
              onClick={handleBack}
              aria-label={hasInAppHistory ? "Go back to previous page" : "Go to R3 overview"}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-[#E5D9DD] bg-white px-3 text-xs font-semibold text-[#251C21] hover:border-[#B85C7C] hover:text-[#681332]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hasInAppHistory ? "Back" : "R3 Overview"}</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <nav
          aria-label="R3 sample pages"
          className="border-t border-[#E5D9DD] bg-white px-4 sm:px-6"
        >
          <div className="mx-auto flex max-w-[1200px] gap-1 overflow-x-auto py-2">
            {DEMO_NAV.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 shrink-0 items-center gap-2 rounded-[10px] px-3.5 text-xs font-semibold whitespace-nowrap transition-colors",
                    active
                      ? "bg-[#681332] text-white"
                      : "text-[#3B3036] hover:bg-[#F5E8ED] hover:text-[#681332]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-5 px-4 py-6 sm:px-6">
        <DemoBanner />
        {children}
      </main>

      <footer className="border-t border-[#E5D9DD] bg-white py-4 text-center text-xs text-[#665860]">
        © 2026 UNLOOP — Team Nymos · R3 Illustrative Sample Pages (not live backend verification)
      </footer>
    </div>
  );
}
