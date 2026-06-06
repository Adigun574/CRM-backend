const Contact = require('../models/Contact.model');

const buildQuery = (query) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.source) filter.source = query.source;
  if (query.account) filter.account = query.account;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) filter.$text = { $search: query.search };
  return filter;
};

exports.getContacts = async (req, res, next) => {
  try {
    const filter = buildQuery(req.query);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [contacts, total] = await Promise.all([
      Contact.find(filter)
        .populate('assignedTo', 'name email')
        .populate('account', 'name')
        .populate('reportsTo', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Contact.countDocuments(filter),
    ]);
    res.json({ contacts, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getContactById = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('account', 'name industry website')
      .populate('reportsTo', 'firstName lastName jobTitle');
    if (!contact) return res.status(404).json({ message: 'Contact not found' });
    res.json(contact);
  } catch (err) { next(err); }
};

exports.createContact = async (req, res, next) => {
  try {
    const contact = await Contact.create({
      ...req.body,
      interactions: [{
        type: 'Note',
        summary: 'Contact created',
        performedBy: req.user._id,
        performedByName: req.user.name,
      }],
    });
    res.status(201).json(contact);
  } catch (err) { next(err); }
};

exports.updateContact = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!contact) return res.status(404).json({ message: 'Contact not found' });
    res.json(contact);
  } catch (err) { next(err); }
};

exports.deleteContact = async (req, res, next) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ message: 'Contact deleted successfully' });
  } catch (err) { next(err); }
};

exports.addInteraction = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { $push: { interactions: { ...req.body, performedBy: req.user._id, performedByName: req.user.name } } },
      { new: true }
    );
    if (!contact) return res.status(404).json({ message: 'Contact not found' });
    res.json(contact);
  } catch (err) { next(err); }
};
