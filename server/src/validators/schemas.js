const { z } = require('zod');

const REQUEST_CATEGORIES = [
  'find_facility',
  'appointment_guidance',
  'find_diagnostic',
  'online_health_service',
  'senior_digital_help',
];

const FACILITY_TYPES = [
  'government_hospital',
  'private_hospital',
  'clinic',
  'diagnostic_centre',
];

const ARTICLE_CATEGORIES = [
  'healthy_ageing',
  'nutrition_hydration',
  'physical_activity',
  'preventive_checkups',
  'general_awareness',
  'digital_health_literacy',
];

const REMINDER_TYPES = ['appointment', 'medicine_schedule', 'health_checkup', 'other'];

const optionalUrl = z
  .string()
  .trim()
  .url('Must be a valid http/https URL')
  .refine((v) => v.startsWith('http://') || v.startsWith('https://'), 'URL must start with http:// or https://')
  .optional()
  .nullable()
  .or(z.literal(''));

const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(150),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number')
    .optional()
    .nullable()
    .or(z.literal('')),
  locality: z.string().trim().min(2, 'Please enter your locality').max(100).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password is too long'),
});

const volunteerRegisterSchema = registerSchema.extend({
  locality: z.string().trim().min(2, 'Locality is required').max(100),
  skills_categories: z
    .array(z.enum(REQUEST_CATEGORIES))
    .min(1, 'Select at least one assistance category you can support'),
  availability: z.string().trim().min(3, 'Please describe your availability').max(200),
  motivation: z.string().trim().min(10, 'Please share a brief note (at least 10 characters)').max(600),
  consent_accepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the volunteer code of conduct and privacy notice.' }),
  }),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number')
    .optional()
    .nullable()
    .or(z.literal('')),
  locality: z.string().trim().max(100).optional().nullable().or(z.literal('')),
});

const changePasswordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

const createRequestSchema = z.object({
  category: z.enum(REQUEST_CATEGORIES, {
    errorMap: () => ({ message: 'Please choose a valid non-emergency assistance category.' }),
  }),
  description: z
    .string()
    .trim()
    .min(10, 'Please describe how a volunteer can help (at least 10 characters).')
    .max(500, 'Please keep the description under 500 characters and avoid sensitive medical details.'),
  locality: z.string().trim().min(2, 'Locality/area is required.').max(100),
  preferred_contact_method: z.enum(['phone', 'email']),
  preferred_time: z.string().trim().max(120).optional().nullable().or(z.literal('')),
  contact_phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid contact number')
    .optional()
    .nullable()
    .or(z.literal('')),
  consent_accepted: z.literal(true, {
    errorMap: () => ({
      message: 'Please confirm consent to share limited contact details with an assigned approved volunteer.',
    }),
  }),
});

const reminderCreateSchema = z.object({
  title: z.string().trim().min(2, 'Reminder title is required').max(140),
  reminder_type: z.enum(REMINDER_TYPES),
  reminder_datetime: z.string().trim().min(10, 'Please choose a date and time').max(40),
  note: z.string().trim().max(400).optional().nullable().or(z.literal('')),
});

const reminderUpdateSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  reminder_type: z.enum(REMINDER_TYPES).optional(),
  reminder_datetime: z.string().trim().min(10).max(40).optional(),
  note: z.string().trim().max(400).optional().nullable().or(z.literal('')),
  is_completed: z.boolean().optional(),
});

const volunteerAssignmentStatusSchema = z.object({
  status: z.enum(['accepted', 'in_progress', 'completed', 'declined', 'concern_reported']),
  safe_note: z.string().trim().max(300).optional().nullable().or(z.literal('')),
});

const adminRequestStatusSchema = z.object({
  status: z.enum(['pending_review', 'approved', 'assigned', 'in_progress', 'completed', 'rejected', 'cancelled']),
  safe_note: z.string().trim().max(300).optional().nullable().or(z.literal('')),
});

const adminAssignSchema = z.object({
  volunteer_user_id: z.string().uuid('Valid volunteer ID is required'),
  safe_note: z.string().trim().max(300).optional().nullable().or(z.literal('')),
});

const adminVolunteerReviewSchema = z.object({
  application_status: z.enum(['approved', 'rejected', 'suspended', 'pending']),
  review_note: z.string().trim().max(300).optional().nullable().or(z.literal('')),
});

const adminHospitalSchema = z.object({
  name: z.string().trim().min(2).max(180),
  facility_type: z.enum(FACILITY_TYPES),
  address: z.string().trim().min(5).max(300),
  locality: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().max(12).optional().nullable().or(z.literal('')),
  phone: z.string().trim().max(30).optional().nullable().or(z.literal('')),
  website_url: optionalUrl,
  services: z.array(z.string().trim().min(1).max(80)).max(25).default([]),
  opening_hours_text: z.string().trim().max(250).optional().nullable().or(z.literal('')),
  emergency_facility_note: z.string().trim().max(250).optional().nullable().or(z.literal('')),
  source_url: optionalUrl,
  verified_at: z.string().trim().max(30).optional().nullable().or(z.literal('')),
  is_demo: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

const adminSchemeSchema = z.object({
  name: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10).max(600),
  geographic_scope: z.string().trim().min(2).max(150),
  eligibility_summary: z.string().trim().min(10).max(1200),
  benefits_summary: z.string().trim().min(10).max(1200),
  documents_summary: z.string().trim().min(5).max(1000),
  how_to_apply: z.string().trim().min(10).max(1200),
  official_url: z.string().trim().url('Official URL is required'),
  official_contact: z.string().trim().max(200).optional().nullable().or(z.literal('')),
  source_url: z.string().trim().url('Source URL is required'),
  verified_at: z.string().trim().max(30).optional().nullable().or(z.literal('')),
  is_demo: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

const adminHelplineSchema = z.object({
  service_name: z.string().trim().min(2).max(160),
  phone_number: z.string().trim().min(3).max(30),
  purpose: z.string().trim().min(5).max(400),
  region: z.string().trim().min(2).max(100),
  operating_hours: z.string().trim().max(100).optional().nullable().or(z.literal('')),
  priority_order: z.number().int().min(1).max(100).default(10),
  source_url: optionalUrl,
  verified_at: z.string().trim().max(30).optional().nullable().or(z.literal('')),
  is_demo: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

const adminArticleSchema = z.object({
  title: z.string().trim().min(5).max(200),
  category: z.enum(ARTICLE_CATEGORIES),
  summary: z.string().trim().min(10).max(500),
  body: z.string().trim().min(30).max(8000),
  author_source: z.string().trim().min(2).max(200),
  source_urls: z.array(z.string().trim().url()).max(10).default([]),
  reviewed_at: z.string().trim().max(30).optional().nullable().or(z.literal('')),
  is_published: z.boolean().default(true),
});

module.exports = {
  REQUEST_CATEGORIES,
  FACILITY_TYPES,
  ARTICLE_CATEGORIES,
  REMINDER_TYPES,
  registerSchema,
  volunteerRegisterSchema,
  loginSchema,
  profileUpdateSchema,
  changePasswordSchema,
  createRequestSchema,
  reminderCreateSchema,
  reminderUpdateSchema,
  volunteerAssignmentStatusSchema,
  adminRequestStatusSchema,
  adminAssignSchema,
  adminVolunteerReviewSchema,
  adminHospitalSchema,
  adminSchemeSchema,
  adminHelplineSchema,
  adminArticleSchema,
};
