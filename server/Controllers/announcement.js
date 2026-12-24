const Announcement = require('../Models/announcement');
const { getLoggedInUser } = require('./user');

// CREATE (admin only)
const createAnnouncement = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    if (!req.body.title || !req.body.message) {
      return res.status(400).send({ message: 'Send all required fields: title, message' });
    }
    const newAnnouncement = {
      title: req.body.title,
      message: req.body.message,
      type: req.body.type,
      active: req.body.active,
      createdBy: loggedInUser._id,
    };

    const announcement = await Announcement.create(newAnnouncement);

    return res.status(201).send(announcement);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// READ all announcements, newest first (admin only)
const getAllAnnouncements = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const announcements = await Announcement.find().populate('createdBy', 'name').sort({ createdAt: -1 });

    return res.status(200).json({ count: announcements.length, data: announcements });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// READ the active announcements (any logged-in user: shown as a banner)
const getActiveAnnouncements = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const announcements = await Announcement.find({ active: true }).select('title message type createdAt').sort({ createdAt: -1 });

    return res.status(200).json({ count: announcements.length, data: announcements });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// UPDATE (admin only)
const updateAnnouncement = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const { id } = req.params;
    const { title, message, type, active } = req.body;

    const result = await Announcement.findByIdAndUpdate(id, { title, message, type, active }, { new: true, runValidators: true });

    if (!result) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    return res.status(200).send({ message: 'Announcement updated successfully', announcement: result });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// DELETE (admin only)
const deleteAnnouncement = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      return res.status(403).send({ message: 'Admins only' });
    }
    const result = await Announcement.findByIdAndDelete(req.params.id);

    if (!result) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    return res.status(200).send({ message: 'Announcement deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

module.exports = {
  createAnnouncement,
  getAllAnnouncements,
  getActiveAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
};
