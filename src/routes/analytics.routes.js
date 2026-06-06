const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getDashboardStats, getLeadsByMonth, getLeadsByStage,
  getTicketsByStatus, getTicketsByPriority, getRecentActivity,
} = require('../controllers/analytics.controller');

router.use(protect);
router.get('/stats', getDashboardStats);
router.get('/leads-by-month', getLeadsByMonth);
router.get('/leads-by-stage', getLeadsByStage);
router.get('/tickets-by-status', getTicketsByStatus);
router.get('/tickets-by-priority', getTicketsByPriority);
router.get('/recent-activity', getRecentActivity);

module.exports = router;
