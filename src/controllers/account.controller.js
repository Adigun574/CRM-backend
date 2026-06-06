const Account = require('../models/Account.model');

const buildQuery = (query) => {
  const filter = {};
  if (query.type) filter.type = query.type;
  if (query.industry) filter.industry = query.industry;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) filter.$text = { $search: query.search };
  return filter;
};

exports.getAccounts = async (req, res, next) => {
  try {
    const filter = buildQuery(req.query);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [accounts, total] = await Promise.all([
      Account.find(filter).populate('assignedTo', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Account.countDocuments(filter),
    ]);
    res.json({ accounts, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getAccountById = async (req, res, next) => {
  try {
    const account = await Account.findById(req.params.id).populate('assignedTo', 'name email');
    if (!account) return res.status(404).json({ message: 'Account not found' });
    res.json(account);
  } catch (err) { next(err); }
};

exports.createAccount = async (req, res, next) => {
  try {
    const account = await Account.create(req.body);
    res.status(201).json(account);
  } catch (err) { next(err); }
};

exports.updateAccount = async (req, res, next) => {
  try {
    const account = await Account.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!account) return res.status(404).json({ message: 'Account not found' });
    res.json(account);
  } catch (err) { next(err); }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    await Account.findByIdAndDelete(req.params.id);
    res.json({ message: 'Account deleted successfully' });
  } catch (err) { next(err); }
};
