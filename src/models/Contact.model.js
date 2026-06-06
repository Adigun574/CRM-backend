const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['Call', 'Email', 'Meeting', 'Note', 'Other'], default: 'Note' },
  summary: { type: String, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  performedByName: String,
}, { timestamps: true });

const contactSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  phones: [{ label: { type: String, default: 'Mobile' }, number: String }],
  jobTitle: { type: String, default: '' },
  department: { type: String, default: '' },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  accountName: { type: String },
  reportsTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact' },
  reportsToName: { type: String },
  social: {
    linkedin: { type: String, default: '' },
    twitter: { type: String, default: '' },
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: { type: String, default: 'Nigeria' },
  },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  source: { type: String, enum: ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email', 'Event', 'Other'], default: 'Other' },
  tags: [String],
  notes: { type: String, default: '' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedToName: { type: String },
  interactions: [interactionSchema],
}, { timestamps: true });

contactSchema.index({ email: 1 });
contactSchema.index({ firstName: 'text', lastName: 'text', email: 'text', accountName: 'text' });

module.exports = mongoose.model('Contact', contactSchema);
