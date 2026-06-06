const Lead = require('../models/Lead.model');

const buildQuery = (query) => {
  const filter = {};
  if (query.stage) filter.stage = query.stage;
  if (query.priority) filter.priority = query.priority;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) filter.$text = { $search: query.search };
  return filter;
};

exports.getLeads = async (req, res, next) => {
  try {
    const filter = buildQuery(req.query);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      Lead.find(filter).populate('assignedTo', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);
    res.json({ leads, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id).populate('assignedTo', 'name email');
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (err) { next(err); }
};

exports.createLead = async (req, res, next) => {
  try {
    const lead = await Lead.create({
      ...req.body,
      assignedToName: req.body.assignedToName,
      activities: [{ action: 'Lead Created', performedBy: req.user._id, performedByName: req.user.name }],
    });
    res.status(201).json(lead);
  } catch (err) { next(err); }
};

exports.updateLead = async (req, res, next) => {
  try {
    const existing = await Lead.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Lead not found' });

    const stageChanged = req.body.stage && req.body.stage !== existing.stage;
    const update = { ...req.body };

    if (stageChanged) {
      update.$push = {
        activities: {
          action: `Stage changed to ${req.body.stage}`,
          performedBy: req.user._id,
          performedByName: req.user.name,
        },
      };
    }

    const lead = await Lead.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    res.json(lead);
  } catch (err) { next(err); }
};

exports.deleteLead = async (req, res, next) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted successfully' });
  } catch (err) { next(err); }
};

exports.addActivity = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $push: { activities: { ...req.body, performedBy: req.user._id, performedByName: req.user.name } } },
      { new: true }
    );
    res.json(lead);
  } catch (err) { next(err); }
};
