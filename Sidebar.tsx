import { Link, useLocation } from "wouter";
import { 
  Image, 
  Video, 
  PenTool, 
  History, 
  Rocket, 
  Sparkles,
  Zap,
  Heart,
  CheckCircle,
  Smartphone,
  Crown,
  ShieldCheck,
  AlertCircle,
  X
} from "lucide-react";
import { clsx } from "clsx";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";

const UPI_ID = "dilrajrayka@ptaxis";
const UPI_NAME = "DilrajRebari";

function buildUpiUrl(amount: string, planName: string) {
  return `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent("RYK007 " + planName)}`;
}

const plans = [
  { name: "Basic", fullName: "RYK007 Basic", price: "9", tier: "basic", color: "from-blue-500 to-blue-700", glow: "shadow-blue-500/30" },
  { name: "Pro Max", fullName: "Ultra Pro Max", price: "29", tier: "pro", color: "from-violet-500 to-purple-700", glow: "shadow-violet-500/30" },
  { name: "Ultra", fullName: "Ultra Pro Max Ultra", price: "99", tier: "ultra", color: "from-yellow-400 to-orange-600", glow: "shadow-yellow-400/30" },
];

const navItems = [
  { href: "/", label: "Image Generator", icon: Image },
  { href: "/video", label: "Video Scripting", icon: Video },
  { href: "/icon", label: "Icon Designer", icon: PenTool },
  { href: "/history", label: "History", icon: History },
  { href: "/support", label: "Support", icon: Heart },
];

