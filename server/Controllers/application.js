const Application = require('../Models/application');
const Company = require('../Models/company');
const Interview = require('../Models/interview');
const { getLoggedInUser } = require('./user');
const { escapeRegex } = require('./company');

const pickFields = (body) => ({
  company: body.company,
  position: body.position,
  status: body.status,
  location: body.location,
  salary: body.salary === '' ? undefined : body.salary,
  appliedDate: body.appliedDate || undefined,
  notes: body.notes,
});

// the form sends the company NAME; use the user's company with that name or create it
const findOrCreateCompany = async (body, userId) => {
  if (body.companyName && body.companyName.trim()) {
    const name = body.companyName.trim();
    const existing = await Company.findOne({
      user: userId,
      name: new RegExp(`^${escapeRegex(name)}$`, 'i'),
    });
    if (existing) return existing._id;
    const created = await Company.create({ name, location: body.location, user: userId });
    return created._id;
  }
  if (body.company && (await Company.exists({ _id: body.company, user: userId }))) {
    return body.company;
  }
  return null;
};

const createApplication = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    if ((!req.body.company && !req.body.companyName) || !req.body.position) {
      return res.status(400).send({
        message: 'Send all required fields: company, position',
      });
    }
    const company = await findOrCreateCompany(req.body, loggedInUser._id);
    if (!company) {
      return res.status(400).send({ message: 'Choose one of your companies' });
    }

    const newApplication = { ...pickFields(req.body), company, user: loggedInUser._id };

    const application = await Application.create(newApplication);
    await application.populate('company', 'name');

    return res.status(201).send(application);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// GET /applications/getallapplications?search=developer&status=interview
const getAllApplications = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const filter = { user: loggedInUser._id };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      const companies = await Company.find({ user: loggedInUser._id, name: search }).select('_id');
      filter.$or = [
        { position: search },
        { location: search },
        { notes: search },
        { company: { $in: companies.map((c) => c._id) } },
      ];
    }

    const applications = await Application.find(filter)
      .populate('company', 'name')
      .sort({ appliedDate: -1 });

    return res.status(200).json({
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const getApplicationById = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const { id } = req.params;

    const application = await Application.findOne({ _id: id, user: loggedInUser._id }).populate(
      'company',
      'name'
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    return res.status(200).json(application);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const updateApplication = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    if ((!req.body.company && !req.body.companyName) || !req.body.position) {
      return res.status(400).send({
        message: 'Send all required fields: company, position',
      });
    }
    const company = await findOrCreateCompany(req.body, loggedInUser._id);
    if (!company) {
      return res.status(400).send({ message: 'Choose one of your companies' });
    }

    const { id } = req.params;

    const result = await Application.findOneAndUpdate(
      { _id: id, user: loggedInUser._id },
      { ...pickFields(req.body), company },
      { runValidators: true }
    );

    if (!result) {
      return res.status(404).json({ message: 'Application not found' });
    }

    return res.status(200).send({ message: 'Application updated successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const deleteApplication = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const { id } = req.params;

    const result = await Application.findOneAndDelete({ _id: id, user: loggedInUser._id });

    if (!result) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // an interview cannot exist without its application
    await Interview.deleteMany({ application: id });

    return res.status(200).send({ message: 'Application deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};


// Kanban board: only change the status (drag and drop between columns)
const updateStatus = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const allowed = ['applied', 'interview', 'offer', 'rejected'];
    if (!allowed.includes(req.body.status)) {
      return res.status(400).send({ message: `Status must be one of: ${allowed.join(', ')}` });
    }

    const result = await Application.findOneAndUpdate(
      { _id: req.params.id, user: loggedInUser._id },
      { status: req.body.status },
      { new: true }
    ).populate('company', 'name');

    if (!result) {
      return res.status(404).json({ message: 'Application not found' });
    }

    return res.status(200).send(result);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// Export all my applications as a CSV file (opens in Excel)
const csvCell = (value) => {
  if (value === undefined || value === null) return '';
  let text = String(value);
  // stop Excel from running formulas that someone typed into a field
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const exportCsv = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const applications = await Application.find({ user: loggedInUser._id })
      .populate('company', 'name')
      .sort({ appliedDate: -1 });

    const header = ['Company', 'Position', 'Status', 'Location', 'Salary', 'Applied Date', 'Notes'];
    const rows = applications.map((a) => [
      a.company ? a.company.name : '',
      a.position,
      a.status,
      a.location,
      a.salary,
      a.appliedDate ? a.appliedDate.toISOString().slice(0, 10) : '',
      a.notes,
    ]);

    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="applications.csv"');
    return res.status(200).send('\uFEFF' + csv);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

module.exports = {
  updateStatus,
  exportCsv,
  createApplication,
  getAllApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
