import leanPdf from "@/assets/plans/Lean_Start.pdf.asset.json";
import musclePdf from "@/assets/plans/Muscle_Builder.pdf.asset.json";
import beastPdf from "@/assets/plans/Beast_Mode.pdf.asset.json";

type Day = { meal: string; id: string; extra?: string; protein: number };
const D = ["MON", "TUE", "WED", "THU", "FRI", "SAT"];

const bowls = (base: number): Day[] => ([
  ["Protein Oats Bowl", "protein-oats-bowl", "+ Chia", 34], ["Protein Fruit Bowl", "protein-fruit-bowl", "+ Nuts & seeds", 27],
  ["Protein Muesli Bowl", "protein-muesli-bowl", "+ Peanut butter", 28], ["Protein Oats Bowl", "protein-oats-bowl", "+ Nuts & seeds", 36],
  ["Protein Fruit Bowl", "protein-fruit-bowl", "+ Chia", 25], ["Protein Muesli Bowl", "protein-muesli-bowl", "+ Peanut butter", 28],
  ["Protein Fruit Bowl", "protein-fruit-bowl", "+ Nuts & seeds", 27], ["Protein Oats Bowl", "protein-oats-bowl", "+ Chia", 34],
  ["Protein Muesli Bowl", "protein-muesli-bowl", "+ Peanut butter", 28], ["Protein Fruit Bowl", "protein-fruit-bowl", "+ Peanut butter", 29],
  ["Protein Oats Bowl", "protein-oats-bowl", "+ Nuts & seeds", 36], ["Protein Muesli Bowl", "protein-muesli-bowl", "+ Nuts & seeds", 26],
] as const).map(([meal, id, extra, p]) => ({ meal, id, extra, protein: p + base }));

const lean: Day[] = ([
  ["Banana PB Sandwich", "banana-pb-sandwich", 20], ["Choc Protein Rice Cake", "choc-protein-pb-rice-cake", 19], ["Overnight Oats", "overnight-oats", 23],
  ["Triple PB Sandwich", "triple-layer-pb-sandwich", 19], ["Choc Protein Rice Cake", "choc-protein-pb-rice-cake", 19], ["Overnight Oats", "overnight-oats", 23],
  ["Triple PB Sandwich", "triple-layer-pb-sandwich", 19], ["Overnight Oats", "overnight-oats", 23], ["Banana PB Sandwich", "banana-pb-sandwich", 20],
  ["Choc Protein Rice Cake", "choc-protein-pb-rice-cake", 19], ["Muesli Bowl", "muesli-bowl", 22], ["Banana PB Sandwich", "banana-pb-sandwich", 20],
] as const).map(([meal, id, p]) => ({ meal, id, protein: p }));

/** The PDFs repeat a 12-day cycle across 26 days (Mon–Sat). */
const month = (cycle: Day[]) => Array.from({ length: 26 }, (_, i) => ({ day: i + 1, dow: D[i % 6]!, ...cycle[i % 12]! }));

export const PLAN_DETAILS = {
  lean: {
    pdf: leanPdf.url, motto: "Small steps. Real results.", unit: "meal",
    stats: [["26", "fresh meals a month"], ["19–23 g", "protein a meal (avg 20 g)"], ["~490", "kcal a meal"], ["Free", "delivery in Solan"]],
    days: month(lean),
    macros: [["Overnight Oats (Greek yogurt)", 479, 23, 68, 14], ["Muesli Bowl (Greek yogurt)", 507, 22, 76, 14], ["Banana PB Sandwich", 566, 20, 70, 25], ["Choc Protein PB Rice Cake", 428, 19, 44, 20], ["Triple Layer PB Sandwich", 465, 19, 47, 24]],
    macroNote: "Oats and muesli come on a Greek-yogurt base for extra protein.",
    tips: ["Eat it 60–90 minutes before training for steady energy, or right after.", "Best fresh. Not eating within 2 hours? Keep it in the fridge.", "Pause anytime, up to 4 days: WhatsApp us the evening before.", "Want extra? Add peanut butter, nuts or chia from our menu (₹20–30).", "Cutting? Keep your other meals light and protein-rich."],
  },
  muscle: {
    pdf: musclePdf.url, motto: "Train hard. We'll handle the protein.", unit: "bowl",
    stats: [["26", "fresh bowls a month"], ["25–36 g", "protein a bowl (avg 30 g)"], ["~630", "kcal a day from your bowl"], ["Free", "daily add-on & Solan delivery"]],
    days: month(bowls(0)),
    macros: [["Protein Oats Bowl", 552, 33, 58, 22], ["Protein Fruit Bowl", 581, 24, 62, 28], ["Protein Muesli Bowl", 493, 23, 64, 17]],
    macroNote: "Free add-ons: peanut butter +5 g protein · nuts & seeds +3 g · chia +1 g and fibre.",
    tips: ["Eat your bowl within 60 minutes after training for best recovery.", "Best fresh. Not eating within 2 hours? Keep it in the fridge.", "Pause anytime, up to 6 days: WhatsApp us the evening before.", "Want a different add-on that day? Tell us the evening before.", "Pair with 2–3 protein-rich meals at home to reach your daily target."],
  },
  beast: {
    pdf: beastPdf.url, motto: "60 g+ protein. Every. Single. Day.", unit: "day",
    stats: [["52", "meals a month, 2 a day"], ["61–72 g", "protein a day (avg 66 g)"], ["~1,230", "kcal a day from us"], ["Priority", "morning delivery, free in Solan"]],
    days: month(bowls(36)),
    macros: [["Choc Protein PB Sandwich", 603, 36, 63, 24], ["Protein Oats Bowl", 552, 33, 58, 22], ["Protein Fruit Bowl (Greek yogurt)", 581, 24, 62, 28], ["Protein Muesli Bowl", 493, 23, 64, 17]],
    macroNote: "Every day: breakfast bowl + add-on, plus a Choc Protein PB Sandwich. Free add-ons: peanut butter +5 g · nuts & seeds +3 g · chia +1 g.",
    tips: ["Bowl at breakfast; sandwich within 60 minutes after training.", "Both meals arrive together each morning. Keep the sandwich cool and eat it the same day.", "Pause anytime, up to 8 days: WhatsApp us the evening before.", "Training twice a day? Have the sandwich after your bigger session.", "Add 2–3 protein-rich meals at home to hit a bulking target."],
  },
} as const;
