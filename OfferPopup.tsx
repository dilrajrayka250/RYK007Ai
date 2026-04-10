import { useState, useEffect } from "react";
import { X, Zap, Crown, Timer } from "lucide-react";
import { clsx } from "clsx";

const offers = [
  { tier: "basic", label: "Basic", price: "9", badge: "🔥 Most Popular", color: "from-blue-500 to-blue-700", emoji: "⚡" },
  { tier: "pro", label: "Ultra Pro Max", price: "29", badge: "⭐ Best Value", color: "from-violet-500 to-purple-700", emoji: "🚀" },
  { tier: "ultra", label: "Ultra Pro Max Ultra", price: "99", badge: "👑 All Access", color: "from-yellow-400 to-orange-500", emoji: "👑" },
];

const UPI_ID = "dilrajrayka@ptaxis";
const UPI_NAME = "DilrajRebari";

function buildUpiUrl(amount: string, planName: string) {
  return `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=${encodeURIComponent("RYK007 " + planName)}`;
}

export function OfferPopup() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [countdown, setCountdown] = useState(59);

  useEffect(() => {
    const alreadyShown = sessionStorage.getItem("ryk007_offer_shown");
    if (alreadyShown) return;
    const timer = setTimeout(() => {
      setVisible(true);
      sessionStorage.setItem("ryk007_offer_shown", "1");
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (countdown <= 0) return;
    const interval = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(interval);
  }, [visible, countdown]);

  function handlePay(plan: typeof offers[0]) {
    const url = buildUpiUrl(plan.price, plan.label);
    window.location.href = url;
  }

  function handleDismiss() {
    setDismissed(true);
    setVisible(false);
  }

  if (!visible || dismissed) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center px-4 py-6"
      style={{ backdropFilter: "blur(18px)", backgroundColor: "rgba(0,0,0,0.75)" }}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/10 overflow-hidden animate-in fade-in zoom-in duration-300"
        style={{
          background: "rgba(8,8,18,0.98)",
          boxShadow: "0 0 0 1px rgba(255,255,255,0.06), 0 24px 80px rgba(139,92,246,0.45)",
        }}
      >
        {/* Animated top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-violet-500 to-yellow-400" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-white text-sm tracking-tight">
              RYK<span className="text-primary">007</span> Limited Offer
            </span>
          </div>
          <button onClick={handleDismiss} className="text-white/30 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Countdown */}
        <div className="mx-5 mb-4 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2">
          <Timer className="w-4 h-4 text-red-400 animate-pulse" />
          <span className="text-red-400 text-xs font-bold">
            Special price ends in: {String(Math.floor(countdown / 60)).padStart(2, "0")}:{String(countdown % 60).padStart(2, "0")}
          </span>
        </div>

        {/* Headline */}
        <div className="px-5 mb-4 text-center">
          <h2 className="text-xl font-display font-black text-white leading-tight">
            🎉 Unlock AI Studio Features
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Tap any plan → PhonePe opens instantly → Pay → Done!
          </p>
        </div>

        {/* Plans */}
        <div className="px-5 space-y-2.5 mb-5">
          {offers.map((plan) => (
            <button
              key={plan.tier}
              onClick={() => handlePay(plan)}
              className={clsx(
                "w-full flex items-center justify-between px-4 py-3 rounded-2xl text-white font-bold transition-all duration-150",
                `bg-gradient-to-r ${plan.color} hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]`,
                "shadow-lg"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{plan.emoji}</span>
                <div className="text-left">
                  <p className="text-sm font-black">{plan.label}</p>
                  <p className="text-[10px] opacity-70">{plan.badge}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-black">₹{plan.price}</p>
                <p className="text-[10px] opacity-70">Lifetime</p>
              </div>
            </button>
          ))}
        </div>

        {/* Footer note */}
        <div className="px-5 pb-5 text-center">
          <p className="text-[10px] text-white/20 uppercase tracking-widest">
            No refund · Direct UPI · Instant activation
          </p>
        </div>
      </div>
    </div>
  );
}
