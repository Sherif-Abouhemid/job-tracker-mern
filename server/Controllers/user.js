const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../Models/user');
const Company = require('../Models/company');
const Application = require('../Models/application');
const Interview = require('../Models/interview');
const nodemailer = require('nodemailer');

// hashing the password w crypto (built in node) + random salt so same passwords dont look the same
// saved as salt:hash
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

// login: hash what the user typed w the same salt n check if its the same hash
const checkPassword = (password, savedPassword) => {
  const [salt, savedHash] = savedPassword.split(':');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(savedHash, 'hex'));
};

// token the frontend keeps after login and sends back with every request
const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const userInfo = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

// finds who is logged in from the token the frontend sends in the "Authorization" header
// returns the user, or null if there is no token / the token is wrong or expired
const getLoggedInUser = async (req) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    // a suspended user counts as logged out
    if (user && user.active === false) return null;
    return user;
  } catch (error) {
    return null;
  }
};

// sends an email using the SMTP settings in .env (for example Gmail + an app password)
// returns false when SMTP is not set up, so the app still works without email
const sendEmail = async (to, subject, html) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return false;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({ from: process.env.SMTP_USER, to, subject, html });
  return true;
};

const signup = async (req, res) => {
  try {
    if (!req.body.name || !req.body.email || !req.body.password) {
      return res.status(400).send({
        message: 'Send all required fields: name, email, password',
      });
    }

    if (req.body.password.length < 8) {
      return res.status(400).send({
        message: 'Password must be at least 8 characters',
      });
    }

    const existingUser = await User.findOne({ email: req.body.email.toLowerCase() });

    if (existingUser) {
      return res.status(409).send({ message: 'Email is already registered' });
    }

    const newUser = {
      name: req.body.name,
      email: req.body.email,
      password: hashPassword(req.body.password),
    };

    const user = await User.create(newUser);

    return res.status(201).send({
      message: 'User registered successfully',
      token: createToken(user),
      user: userInfo(user),
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    if (!req.body.email || !req.body.password) {
      return res.status(400).send({
        message: 'Send all required fields: email, password',
      });
    }

    const user = await User.findOne({ email: req.body.email.toLowerCase() });

    if (!user || !checkPassword(req.body.password, user.password)) {
      return res.status(401).send({ message: 'Invalid email or password' });
    }
    if (user.active === false) {
      return res.status(403).send({ message: 'Your account has been suspended. Please contact the admin.' });
    }

    return res.status(200).send({
      message: 'Login successful',
      token: createToken(user),
      user: userInfo(user),
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// READ: the logged in user's own profile
const getProfile = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }

    return res.status(200).send(userInfo(loggedInUser));
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// UPDATE: change name, email or password
const updateProfile = async (req, res) => {
  try {
    const user = await getLoggedInUser(req);
    if (!user) {
      return res.status(401).send({ message: 'Please login first' });
    }

    if (req.body.email && req.body.email.toLowerCase() !== user.email) {
      const taken = await User.findOne({ email: req.body.email.toLowerCase() });
      if (taken) {
        return res.status(409).send({ message: 'Email is already registered' });
      }
      user.email = req.body.email;
    }

    if (req.body.name) {
      user.name = req.body.name;
    }

    if (req.body.password) {
      if (req.body.password.length < 8) {
        return res.status(400).send({ message: 'Password must be at least 8 characters' });
      }
      user.password = hashPassword(req.body.password);
    }

    await user.save();

    return res.status(200).send({ message: 'Profile updated successfully', user: userInfo(user) });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// DELETE: delete my account and everything I saved
const deleteProfile = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }

    await deleteUserAndData(loggedInUser._id);
    return res.status(200).send({ message: 'Account deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const deleteUserAndData = async (userId) => {
  await Interview.deleteMany({ user: userId });
  await Application.deleteMany({ user: userId });
  await Company.deleteMany({ user: userId });
  return User.findByIdAndDelete(userId);
};


// LOGIN WITH GOOGLE (Gmail): the frontend sends the "credential" (an ID token) that Google gave it.
// We ask Google if the token is real and made for OUR app, then log the user in (or create the account)
// and send back the same token as a normal login.
const googleLogin = async (req, res) => {
  try {
    if (!req.body.credential) {
      return res.status(400).send({ message: 'Send all required fields: credential' });
    }
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).send({ message: 'Google login is not set up on the server (GOOGLE_CLIENT_ID is missing in .env)' });
    }

    // Google checks the token for us and answers with the person's details
    const googleResponse = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(req.body.credential)}`
    );
    const google = await googleResponse.json();

    if (!googleResponse.ok || google.aud !== process.env.GOOGLE_CLIENT_ID || google.email_verified !== 'true') {
      return res.status(401).send({ message: 'Google login failed, please try again' });
    }

    let user = await User.findOne({ email: google.email.toLowerCase() });

    if (!user) {
      // first time: create the account. Google users get a random password they never need
      // (they can still set one later with "Forgot password")
      user = await User.create({
        name: google.name || google.email.split('@')[0],
        email: google.email,
        password: hashPassword(crypto.randomBytes(32).toString('hex')),
        googleId: google.sub,
      });
    } else if (user.active === false) {
      return res.status(403).send({ message: 'Your account has been suspended. Please contact the admin.' });
    } else if (!user.googleId) {
      // the email already has an account: link it to Google
      user.googleId = google.sub;
      await user.save();
    }

    return res.status(200).send({
      message: 'Login successful',
      token: createToken(user),
      user: userInfo(user),
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// FORGOT PASSWORD: makes a one-time reset link that works for 15 minutes
// makes a one-time reset link (works for 15 minutes) and emails it to the user
// also used by the admin's "Send reset link" button
const sendResetLink = async (user) => {
  const token = crypto.randomBytes(32).toString('hex');
  user.resetToken = crypto.createHash('sha256').update(token).digest('hex');
  user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
  const sent = await sendEmail(
    user.email,
    'Reset your jobtracker password',
    `<p>Hi ${user.name},</p>
     <p>Click the link below to choose a new password. It works for 15 minutes.</p>
     <p><a href="${resetUrl}">${resetUrl}</a></p>
     <p>If you did not ask for this, you can ignore this email.</p>`
  );
  return { sent, resetUrl };
};

const forgotPassword = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(400).send({ message: 'Send all required fields: email' });
    }

    const message = 'If this email is registered, a reset link has been sent to it';
    const user = await User.findOne({ email: req.body.email.toLowerCase() });

    // same answer either way, so nobody can find out which emails are registered
    if (!user) {
      return res.status(200).send({ message });
    }

    const { sent, resetUrl } = await sendResetLink(user);

    if (!sent) {
      // no SMTP settings in .env (development): show the link instead of emailing it
      console.log('Password reset link:', resetUrl);
      return res.status(200).send({ message, devResetUrl: resetUrl });
    }

    return res.status(200).send({ message });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: 'Could not send the reset email, try again later' });
  }
};

// RESET PASSWORD: checks the token from the link and saves the new password
const resetPassword = async (req, res) => {
  try {
    if (!req.body.password || req.body.password.length < 8) {
      return res.status(400).send({ message: 'Password must be at least 8 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetToken: hashedToken,
      resetTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).send({ message: 'This reset link is invalid or has expired' });
    }

    user.password = hashPassword(req.body.password);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    return res.status(200).send({
      message: 'Password changed successfully',
      token: createToken(user),
      user: userInfo(user),
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// DASHBOARD: numbers, upcoming interviews and recent applications of the logged in user
const getDashboard = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const userId = loggedInUser._id;

    const status = {
      applied: await Application.countDocuments({ user: userId, status: 'applied' }),
      interview: await Application.countDocuments({ user: userId, status: 'interview' }),
      offer: await Application.countDocuments({ user: userId, status: 'offer' }),
      rejected: await Application.countDocuments({ user: userId, status: 'rejected' }),
    };
    const applications = status.applied + status.interview + status.offer + status.rejected;
    const companies = await Company.countDocuments({ user: userId });
    const interviews = await Interview.countDocuments({ user: userId });

    // next 5 interviews from today on
    const upcoming = await Interview.find({ user: userId, date: { $gte: new Date() } })
      .sort({ date: 1 })
      .limit(5)
      .populate({ path: 'application', select: 'position company', populate: { path: 'company', select: 'name' } });

    // last 5 applications I added
    const recent = await Application.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('company', 'name');

    // how many applications got any answer (interview, offer or rejected)
    let responseRate = 0;
    if (applications > 0) {
      responseRate = Math.round(((status.interview + status.offer + status.rejected) / applications) * 100);
    }

    return res.status(200).json({
      applications,
      companies,
      interviews,
      status,
      responseRate,
      upcoming,
      recent,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

module.exports = {
  sendResetLink,
  signup,
  forgotPassword,
  resetPassword,
  getDashboard,
  login,
  googleLogin,
  getProfile,
  updateProfile,
  deleteProfile,
  deleteUserAndData,
  getLoggedInUser,
  hashPassword,
  userInfo,
};
