import { z } from "zod";

const dayInIndia = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80, "Use no more than 80 characters."),
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  phone: z.string().trim().regex(/^(?:\+91\s?)?\d{10}$/, "Enter 10 digits, with an optional +91 prefix.").transform((value) => value.replace(/\s/g, "")),
  preferredDate: z.union([z.literal(""), z.iso.date("Choose a valid date.")]).optional()
    .refine((value) => !value || value >= dayInIndia.format(), "Choose today or a future date (India time)."),
  message: z.string().trim().min(10, "Enter at least 10 characters.").max(500, "Use no more than 500 characters."),
  website: z.string().max(0),
});

export type InquiryValues = z.input<typeof inquirySchema>;
export type InquiryState = { success?: boolean; error?: string; fields?: Partial<Record<keyof InquiryValues, string>>; values?: InquiryValues };

export function readInquiry(form: FormData): InquiryValues {
  function field(name: keyof InquiryValues) {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  }
  return { name: field("name"), email: field("email"), phone: field("phone"), preferredDate: field("preferredDate"), message: field("message"), website: field("website") };
}

export function validateInquiry(values: InquiryValues) {
  const parsed = inquirySchema.safeParse(values);
  if (parsed.success) return { data: parsed.data };
  const fields: InquiryState["fields"] = {};
  for (const issue of parsed.error.issues) {
    const name = issue.path[0] as keyof InquiryValues;
    if (name in values && !fields[name]) fields[name] = issue.message;
  }
  return { fields };
}
