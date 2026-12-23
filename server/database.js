const mongoose = require('mongoose');
require('dotenv').config();

const connection = async () => {
  // 1 means already connected, so there is nothing to do
  if (mongoose.connection.readyState === 1) return;

  await mongoose.connect(process.env.DB);
  // if another request is already connecting, wait for it to finish
  await mongoose.connection.asPromise();
  console.log('Connected to mongodb successfully');
};

module.exports = connection;
