const Company = require('../Models/company');
const Application = require('../Models/application');
const { getLoggedInUser } = require('./user');

// escape special characters so the search text is used as plain text
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createCompany = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    if (!req.body.name) {
      return res.status(400).send({ message: 'Send all required fields: name' });
    }
    const newCompany = {
      name: req.body.name,
      industry: req.body.industry,
      location: req.body.location,
      website: req.body.website,
      notes: req.body.notes,
      user: loggedInUser._id,
    };

    const company = await Company.create(newCompany);

    return res.status(201).send(company);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// GET /companies/getallcompanies?search=vodafone
const getAllCompanies = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const filter = { user: loggedInUser._id };
    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ name: search }, { industry: search }, { location: search }];
    }

    const companies = await Company.find(filter).sort({ name: 1 }).lean();
    const applications = await Application.find({ user: loggedInUser._id });

    // for every company, count how many of my applications are applied / interview / offer / rejected
    const data = companies.map((company) => {
      const status = { applied: 0, interview: 0, offer: 0, rejected: 0 };
      let total = 0;
      applications.forEach((application) => {
        if (String(application.company) === String(company._id)) {
          status[application.status] = status[application.status] + 1;
          total = total + 1;
        }
      });
      return { ...company, status, applications: total };
    });

    return res.status(200).json({
      count: data.length,
      data,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const getCompanyById = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const { id } = req.params;

    const company = await Company.findOne({ _id: id, user: loggedInUser._id }).lean();

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // the company page also lists its applications
    const applications = await Application.find({ company: id, user: loggedInUser._id }).sort({
      appliedDate: -1,
    });

    return res.status(200).json({ ...company, applicationsList: applications });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const updateCompany = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    if (!req.body.name) {
      return res.status(400).send({ message: 'Send all required fields: name' });
    }

    const { id } = req.params;
    const { name, industry, location, website, notes } = req.body;

    const result = await Company.findOneAndUpdate(
      { _id: id, user: loggedInUser._id },
      { name, industry, location, website, notes },
      { runValidators: true }
    );

    if (!result) {
      return res.status(404).json({ message: 'Company not found' });
    }

    return res.status(200).send({ message: 'Company updated successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const deleteCompany = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const { id } = req.params;

    const used = await Application.countDocuments({ company: id, user: loggedInUser._id });
    if (used > 0) {
      return res.status(400).send({
        message: `This company has ${used} application(s). Delete them first.`,
      });
    }

    const result = await Company.findOneAndDelete({ _id: id, user: loggedInUser._id });

    if (!result) {
      return res.status(404).json({ message: 'Company not found' });
    }

    return res.status(200).send({ message: 'Company deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

module.exports = {
  createCompany,
  getAllCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
  escapeRegex,
};
