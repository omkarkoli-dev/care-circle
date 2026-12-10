export const FACILITY_TYPE_LABELS = {
  government_hospital: 'Government Hospital',
  private_hospital: 'Private Hospital',
  clinic: 'Clinic',
  diagnostic_centre: 'Diagnostic Centre',
};

export const REQUEST_CATEGORY_LABELS = {
  find_facility: 'Help finding a healthcare facility',
  appointment_guidance: 'Non-emergency appointment-booking guidance',
  find_diagnostic: 'Help locating a diagnostic centre',
  online_health_service: 'Help accessing an official online health service',
  senior_digital_help: 'General digital assistance for a senior citizen',
};

export const ARTICLE_CATEGORY_LABELS = {
  healthy_ageing: 'Healthy Ageing',
  nutrition_hydration: 'Nutrition & Hydration',
  physical_activity: 'Physical Activity & Fall Prevention',
  preventive_checkups: 'Preventive Check-ups',
  general_awareness: 'General Health Awareness',
  digital_health_literacy: 'Digital Health Literacy',
};

export const REMINDER_TYPE_LABELS = {
  appointment: 'Appointment',
  medicine_schedule: 'Self-Entered Medicine Schedule',
  health_checkup: 'Health Check-up',
  other: 'Other',
};

export const REQUEST_STATUS_LABELS = {
  pending_review: 'Pending Review',
  approved: 'Approved',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  completed: 'Completed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export const ASSIGNMENT_STATUS_LABELS = {
  assigned: 'Assigned',
  accepted: 'Accepted',
  in_progress: 'In Progress',
  completed: 'Completed',
  declined: 'Declined',
  concern_reported: 'Concern Reported',
};

export function formatDateTime(value) {
  if (!value) return 'Not specified';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getMapSearchUrl(address, city, state) {
  const query = encodeURIComponent([address, city, state].filter(Boolean).join(', '));
  return `https://www.openstreetmap.org/search?query=${query}`;
}
