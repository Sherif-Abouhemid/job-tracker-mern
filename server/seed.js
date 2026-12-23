// Creates the admin account and a demo user with sample data.
//   npm run seed            -> adds the accounts if they are missing
//   npm run seed -- --reset -> empties all 4 collections first, then adds everything
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./Models/user');
const Company = require('./Models/company');
const Application = require('./Models/application');
const Interview = require('./Models/interview');
const { hashPassword } = require('./Controllers/user');

const ADMIN = { name: 'Admin', email: 'admin@jobtracker.com', password: 'Admin@12345', role: 'admin' };
const DEMO = { name: 'Demo User', email: 'demo@jobtracker.com', password: 'Demo@12345', role: 'user' };

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const run = async () => {
  await mongoose.connect(process.env.DB);
  console.log('Connected to mongodb successfully');

  if (process.argv.includes('--reset')) {
    await Promise.all([
      Interview.deleteMany({}),
      Application.deleteMany({}),
      Company.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log('All collections emptied');
  }

  for (const account of [ADMIN, DEMO]) {
    if (!(await User.findOne({ email: account.email }))) {
      await User.create({ ...account, password: hashPassword(account.password) });
      console.log(`Created ${account.role}: ${account.email} / ${account.password}`);
    } else {
      console.log(`${account.email} already exists`);
    }
  }

  const demo = await User.findOne({ email: DEMO.email });
  if ((await Company.countDocuments({ user: demo._id })) === 0) {
    const companies = await Company.create([
      { name: 'Vodafone Egypt', industry: 'Telecom', location: 'Smart Village', website: 'https://www.vodafone.com.eg', user: demo._id },
      { name: 'Valeo', industry: 'Automotive software', location: 'Giza', website: 'https://www.valeo.com', user: demo._id },
      { name: 'Instabug', industry: 'Software', location: 'Cairo', website: 'https://www.instabug.com', user: demo._id },
      { name: 'Microsoft', industry: 'Software', location: 'New Cairo', website: 'https://www.microsoft.com', user: demo._id },
      { name: 'Siemens', industry: 'Engineering', location: 'Cairo', website: 'https://www.siemens.com', user: demo._id },
      { name: 'Fawry', industry: 'Fintech', location: 'Smart Village', website: 'https://www.fawry.com', user: demo._id },
    ]);
    const c = Object.fromEntries(companies.map((x) => [x.name, x._id]));

    const apps = await Application.create([
      { company: c['Vodafone Egypt'], position: 'Junior Web Developer', status: 'interview', location: 'Smart Village', salary: 15000, appliedDate: daysAgo(12), notes: 'Referral from a friend', user: demo._id },
      { company: c['Valeo'], position: 'Software Engineer Intern', status: 'offer', location: 'Giza', salary: 9000, appliedDate: daysAgo(30), user: demo._id },
      { company: c['Instabug'], position: 'Frontend Engineer (React)', status: 'applied', location: 'Cairo', appliedDate: daysAgo(3), user: demo._id },
      { company: c['Microsoft'], position: 'Support Engineer', status: 'rejected', location: 'New Cairo', appliedDate: daysAgo(45), notes: 'Apply again next year', user: demo._id },
      { company: c['Siemens'], position: 'Graduate Software Engineer', status: 'interview', location: 'Cairo', salary: 18000, appliedDate: daysAgo(9), user: demo._id },
      { company: c['Fawry'], position: 'Backend Developer (Node.js)', status: 'applied', location: 'Smart Village', salary: 16000, appliedDate: daysAgo(1), user: demo._id },
      { company: c['Instabug'], position: 'QA Engineer', status: 'applied', location: 'Cairo', appliedDate: daysAgo(6), user: demo._id },
      { company: c['Vodafone Egypt'], position: 'Data Analyst Intern', status: 'rejected', location: 'Smart Village', appliedDate: daysAgo(25), user: demo._id },
    ]);

    const at = (days, hour) => {
      const d = daysAgo(-days);
      d.setHours(hour, 0, 0, 0);
      return d;
    };
    await Interview.create([
      { application: apps[0]._id, round: 'HR screening', date: at(-5, 11), type: 'phone', interviewer: 'HR team', result: 'passed', user: demo._id },
      { application: apps[0]._id, round: 'Technical interview', date: at(2, 13), type: 'online', interviewer: 'Team lead', result: 'pending', notes: 'Revise React hooks and MongoDB', user: demo._id },
      { application: apps[4]._id, round: 'Online assessment', date: at(5, 10), type: 'online', result: 'pending', user: demo._id },
      { application: apps[4]._id, round: 'HR interview', date: at(9, 12), type: 'onsite', interviewer: 'Talent acquisition', result: 'pending', user: demo._id },
      { application: apps[1]._id, round: 'Final interview', date: at(-20, 14), type: 'onsite', result: 'passed', user: demo._id },
      { application: apps[3]._id, round: 'Technical interview', date: at(-38, 15), type: 'online', result: 'failed', user: demo._id },
    ]);
    console.log('Sample companies, applications and interviews added for the demo user');
  }

  await mongoose.disconnect();
  console.log('Done');
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
