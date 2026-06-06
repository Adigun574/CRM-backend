const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  action: String,
  note: String,
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  performedByName: String,
}, { timestamps: true });

const leadSchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  contactPerson: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  industry: { type: String, default: 'Other' },
  dealValue: { type: Number, default: 0 },
  stage: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'],
    default: 'New',
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  source: { type: String, enum: ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email', 'Other'], default: 'Other' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedToName: { type: String },
  notes: { type: String, default: '' },
  activities: [activitySchema],
  expectedCloseDate: { type: Date },
}, { timestamps: true });

leadSchema.index({ email: 1 });
leadSchema.index({ phone: 1 });
leadSchema.index({ companyName: 'text', contactPerson: 'text', email: 'text' });

module.exports = mongoose.model('Lead', leadSchema);
