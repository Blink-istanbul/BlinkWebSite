import { z } from "zod";

// Without this Zod tries eval(), which our content security policy blocks and reports.
z.config({ jitless: true });

/** Shared by the browser (React Hook Form) and the server. Error messages are translation keys. */
export const NEEDS = ["ai-commercial", "campaign", "strategy", "product-photography", "film", "monthly", "agency", "other"] as const;
export const TIMELINES = ["asap", "two-weeks", "month", "three-months", "flexible"] as const;
export const USD_BUDGETS = ["under-2500", "2500-5000", "5000-10000", "10000-25000", "25000-50000", "50000-plus", "discuss"] as const;
export const AGENCY_MODELS = ["project", "dedicated", "monthly", "white-label", "unsure"] as const;

const text = (max: number) => z.string().trim().max(max, "tooLong");
const opt = (max: number) => text(max).optional().or(z.literal(""));
const website = z.string().trim().max(200, "tooLong").refine((v) => v === "" || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(v), "website").optional();

export const person = {
  fullName: text(120).min(2, "required"),
  email: z.string().trim().toLowerCase().max(200, "tooLong").pipe(z.email("email")),
  phone: z.string().trim().max(40, "tooLong").refine((v) => v === "" || /^[+()\d\s.-]{6,}$/.test(v), "phone").optional(),
  privacy: z.literal(true, { error: "privacy" }),
};
export const projectSchema = z.object({
  kind: z.literal("project"),
  needs: z.array(z.enum(NEEDS)).min(1, "pickOne"),
  company: text(160).min(1, "required"),
  website, industry: opt(120), market: opt(120),
  description: text(4000).min(20, "describe"),
  objectives: opt(2000),
  budget: text(60).min(1, "pickOne"),
  timeline: z.enum(TIMELINES, { error: "pickOne" }),
  links: opt(1500), notes: opt(2000),
  ...person,
});
export const agencySchema = z.object({
  kind: z.literal("agency"),
  company: text(160).min(1, "required"),
  website, market: opt(120),
  model: z.enum(AGENCY_MODELS, { error: "pickOne" }),
  description: text(4000).min(10, "describe"),
  nda: z.boolean().optional(),
  ...person,
});
export const contactSchema = z.object({ kind: z.literal("contact"), company: opt(160), description: text(4000).min(5, "describe"), ...person });
export const meetingSchema = z.object({ kind: z.literal("meeting"), company: opt(160), preferred: text(300).min(3, "required"), timezone: opt(80), description: opt(2000), ...person });

export const leadSchema = z.discriminatedUnion("kind", [projectSchema, agencySchema, contactSchema, meetingSchema]);
export type LeadInput = z.infer<typeof leadSchema>;
export type ProjectForm = z.infer<typeof projectSchema>;
export type AgencyForm = z.infer<typeof agencySchema>;
export type ContactForm = z.infer<typeof contactSchema>;
export type MeetingForm = z.infer<typeof meetingSchema>;

/** Travels next to the form data. No personal information in here. */
export const metaSchema = z.object({
  locale: z.enum(["en", "tr"]),
  key: z.uuid(),
  startedAt: z.number(),
  trap: z.string().max(0),
  landing: z.string().max(300).optional(),
  source: z.string().max(120).optional(),
  utm: z.record(z.string().max(40), z.string().max(200)).optional(),
});
