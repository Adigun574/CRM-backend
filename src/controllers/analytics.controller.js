const Lead = require('../models/Lead.model');
const Ticket = require('../models/Ticket.model');
const User = require('../models/User.model');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [totalLeads, totalTickets, openTickets, resolvedTickets, totalUsers, closedWonLeads] = await Promise.all([
      Lead.countDocuments(),
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: { $in: ['Open', 'In Progress'] } }),
      Ticket.countDocuments({ status: 'Resolved' }),
      User.countDocuments({ isActive: true }),
      Lead.countDocuments({ stage: 'Closed Won' }),
    ]);

    const conversionRate = totalLeads > 0 ? ((closedWonLeads / totalLeads) * 100).toFixed(1) : 0;

    const totalDealValue = await Lead.aggregate([
      { $match: { stage: 'Closed Won' } },
      { $group: { _id: null, total: { $sum: '$dealValue' } } },
    ]);

    res.json({
      totalLeads,
      totalTickets,
      openTickets,
      resolvedTickets,
      totalUsers,
      closedWonLeads,
      conversionRate: parseFloat(conversionRate),
      totalDealValue: totalDealValue[0]?.total || 0,
    });
  } catch (err) { next(err); }
};

exports.getLeadsByMonth = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const data = await Lead.aggregate([
      { $match: { createdAt: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) } } },
      { $group: { _id: { month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.month': 1 } },
    ]);
    const months = Array.from({ length: 12 }, (_, i) => {
      const found = data.find(d => d._id.month === i + 1);
      return { month: i + 1, count: found?.count || 0 };
    });
    res.json(months);
  } catch (err) { next(err); }
};

exports.getLeadsByStage = async (req, res, next) => {
  try {
    const data = await Lead.aggregate([
      { $group: { _id: '$stage', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json(data.map(d => ({ stage: d._id, count: d.count })));
  } catch (err) { next(err); }
};

exports.getTicketsByStatus = async (req, res, next) => {
  try {
    const data = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    res.json(data.map(d => ({ status: d._id, count: d.count })));
  } catch (err) { next(err); }
};

exports.getTicketsByPriority = async (req, res, next) => {
  try {
    const data = await Ticket.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);
    res.json(data.map(d => ({ priority: d._id, count: d.count })));
  } catch (err) { next(err); }
};

exports.getRecentActivity = async (req, res, next) => {
  try {
    const [recentLeads, recentTickets] = await Promise.all([
      Lead.find().sort({ createdAt: -1 }).limit(5).select('companyName contactPerson stage createdAt'),
      Ticket.find().sort({ createdAt: -1 }).limit(5).select('ticketNumber subject status priority createdAt'),
    ]);
    res.json({ recentLeads, recentTickets });
  } catch (err) { next(err); }
};
