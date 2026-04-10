import { useState } from "react";
import { useForm } from "react-hook-form";
import { MobileLayout } from "@/components/MobileLayout";
import { GeneratedDisplay } from "@/components/GeneratedDisplay";
import { useGenerateScript } from "@/hooks/use-creations";
import { useToast } from "@/hooks/use-toast";
import { Clapperboard, Sparkles, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { clsx } from "clsx";

interface FormValues {
  topic: string;
  tone: string;
}

const tones = [
  { value: "Professional", label: "Professional", emoji: "💼" },
  { value: "Casual", label: "Casual & Vlog", emoji: "😎" },
  { value: "Educational", label: "Educational", emoji: "📚" },
  { value: "Entertaining", label: "Entertaining", emoji: "🎭" },
  { value: "Motivational", label: "Motivational", emoji: "🔥" },
  { value: "Documentary", label: "Documentary", emoji: "🎬" },
];

export default function VideoScripting() {
  const [script, setScript] = useState<string | null>(null);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({ defaultValues: { tone: "Educational" } });
  const generateMutation = useGenerateScript();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });
  const isLocked = user?.tier === "free";
  const selectedTone = watch("tone");

  const onSubmit = (data: FormValues) => {
    if (isLocked) {
      toast({ title: "Pro Feature 🔒", description: "Video Scripting is available for Pro members only.", variant: "destructive" });
      return;
    }
    generateMutation.mutate(data, {
      onSuccess: (result) => {
        setScript(result.script);
        toast({ title: "Script Ready! 🎬", description: "Your YouTube script is ready." });
      },
      onError: (error) => {
        toast({ title: "Failed", description: error.message, variant: "destructive" });
      },
    });
  };

  return (
    <MobileLayout title="Video Script" subtitle="YouTube AI Scriptwriter">
      <div className="p-4 space-y-4">
        {/* Lock Banner */}
        {isLocked && (
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-center gap-3">
            <Lock className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-white font-semibold text-sm">Pro Feature</p>
              <p className="text-white/50 text-xs">Upgrade to use Video Scripting</p>
            </div>
            <button onClick={() => setLocation("/support")}
              className="ml-auto px-3 py-1.5 bg-primary rounded-lg text-white text-xs font-bold">
              Upgrade
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Video Topic *</label>
            <textarea
              {...register("topic", { required: "Topic is required" })}
              placeholder="e.g. How to make money online in 2025"
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-white/25 text-sm resize-none outline-none focus:border-primary/40"
            />
            {errors.topic && <p className="text-red-400 text-xs mt-1">{errors.topic.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Tone</label>
            <div className="grid grid-cols-3 gap-2">
              {tones.map((t) => (
                <label key={t.value} className="cursor-pointer">
                  <input type="radio" value={t.value} {...register("tone")} className="sr-only peer" />
                  <div className={clsx(
                    "flex flex-col items-center gap-1 p-3 rounded-2xl border text-center transition-all text-xs font-medium",
                    selectedTone === t.value
                      ? "bg-primary/20 border-primary/50 text-primary"
                      : "bg-white/3 border-white/8 text-white/50"
                  )}>
                    <span className="text-lg">{t.emoji}</span>
                    <span>{t.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={generateMutation.isPending || isLocked}
            className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-violet-500 to-pink-500 shadow-lg disabled:opacity-40 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            {generateMutation.isPending ? (
              <><Sparkles className="w-5 h-5 animate-spin" />Writing Script...</>
            ) : (
              <><Clapperboard className="w-5 h-5" />Generate Script</>
            )}
          </button>
        </form>

        {/* Result */}
        {(generateMutation.isPending || script) && (
          <div className="mt-2">
            <GeneratedDisplay
              isLoading={generateMutation.isPending}
              type="script"
              content={script}
              placeholder="Your video script will appear here..."
            />
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
