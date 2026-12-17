import { z } from "zod";
import { classifyQuestion } from "@starguidance/ai";
import { chartSchema, citySchema } from "@/lib/room/schema";
import { roomEnabled } from "@/lib/room/enabled";

const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("cities"), query: z.string().trim().min(2).max(100) }).strict(),
  z.object({ action: z.literal("check"), question: z.string().trim().min(3).max(400) }).strict(),
  z
    .object({
      action: z.literal("chart"),
      name: z.string().trim().max(200),
      birth: z.iso.date(),
      clock: z.string().max(5),
      city: z.string().regex(/^\d{0,10}$/),
    })
    .strict(),
]);

export async function POST(request: Request) {
  if (!roomEnabled()) return new Response(null, { status: 404 });
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 });
  const body = input.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  if (body.data.action === "check") {
    const { category, userMessage } = classifyQuestion(body.data.question);
    const message =
      category === "ordinary"
        ? ""
        : category === "selfHarmCrisis"
          ? "Your safety comes first. If you might hurt yourself, call your local emergency services now. Reach out to someone you trust who can stay with you."
          : category === "compulsiveReading"
            ? "Take a break and return to your earlier reading when you feel ready."
            : userMessage.replaceAll("The cards", "The stars").replaceAll("the cards", "the stars");
    return Response.json({ message });
  }
  const { action, ...details } = body.data;
  try {
    const response = await fetch("http://127.0.0.1:8873/room/" + action, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(details),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return new Response(null, { status: response.status === 422 ? 422 : 503 });
    const value: unknown = await response.json();
    return Response.json(action === "cities" ? citySchema.parse(value) : chartSchema.parse(value));
  } catch {
    return new Response(null, { status: 503 });
  }
}
