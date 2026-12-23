const User = require('../Models/user');
const Company = require('../Models/company');
const Application = require('../Models/application');
const Interview = require('../Models/interview');
const { getLoggedInUser, deleteUserAndData, userInfo, hashPassword } = require('./user');
const { escapeRegex } = require('./company');

// numbers, charts and lists for the admin dashboard
const getStats = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const users = await User.countDocuments();
    const companies = await Company.countDocuments();
    const applications = await Application.countDocuments();
    const interviews = await Interview.countDocuments();

    const status = {
      applied: await Application.countDocuments({ status: 'applied' }),
      interview: await Application.countDocuments({ status: 'interview' }),
      offer: await Application.countDocuments({ status: 'offer' }),
      rejected: await Application.countDocuments({ status: 'rejected' }),
    };

    // the last 8 weeks: new users (by sign-up date) and applications (by the date they were sent)
    const now = new Date();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    const weeks = [];
    for (let i = 7; i >= 0; i--) {
      const end = new Date(now.getTime() - i * oneWeek);
      const start = new Date(end.getTime() - oneWeek);
      weeks.push({
        start,
        signups: await User.countDocuments({ createdAt: { $gte: start, $lt: end } }),
        applications: await Application.countDocuments({ appliedDate: { $gte: start, $lt: end } }),
      });
    }

    // interviews in the next 7 days, from every user
    const interviewsThisWeek = await Interview.countDocuments({ date: { $gte: now, $lt: new Date(now.getTime() + oneWeek) } });

    // the companies with the most applications (the same name from different users counts together)
    const allApplications = await Application.find().populate('company', 'name').select('company');
    const companyCounts = {};
    for (const application of allApplications) {
      const name = application.company ? application.company.name : 'Unknown';
      companyCounts[name] = (companyCounts[name] || 0) + 1;
    }
    const topCompanies = Object.keys(companyCounts)
      .map((name) => ({ name, count: companyCounts[name] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // the next 5 interviews and the 5 newest users
    const upcomingInterviews = await Interview.find({ date: { $gte: now } })
      .sort({ date: 1 })
      .limit(5)
      .populate('user', 'name')
      .populate({ path: 'application', select: 'position company', populate: { path: 'company', select: 'name' } });
    const newestUsers = await User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(5);

    return res.status(200).json({
      users, companies, applications, interviews, status,
      weeks, interviewsThisWeek, topCompanies, upcomingInterviews, newestUsers,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// CREATE a user from the dashboard (admin can choose the role)
const createUser = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).send({ message: 'Send all required fields: name, email, password' });
    }
    if (password.length < 8) {
      return res.status(400).send({ message: 'Password must be at least 8 characters' });
    }
    if (await User.findOne({ email: email.toLowerCase() })) {
      return res.status(409).send({ message: 'Email is already registered' });
    }

    const user = await User.create({ name, email, role, password: hashPassword(password) });
    return res.status(201).send(userInfo(user));
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// READ all users, with how many applications each one has
const getAllUsers = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const filter = {};
    if (req.query.search) {
      const search = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ name: search }, { email: search }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();

    // add how many applications each user has saved
    const data = [];
    for (const user of users) {
      const applications = await Application.countDocuments({ user: user._id });
      data.push({ ...user, applications });
    }

    return res.status(200).json({ count: data.length, data });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// UPDATE a user's name, email or role
const updateUser = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { id } = req.params;
    const { name, email, role } = req.body;

    if (String(loggedInUser._id) === id && role && role !== 'admin') {
      return res.status(400).send({ message: 'You cannot remove your own admin role' });
    }

    const result = await User.findByIdAndUpdate(
      id,
      { name, email, role },
      { runValidators: true, new: true }
    );

    if (!result) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).send({ message: 'User updated successfully', user: userInfo(result) });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// DELETE a user and all of their data
const deleteUser = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { id } = req.params;

    if (String(loggedInUser._id) === id) {
      return res.status(400).send({ message: 'You cannot delete your own admin account here' });
    }

    const result = await deleteUserAndData(id);

    if (!result) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).send({ message: 'User deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// READ every application in the system (all users)
const getAllApplications = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const applications = await Application.find({})
      .populate('company', 'name')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: applications.length, data: applications });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// DELETE any application (e.g. spam)
const deleteApplication = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { id } = req.params;
    const result = await Application.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ message: 'Application not found' });
    }
    await Interview.deleteMany({ application: id });

    return res.status(200).send({ message: 'Application deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

module.exports = {
  getStats,
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
  getAllApplications,
  deleteApplication,
};
