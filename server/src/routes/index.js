const express = require('express');
const { getDb } = require('../config/database');
const { requireAuth, requireRole, requireApprovedVolunteer } = require('../middleware/auth');
const { authLimiter, requestCreateLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validate');
const schemas = require('../validators/schemas');

const authCtrl = require('../controllers/auth.controller');
const hospitalsCtrl = require('../controllers/hospitals.controller');
const schemesCtrl = require('../controllers/schemes.controller');
const helplinesCtrl = require('../controllers/helplines.controller');
const articlesCtrl = require('../controllers/articles.controller');
const searchCtrl = require('../controllers/search.controller');
const requestsCtrl = require('../controllers/requests.controller');
const remindersCtrl = require('../controllers/reminders.controller');
const volunteersCtrl = require('../controllers/volunteers.controller');
const adminCtrl = require('../controllers/admin.controller');

const router = express.Router();

// Health Check
router.get('/health', (_req, res) => {
  try {
    getDb().prepare('SELECT 1').get();
    res.json({ status: 'ok', service: 'carecircle-api', database: 'connected' });
  } catch (_) {
    res.status(503).json({ status: 'error', service: 'carecircle-api', database: 'unavailable' });
  }
});

// Public Reference Endpoints
router.get('/hospitals', hospitalsCtrl.listHospitals);
router.get('/hospitals/:slug', hospitalsCtrl.getHospitalBySlug);
router.get('/schemes', schemesCtrl.listSchemes);
router.get('/schemes/:slug', schemesCtrl.getSchemeBySlug);
router.get('/helplines', helplinesCtrl.listHelplines);
router.get('/articles', articlesCtrl.listArticles);
router.get('/articles/:slug', articlesCtrl.getArticleBySlug);
router.get('/search', searchCtrl.searchAll);

// Authentication & Profile Endpoints
router.get('/auth/csrf-token', authCtrl.getCsrfToken);
router.post('/auth/register', authLimiter, validate(schemas.registerSchema), authCtrl.registerResident);
router.post('/auth/login', authLimiter, validate(schemas.loginSchema), authCtrl.login);
router.post('/auth/logout', requireAuth, authCtrl.logout);
router.get('/auth/me', requireAuth, authCtrl.getMe);
router.patch('/auth/profile', requireAuth, validate(schemas.profileUpdateSchema), authCtrl.updateProfile);
router.post('/auth/change-password', requireAuth, validate(schemas.changePasswordSchema), authCtrl.changePassword);
router.post('/auth/deactivate', requireAuth, authCtrl.deactivateAccount);

// Resident Community Assistance Requests
router.post(
  '/requests',
  requireAuth,
  requireRole('resident'),
  requestCreateLimiter,
  validate(schemas.createRequestSchema),
  requestsCtrl.createRequest
);
router.get('/requests/mine', requireAuth, requireRole('resident'), requestsCtrl.listMyRequests);
router.get('/requests/:id', requireAuth, requireRole('resident'), requestsCtrl.getMyRequestDetail);
router.patch('/requests/:id/cancel', requireAuth, requireRole('resident'), requestsCtrl.cancelMyRequest);

// Resident Personal Reminders
router.get('/reminders', requireAuth, remindersCtrl.listReminders);
router.post('/reminders', requireAuth, validate(schemas.reminderCreateSchema), remindersCtrl.createReminder);
router.patch('/reminders/:id', requireAuth, validate(schemas.reminderUpdateSchema), remindersCtrl.updateReminder);
router.delete('/reminders/:id', requireAuth, remindersCtrl.deleteReminder);

// Volunteer Endpoints
router.post('/volunteers/application', authLimiter, validate(schemas.volunteerRegisterSchema), volunteersCtrl.applyAsVolunteer);
router.get('/volunteers/me', requireAuth, requireRole('volunteer'), volunteersCtrl.getVolunteerProfile);
router.get('/volunteers/assignments', requireAuth, requireApprovedVolunteer, volunteersCtrl.listMyAssignments);
router.get('/volunteers/assignments/:id', requireAuth, requireApprovedVolunteer, volunteersCtrl.getAssignmentDetail);
router.patch(
  '/volunteers/assignments/:id/status',
  requireAuth,
  requireApprovedVolunteer,
  validate(schemas.volunteerAssignmentStatusSchema),
  volunteersCtrl.updateAssignmentStatus
);

// Admin Endpoints (Strictly role-protected on backend)
const adminOnly = [requireAuth, requireRole('admin')];
router.get('/admin/dashboard', ...adminOnly, adminCtrl.getDashboardStats);
router.get('/admin/requests', ...adminOnly, adminCtrl.listAllRequests);
router.patch('/admin/requests/:id/status', ...adminOnly, validate(schemas.adminRequestStatusSchema), adminCtrl.updateRequestStatus);
router.post('/admin/requests/:id/assign', ...adminOnly, validate(schemas.adminAssignSchema), adminCtrl.assignVolunteerToRequest);

router.get('/admin/volunteers', ...adminOnly, adminCtrl.listAllVolunteers);
router.patch('/admin/volunteers/:id/review', ...adminOnly, validate(schemas.adminVolunteerReviewSchema), adminCtrl.reviewVolunteer);

router.get('/admin/hospitals', ...adminOnly, adminCtrl.listAdminHospitals);
router.post('/admin/hospitals', ...adminOnly, validate(schemas.adminHospitalSchema), adminCtrl.createHospital);
router.patch('/admin/hospitals/:id', ...adminOnly, validate(schemas.adminHospitalSchema), adminCtrl.updateHospital);
router.delete('/admin/hospitals/:id', ...adminOnly, adminCtrl.deleteHospital);

router.get('/admin/schemes', ...adminOnly, adminCtrl.listAdminSchemes);
router.post('/admin/schemes', ...adminOnly, validate(schemas.adminSchemeSchema), adminCtrl.createScheme);
router.patch('/admin/schemes/:id', ...adminOnly, validate(schemas.adminSchemeSchema), adminCtrl.updateScheme);
router.delete('/admin/schemes/:id', ...adminOnly, adminCtrl.deleteScheme);

router.get('/admin/helplines', ...adminOnly, adminCtrl.listAdminHelplines);
router.post('/admin/helplines', ...adminOnly, validate(schemas.adminHelplineSchema), adminCtrl.createHelpline);
router.patch('/admin/helplines/:id', ...adminOnly, validate(schemas.adminHelplineSchema), adminCtrl.updateHelpline);
router.delete('/admin/helplines/:id', ...adminOnly, adminCtrl.deleteHelpline);

router.get('/admin/articles', ...adminOnly, adminCtrl.listAdminArticles);
router.post('/admin/articles', ...adminOnly, validate(schemas.adminArticleSchema), adminCtrl.createArticle);
router.patch('/admin/articles/:id', ...adminOnly, validate(schemas.adminArticleSchema), adminCtrl.updateArticle);
router.delete('/admin/articles/:id', ...adminOnly, adminCtrl.deleteArticle);

module.exports = router;
