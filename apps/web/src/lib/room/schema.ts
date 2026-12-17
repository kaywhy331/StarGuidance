import { z } from "zod";

const star = z.object({
  number: z.number().int().min(1).max(9),
  phase: z.enum(["fire", "water", "wood", "earth", "metal"]),
});
const stamp = z.string().refine((value) => Number.isFinite(Date.parse(value)));
export const chartSchema = z.object({
  nameNumbers: z.object({
    expression: z.number().nullable(),
    soul: z.number().nullable(),
    personality: z.number().nullable(),
  }),
  path: z.number(),
  birthday: z.number(),
  year: z.number(),
  ki: z.tuple([star, star, star]),
  dream: z.object({ title: z.string(), kin: z.number(), tone: z.number() }),
  quarter: z.object({ phase: z.string(), at: stamp }),
  status: z.enum(["incomplete", "ambiguous", "skipped", "zone", "complete"]),
  natal: z
    .object({
      signs: z.record(z.string(), z.string()),
      nearest: z.object({
        planet: z.string(),
        angle: z.string(),
        orb: z.number(),
        close: z.boolean(),
      }),
      bazi: z.object({ pillars: z.array(z.string()).length(4), element: z.string() }),
      contacts: z.object({
        Sun: stamp,
        Moon: stamp,
        Mars: stamp,
        Venus: stamp,
        Midheaven: stamp,
        Mercury: stamp,
        Saturn: stamp,
      }),
    })
    .nullable(),
});
export type Chart = z.infer<typeof chartSchema>;
export const citySchema = z.array(z.object({ id: z.string(), label: z.string() }));
export type City = z.infer<typeof citySchema>[number];
