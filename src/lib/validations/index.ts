// Zod schemas shared by forms and server actions. Server actions always re-validate.
import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const nigerianPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => v === "" || /^(\+?234|0)[789][01]\d{8}$/.test(v), "Enter a Nigerian phone number, e.g. 0803 123 4567")
  .transform((v) => (v === "" ? null : v));

const id = z.coerce.number().int().positive();
const optionalId = z
  .union([z.literal(""), z.coerce.number().int().positive()])
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

const naira = z
  .union([z.literal(""), z.coerce.number().int("Whole Naira only").min(0).max(100_000_000)])
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

// ---------- Accounts ----------
export const signUpSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(8, "Use at least 8 characters").max(72),
  role: z.enum(["seeker", "employer"], { error: "Choose one" }),
  consent: z.literal("on", { error: "You need to accept the terms and privacy policy" }),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

export const emailOnlySchema = z.object({ email: z.email("Enter a valid email").trim().toLowerCase() });

export const newPasswordSchema = z
  .object({ password: z.string().min(8, "Use at least 8 characters").max(72), confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "Passwords don't match", path: ["confirm"] });

// ---------- Seeker ----------
export const seekerProfileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  phone: nigerianPhone,
  lga_id: optionalId,
  headline: optionalText(120),
  bio: optionalText(1500),
  skills: z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
    ),
});

export const alertsSchema = z.object({
  alerts_opt_in: z.literal("on").optional().transform((v) => v === "on"),
});

export const applySchema = z.object({
  job_id: z.uuid(),
  cover_note: optionalText(2000),
});

export const reportSchema = z.object({
  job_id: z.uuid(),
  reason: z.enum(["asks_for_money", "fake_or_misleading", "offensive", "already_filled", "other"], {
    error: "Choose a reason",
  }),
  details: optionalText(1000),
});

// ---------- Employer ----------
export const companySchema = z.object({
  name: z.string().trim().min(2, "Enter the business name").max(120),
  cac_rc_number: optionalText(20),
  sector_id: optionalId,
  lga_id: id,
  address: optionalText(200),
  phone: nigerianPhone,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email")
    .transform((v) => (v === "" ? null : v)),
  website: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\/\S+\.\S+/.test(v), "Start with https://")
    .transform((v) => (v === "" ? null : v)),
  about: optionalText(2000),
});

export const jobSchema = z
  .object({
    title: z.string().trim().min(3, "Enter the job title").max(120),
    description: z.string().trim().min(40, "Describe the job in at least 40 characters").max(8000),
    requirements: optionalText(5000),
    benefits: optionalText(3000),
    category_id: id,
    job_type: z.enum(["full_time", "part_time", "contract", "internship", "nysc", "temporary"]),
    work_mode: z.enum(["onsite", "remote", "hybrid"]),
    lga_id: id,
    town: optionalText(80),
    salary_min: naira,
    salary_max: naira,
    show_salary: z.literal("on").optional().transform((v) => v === "on"),
    apply_method: z.enum(["on_site", "email", "external_link"]),
    apply_email: z.string().trim().optional(),
    apply_url: z.string().trim().optional(),
    deadline: z
      .string()
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Pick a valid date"),
    intent: z.enum(["draft", "submit"]).default("submit"),
  })
  .superRefine((d, ctx) => {
    if (d.salary_min != null && d.salary_max != null && d.salary_max < d.salary_min)
      ctx.addIssue({ code: "custom", path: ["salary_max"], message: "Maximum must be more than minimum" });
    if (d.apply_method === "email" && !z.email().safeParse(d.apply_email ?? "").success)
      ctx.addIssue({ code: "custom", path: ["apply_email"], message: "Enter the email applicants should write to" });
    if (d.apply_method === "external_link" && !/^https?:\/\/\S+\.\S+/.test(d.apply_url ?? ""))
      ctx.addIssue({ code: "custom", path: ["apply_url"], message: "Enter a full link starting with https://" });
    if (d.deadline && new Date(d.deadline) < new Date(new Date().toDateString()))
      ctx.addIssue({ code: "custom", path: ["deadline"], message: "The deadline can't be in the past" });
  });

export const applicationStatusSchema = z.object({
  application_id: z.uuid(),
  status: z.enum(["viewed", "shortlisted", "interview", "offered", "rejected"]),
});

export const noteSchema = z.object({
  application_id: z.uuid(),
  body: z.string().trim().min(1, "Write a note").max(1000),
});

// ---------- Admin ----------
export const rejectSchema = z.object({
  id: z.uuid(),
  reason: z.string().trim().min(5, "Give a short reason the employer can act on").max(500),
});

export const planPriceSchema = z.object({
  id: id,
  price_naira: z.coerce.number().int("Whole Naira only").min(0).max(10_000_000),
  active: z.literal("on").optional().transform((v) => v === "on"),
});

export const grantCreditsSchema = z.object({
  company_id: z.uuid(),
  change: z.coerce.number().int().min(-100).max(100).refine((n) => n !== 0, "Enter a number other than 0"),
  reason: z.string().trim().min(3, "Say why").max(200),
});

export const tipSchema = z.object({
  title: z.string().trim().min(5, "Enter a title").max(140),
  excerpt: optionalText(300),
  body: z.string().trim().min(100, "Write at least 100 characters").max(30000),
  publish: z.literal("on").optional().transform((v) => v === "on"),
});
