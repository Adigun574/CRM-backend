const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getAccounts, getAccountById, createAccount, updateAccount, deleteAccount } = require('../controllers/account.controller');

router.use(protect);
router.get('/', getAccounts);
router.get('/:id', getAccountById);
router.post('/', authorize('admin', 'sales'), createAccount);
router.put('/:id', authorize('admin', 'sales'), updateAccount);
router.delete('/:id', authorize('admin'), deleteAccount);

module.exports = router;
