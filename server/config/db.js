const mongoose = require('mongoose');

/**
 * Connect to MongoDB database via Mongoose ODM
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Modern Mongoose defaults are optimal, options kept clean
    });

    console.log(`[MongoDB] Database connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB Error] Connection failed: ${error.message}`);
    console.error('[MongoDB Error] Ensure your local MongoDB server is running or check your MONGO_URI.');
    // Exit process with failure code if database connection cannot be established
    process.exit(1);
  }
};

module.exports = connectDB;

