const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getLeads, getLeadById, createLead, updateLead, deleteLead, addActivity } = require('../controllers/lead.controller');

router.use(protect);
router.get('/', getLeads);
router.get('/:id', getLeadById);
router.post('/', authorize('admin', 'sales'), createLead);
router.put('/:id', authorize('admin', 'sales'), updateLead);
router.delete('/:id', authorize('admin'), deleteLead);
router.post('/:id/activity', addActivity);

module.exports = router;
