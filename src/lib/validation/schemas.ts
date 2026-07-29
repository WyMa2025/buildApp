import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name muss mindestens 2 Zeichen haben"),
  companyName: z.string().min(2, "Firmenname muss mindestens 2 Zeichen haben"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  password: z
    .string()
    .min(8, "Passwort muss mindestens 8 Zeichen haben")
    .regex(/[A-Z]/, "Passwort muss mindestens einen Großbuchstaben enthalten")
    .regex(/[0-9]/, "Passwort muss mindestens eine Zahl enthalten"),
});

export const loginSchema = z.object({
  email: z.string().email("Ungültige E-Mail-Adresse"),
  password: z.string().min(1, "Passwort ist erforderlich"),
});

export const companyProfileSchema = z.object({
  companyName: z.string().min(1, "Firmenname ist erforderlich"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  street: z.string().optional(),
  postalCode: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default("Deutschland"),
  phone: z.string().optional(),
  email: z.string().email("Ungültige E-Mail").optional().or(z.literal("")),
  website: z.string().optional(),
  taxNumber: z.string().optional(),
  vatId: z.string().optional(),
  iban: z.string().optional(),
  bic: z.string().optional(),
  bankName: z.string().optional(),
  defaultPaymentTermDays: z.coerce.number().int().min(0).max(365).default(14),
  defaultVatRate: z.coerce.number().min(0).max(100).default(19),
  invoicePrefix: z.string().min(1).max(10).default("RE"),
  kleinunternehmerHint: z.boolean().default(false),
});

export const customerSchema = z.object({
  customerNumber: z.string().min(1, "Kundennummer ist erforderlich"),
  companyName: z.string().min(1, "Firmenname ist erforderlich"),
  contactPerson: z.string().optional(),
  street: z.string().optional(),
  postalCode: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default("Deutschland"),
  email: z.string().email("Ungültige E-Mail").optional().or(z.literal("")),
  phone: z.string().optional(),
  vatId: z.string().optional(),
  notes: z.string().optional(),
});

export const receiptConfirmSchema = z.object({
  documentType: z.string().optional(),
  supplierName: z.string().min(1, "Lieferant ist erforderlich"),
  invoiceNumber: z.string().optional(),
  invoiceDate: z.string().optional(),
  serviceDate: z.string().optional(),
  netAmount: z.coerce.number().min(0),
  vatRate: z.coerce.number().min(0).max(100),
  vatAmount: z.coerce.number().min(0),
  grossAmount: z.coerce.number().min(0),
  currency: z.string().default("EUR"),
  paymentTermDays: z.coerce.number().int().optional(),
  iban: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Kategoriename ist erforderlich").max(100),
});

export const invoiceItemSchema = z.object({
  description: z.string().min(1, "Beschreibung ist erforderlich"),
  quantity: z.coerce.number().positive("Menge muss positiv sein"),
  unit: z.string().default("Stück"),
  unitPriceNet: z.coerce.number().min(0),
  vatRate: z.coerce.number().min(0).max(100),
  discountPercent: z.coerce.number().min(0).max(100).default(0),
});

export const invoiceSchema = z.object({
  customerId: z.string().min(1, "Kunde ist erforderlich"),
  invoiceDate: z.string().min(1, "Rechnungsdatum ist erforderlich"),
  serviceDate: z.string().optional(),
  servicePeriodStart: z.string().optional(),
  servicePeriodEnd: z.string().optional(),
  paymentTermDays: z.coerce.number().int().min(0).default(14),
  notes: z.string().optional(),
  kleinunternehmerHint: z.boolean().default(false),
  status: z.enum(["DRAFT", "CREATED"]).default("DRAFT"),
  items: z.array(invoiceItemSchema).min(1, "Mindestens eine Position erforderlich"),
});

export const paymentSchema = z.object({
  amount: z.coerce.number().positive("Betrag muss positiv sein"),
  paidAt: z.string().min(1),
  note: z.string().optional(),
});

export const DEFAULT_CATEGORIES = [
  "Bürobedarf",
  "Software",
  "Telekommunikation",
  "Reisekosten",
  "Bewirtung",
  "Fahrzeugkosten",
  "Werbung und Marketing",
  "Fortbildung",
  "Versicherungen",
  "Miete",
  "Fremdleistungen",
  "Wareneinkauf",
  "Sonstige Betriebsausgaben",
] as const;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type ReceiptConfirmInput = z.infer<typeof receiptConfirmSchema>;
export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
