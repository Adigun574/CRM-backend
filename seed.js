require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User.model');
const Lead = require('./src/models/Lead.model');
const Ticket = require('./src/models/Ticket.model');
const Account = require('./src/models/Account.model');
const Contact = require('./src/models/Contact.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB. Seeding...');

  await Promise.all([User.deleteMany(), Lead.deleteMany(), Ticket.deleteMany(), Account.deleteMany(), Contact.deleteMany()]);

  const users = await User.create([
    { name: 'Ibrahim Adigun', email: 'admin@crm.com', password: 'admin123', role: 'admin' },
    { name: 'Chidi Okonkwo', email: 'sales@crm.com', password: 'sales123', role: 'sales' },
    { name: 'Fatima Bello', email: 'sales2@crm.com', password: 'sales123', role: 'sales' },
    { name: 'Emeka Nwosu', email: 'support@crm.com', password: 'support123', role: 'support' },
    { name: 'Ngozi Adeyemi', email: 'support2@crm.com', password: 'support123', role: 'support' },
  ]);

  const [admin, sales1, sales2] = users;

  const stages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
  const industries = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education'];
  const sources = ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email'];
  const companies = [
    'Dangote Industries', 'GTBank Plc', 'MTN Nigeria', 'Flutterwave', 'Paystack',
    'Andela Nigeria', 'Konga Online', 'Jumia Nigeria', 'Sterling Bank', 'FirstBank',
    'Access Bank', 'Zenith Bank', 'Interswitch', 'TeamApt', 'Carbon',
    'Piggyvest', 'Cowrywise', 'Moove Africa', 'Farmcrowdy', 'ThriveAgric',
  ];

  const leadsData = companies.map((company, i) => ({
    companyName: company,
    contactPerson: ['Amaka Obi', 'Seun Alade', 'Bode Johnson', 'Chioma Eze', 'Tunde Bakare'][i % 5],
    email: `contact${i + 1}@${company.replace(/\s/g, '').toLowerCase()}.com`,
    phone: `080${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
    industry: industries[i % industries.length],
    dealValue: [50000, 120000, 250000, 500000, 1000000][i % 5],
    stage: stages[i % stages.length],
    priority: ['Low', 'Medium', 'High'][i % 3],
    source: sources[i % sources.length],
    assignedTo: i % 2 === 0 ? sales1._id : sales2._id,
    assignedToName: i % 2 === 0 ? sales1.name : sales2.name,
    notes: 'Initial outreach completed. Follow-up scheduled.',
    createdAt: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000),
  }));

  const leads = await Lead.create(leadsData);

  const subjects = [
    'Cannot access my dashboard', 'Payment not reflecting', 'Need API documentation',
    'Feature request: bulk export', 'System running slow', 'Login issues after password reset',
    'Integration with third-party tool', 'Data import failed', 'Mobile app crashes',
    'Report generation error',
  ];

  const statuses = ['Open', 'In Progress', 'Pending', 'Resolved', 'Closed'];
  const priorities = ['Low', 'Medium', 'High', 'Critical'];
  const categories = ['Technical', 'Billing', 'General', 'Feature Request', 'Bug'];

  const ticketsData = subjects.map((subject, i) => ({
    ticketNumber: `TKT-${String(i + 1).padStart(4, '0')}`,
    subject,
    description: `Customer has reported an issue: ${subject}. Requires immediate attention and resolution.`,
    priority: priorities[i % priorities.length],
    status: statuses[i % statuses.length],
    category: categories[i % categories.length],
    customer: {
      name: leads[i % leads.length].contactPerson,
      email: leads[i % leads.length].email,
      phone: leads[i % leads.length].phone,
    },
    assignedTo: users[3 + (i % 2)]._id,
    assignedToName: users[3 + (i % 2)].name,
    createdBy: admin._id,
    createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
  }));

  await Ticket.create(ticketsData);

  // Accounts
  const accountsData = [
    { name: 'Dangote Industries', type: 'Customer', industry: 'Manufacturing', website: 'https://dangote.com', phone: '08011000001', email: 'info@dangote.com', address: { city: 'Lagos', state: 'Lagos' }, employees: 3000, annualRevenue: 5000000000, assignedTo: sales1._id, assignedToName: sales1.name, tags: ['enterprise', 'VIP'] },
    { name: 'GTBank Plc', type: 'Customer', industry: 'Finance', website: 'https://gtbank.com', phone: '08011000002', email: 'info@gtbank.com', address: { city: 'Lagos', state: 'Lagos' }, employees: 10000, annualRevenue: 20000000000, assignedTo: sales1._id, assignedToName: sales1.name, tags: ['enterprise', 'banking'] },
    { name: 'MTN Nigeria', type: 'Partner', industry: 'Technology', website: 'https://mtn.com.ng', phone: '08011000003', email: 'info@mtn.com.ng', address: { city: 'Lagos', state: 'Lagos' }, employees: 5000, annualRevenue: 15000000000, assignedTo: sales2._id, assignedToName: sales2.name, tags: ['telecom'] },
    { name: 'Flutterwave', type: 'Prospect', industry: 'Finance', website: 'https://flutterwave.com', phone: '08011000004', email: 'hello@flutterwave.com', address: { city: 'Lagos', state: 'Lagos' }, employees: 300, annualRevenue: 500000000, assignedTo: sales2._id, assignedToName: sales2.name, tags: ['fintech', 'startup'] },
    { name: 'Andela Nigeria', type: 'Partner', industry: 'Technology', website: 'https://andela.com', phone: '08011000005', email: 'contact@andela.com', address: { city: 'Lagos', state: 'Lagos' }, employees: 200, annualRevenue: 200000000, assignedTo: sales1._id, assignedToName: sales1.name, tags: ['tech', 'talent'] },
    { name: 'Jumia Nigeria', type: 'Customer', industry: 'Retail', website: 'https://jumia.com.ng', phone: '08011000006', email: 'info@jumia.com.ng', address: { city: 'Lagos', state: 'Lagos' }, employees: 1500, annualRevenue: 2000000000, assignedTo: sales2._id, assignedToName: sales2.name, tags: ['ecommerce'] },
  ];
  const accounts = await Account.create(accountsData);

  // Contacts
  const contactNames = [
    { firstName: 'Amaka', lastName: 'Obi', jobTitle: 'CEO', department: 'Executive' },
    { firstName: 'Seun', lastName: 'Alade', jobTitle: 'CTO', department: 'Technology' },
    { firstName: 'Bode', lastName: 'Johnson', jobTitle: 'CFO', department: 'Finance' },
    { firstName: 'Chioma', lastName: 'Eze', jobTitle: 'VP Sales', department: 'Sales' },
    { firstName: 'Tunde', lastName: 'Bakare', jobTitle: 'Head of Operations', department: 'Operations' },
    { firstName: 'Ngozi', lastName: 'Ibrahim', jobTitle: 'Marketing Director', department: 'Marketing' },
    { firstName: 'Emeka', lastName: 'Okafor', jobTitle: 'Product Manager', department: 'Product' },
    { firstName: 'Fatima', lastName: 'Musa', jobTitle: 'Business Development', department: 'Sales' },
  ];
  const contactSources = ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email', 'Event'];
  const contactsData = contactNames.map((name, i) => ({
    ...name,
    email: `${name.firstName.toLowerCase()}.${name.lastName.toLowerCase()}@${accounts[i % accounts.length].name.replace(/\s/g, '').toLowerCase()}.com`,
    phones: [{ label: 'Mobile', number: `080${String(Math.floor(Math.random() * 90000000) + 10000000)}` }],
    account: accounts[i % accounts.length]._id,
    accountName: accounts[i % accounts.length].name,
    status: 'Active',
    source: contactSources[i % contactSources.length],
    social: {
      linkedin: `https://linkedin.com/in/${name.firstName.toLowerCase()}-${name.lastName.toLowerCase()}`,
      twitter: `https://twitter.com/${name.firstName.toLowerCase()}${name.lastName.toLowerCase()}`,
    },
    assignedTo: i % 2 === 0 ? sales1._id : sales2._id,
    assignedToName: i % 2 === 0 ? sales1.name : sales2.name,
    notes: 'Key decision maker. Engaged during Q1 outreach.',
    interactions: [{
      type: 'Call',
      summary: 'Initial discovery call completed. Showed strong interest.',
      performedBy: admin._id,
      performedByName: admin.name,
    }],
  }));
  // Link some contacts in a reporting hierarchy
  const createdContacts = await Contact.create(contactsData);
  await Contact.findByIdAndUpdate(createdContacts[1]._id, { reportsTo: createdContacts[0]._id, reportsToName: `${createdContacts[0].firstName} ${createdContacts[0].lastName}` });
  await Contact.findByIdAndUpdate(createdContacts[2]._id, { reportsTo: createdContacts[0]._id, reportsToName: `${createdContacts[0].firstName} ${createdContacts[0].lastName}` });

  console.log('✅ Seeding complete!');
  console.log('\n📋 Login Credentials:');
  console.log('  Admin:   admin@crm.com   / admin123');
  console.log('  Sales:   sales@crm.com   / sales123');
  console.log('  Support: support@crm.com / support123');
  await mongoose.disconnect();
};

seed().catch(err => { console.error(err); process.exit(1); });

// draw.io (diagrams.net), Lucidchart, or Microsoft Visio work well and are free for basic use.
