import { useState } from "react";
import { useForm } from "react-hook-form";
import { MobileLayout } from "@/components/MobileLayout";
import { GeneratedDisplay } from "@/components/GeneratedDisplay";
import { useGenerateIcon } from "@/hooks/use-creations";
import { useToast } from "@/hooks/use-toast";
import { PenTool, Sparkles, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { clsx } from "clsx";

interface FormValues {
  prompt: string;
  style: string;
  color: string;
}

const iconStyles = [
  { value: "flat", label: "Flat", emoji: "⬜" },
  { value: "3d", label: "3D Glossy", emoji: "🔮" },
  { value: "outline", label: "Outline", emoji: "〇" },
  { value: "gradient", label: "Gradient", emoji: "🌈" },
  { value: "glyph", label: "Glyph", emoji: "◆" },
  { value: "neon", label: "Neon", emoji: "✨" },
];

const colors = [
  { name: "Colorful", value: "colorful", bg: "linear-gradient(135deg,#ff6b6b,#ffd93d,#6bcb77,#4d96ff)" },
  { name: "Blue", value: "blue", bg: "#3b82f6" },
  { name: "Purple", value: "purple", bg: "#8b5cf6" },
  { name: "Green", value: "green", bg: "#10b981" },
  { name: "Red", value: "red", bg: "#ef4444" },
  { name: "Gold", value: "gold", bg: "linear-gradient(135deg,#f6d365,#fda085)" },
  { name: "Mono", value: "monochrome", bg: "linear-gradient(135deg,#555,#eee)" },
];

export default function IconDesigner() {
  const [generatedIcon, setGeneratedIcon] = useState<string | null>(null);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({ defaultValues: { style: "flat", color: "colorful" } });
  const generateMutation = useGenerateIcon();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });
  const isLocked = user?.tier === "free";
  const selectedStyle = watch("style");
  const selectedColor = watch("color");

  const onSubmit = (data: FormValues) => {
    if (isLocked) {
      toast({ title: "Pro Feature 🔒", description: "Icon Designer is available for Pro members only.", variant: "destructive" });
      return;
    }
    generateMutation.mutate(data, {
      onSuccess: (result) => {
        setGeneratedIcon(result.imageUrl);
        toast({ title: "Icon Ready! 🎨", description: "Your icon has been designed." });
      },
      onError: (error) => {
        toast({ title: "Failed", description: error.message, variant: "destructive" });
      },
    });
  };

  return (
    <MobileLayout title="Icon Designer" subtitle="AI से icons बनाओ">
      <div className="p-4 space-y-4">
        {/* Lock Banner */}
        {isLocked && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-center gap-3">
            <Lock className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-white font-semibold text-sm">Pro Feature</p>
              <p className="text-white/50 text-xs">Upgrade to use Icon Designer</p>
            </div>
            <button onClick={() => setLocation("/support")}
              className="ml-auto px-3 py-1.5 bg-primary rounded-lg text-white text-xs font-bold">
              Upgrade
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Prompt */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Icon Concept *</label>
            <input
              {...register("prompt", { required: "Concept is required" })}
              placeholder="e.g. Rocket ship, Camera, Music note..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-white/25 text-sm outline-none focus:border-primary/40"
            />
            {errors.prompt && <p className="text-red-400 text-xs mt-1">{errors.prompt.message}</p>}
          </div>

          {/* Style */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Visual Style</label>
            <div className="grid grid-cols-3 gap-2">
              {iconStyles.map((s) => (
                <label key={s.value} className="cursor-pointer">
                  <input type="radio" value={s.value} {...register("style")} className="sr-only peer" />
                  <div className={clsx(
                    "flex flex-col items-center gap-1 p-3 rounded-2xl border text-center text-xs font-medium transition-all",
                    selectedStyle === s.value
                      ? "bg-primary/20 border-primary/50 text-primary"
                      : "bg-white/3 border-white/8 text-white/50"
                  )}>
                    <span className="text-lg">{s.emoji}</span>
                    <span>{s.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Color Theme</label>
            <div className="flex flex-wrap gap-3">
              {colors.map((color) => (
                <label key={color.value} className="cursor-pointer">
                  <input type="radio" value={color.value} {...register("color")} className="sr-only peer" />
                  <div className="relative">
                    <div
                      className={clsx(
                        "w-10 h-10 rounded-full border-3 transition-all shadow-lg",
                        selectedColor === color.value ? "border-white scale-110 ring-2 ring-white/30" : "border-transparent"
                      )}
                      style={{ background: color.bg, borderWidth: "3px" }}
                    />
                    {selectedColor === color.value && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white text-xs font-black drop-shadow">✓</span>
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={generateMutation.isPending || isLocked}
            className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-orange-500 to-red-500 shadow-lg disabled:opacity-40 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            {generateMutation.isPending ? (
              <><Sparkles className="w-5 h-5 animate-spin" />Designing...</>
            ) : (
              <><PenTool className="w-5 h-5" />Create Icon</>
            )}
          </button>
        </form>

        {/* Result */}
        {(generateMutation.isPending || generatedIcon) && (
          <div className="mt-2">
            <GeneratedDisplay
              isLoading={generateMutation.isPending}
              type="icon"
              content={generatedIcon}
              placeholder="Your icon will appear here..."
            />
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
