import { z } from "zod";
import { FINISH_IDS, TIER_IDS } from "./pricing";
import { INDIAN_STATES } from "./states";
import { sanitizePlainText } from "./sanitize";

/**
 * Zod schemas shared by client forms (instant validation) and API routes
 * (authoritative validation). Every string is trimmed, control characters are
 * removed and angle brackets are stripped before storage.
 */

const requiredText = (label: string, min: number, max: number) =>
  z
    .string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be text.` })
    .max(max + 40, `${label} is too long.`)
    .transform(sanitizePlainText)
    .refine((value) => value.length >= min, `${label} must be at least ${min} characters.`)
    .refine((value) => value.length <= max, `${label} must be ${max} characters or fewer.`);

const optionalText = (label: string, max: number) =>
  z
    .string()
    .max(max + 400, `${label} is too long.`)
    .optional()
    .transform((value) => sanitizePlainText(value ?? ""))
    .refine((value) => value.length <= max, `${label} must be ${max} characters or fewer.`);

const emailSchema = z
  .string({ required_error: "Email is required." })
  .trim()
  .toLowerCase()
  .max(120, "Email is too long.")
  .email("Enter a valid email address.");

/** Accepts +91 98765 43210, 09876543210, 919876543210 or 9876543210; stores 10 digits. */
const phoneSchema = z
  .string({ required_error: "Mobile number is required." })
  .trim()
  .max(20, "Mobile number is too long.")
  .transform((value) => value.replace(/[\s\-().]/g, ""))
  .refine((value) => /^(?:\+?91|0)?[6-9]\d{9}$/.test(value), "Enter a valid 10-digit Indian mobile number.")
  .transform((value) => value.replace(/^(?:\+?91|0)/, "").slice(-10));

const pincodeSchema = z
  .string({ required_error: "PIN code is required." })
  .trim()
  .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code.");

const stateSchema = z
  .string({ required_error: "State is required." })
  .trim()
  .refine((value) => (INDIAN_STATES as readonly string[]).includes(value), "Select your state.");

const termsSchema = z.literal(true, {
  errorMap: () => ({ message: "Please accept the Terms and Refund Policy to continue." }),
});

/* ───────────────────────────── Checkout ───────────────────────────── */

export const checkoutSchema = z
  .object({
    tier: z.enum(TIER_IDS, { errorMap: () => ({ message: "Choose a valid card plan." }) }),
    customer: z
      .object({
        fullName: requiredText("Full name", 2, 60),
        email: emailSchema,
        phone: phoneSchema,
        addressLine: requiredText("Address", 6, 160),
        city: requiredText("City", 2, 60),
        state: stateSchema,
        pincode: pincodeSchema,
      })
      .strict(),
    customization: z
      .object({
        printName: requiredText("Name on card", 2, 60),
        printTitle: requiredText("Title on card", 2, 70),
        finish: z.enum(FINISH_IDS, { errorMap: () => ({ message: "Choose a valid card finish." }) }),
        logoUploadId: z
          .union([z.literal(""), z.string().regex(/^[a-f0-9]{32}$/, "Invalid logo reference. Upload the logo again.")])
          .optional()
          .transform((value) => (value ? value : undefined)),
      })
      .strict(),
    referralCode: z
      .union([z.literal(""), z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,16}$/, "Enter a valid referral code.")])
      .optional()
      .transform((value) => (value ? value : undefined)),
    acceptTerms: termsSchema,
    /** Honeypot field: real users never fill this hidden input. */
    website: z.string().max(0, "Invalid submission.").optional(),
  })
  .strict();

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/* ───────────────────────────── Affiliate ───────────────────────────── */

const upiIdSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim().toLowerCase();
    return trimmed === "" ? undefined : trimmed;
  },
  z
    .string()
    .max(100, "UPI ID is too long.")
    .regex(/^[a-z0-9._-]{2,64}@[a-z][a-z0-9.]{1,63}$/, "Enter a valid UPI ID (example: yourname@bank).")
    .optional(),
);

export const affiliateSchema = z
  .object({
    fullName: requiredText("Full name", 2, 60),
    email: emailSchema,
    phone: phoneSchema,
    payoutMethod: z.enum(["upi", "bank"], { errorMap: () => ({ message: "Choose a payout method." }) }),
    upiId: upiIdSchema,
    socialHandle: requiredText("Social handle", 2, 100),
    acceptTerms: termsSchema,
    website: z.string().max(0, "Invalid submission.").optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.payoutMethod === "upi" && !data.upiId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["upiId"],
        message: "Enter your UPI ID so we can send payouts.",
      });
    }
  });

export type AffiliateInput = z.infer<typeof affiliateSchema>;

/* ───────────────────────────── B2B / Bulk ───────────────────────────── */

export const B2B_QUANTITIES = ["25-49", "50-99", "100-249", "250-499", "500+"] as const;

export const b2bSchema = z
  .object({
    companyName: requiredText("Company name", 2, 100),
    contactName: requiredText("Contact name", 2, 60),
    email: emailSchema,
    phone: phoneSchema,
    quantity: z.enum(B2B_QUANTITIES, { errorMap: () => ({ message: "Select an order quantity." }) }),
    message: optionalText("Message", 1000),
    website: z.string().max(0, "Invalid submission.").optional(),
  })
  .strict();

export type B2BInput = z.infer<typeof b2bSchema>;

/* ───────────────────────── Payment verification ───────────────────────── */

export const verifyPaymentSchema = z
  .object({
    orderId: z.string().regex(/^AT-[A-Z0-9-]{6,24}$/, "Invalid order reference."),
    razorpay_order_id: z.string().regex(/^[A-Za-z0-9_]{6,64}$/, "Invalid payment order."),
    razorpay_payment_id: z.string().regex(/^[A-Za-z0-9_]{6,64}$/, "Invalid payment id."),
    razorpay_signature: z.string().regex(/^[a-fA-F0-9]{64}$/, "Invalid payment signature."),
  })
  .strict();

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;

/**
 * Map Zod errors to "a.b.c" field paths with message lists for forms.
 * Nested paths stay dotted so customer.fullName or pricing.personal.price
 * can be highlighted next to the matching input.
 */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}
