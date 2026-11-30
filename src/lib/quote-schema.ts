import { z } from 'zod';
import { serviceOptions } from '@/content/services';

// One schema, used by the form (client) and /api/quote (server).
const digits = (v: string) => v.replace(/\D/g, '');
const isUsPhone = (v: string) => {
  const d = digits(v);
  return /^1?[2-9]\d{2}[2-9]\d{6}$/.test(d);
};

export const propertyTypes = ['Residential', 'Commercial'] as const;

export const quoteSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  phone: z.string().trim().min(1, 'Please enter a phone number.').refine(isUsPhone, 'Please enter a valid US phone number, e.g. (619) 555-0123.'),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .refine((v) => !v || z.email().safeParse(v).success, 'Please enter a valid email, or leave it blank.'),
  location: z.string().trim().min(2, 'Please enter your city or ZIP code.').max(120),
  service: z.enum(serviceOptions, { message: 'Please choose a service.' }),
  propertyType: z.enum(propertyTypes, { message: 'Please choose a property type.' }),
  message: z.string().trim().max(4000).optional(),
  /** honeypot: must stay empty */
  company: z.string().max(0).optional(),
});

export type QuoteInput = z.infer<typeof quoteSchema>;
export type QuoteField = keyof QuoteInput;

export const formatPhone = (v: string) => {
  const d = digits(v).replace(/^1/, '');
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : v;
};
