const mongoose = require('mongoose');

const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  return mongoose.connect(uri);
};

module.exports = connectDB;
