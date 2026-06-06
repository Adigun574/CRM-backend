const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getTickets, getTicketById, createTicket, updateTicket, resolveTicket, addComment, deleteTicket } = require('../controllers/ticket.controller');

router.use(protect);
router.get('/', getTickets);
router.get('/:id', getTicketById);
router.post('/', createTicket);
router.put('/:id', updateTicket);
router.patch('/:id/resolve', resolveTicket);
router.post('/:id/comment', addComment);
router.delete('/:id', authorize('admin'), deleteTicket);

module.exports = router;
