import { MobileLayout } from "@/components/MobileLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Smartphone, CheckCircle, ShieldCheck, AlertCircle, X, Crown, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { clsx } from "clsx";

const UPI_ID = "rayaka007@fam";
const UPI_NAME = "Dilraj Rayka";

function buildUpiUrl(amount: string, planName: string) {
  return `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent("RYK007 " + planName)}`;
}

const plans = [
  {
    name: "RYK007 Basic",
    price: "9",
    tier: "basic",
    emoji: "⚡",
    badge: "🔥 Most Popular",
    badgeColor: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    color: "from-blue-500 to-blue-700",
    glow: "shadow-blue-500/40",
    features: ["Premium Styles", "Standard Speed", "50 Generations/day"],
  },
  {
    name: "Ultra Pro Max",
    price: "29",
    tier: "pro",
    emoji: "🚀",
    badge: "⭐ Best Value",
    badgeColor: "bg-violet-500/20 text-violet-400 border-violet-500/30",
    color: "from-violet-500 to-purple-700",
    glow: "shadow-violet-500/40",
    features: ["Faster Generation", "HD Downloads", "All Styles", "200 Gens/day"],
  },
  {
    name: "Ultra Pro Max Ultra",
    price: "99",
    tier: "ultra",
    emoji: "👑",
    badge: "💎 All Access",
    badgeColor: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    color: "from-yellow-400 to-orange-500",
    glow: "shadow-yellow-400/40",
    features: ["Unlimited Everything", "All AI Tools", "VIP Support", "Priority Queue"],
  },
];

const REDIRECT_URL = "https://marisboy.school";
const REDIRECT_DELAY = 3;

