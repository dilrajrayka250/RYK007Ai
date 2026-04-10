import { ArrowLeft, Rocket } from "lucide-react";
import { useLocation } from "wouter";

interface MobileLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  showBack?: boolean;
  headerRight?: React.ReactNode;
}

export function MobileLayout({ children, title, subtitle, showBack = true, headerRight }: MobileLayoutProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="flex flex-col min-h-screen bg-[#050507]">
      {/* Fixed Top Header */}
      <div className="fixed top-0 left-0 right-0 z-40 border-b border-white/5"
        style={{background: "rgba(5,5,7,0.95)", backdropFilter: "blur(20px)"}}>
        <div className="flex items-center gap-3 px-4 py-3">
          {showBack ? (
            <button
              onClick={() => setLocation("/")}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95 flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
          ) : (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
              <Rocket className="w-5 h-5 text-white" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-bold text-base leading-tight truncate">{title}</h1>
            {subtitle && <p className="text-white/40 text-xs truncate">{subtitle}</p>}
          </div>
          {headerRight && <div className="flex-shrink-0">{headerRight}</div>}
        </div>
      </div>

      {/* Scrollable Content (padded for header + bottom nav) */}
      <div className="flex-1 overflow-y-auto pt-[60px] pb-[72px]">
        {children}
      </div>
    </div>
  );
}
