const User = require('../Models/user');
const Company = require('../Models/company');
const Application = require('../Models/application');
const Interview = require('../Models/interview');
const { getLoggedInUser, deleteUserAndData, userInfo, hashPassword, sendResetLink } = require('./user');
const { escapeRegex } = require('./company');

// numbers for the cards and the status chart on the admin dashboard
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

    return res.status(200).json({ users, companies, applications, interviews, status });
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

// READ ONE user with everything they saved (the "View user" page)
const getUser = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { id } = req.params;
    const user = await User.findById(id).select('-password -resetToken -resetTokenExpires');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const applications = await Application.find({ user: id }).populate('company', 'name').sort({ appliedDate: -1 });
    const companies = await Company.find({ user: id }).sort({ name: 1 });
    const interviews = await Interview.find({ user: id })
      .populate({ path: 'application', select: 'position company', populate: { path: 'company', select: 'name' } })
      .sort({ date: -1 });

    return res.status(200).json({ user, applications, companies, interviews });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// SUSPEND or REACTIVATE a user (a suspended user cannot log in, but their data is kept)
const suspendUser = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { id } = req.params;
    if (String(loggedInUser._id) === id) {
      return res.status(400).send({ message: 'You cannot suspend yourself' });
    }
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.active = user.active === false; // flip: active -> suspended, suspended -> active
    await user.save();

    return res.status(200).send({
      message: user.active ? 'User reactivated' : 'User suspended',
      active: user.active,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// SEND a password reset link to a user (for someone who is locked out)
const sendUserResetLink = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { sent, resetUrl } = await sendResetLink(user);
    if (!sent) {
      // no SMTP settings in .env: give the admin the link to pass on
      return res.status(200).send({ message: `Email is not set up, so here is the link for ${user.email}`, devResetUrl: resetUrl });
    }
    return res.status(200).send({ message: `Reset link sent to ${user.email}` });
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
  getUser,
  suspendUser,
  sendUserResetLink,
  updateUser,
  deleteUser,
  getAllApplications,
  deleteApplication,
};