export default function Support() {
  const [launchingPlan, setLaunchingPlan] = useState<string | null>(null);
  const [verifyModal, setVerifyModal] = useState<typeof plans[0] | null>(null);
  const [utrInput, setUtrInput] = useState("");
  const [utrError, setUtrError] = useState("");
  const [successScreen, setSuccessScreen] = useState<{ name: string; countdown: number } | null>(null);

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
      const planName = verifyModal?.name || "Premium";
      setVerifyModal(null);
      setUtrInput("");
      setUtrError("");
      let count = REDIRECT_DELAY;
      setSuccessScreen({ name: planName, countdown: count });
      const interval = setInterval(() => {
        count -= 1;
        setSuccessScreen({ name: planName, countdown: count });
        if (count <= 0) {
          clearInterval(interval);
          window.location.href = REDIRECT_URL;
        }
      }, 1000);
    },
    onError: (err: any) => {
      setUtrError(err.message || "Verification failed. Please try again.");
    }
  });

  function handlePayNow(plan: typeof plans[0]) {
    setLaunchingPlan(plan.tier);
    const upiUrl = buildUpiUrl(plan.price, plan.name);
    setTimeout(() => {
      window.location.href = upiUrl;
      setTimeout(() => {
        setLaunchingPlan(null);
        setVerifyModal(plan);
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
    <MobileLayout title="Upgrade" subtitle="Premium Plans · UPI Payment">

      {/* SUCCESS SCREEN with auto redirect */}
      {successScreen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4"
          style={{backdropFilter: "blur(24px)", backgroundColor: "rgba(0,0,0,0.9)"}}>
          <div className="w-full max-w-sm text-center flex flex-col items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-400" />
              </div>
              <div className="absolute inset-0 rounded-full bg-green-400/20 animate-ping" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-2">Payment Verified! 🎉</h2>
              <p className="text-green-400 font-bold text-lg">{successScreen.name}</p>
              <p className="text-muted-foreground text-sm mt-2">Your plan is now active!</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 w-full">
              <p className="text-xs text-muted-foreground mb-2">Redirecting you to</p>
              <p className="font-bold text-primary flex items-center justify-center gap-2">
                <ExternalLink className="w-4 h-4" />
                {REDIRECT_URL}
              </p>
              <p className="text-white/40 text-xs mt-2">in {successScreen.countdown} second{successScreen.countdown !== 1 ? "s" : ""}...</p>
            </div>
            <button
              onClick={() => { window.location.href = REDIRECT_URL; }}
              className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/80 transition-all"
            >
              Go Now →
            </button>
          </div>
        </div>
      )}

      {/* PhonePe Launch Spinner */}
      {launchingPlan && !successScreen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center"
          style={{backdropFilter: "blur(20px)", backgroundColor: "rgba(0,0,0,0.8)"}}>
          <div className="flex flex-col items-center gap-5 px-12 py-12 rounded-3xl border border-white/10"
            style={{background: "rgba(255,255,255,0.04)", boxShadow: "0 8px 64px rgba(139,92,246,0.3)"}}>
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-4 border-white/10" />
              <div className="absolute inset-0 rounded-full border-4 border-t-green-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
              <Smartphone className="absolute inset-0 m-auto w-9 h-9 text-green-400" />
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-xl mb-1">Opening PhonePe...</p>
              <p className="text-muted-foreground text-sm">Complete payment, then come back here</p>
            </div>
          </div>
        </div>
      )}

      {/* UTR Verification Modal */}
      {verifyModal && !launchingPlan && !successScreen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center px-4"
          style={{backdropFilter: "blur(20px)", backgroundColor: "rgba(0,0,0,0.85)"}}>
          <div className="w-full max-w-sm rounded-3xl border border-white/10 overflow-hidden"
            style={{background: "rgba(10,10,20,0.98)", boxShadow: "0 16px 80px rgba(139,92,246,0.4)"}}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <span className="font-bold text-white">Verify Your Payment</span>
              </div>
              <button onClick={() => setVerifyModal(null)} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-center">
                <span className="text-3xl">{verifyModal.emoji}</span>
                <p className="font-bold text-white mt-2">{verifyModal.name}</p>
                <p className="text-2xl font-black text-primary mt-1">₹{verifyModal.price}</p>
              </div>
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">Steps to activate</p>
                {[
                  "Open PhonePe → go to payment history",
                  "Find this payment and tap to open receipt",
                  "Copy Transaction ID / UTR number",
                  "Paste below and tap Verify"
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                    <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">{i + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-2 uppercase tracking-wider">
                  Transaction ID / UTR Number *
                </label>
                <input
                  data-testid="input-utr"
                  type="text"
                  value={utrInput}
                  onChange={(e) => { setUtrInput(e.target.value); setUtrError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                  placeholder="e.g. 425612345678"
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 font-mono text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                />
                {utrError && (
                  <div className="flex items-center gap-1.5 mt-2 text-red-400 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {utrError}
                  </div>
                )}
                <p className="text-[10px] text-white/25 mt-1.5">UTR is a 12-digit number on your PhonePe receipt</p>
              </div>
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
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Verifying Payment...</>
                ) : (
                  <><ShieldCheck className="w-4 h-4" />Verify & Activate Plan</>
                )}
              </button>
              <p className="text-[10px] text-white/20 text-center uppercase tracking-widest">
                No refund policy · Direct UPI · Lifetime access
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto p-6 md:p-8">
        <div className="mb-2">
          <h1 className="text-2xl font-black text-white">Upgrade Your Plan</h1>
          <p className="text-sm text-muted-foreground mt-1">Tap any plan → PhonePe opens → Pay → Enter UTR → Plan activates instantly.</p>
        </div>

        {/* Plans Grid with Offer Badges */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.tier} className="relative rounded-2xl border border-white/10 overflow-hidden flex flex-col"
              style={{background: "rgba(255,255,255,0.03)"}}>
              {plan.tier === "ultra" && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400" />
              )}
              {/* Offer Badge */}
              <div className="absolute top-3 right-3">
                <span className={clsx("text-[10px] font-bold px-2 py-0.5 rounded-full border", plan.badgeColor)}>
                  {plan.badge}
                </span>
              </div>
              <div className="p-5 flex-1">
                <div className="text-3xl mb-3">{plan.emoji}</div>
                <h3 className="font-bold text-white text-base mb-1 pr-20">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-black text-white">₹{plan.price}</span>
                  <span className="text-muted-foreground text-xs">/ lifetime</span>
                </div>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 pt-0">
                <button
                  data-testid={`support-pay-${plan.tier}`}
                  onClick={() => handlePayNow(plan)}
                  disabled={!!launchingPlan || !!successScreen}
                  className={`w-full py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r ${plan.color} shadow-lg ${plan.glow} hover:opacity-90 hover:scale-[1.02] active:scale-[0.97] transition-all duration-150 flex items-center justify-center gap-2`}
                >
                  {launchingPlan === plan.tier ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Smartphone className="w-4 h-4" />
                  )}
                  {launchingPlan === plan.tier ? "Opening PhonePe..." : `Pay ₹${plan.price} → PhonePe`}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* QR + UPI Details */}
        <Card className="mt-8 bg-white/3 border-white/10">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Crown className="w-4 h-4 text-yellow-400" />
              <h3 className="font-bold text-white">Scan QR to Pay</h3>
            </div>
            {/* Main QR — Dilraj Rayka (rayaka007@fam) */}
            <div className="flex flex-col items-center mb-4">
              <div className="bg-white p-3 rounded-2xl shadow-xl w-full max-w-[240px]">
                <img
                  src="/rayaka-qr.jpg"
                  alt="Dilraj Rayka UPI QR"
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>
              <p className="text-xs text-white/40 mt-2 font-medium">Scan with any UPI app</p>
            </div>
            <div className="bg-white/5 rounded-xl p-3 text-center border border-white/10">
              <p className="text-xs text-muted-foreground mb-1">UPI ID</p>
              <p className="font-mono text-sm font-bold text-primary select-all">{UPI_ID}</p>
              <p className="text-[10px] text-muted-foreground mt-1">Name: {UPI_NAME}</p>
            </div>
            <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3">
              <p className="text-xs text-yellow-400 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                After paying, enter Transaction ID to verify & activate your plan instantly
              </p>
            </div>
            <p className="text-[10px] text-white/20 text-center mt-3 uppercase tracking-widest">
              No refund policy · Direct payment · Lifetime access
            </p>
          </CardContent>
        </Card>
      </div>
    </MobileLayout>
  );
}
