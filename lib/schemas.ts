import { z } from "zod";
import { EMAIL_REGEX, PHONE_REGEX } from "./constants";

export const CustomerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().regex(EMAIL_REGEX, "Invalid email address format").or(z.literal("")),
  phone: z.string().regex(PHONE_REGEX, "Invalid phone number format").or(z.literal("")),
  company: z.string().optional(),
  status: z.enum(["active", "lead", "inactive"]),
});

export const NoteSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  text: z.string().min(1, "Note text is required"),
  author: z.string().min(1, "Author is required"),
});

export const NoteUpdateSchema = NoteSchema.omit({ customerId: true });

export const TicketSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  statusId: z.string().min(1, "Status is required"),
  author: z.string().min(1, "Author is required"),
});

export const TicketUpdateSchema = TicketSchema.omit({ customerId: true });
