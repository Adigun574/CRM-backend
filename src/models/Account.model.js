const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['Customer', 'Prospect', 'Partner', 'Vendor', 'Other'], default: 'Prospect' },
  industry: { type: String, default: 'Other' },
  website: { type: String, trim: true },
  phone: { type: String },
  email: { type: String, lowercase: true },
  address: {
    street: String,
    city: String,
    state: String,
    country: { type: String, default: 'Nigeria' },
  },
  employees: { type: Number, default: 0 },
  annualRevenue: { type: Number, default: 0 },
  description: { type: String, default: '' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedToName: { type: String },
  tags: [String],
  notes: { type: String, default: '' },
}, { timestamps: true });

accountSchema.index({ name: 'text', email: 'text', industry: 'text' });

module.exports = mongoose.model('Account', accountSchema);
