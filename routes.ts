import { z } from "zod";
import { insertCreationSchema, creations } from "./schema";

export const api = {
  creations: {
    list: {
      method: "GET" as const,
      path: "/api/creations" as const,
      responses: {
        200: z.array(z.custom<typeof creations.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/creations" as const,
      input: insertCreationSchema,
      responses: {
        201: z.custom<typeof creations.$inferSelect>(),
        500: z.object({ error: z.string() }),
      },
    },
  },
  generate: {
    image: {
      method: "POST" as const,
      path: "/api/generate/image" as const,
      input: z.object({
        prompt: z.string().min(1),
        style: z.string().optional(),
      }),
      responses: {
        200: z.object({ 
          imageUrl: z.string(), 
          prompt: z.string() 
        }),
        500: z.object({ error: z.string() }),
      },
    },
    icon: {
      method: "POST" as const,
      path: "/api/generate/icon" as const,
      input: z.object({
        prompt: z.string().min(1),
        style: z.string().optional(),
        color: z.string().optional(),
      }),
      responses: {
        200: z.object({ 
          imageUrl: z.string(), 
          prompt: z.string() 
        }),
        500: z.object({ error: z.string() }),
      },
    },
    script: {
      method: "POST" as const,
      path: "/api/generate/script" as const,
      input: z.object({
        topic: z.string().min(1),
        tone: z.string().optional(),
      }),
      responses: {
        200: z.object({ 
          script: z.string(), 
          topic: z.string() 
        }),
        500: z.object({ error: z.string() }),
      },
    },
  },
};
