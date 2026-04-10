import { useState } from "react";
import { useForm } from "react-hook-form";
import { MobileLayout } from "@/components/MobileLayout";
import { Wand2, Sparkles, Lock } from "lucide-react";
import { useGenerateImage } from "@/hooks/use-creations";
import { useToast } from "@/hooks/use-toast";
import { GeneratedDisplay } from "@/components/GeneratedDisplay";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { clsx } from "clsx";

interface FormValues {
  prompt: string;
  style: string;
}

const styles = [
  { value: "anime", label: "Anime", emoji: "🎌", premium: false },
  { value: "oil-painting", label: "Oil Paint", emoji: "🖌️", premium: false },
  { value: "cyberpunk", label: "Cyberpunk", emoji: "🌆", premium: false },
  { value: "realistic", label: "Realistic", emoji: "📷", premium: true },
  { value: "3d-render", label: "3D Render", emoji: "🔮", premium: true },
  { value: "studio-portrait", label: "Portrait", emoji: "🎭", premium: true },
];

export default function ImageGenerator() {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({ defaultValues: { style: "anime" } });
  const generateMutation = useGenerateImage();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: user } = useQuery<any>({ queryKey: ["/api/user"] });
  const selectedStyle = watch("style");

  const onSubmit = (data: FormValues) => {
    const isPremiumStyle = ["3d-render", "realistic", "studio-portrait"].includes(data.style);
    if (isPremiumStyle && user?.tier === "free") {
      toast({ title: "Premium Style 🔒", description: "Upgrade to unlock this style.", variant: "destructive" });
      return;
    }
    setGeneratedImage(null);
    generateMutation.mutate(data, {
      onSuccess: (result) => {
        setGeneratedImage(result.imageUrl);
        toast({ title: "Image Ready! 🎨", description: "Your masterpiece is ready." });
      },
      onError: (error) => {
        toast({ title: "Failed", description: error.message || "Please try again.", variant: "destructive" });
      },
    });
  };

  return (
    <MobileLayout title="Image Generator" subtitle="Gemini AI से photos">
      <div className="p-4 space-y-4">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Prompt */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">
              Describe your image *
            </label>
            <textarea
              {...register("prompt", { required: "Prompt is required" })}
              placeholder="A futuristic city with flying cars at sunset, neon lights..."
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-white/25 text-sm resize-none outline-none focus:border-primary/40"
            />
            {errors.prompt && <p className="text-red-400 text-xs mt-1">{errors.prompt.message}</p>}
          </div>

          {/* Style Picker */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Style</label>
            <div className="grid grid-cols-3 gap-2">
              {styles.map((style) => {
                const isLocked = style.premium && user?.tier === "free";
                return (
                  <label key={style.value} className="cursor-pointer">
                    <input type="radio" value={style.value} {...register("style")} className="sr-only peer" />
                    <div className={clsx(
                      "flex flex-col items-center gap-1 p-3 rounded-2xl border text-center text-xs font-medium transition-all relative",
                      selectedStyle === style.value
                        ? "bg-primary/20 border-primary/50 text-primary"
                        : isLocked
                        ? "bg-white/3 border-white/5 text-white/25"
                        : "bg-white/3 border-white/8 text-white/60"
                    )}>
                      <span className="text-xl">{style.emoji}</span>
                      <span>{style.label}</span>
                      {isLocked && (
                        <span className="absolute top-1 right-1">
                          <Lock className="w-2.5 h-2.5 text-white/30" />
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
            {user?.tier === "free" && (
              <button type="button" onClick={() => setLocation("/support")}
                className="w-full mt-2 py-2 text-xs text-primary/70 underline">
                Unlock all styles → Upgrade
              </button>
            )}
          </div>

          {/* Generate / Retry Button */}
          {generateMutation.isError ? (
            <button type="button" onClick={handleSubmit(onSubmit)}
              className="w-full py-4 rounded-2xl font-bold text-white bg-red-500/80 flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
              <Wand2 className="w-5 h-5" />Retry Generation
            </button>
          ) : (
            <button type="submit" disabled={generateMutation.isPending}
              className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/30 disabled:opacity-40 flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
              {generateMutation.isPending ? (
                <><Sparkles className="w-5 h-5 animate-spin" />Generating...</>
              ) : (
                <><Wand2 className="w-5 h-5" />Generate Image</>
              )}
            </button>
          )}
        </form>

        {/* Result */}
        {(generateMutation.isPending || generatedImage) && (
          <div className="mt-2">
            <GeneratedDisplay
              isLoading={generateMutation.isPending}
              type="image"
              content={generatedImage}
              placeholder="Your artwork will appear here..."
            />
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
