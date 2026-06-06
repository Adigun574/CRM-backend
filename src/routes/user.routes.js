const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getAllUsers, getUserById, createUser, updateUser, deleteUser, getAgents } = require('../controllers/user.controller');

router.use(protect);
router.get('/agents', getAgents);
router.use(authorize('admin'));
router.get('/', getAllUsers);
router.post('/', createUser);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
