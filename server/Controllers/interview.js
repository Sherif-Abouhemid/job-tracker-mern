const Interview = require('../Models/interview');
const Application = require('../Models/application');
const { getLoggedInUser } = require('./user');

const pickFields = (body) => ({
  application: body.application,
  round: body.round,
  date: body.date,
  type: body.type,
  interviewer: body.interviewer,
  result: body.result,
  notes: body.notes,
});

const populateApplication = {
  path: 'application',
  select: 'position company',
  populate: { path: 'company', select: 'name' },
};

const ownsApplication = async (applicationId, userId) =>
  Application.exists({ _id: applicationId, user: userId });

const createInterview = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    if (!req.body.application || !req.body.round || !req.body.date) {
      return res.status(400).send({
        message: 'Send all required fields: application, round, date',
      });
    }
    if (!(await ownsApplication(req.body.application, loggedInUser._id))) {
      return res.status(400).send({ message: 'Choose one of your applications' });
    }

    const interview = await Interview.create({ ...pickFields(req.body), user: loggedInUser._id });
    await interview.populate(populateApplication);

    return res.status(201).send(interview);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

// GET /interviews/getallinterviews?result=pending
const getAllInterviews = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const filter = { user: loggedInUser._id };
    if (req.query.result) {
      filter.result = req.query.result;
    }

    const interviews = await Interview.find(filter).populate(populateApplication).sort({ date: 1 });

    return res.status(200).json({
      count: interviews.length,
      data: interviews,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const getInterviewById = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const { id } = req.params;

    const interview = await Interview.findOne({ _id: id, user: loggedInUser._id }).populate(
      populateApplication
    );

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    return res.status(200).json(interview);
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const updateInterview = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    if (!req.body.application || !req.body.round || !req.body.date) {
      return res.status(400).send({
        message: 'Send all required fields: application, round, date',
      });
    }
    if (!(await ownsApplication(req.body.application, loggedInUser._id))) {
      return res.status(400).send({ message: 'Choose one of your applications' });
    }

    const { id } = req.params;

    const result = await Interview.findOneAndUpdate(
      { _id: id, user: loggedInUser._id },
      pickFields(req.body),
      { runValidators: true }
    );

    if (!result) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    return res.status(200).send({ message: 'Interview updated successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

const deleteInterview = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const { id } = req.params;

    const result = await Interview.findOneAndDelete({ _id: id, user: loggedInUser._id });

    if (!result) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    return res.status(200).send({ message: 'Interview deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};


// interviews from now on, soonest first (for the alerts and the dashboard)
const getUpcomingInterviews = async (req, res) => {
  try {
    const loggedInUser = await getLoggedInUser(req);
    if (!loggedInUser) {
      return res.status(401).send({ message: 'Please login first' });
    }
    const interviews = await Interview.find({ user: loggedInUser._id, date: { $gte: new Date() } })
      .populate(populateApplication)
      .sort({ date: 1 });

    return res.status(200).json({ count: interviews.length, data: interviews });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({ message: error.message });
  }
};

module.exports = {
  getUpcomingInterviews,
  createInterview,
  getAllInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
};
