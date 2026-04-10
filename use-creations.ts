import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes"; // Assuming exports from shared/routes
import { z } from "zod";

// Types derived from the schema/routes
type Creation = z.infer<typeof api.creations.list.responses[200]>[number];
type GenerateImageInput = z.infer<typeof api.generate.image.input>;
type GenerateIconInput = z.infer<typeof api.generate.icon.input>;
type GenerateScriptInput = z.infer<typeof api.generate.script.input>;

// Hooks
export function useCreations() {
  return useQuery({
    queryKey: [api.creations.list.path],
    queryFn: async () => {
      const res = await fetch(api.creations.list.path);
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.creations.list.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: GenerateImageInput) => {
      const res = await fetch(api.generate.image.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to generate image");
      }
      return api.generate.image.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.creations.list.path] });
    },
  });
}

export function useGenerateIcon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: GenerateIconInput) => {
      const res = await fetch(api.generate.icon.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to generate icon");
      }
      return api.generate.icon.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.creations.list.path] });
    },
  });
}

export function useGenerateScript() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: GenerateScriptInput) => {
      const res = await fetch(api.generate.script.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to generate script");
      }
      return api.generate.script.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.creations.list.path] });
    },
  });
}
