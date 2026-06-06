const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getContacts, getContactById, createContact, updateContact, deleteContact, addInteraction } = require('../controllers/contact.controller');

router.use(protect);
router.get('/', getContacts);
router.get('/:id', getContactById);
router.post('/', authorize('admin', 'sales'), createContact);
router.put('/:id', authorize('admin', 'sales'), updateContact);
router.delete('/:id', authorize('admin'), deleteContact);
router.post('/:id/interaction', addInteraction);

module.exports = router;