export function Sidebar() {
  const [location] = useLocation();
  const [launchingTier, setLaunchingTier] = useState<string | null>(null);
  const [verifyModal, setVerifyModal] = useState<{ tier: string; price: string; name: string } | null>(null);
  const [utrInput, setUtrInput] = useState("");
  const [utrError, setUtrError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });

  const verifyMutation = useMutation({
    mutationFn: async ({ tier, utr }: { tier: string; utr: string }) => {
      const res = await apiRequest("POST", "/api/user/verify-payment", { tier, utr });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Verification failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      const name = verifyModal?.name || "Premium";
      setVerifyModal(null);
      setUtrInput("");
      setUtrError("");
      setSuccessMsg(`✅ ${name} Activated! Redirecting in 3s...`);
      setTimeout(() => {
        window.location.href = "https://marisboy.school";
      }, 3000);
    },
    onError: (err: any) => {
      setUtrError(err.message || "Verification failed. Please try again.");
    }
  });

  function handlePayNow(plan: typeof plans[0]) {
    if (user?.tier === plan.tier) return;
    setLaunchingTier(plan.tier);
    const upiUrl = buildUpiUrl(plan.price, plan.fullName);
    setTimeout(() => {
      window.location.href = upiUrl;
      setTimeout(() => {
        setLaunchingTier(null);
        setVerifyModal({ tier: plan.tier, price: plan.price, name: plan.fullName });
        setUtrInput("");
        setUtrError("");
      }, 2000);
    }, 600);
  }

  function handleVerify() {
    const trimmed = utrInput.trim();
    if (!trimmed || trimmed.length < 6) {
      setUtrError("Please enter a valid Transaction ID (min 6 characters)");
      return;
    }
    setUtrError("");
    verifyMutation.mutate({ tier: verifyModal!.tier, utr: trimmed });
  }

  return (
    <>
      {/* PhonePe Launch Spinner */}
      {launchingTier && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center" 
          style={{backdropFilter: "blur(20px)", backgroundColor: "rgba(0,0,0,0.75)"}}>
          <div className="flex flex-col items-center gap-5 px-10 py-10 rounded-3xl border border-white/10"
            style={{background: "rgba(255,255,255,0.05)", boxShadow: "0 8px 64px rgba(139,92,246,0.3)"}}>
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-white/10" />
              <div className="absolute inset-0 rounded-full border-4 border-t-green-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <Smartphone className="absolute inset-0 m-auto w-7 h-7 text-green-400" />
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-lg mb-1">Opening PhonePe...</p>
              <p className="text-muted-foreground text-sm">Complete payment, then come back here</p>
            </div>
          </div>
        </div>
      )}

      {/* UTR Verification Modal */}
      {verifyModal && !launchingTier && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center px-4"
          style={{backdropFilter: "blur(20px)", backgroundColor: "rgba(0,0,0,0.8)"}}>
          <div className="w-full max-w-sm rounded-3xl border border-white/10 overflow-hidden"
            style={{background: "rgba(10,10,20,0.97)", boxShadow: "0 16px 80px rgba(139,92,246,0.35)"}}>
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <span className="font-bold text-white">Verify Payment</span>
              </div>
              <button onClick={() => setVerifyModal(null)} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Plan info */}
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
                <p className="text-xs text-muted-foreground mb-1">You are activating</p>
                <p className="font-bold text-white text-base">{verifyModal.name}</p>
                <p className="text-2xl font-black text-primary mt-1">₹{verifyModal.price}</p>
              </div>

              {/* Instructions */}
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">1</span>
                  <span>Open PhonePe → tap the payment you just made</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">2</span>
                  <span>Copy the <strong className="text-white">Transaction ID / UTR</strong> from payment receipt</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">3</span>
                  <span>Paste it below and click Verify</span>
                </div>
              </div>

              {/* UTR Input */}
              <div>
                <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">
                  Transaction ID / UTR Number
                </label>
                <input
                  data-testid="input-utr"
                  type="text"
                  value={utrInput}
                  onChange={(e) => { setUtrInput(e.target.value); setUtrError(""); }}
                  placeholder="e.g. 425612345678"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 font-mono text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                />
                {utrError && (
                  <div className="flex items-center gap-1.5 mt-2 text-red-400 text-xs">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {utrError}
                  </div>
                )}
              </div>

              {/* Verify Button */}
              <button
                data-testid="button-verify-payment"
                onClick={handleVerify}
                disabled={verifyMutation.isPending || !utrInput.trim()}
                className={clsx(
                  "w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all duration-200 flex items-center justify-center gap-2",
                  verifyMutation.isPending || !utrInput.trim()
                    ? "bg-white/10 text-white/30 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-500 to-emerald-600 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-green-500/30"
                )}
              >
                {verifyMutation.isPending ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify & Activate Plan
                  </>
                )}
              </button>

              <p className="text-[10px] text-white/20 text-center uppercase tracking-widest">
                No refund policy · Direct UPI · Lifetime access
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {successMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[998] px-5 py-3 rounded-2xl border border-green-500/30 flex items-center gap-2"
          style={{background: "rgba(10,10,15,0.97)", backdropFilter: "blur(20px)", boxShadow: "0 4px 40px rgba(74,222,128,0.25)"}}>
          <CheckCircle className="w-4 h-4 text-green-400" />
          <span className="text-white text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {/* Sidebar */}
      <div className="w-64 h-screen bg-[#0a0a0f] border-r border-white/5 flex flex-col fixed left-0 top-0 z-50">
        {/* Brand */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight text-white">
                RYK<span className="text-primary">007</span>
              </h1>
              <p className="text-xs text-muted-foreground">AI Creative Studio</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={clsx("sidebar-link group cursor-pointer", isActive && "active")}>
                  <Icon className={clsx("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
                  <span>{item.label}</span>
                  {isActive && <Sparkles className="w-4 h-4 ml-auto text-primary animate-pulse" />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Plans */}
        <div className="p-3 border-t border-white/5">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Crown className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest">
              {user?.tier !== 'free' ? `${user?.tier} Active` : 'Upgrade Plan'}
            </span>
          </div>
          <div className="space-y-2">
            {plans.map((plan) => {
              const isCurrent = user?.tier === plan.tier;
              const isLoading = launchingTier === plan.tier;
              return (
                <button
                  key={plan.tier}
                  data-testid={`pay-button-${plan.tier}`}
                  onClick={() => handlePayNow(plan)}
                  disabled={isCurrent || !!launchingTier}
                  className={clsx(
                    "w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-between gap-2 relative overflow-hidden",
                    isCurrent
                      ? "border border-white/10 text-white/40 cursor-default bg-white/5"
                      : `bg-gradient-to-r ${plan.color} text-white shadow-lg ${plan.glow} hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]`
                  )}
                >
                  {isLoading && (
                    <span className="absolute inset-0 flex items-center justify-center" style={{background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)"}}>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3 h-3 fill-current" />
                    {isCurrent ? `✓ ${plan.name} Active` : plan.name}
                  </span>
                  <span className="font-black text-sm">{isCurrent ? "" : `₹${plan.price}`}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[9px] text-white/20 text-center mt-2 uppercase tracking-widest">
            Tap → Pay → Enter UTR → Activate
          </p>
        </div>

        {/* User Info */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Rocket className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">Guest User</p>
              <p className="text-xs text-muted-foreground truncate uppercase tracking-tighter">
                {user?.tier || 'Free'} Plan
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
