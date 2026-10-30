import { createOpenAI } from "@ai-sdk/openai";
import { Output, streamText } from "ai";
import { z } from "zod";

export const DELIVERY_AREAS = ["Solan", "Outside Solan", "Unclear"] as const;

const ReviewSchema = z.object({
  delivery_area: z.enum(DELIVERY_AREAS),
  issues: z.array(z.string()),
  needs_attention: z.boolean(),
  summary: z.string(),
});
export type OrderReview = z.infer<typeof ReviewSchema>;

const INSTRUCTIONS = `You check delivery details for Better Bites, a healthy food kitchen that delivers only within Solan, Himachal Pradesh, India.
Given an order's name, phone and address:
- delivery_area: "Solan" if the address is in Solan town or its localities (e.g. Chambaghat, Saproon, Shoghi road side, Mall Road, Kotlanala, Rajgarh Road, Deonghat, Anji, Kather, pincode 173211/173212/173213/173229), "Outside Solan" if clearly elsewhere, "Unclear" if you cannot tell.
- issues: short plain-English problems a delivery rider would hit, e.g. "No house/flat number", "No landmark or locality", "Phone number looks invalid", "Address looks like placeholder text", "Outside delivery area". Empty list if fine.
- needs_attention: true if there are any issues or the area is not "Solan".
- summary: one short sentence for kitchen staff.`;

export async function reviewOrder(input: { name: string; phone: string; address: string; note: string }): Promise<OrderReview> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    instructions: INSTRUCTIONS,
    messages: [
      {
        role: "user",
        content: `Name: ${input.name}\nPhone: ${input.phone}\nAddress: ${input.address}\nCooking note: ${input.note || "(none)"}`,
      },
    ],
    output: Output.object({ schema: ReviewSchema }),
    maxRetries: 0,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  return ReviewSchema.parse(await result.output);
}
