import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Add meg az e-mail címet"),
  password: z.string().min(1, "Add meg a jelszót"),
});

export const quickCustomerSchema = z
  .object({
    name: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    location: z.string().trim().optional(),
    acquisitionSourceId: z.string().optional(),
  })
  .refine((data) => data.name || data.phone || data.location, {
    message: "Adj meg legalább egy adatot (név, telefon vagy helyszín)",
    path: ["name"],
  });

export const customerDetailSchema = z.object({
  id: z.string(),
  name: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z.string().trim().optional(),
  location: z.string().trim().optional(),
  address: z.string().trim().optional(),
  internalNotes: z.string().trim().optional(),
  acquisitionSourceId: z.string().optional(),
  statusId: z.string().optional(),
});

export const quickTaskSchema = z.object({
  title: z.string().trim().min(1, "Adj meg egy címet"),
  customerId: z.string().optional(),
  projectId: z.string().optional(),
});

export const taskDetailSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  priorityId: z.string().optional(),
  dueDate: z.string().optional(),
  reminderAt: z.string().optional(),
  customerId: z.string().optional(),
  projectId: z.string().optional(),
  recurrence: z.string().optional(),
});

export const quickNoteSchema = z.object({
  title: z.string().trim().optional(),
  content: z.string().trim().optional(),
});

export const projectSchema = z.object({
  customerId: z.string(),
  name: z.string().trim().min(1, "Adj meg egy projektnevet"),
  description: z.string().trim().optional(),
  statusId: z.string().optional(),
  startDate: z.string().optional(),
  deadline: z.string().optional(),
  workCategoryIds: z.array(z.string()).optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(1, "Adj meg egy terméknevet"),
  categoryId: z.string().optional(),
  unitId: z.string().optional(),
  manufacturer: z.string().trim().optional(),
  sku: z.string().trim().optional(),
  description: z.string().trim().optional(),
  purchasePrice: z.coerce.number().min(0).default(0),
  sellingPrice: z.coerce.number().min(0).default(0),
  vatRate: z.coerce.number().min(0).default(19),
  supplier: z.string().trim().optional(),
  productUrl: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const paymentSchema = z.object({
  projectId: z.string(),
  amount: z.coerce.number().positive("Adj meg egy összeget"),
  type: z.enum(["ADVANCE", "PARTIAL", "FINAL"]).default("PARTIAL"),
  methodId: z.string().optional(),
  paidAt: z.string().optional(),
  invoiceNumber: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

export const siteVisitSchema = z.object({
  projectId: z.string(),
  typeId: z.string().optional(),
  price: z.coerce.number().min(0).default(0),
  scheduledAt: z.string().optional(),
  deductFromFinalPrice: z.boolean().optional(),
  notes: z.string().trim().optional(),
});

export const configOptionSchema = z.object({
  type: z.string(),
  key: z.string().trim().min(1),
  label: z.string().trim().min(1),
  color: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});
